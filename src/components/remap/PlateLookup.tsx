"use client";

import { useState, type FormEvent } from "react";
import { business } from "@/lib/site";
import { cleanReg, formatReg, type Vehicle } from "@/lib/vehicle";
import { ArrowRightIcon, MessengerIcon } from "../icons";

const UNAVAILABLE = "We can't look cars up right now. Ask James and he'll tell you what's possible.";

/** Number-plate box: looks the car up with the DVLA and hands it to the parent (vehicle card + tune builder). */
export function PlateLookup({ onVehicle }: { onVehicle: (v: Vehicle | null) => void }) {
  const [reg, setReg] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (reg.length < 2) return setMessage("Please enter your registration.");
    setLoading(true);
    setMessage("");
    onVehicle(null);
    try {
      const res = await fetch("/api/vehicle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reg }),
      });
      if (res.ok) onVehicle(await res.json());
      else setMessage(res.status === 404 ? `We couldn't find ${formatReg(reg)}. Check the reg, or ask James.` : UNAVAILABLE);
    } catch {
      setMessage(UNAVAILABLE);
    } finally {
      setLoading(false);
    }
  };

  // Messenger links can't pre-fill text, so copy a ready message for the visitor to paste.
  const copyMessage = () =>
    navigator.clipboard?.writeText(`Hi James, what can you do for my car? Reg: ${formatReg(reg)}`).catch(() => {});

  return (
    <form
      onSubmit={onSubmit}
      className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-2/90 p-5 shadow-2xl backdrop-blur sm:p-7"
    >
      <span className="speed-stripe absolute inset-x-0 top-0 h-0.5" />
      <p className="eyebrow">Free Car Check</p>
      <label htmlFor="reg" className="display mt-3 block text-2xl">
        What can we do <span className="text-racing">for your car?</span>
      </label>

      {/* UK rear number plate: reflective yellow, black keyline, blue side band with the Union flag */}
      <div className="mt-6 rounded-[10px] bg-[#1a1a1a] p-[3px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)] focus-within:ring-2 focus-within:ring-racing focus-within:ring-offset-2 focus-within:ring-offset-ink-2">
        <div className="flex h-[4.5rem] overflow-hidden rounded-[7px] bg-gradient-to-b from-[#ffe34d] via-[#ffd307] to-[#f2c200] sm:h-20">
          <span aria-hidden className="flex w-12 shrink-0 flex-col items-center justify-center gap-1.5 bg-[#00309a] sm:w-14">
            <svg viewBox="0 0 60 30" className="w-7 rounded-[1px] sm:w-8">
              <clipPath id="plate-flag">
                <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
              </clipPath>
              <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
              <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
              <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#plate-flag)" stroke="#C8102E" strokeWidth="4" />
              <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
              <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
            </svg>
            <span className="font-display text-sm font-extrabold not-italic leading-none text-white">UK</span>
          </span>
          <input
            id="reg"
            value={formatReg(reg)}
            onChange={(e) => setReg(cleanReg(e.target.value))}
            placeholder="YOUR REG"
            aria-label="Vehicle registration"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent px-3 pr-12 text-center font-plate text-[2.6rem] uppercase leading-none tracking-[0.04em] text-[#111] placeholder:text-[#111]/25 focus:outline-none sm:pr-14 sm:text-5xl"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-4 inline-flex h-14 w-full items-center justify-center gap-2 rounded-md bg-racing px-6 font-display font-bold uppercase tracking-wide [font-stretch:112.5%] text-white shadow-[0_10px_30px_-10px_rgba(220,38,38,0.7)] transition-colors hover:bg-racing-hot active:scale-[0.97] disabled:opacity-60"
      >
        {loading ? "Checking…" : "Check my car"}
        {!loading && <ArrowRightIcon className="h-5 w-5" />}
      </button>

      <div aria-live="polite" className="mt-4 text-sm text-silver">
        {message ? (
          <>
            <p>{message}</p>
            <a
              href={business.messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={copyMessage}
              className="mt-3 inline-flex items-center gap-2 font-display font-bold uppercase tracking-wide [font-stretch:112.5%] text-white transition-colors hover:text-racing"
            >
              <MessengerIcon className="h-4 w-4" />
              Ask James about this car
            </a>
          </>
        ) : (
          <p>Enter your reg to see your car&apos;s details and tailor the tune options to it.</p>
        )}
      </div>
    </form>
  );
}
