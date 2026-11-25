"use client";

import { useState, type FormEvent } from "react";
import { business, formatPrice, remapOptions } from "@/lib/site";
import { cleanReg, suggestRemaps, type Vehicle } from "@/lib/vehicle";
import { CheckIcon, MessengerIcon } from "../icons";

type Result =
  | { kind: "found"; vehicle: Vehicle }
  | { kind: "message"; text: string };

const describe = (v: Vehicle) =>
  [v.yearOfManufacture, v.make, v.fuelType?.toLowerCase(), v.engineCapacity && `${v.engineCapacity}cc`, v.colour?.toLowerCase()]
    .filter(Boolean)
    .join(" · ");

const priceLabel = (o: (typeof remapOptions)[number]) =>
  o.included ? "Included" : o.priceFrom === null ? "Quote" : `From ${formatPrice(o.priceFrom)}`;

/** Number-plate box: looks the car up with the DVLA and shows the remap options that usually suit it. */
export function PlateLookup() {
  const [reg, setReg] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (reg.length < 2) return setResult({ kind: "message", text: "Please enter your registration." });
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/vehicle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reg }),
      });
      if (res.ok) setResult({ kind: "found", vehicle: await res.json() });
      else if (res.status === 404) setResult({ kind: "message", text: `We couldn't find ${reg}. Check the reg, or ask James below.` });
      else setResult({ kind: "message", text: "We can't look cars up right now. Ask James below and he'll tell you what's possible." });
    } catch {
      setResult({ kind: "message", text: "We can't look cars up right now. Ask James below and he'll tell you what's possible." });
    } finally {
      setLoading(false);
    }
  };

  const suggestion = result?.kind === "found" ? suggestRemaps(result.vehicle) : null;
  const options = suggestion ? remapOptions.filter((o) => suggestion.ids.includes(o.id)) : [];
  // Messenger links can't pre-fill text, so copy a ready message for the visitor to paste.
  const copyMessage = () => {
    const car = result?.kind === "found" ? ` (${describe(result.vehicle)})` : "";
    navigator.clipboard?.writeText(`Hi James, what remap options are there for my car? Reg: ${reg}${car}`).catch(() => {});
  };

  return (
    <form onSubmit={onSubmit} className="mt-8 max-w-xl rounded-xl border border-line bg-ink-2/80 p-4 backdrop-blur sm:p-5">
      <label htmlFor="reg" className="text-[11px] font-semibold uppercase tracking-widest text-silver">
        What can we do for your car?
      </label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <div className="flex h-14 flex-1 overflow-hidden rounded-md border-2 border-ink bg-[#f7d117] ring-1 ring-white/20 focus-within:ring-2 focus-within:ring-racing">
          <span aria-hidden className="grid w-9 shrink-0 place-items-center bg-[#003399] text-[10px] font-bold text-white">
            UK
          </span>
          <input
            id="reg"
            value={reg}
            onChange={(e) => setReg(cleanReg(e.target.value))}
            placeholder="ENTER REG"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent px-3 text-center font-display text-2xl font-extrabold uppercase tracking-[0.12em] text-ink placeholder:text-ink/40 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-14 items-center justify-center rounded-md bg-racing px-6 font-display font-bold uppercase tracking-wide [font-stretch:112.5%] text-white transition-colors hover:bg-racing-hot active:scale-[0.97] disabled:opacity-60"
        >
          {loading ? "Checking…" : "Check my car"}
        </button>
      </div>

      <div aria-live="polite" className="mt-4 text-sm">
        {!result && <p className="text-silver">Enter your reg to see the remap options that usually suit your car.</p>}
        {result?.kind === "message" && <p className="text-silver">{result.text}</p>}
        {result?.kind === "found" && suggestion && (
          <>
            <p className="display text-lg">{describe(result.vehicle) || result.vehicle.reg}</p>
            <ul className="mt-3 space-y-2">
              {options.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 border-b border-white/5 pb-2">
                  <span className="flex items-center gap-2 text-white/90">
                    <CheckIcon className="h-4 w-4 shrink-0 text-racing" />
                    {o.name}
                  </span>
                  <span className="shrink-0 text-silver">{priceLabel(o)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-silver">
              {suggestion.note ?? "Typical options for this type of vehicle."} Gains depend on the exact engine, so James
              confirms before any work.
            </p>
          </>
        )}
        {result && (
          <a
            href={business.messengerUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={copyMessage}
            className="mt-4 inline-flex items-center gap-2 font-display font-bold uppercase tracking-wide [font-stretch:112.5%] text-white transition-colors hover:text-racing"
          >
            <MessengerIcon className="h-4 w-4" />
            Ask James about this car
          </a>
        )}
        {result && <p className="mt-1 text-xs text-silver/80">We&apos;ll copy a message with your reg, ready to paste.</p>}
      </div>
    </form>
  );
}
