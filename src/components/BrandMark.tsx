import { business } from "@/lib/site";

/**
 * Text lockup that mirrors the logo: chrome-white extended italic "NEWTON",
 * a slanted red "VEHICLE SOLUTIONS" bar, and tracked "MOBILE MECHANIC".
 */
export function BrandMark() {
  return (
    <span className="inline-flex flex-col items-stretch leading-none">
      <span className="display bg-gradient-to-b from-white via-white to-[#b5b5b5] bg-clip-text pr-1 text-[1.35rem] text-transparent sm:text-[1.55rem]">
        Newton
      </span>
      <span className="brand-caps mt-0.5 -skew-x-12 bg-racing px-1 py-[2px] text-center text-[0.47rem] font-extrabold tracking-[0.05em] text-ink sm:text-[0.53rem]">
        Vehicle Solutions
      </span>
      <span className="brand-caps mt-1 text-center text-[0.42rem] font-medium tracking-[0.38em] text-white/80 sm:text-[0.46rem]">
        {business.tagline}
      </span>
    </span>
  );
}
