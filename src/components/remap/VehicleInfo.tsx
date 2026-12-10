import { formatReg, isVan, type Turbo, type Vehicle } from "@/lib/vehicle";

const date = (iso: string, withDay = true) =>
  new Date(iso).toLocaleDateString("en-GB", {
    ...(withDay && { day: "numeric" }),
    month: "short",
    year: "numeric",
    timeZone: "UTC", // DVLA dates have no time; avoid shifting a day
  });

const turboChoices: { value: Turbo; label: string }[] = [
  { value: "yes", label: "Turbo" },
  { value: "no", label: "No turbo" },
  { value: "unsure", label: "Not sure" },
];

interface VehicleInfoProps {
  vehicle: Vehicle;
  askTurbo: boolean;
  turbo: Turbo;
  onTurbo: (t: Turbo) => void;
}

/** The looked-up vehicle's DVLA details, plus the turbo question the DVLA can't answer for petrol cars. */
export function VehicleInfo({ vehicle: v, askTurbo, turbo, onTurbo }: VehicleInfoProps) {
  const stats: [string, string | undefined][] = [
    ["Year", v.yearOfManufacture?.toString()],
    ["Fuel", v.fuelType?.toLowerCase()],
    ["Engine", v.engineCapacity ? `${v.engineCapacity}cc · ${(v.engineCapacity / 1000).toFixed(1)}L` : undefined],
    ["Colour", v.colour?.toLowerCase()],
    ["Type", v.typeApproval ? (isVan(v) ? "Van / commercial" : "Car") : undefined],
    ["First registered", v.monthOfFirstRegistration && date(`${v.monthOfFirstRegistration}-01`, false)],
    ["CO₂", v.co2Emissions !== undefined ? `${v.co2Emissions} g/km` : undefined],
    ["Emissions", v.euroStatus],
  ];
  const checks: [string, string | undefined, string | undefined, boolean][] = [
    ["Tax", v.taxStatus, v.taxDueDate && `due ${date(v.taxDueDate)}`, v.taxStatus === "Taxed" || v.taxStatus === "SORN"],
    ["MOT", v.motStatus, v.motExpiryDate && `expires ${date(v.motExpiryDate)}`, v.motStatus === "Valid" || v.motStatus === "No details held by DVLA"],
  ];

  return (
    <section aria-label="Your vehicle" className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-2/90 p-5 shadow-2xl sm:p-7">
      <span className="speed-stripe absolute inset-x-0 top-0 h-0.5" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Your Vehicle</p>
          <p className="display mt-2 text-3xl">{v.make ?? "Unknown make"}</p>
        </div>
        <span className="rounded-md border-2 border-[#1a1a1a] bg-gradient-to-b from-[#ffe34d] via-[#ffd307] to-[#f2c200] px-3 py-1 font-plate text-2xl leading-none text-[#111]">
          {formatReg(v.reg)}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {stats
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] font-semibold uppercase tracking-widest text-silver">{label}</dt>
              <dd className="mt-0.5 font-semibold first-letter:uppercase">{value}</dd>
            </div>
          ))}
      </dl>

      <dl className="mt-5 grid gap-2 border-t border-white/5 pt-5 sm:grid-cols-2">
        {checks
          .filter(([, status]) => status)
          .map(([label, status, detail, ok]) => (
            <div key={label} className="flex items-center gap-3 rounded-lg bg-ink px-3 py-2">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${ok ? "bg-emerald-400" : "bg-amber-400"}`} />
              <dt className="text-[11px] font-semibold uppercase tracking-widest text-silver">{label}</dt>
              <dd className="text-sm">
                <span className="font-semibold">{status}</span>
                {detail && <span className="text-silver"> · {detail}</span>}
              </dd>
            </div>
          ))}
      </dl>

      {askTurbo && (
        <fieldset className="mt-5 border-t border-white/5 pt-5 [&>legend]:float-left [&>legend]:w-full">
          <legend className="text-sm font-semibold">Is your engine turbocharged?</legend>
          <p className="text-xs text-silver">DVLA records don&apos;t say, and it changes what tuning can do.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {turboChoices.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-pressed={turbo === c.value}
                onClick={() => onTurbo(c.value)}
                className={`h-11 rounded-md border text-sm font-semibold transition-colors ${
                  turbo === c.value ? "border-racing bg-racing text-white" : "border-white/15 bg-ink hover:border-white/40"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </section>
  );
}
