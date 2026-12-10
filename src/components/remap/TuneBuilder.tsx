"use client";

import { useState, type CSSProperties } from "react";
import { business, formatPrice, remapOptions, tuneExtras, tuneStages } from "@/lib/site";
import { describeVehicle, formatReg, type TuneFit, type Vehicle } from "@/lib/vehicle";
import { CheckIcon, MessengerIcon, remapIcons } from "../icons";

const meters = ["Power", "Torque", "Economy"] as const;
const last = tuneStages.length - 1;

/** Interactive "build your tune": pick a stage, toggle extras, send the build to James. Adapts to a looked-up car via `fit`. */
export function TuneBuilder({ vehicle, fit }: { vehicle: Vehicle | null; fit: TuneFit }) {
  const [stageIndex, setStageIndex] = useState(2); // Stage 1, the most popular
  const [extras, setExtras] = useState<string[]>([]);

  const stage = tuneStages[stageIndex];
  const blocked = fit.blocked[stage.id];
  const check = fit.check[stage.id];
  const price = remapOptions.find((o) => o.id === stage.optionId)?.priceFrom ?? null;
  const values = [stage.power, stage.torque, stage.economy];
  const visibleExtras = tuneExtras.filter((e) => !fit.hiddenExtras.includes(e.id));
  const build = [
    stageIndex > 0 && !blocked ? stage.name : null,
    ...visibleExtras.filter((e) => extras.includes(e.id)).map((e) => e.name),
  ]
    .filter(Boolean)
    .join(" + ");

  const toggle = (id: string) => setExtras((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));
  // Messenger links can't pre-fill text, so copy the build for the visitor to paste.
  const copyBuild = () => {
    const car = vehicle ? `${describeVehicle(vehicle)} (${formatReg(vehicle.reg)})` : "";
    const text = build ? `Hi James, I'd like a quote for: ${build}. My car is: ${car}` : `Hi James, what can you do for my car? It's a: ${car}`;
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-2/90 p-5 shadow-2xl backdrop-blur sm:p-7">
      {/* Glow heats up as the stage climbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-racing blur-[90px] transition-opacity duration-700"
        style={{ opacity: 0.06 + stageIndex * 0.07 }}
      />
      <span className="speed-stripe absolute inset-x-0 top-0 h-0.5" />

      <div className="relative">
        <p className="eyebrow">Build Your Tune</p>
        {vehicle && (
          <div className="mt-4 rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm">
            <p>
              <span className="text-silver">Tailored to: </span>
              <span className="font-semibold">{describeVehicle(vehicle) || formatReg(vehicle.reg)}</span>
            </p>
            {fit.note && <p className="mt-1 text-xs text-silver">{fit.note}</p>}
          </div>
        )}

        <div className="mt-4 flex items-end justify-between gap-4">
          <p
            key={stage.name}
            aria-live="polite"
            className={`display animate-[tune-in_0.35s_ease-out] text-4xl sm:text-5xl ${blocked ? "text-silver/50 line-through" : "text-racing"}`}
          >
            {stage.name}
          </p>
          {stageIndex > 0 && !blocked && (
            <p className="shrink-0 text-right">
              <span className="block text-[11px] uppercase tracking-widest text-silver">{price === null ? "Priced per car" : "From"}</span>
              <span className="display text-2xl">{price === null ? "Quote" : formatPrice(price)}</span>
            </p>
          )}
        </div>
        <p className={`mt-2 min-h-10 text-sm ${blocked ? "text-amber-300" : "text-silver"}`}>{blocked ?? stage.needs}</p>
        {check && <p className="mt-1 text-xs text-amber-300">Ask James first: {check}</p>}

        <dl className="mt-5 space-y-3">
          {meters.map((label, i) => (
            <div key={label}>
              <div className="flex justify-between text-xs">
                <dt className="font-semibold uppercase tracking-widest text-silver">{label}</dt>
                <dd className="font-semibold text-white">{blocked ? "–" : values[i]}</dd>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out ${
                    label === "Economy" ? "bg-emerald-400" : "bg-gradient-to-r from-racing to-racing-hot"
                  }`}
                  style={{ width: `${blocked ? 0 : stage.levels[i]}%` }}
                />
              </div>
            </div>
          ))}
        </dl>

        <label htmlFor="tune-stage" className="sr-only">
          Tune stage
        </label>
        <input
          id="tune-stage"
          type="range"
          min={0}
          max={last}
          step={1}
          value={stageIndex}
          onChange={(e) => setStageIndex(Number(e.target.value))}
          aria-valuetext={stage.name}
          className="tune-range mt-6"
          style={{ "--fill": `${(stageIndex / last) * 100}%` } as CSSProperties}
        />
        {/* Clickable labels for mouse users; the slider itself handles keyboard and screen readers. */}
        <div aria-hidden className="flex justify-between text-[11px] font-semibold uppercase tracking-wider">
          {tuneStages.map((s, i) => (
            <button
              key={s.name}
              type="button"
              tabIndex={-1}
              onClick={() => setStageIndex(i)}
              className={`transition-colors ${i === stageIndex ? "text-racing" : "text-silver hover:text-white"} ${
                fit.blocked[s.id] ? "line-through opacity-40" : ""
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <p className="mt-7 text-[11px] font-semibold uppercase tracking-widest text-silver">Add extras</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {visibleExtras.map((x) => {
            const Icon = remapIcons[x.icon];
            const on = extras.includes(x.id);
            return (
              <li key={x.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(x.id)}
                  className={`flex h-full w-full items-start gap-3 rounded-lg border p-3 text-left transition-all active:scale-[0.98] ${
                    on ? "border-racing bg-racing/15" : "border-white/10 bg-ink hover:border-white/30"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 -skew-x-6 place-items-center rounded-md transition-colors ${
                      on ? "bg-racing text-white" : "bg-ink-3 text-racing"
                    }`}
                  >
                    {on ? <CheckIcon className="h-5 w-5 skew-x-6" /> : <Icon className="h-5 w-5 skew-x-6" />}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{x.name}</span>
                    <span className="block text-xs leading-snug text-silver">{x.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-silver">Your build</p>
          <p className="display mt-1 text-lg">{build || "Pick a stage or some extras"}</p>
          <a
            href={business.messengerUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={copyBuild}
            className="mt-4 inline-flex h-14 w-full items-center justify-center gap-2 rounded-md bg-racing px-6 font-display font-bold uppercase tracking-wide [font-stretch:112.5%] text-white shadow-[0_10px_30px_-10px_rgba(220,38,38,0.7)] transition-colors hover:bg-racing-hot active:scale-[0.97]"
          >
            <MessengerIcon className="h-5 w-5" />
            Send my build to James
          </a>
          <p className="mt-2 text-xs text-silver/80">
            We&apos;ll copy your build, ready to paste. Typical gains only: every car is different, so James confirms
            everything after a health check.
          </p>
        </div>
      </div>
    </div>
  );
}
