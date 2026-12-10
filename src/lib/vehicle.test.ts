import assert from "node:assert/strict";
import { test } from "node:test";
import { tuneExtras, tuneStages } from "./site.ts";
import { cleanReg, describeVehicle, formatReg, tuneFit } from "./vehicle.ts";

test("formatReg spaces current-format plates only", () => {
  assert.equal(formatReg("AB12CDE"), "AB12 CDE");
  assert.equal(formatReg("AB12C"), "AB12 C"); // while typing
  assert.equal(formatReg("AB1"), "AB1");
  assert.equal(formatReg("A123BCD"), "A123BCD"); // older format left as typed
});

test("cleanReg strips spaces and symbols, uppercases, caps length", () => {
  assert.equal(cleanReg(" ab12 cde "), "AB12CDE");
  assert.equal(cleanReg("ab-12.cde-xyz"), "AB12CDE");
});

test("describeVehicle skips missing fields", () => {
  assert.equal(describeVehicle({ reg: "X", make: "FORD", fuelType: "PETROL", engineCapacity: 999 }), "FORD · petrol · 999cc");
});

test("no vehicle: everything available", () => {
  assert.deepEqual(tuneFit(null), { blocked: {}, check: {}, hiddenExtras: [], askTurbo: false });
});

test("diesel car: all stages, no pops & bangs, no van speed limiter", () => {
  const fit = tuneFit({ reg: "X", fuelType: "DIESEL", yearOfManufacture: 2018, typeApproval: "M1" });
  assert.deepEqual(fit.blocked, {});
  assert.deepEqual(fit.check, {});
  assert.ok(fit.hiddenExtras.includes("pops") && fit.hiddenExtras.includes("limiter"));
  assert.equal(fit.askTurbo, false);
});

test("diesel van keeps the speed limiter", () => {
  assert.ok(!tuneFit({ reg: "X", fuelType: "DIESEL", typeApproval: "N1" }).hiddenExtras.includes("limiter"));
});

test("petrol asks about the turbo; non-turbo blocks stage 1 and 2 but keeps the extras", () => {
  const car = { reg: "X", fuelType: "PETROL", yearOfManufacture: 2012 };
  assert.equal(tuneFit(car).askTurbo, true);
  assert.deepEqual(tuneFit(car, "yes").blocked, {});
  const na = tuneFit(car, "no");
  assert.deepEqual(Object.keys(na.blocked).sort(), ["stage-1", "stage-2"]);
  assert.ok(na.check.eco && na.check["stage-3"]);
  assert.ok(!na.hiddenExtras.includes("pops"));
});

test("electric blocks every power stage and most extras", () => {
  const fit = tuneFit({ reg: "X", fuelType: "ELECTRICITY" });
  assert.deepEqual(Object.keys(fit.blocked).sort(), ["eco", "stage-1", "stage-2", "stage-3"]);
  assert.ok(fit.note);
});

test("hybrid, pre-2000 and unknown fuels mark every power stage as check", () => {
  for (const v of [
    { reg: "X", fuelType: "HYBRID ELECTRIC" },
    { reg: "X", fuelType: "PETROL", yearOfManufacture: 1995 },
    { reg: "X", fuelType: "LPG" },
  ]) {
    assert.deepEqual(Object.keys(tuneFit(v).check).sort(), ["eco", "stage-1", "stage-2", "stage-3"], v.fuelType);
  }
});

test("every id tuneFit uses exists in tuneStages / tuneExtras", () => {
  const stages = new Set(tuneStages.map((s) => s.id));
  const extras = new Set(tuneExtras.map((e) => e.id));
  for (const fuelType of ["DIESEL", "PETROL", "ELECTRICITY", "HYBRID ELECTRIC", "LPG"]) {
    for (const turbo of ["yes", "no", "unsure"] as const) {
      const fit = tuneFit({ reg: "X", fuelType, typeApproval: "N1" }, turbo);
      for (const id of [...Object.keys(fit.blocked), ...Object.keys(fit.check)]) assert.ok(stages.has(id), id);
      for (const id of fit.hiddenExtras) assert.ok(extras.has(id), id);
    }
  }
});
