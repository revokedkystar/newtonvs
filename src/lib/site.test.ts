import assert from "node:assert/strict";
import { test } from "node:test";
import { remapOptions, tuneStages } from "./site.ts";

test("every tune stage that names a remap option points at a real one", () => {
  const known = new Set(remapOptions.map((o) => o.id));
  for (const s of tuneStages) if (s.optionId) assert.ok(known.has(s.optionId), s.name);
});

test("tune meter levels stay within 0–100", () => {
  for (const s of tuneStages) for (const l of s.levels) assert.ok(l >= 0 && l <= 100, s.name);
});
