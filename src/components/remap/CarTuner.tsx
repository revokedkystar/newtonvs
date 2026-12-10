"use client";

import { useState, type ReactNode } from "react";
import { tuneFit, type Turbo, type Vehicle } from "@/lib/vehicle";
import { PlateLookup } from "./PlateLookup";
import { TuneBuilder } from "./TuneBuilder";
import { VehicleInfo } from "./VehicleInfo";

/** Remap hero: intro + reg checker + vehicle card on the left, tune builder on the right, sharing the looked-up car. */
export function CarTuner({ children }: { children: ReactNode }) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [turbo, setTurbo] = useState<Turbo>("unsure");
  const fit = tuneFit(vehicle, turbo);

  const onVehicle = (v: Vehicle | null) => {
    setVehicle(v);
    setTurbo("unsure");
  };

  return (
    <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[1.2fr_1fr] lg:px-8 lg:pb-24">
      <div>
        {children}
        <div className="mt-10 space-y-6">
          <PlateLookup onVehicle={onVehicle} />
          {vehicle && <VehicleInfo vehicle={vehicle} askTurbo={fit.askTurbo} turbo={turbo} onTurbo={setTurbo} />}
        </div>
      </div>
      <TuneBuilder vehicle={vehicle} fit={fit} />
    </div>
  );
}
