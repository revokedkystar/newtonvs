/** Vehicle details returned by the DVLA Vehicle Enquiry API (only the fields we use). */
export interface Vehicle {
  reg: string;
  make?: string;
  colour?: string;
  fuelType?: string;
  engineCapacity?: number;
  yearOfManufacture?: number;
  /** "M1" = car, "N1"/"N2"/… = van or goods vehicle. */
  typeApproval?: string;
}

/** Uppercase, letters and digits only, max 7 (the longest current UK format). */
export const cleanReg = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);

/**
 * Which remap options (ids from `remapOptions` in site.ts) usually suit this vehicle.
 * Rough rules from fuel type, age and body type only: DVLA data has no model or power output,
 * so James always confirms before any work.
 */
export function suggestRemaps(v: Vehicle): { ids: string[]; note?: string } {
  const fuel = (v.fuelType ?? "").toUpperCase();

  if (fuel.includes("HYBRID")) {
    return { ids: ["coding", "health-check"], note: "Hybrids vary a lot, so James will check what's possible for yours." };
  }
  if (fuel.includes("ELECTRIC")) {
    return { ids: ["coding"], note: "Electric cars can't be remapped for power, but feature coding may be possible." };
  }
  if (v.yearOfManufacture !== undefined && v.yearOfManufacture < 2000) {
    return { ids: ["health-check"], note: "Many pre-2000 engines can't be remapped, so James will check yours first." };
  }

  const ids =
    fuel === "DIESEL" ? ["stage-1", "eco", "stage-2"] : fuel === "PETROL" ? ["stage-1", "stage-2"] : [];
  if (ids.length === 0) {
    return { ids: ["health-check"], note: "Send James your reg and he'll tell you what's possible." };
  }
  if (v.typeApproval?.startsWith("N")) ids.push("limiter");
  ids.push("coding", "health-check");
  return { ids };
}
