import { NextResponse } from "next/server";
import { cleanReg, type Vehicle } from "@/lib/vehicle";

const DVLA_URL = "https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles";

// shortcut: in-memory per-IP limit, counted per server instance; move to a shared store if the DVLA quota gets abused.
const LIMIT = 10;
const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  if (hits.size > 5000) hits.clear(); // keeps memory bounded
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

const error = (code: string, status: number) => NextResponse.json({ error: code }, { status });

/** Looks up a UK registration with the DVLA so the API key never reaches the browser. */
export async function POST(req: Request) {
  const key = process.env.DVLA_API_KEY;
  if (!key) return error("not-configured", 503);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return error("rate-limited", 429);

  let reg = "";
  try {
    const body: unknown = await req.json();
    if (body && typeof body === "object" && "reg" in body) reg = cleanReg(String(body.reg));
  } catch {
    // Bad JSON is handled by the length check below.
  }
  if (reg.length < 2) return error("invalid-reg", 400);

  let res: Response;
  try {
    res = await fetch(DVLA_URL, {
      method: "POST",
      headers: { "x-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ registrationNumber: reg }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
  } catch (e) {
    console.error("DVLA lookup failed", e);
    return error("lookup-failed", 502);
  }
  // DVLA answers 400 for regs in an impossible format and 404 for unknown ones.
  if (res.status === 400 || res.status === 404) return error("not-found", 404);
  if (!res.ok) {
    console.error("DVLA lookup failed", res.status);
    return error("lookup-failed", 502);
  }

  const d = await res.json();
  const vehicle: Vehicle = {
    reg,
    make: d.make,
    colour: d.colour,
    fuelType: d.fuelType,
    engineCapacity: d.engineCapacity,
    yearOfManufacture: d.yearOfManufacture,
    monthOfFirstRegistration: d.monthOfFirstRegistration,
    typeApproval: d.typeApproval,
    co2Emissions: d.co2Emissions,
    euroStatus: d.euroStatus,
    taxStatus: d.taxStatus,
    taxDueDate: d.taxDueDate,
    motStatus: d.motStatus,
    motExpiryDate: d.motExpiryDate,
  };
  return NextResponse.json(vehicle);
}
