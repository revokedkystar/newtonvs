/** Vehicle details returned by the DVLA Vehicle Enquiry API (only the fields we use). */
export interface Vehicle {
  reg: string;
  make?: string;
  colour?: string;
  fuelType?: string;
  engineCapacity?: number;
  yearOfManufacture?: number;
  /** "YYYY-MM" */
  monthOfFirstRegistration?: string;
  /** "M1" = car, "N1"/"N2"/… = van or goods vehicle. */
  typeApproval?: string;
  co2Emissions?: number;
  euroStatus?: string;
  taxStatus?: string;
  /** "YYYY-MM-DD" */
  taxDueDate?: string;
  motStatus?: string;
  /** "YYYY-MM-DD" */
  motExpiryDate?: string;
}

/** Uppercase, letters and digits only, max 7 (the longest current UK format). */
export const cleanReg = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);

/** Adds the gap a real plate has after the age identifier, e.g. "AB12CDE" → "AB12 CDE" (current format only). */
export const formatReg = (reg: string) => (/^[A-Z]{2}\d{2}[A-Z]{1,3}$/.test(reg) ? `${reg.slice(0, 4)} ${reg.slice(4)}` : reg);

/** One-line summary, e.g. "2018 · FORD · petrol · 999cc". */
export const describeVehicle = (v: Vehicle) =>
  [v.yearOfManufacture, v.make, v.fuelType?.toLowerCase(), v.engineCapacity && `${v.engineCapacity}cc`].filter(Boolean).join(" · ");

export const isVan = (v: Vehicle) => v.typeApproval?.startsWith("N") ?? false;

export type Turbo = "yes" | "no" | "unsure";

/** How the tune builder adapts to a looked-up vehicle. Stage and extra ids match `tuneStages` / `tuneExtras` in site.ts. */
export interface TuneFit {
  /** Stages that won't help this vehicle, with the reason shown instead. */
  blocked: Record<string, string>;
  /** Stages that may work but James must check first, with the reason. */
  check: Record<string, string>;
  hiddenExtras: string[];
  /** Petrol cars: DVLA data can't tell turbo from non-turbo, so we ask. */
  askTurbo: boolean;
  note?: string;
}

const POWER_STAGES = ["eco", "stage-1", "stage-2", "stage-3"];
const allStages = (reason: string) => Object.fromEntries(POWER_STAGES.map((id) => [id, reason]));

/**
 * Rough rules from DVLA fuel type, age and car/van only (no model or power data),
 * so anything uncertain is marked "check" rather than promised.
 */
export function tuneFit(v: Vehicle | null, turbo: Turbo = "unsure"): TuneFit {
  const fit: TuneFit = { blocked: {}, check: {}, hiddenExtras: [], askTurbo: false };
  if (!v) return fit;

  const fuel = (v.fuelType ?? "").toUpperCase();
  fit.hiddenExtras.push(isVan(v) ? "pops" : "limiter");

  if (fuel.includes("HYBRID")) {
    fit.check = allStages("Hybrid systems vary a lot, so James will check what's possible.");
  } else if (fuel.includes("ELECTRIC")) {
    fit.blocked = allStages("Electric motors can't be remapped for power.");
    fit.hiddenExtras.push("pops", "launch", "gearbox", "start-stop");
    fit.note = "Electric cars can't be remapped, but James may be able to code extra features.";
  } else if (v.yearOfManufacture !== undefined && v.yearOfManufacture < 2000) {
    fit.check = allStages("Many pre-2000 engine ECUs can't be remapped, so James checks first.");
  } else if (fuel === "DIESEL") {
    fit.hiddenExtras.push("pops"); // overrun crackle maps are a petrol thing
  } else if (fuel === "PETROL") {
    fit.askTurbo = true;
    if (turbo === "no") {
      fit.blocked = {
        "stage-1": "Without a turbo there's very little to gain from a remap.",
        "stage-2": "Without a turbo there's very little to gain from a remap.",
      };
      fit.check = {
        eco: "Small gains without a turbo, but it can smooth out the drive.",
        "stage-3": "Means fitting a turbo kit: a big job, priced per car.",
      };
      fit.note = "Non-turbo engines gain little from tuning, but the extras below still apply.";
    } else if (turbo === "unsure") {
      fit.note = "Not sure if it's turbocharged? James can tell from your reg.";
    }
  } else {
    fit.check = allStages("James will check what's possible for this fuel type.");
  }
  return fit;
}
