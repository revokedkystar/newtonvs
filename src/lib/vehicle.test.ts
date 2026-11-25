import assert from "node:assert/strict";
import { test } from "node:test";
import { remapOptions } from "./site.ts";
import { cleanReg, suggestRemaps } from "./vehicle.ts";

test("cleanReg strips spaces and symbols, uppercases, caps length", () => {
  assert.equal(cleanReg(" ab12 cde "), "AB12CDE");
  assert.equal(cleanReg("ab-12.cde-xyz"), "AB12CDE");
});

test("diesel car gets stage 1, eco and stage 2, but no speed limiter", () => {
  const { ids, note } = suggestRemaps({ reg: "X", fuelType: "DIESEL", yearOfManufacture: 2018, typeApproval: "M1" });
  assert.deepEqual(ids, ["stage-1", "eco", "stage-2", "coding", "health-check"]);
  assert.equal(note, undefined);
});

test("diesel van also gets the speed limiter", () => {
  assert.ok(suggestRemaps({ reg: "X", fuelType: "DIESEL", typeApproval: "N1" }).ids.includes("limiter"));
});

test("petrol car gets no economy remap", () => {
  assert.ok(!suggestRemaps({ reg: "X", fuelType: "PETROL" }).ids.includes("eco"));
});

test("electric, hybrid, old and unknown vehicles get no power remap and a note", () => {
  for (const v of [
    { reg: "X", fuelType: "ELECTRICITY" },
    { reg: "X", fuelType: "HYBRID ELECTRIC" },
    { reg: "X", fuelType: "PETROL", yearOfManufacture: 1995 },
    { reg: "X" },
  ]) {
    const { ids, note } = suggestRemaps(v);
    assert.ok(!ids.includes("stage-1"), v.fuelType);
    assert.ok(note);
  }
});

test("every suggested id exists in remapOptions", () => {
  const known = new Set(remapOptions.map((o) => o.id));
  for (const fuelType of ["DIESEL", "PETROL", "ELECTRICITY", "HYBRID ELECTRIC", "LPG"]) {
    for (const id of suggestRemaps({ reg: "X", fuelType, typeApproval: "N1" }).ids) assert.ok(known.has(id), id);
  }
});
