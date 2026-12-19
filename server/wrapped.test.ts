import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, test } from "node:test";
import { buildDemoWrapped, classifyChronotype, computeLongestStreak, pickArchetype } from "./wrapped.js";

const DATA_DIR = join(import.meta.dirname, "..", "data", "brains");

describe("wrapped helpers", () => {
  test("computeLongestStreak counts consecutive UTC days and ignores duplicates", () => {
    assert.equal(computeLongestStreak([]), 0);
    assert.equal(computeLongestStreak(["2026-10-15"]), 1);
    assert.equal(computeLongestStreak(["2026-10-15", "2026-10-15", "2026-10-16", "2026-10-17", "2026-10-20", "2026-10-21"]), 3);
  });

  test("classifyChronotype maps hours into distinct archetypes", () => {
    assert.equal(classifyChronotype(23, 20).label, "Midnight Founder");
    assert.equal(classifyChronotype(6, 20).label, "Dawn Operator");
    assert.equal(classifyChronotype(14, 20).label, "Midday Tactician");
    assert.equal(classifyChronotype(14, 0).label, "Quiet Hours");
  });

  test("pickArchetype selects the right persona for usage patterns", () => {
    assert.equal(
      pickArchetype({
        totalCalls: 0,
        distinctBrains: 2,
        topBrainShare: 0,
        roundtableCalls: 0,
        peakHour: 12,
        categories: new Map(),
        topTheme: null,
      }).id,
      "collector",
    );

    assert.equal(
      pickArchetype({
        totalCalls: 40,
        distinctBrains: 2,
        topBrainShare: 0.72,
        roundtableCalls: 0,
        peakHour: 15,
        categories: new Map([["ceos", 40]]),
        topTheme: "Product & taste",
      }).id,
      "disciple",
    );

    assert.equal(
      pickArchetype({
        totalCalls: 30,
        distinctBrains: 6,
        topBrainShare: 0.25,
        roundtableCalls: 12,
        peakHour: 14,
        categories: new Map([["ceos", 20]]),
        topTheme: "Pricing & packaging",
      }).id,
      "chair",
    );

    assert.equal(
      pickArchetype({
        totalCalls: 50,
        distinctBrains: 7,
        topBrainShare: 0.3,
        roundtableCalls: 2,
        peakHour: 23,
        categories: new Map([["thinkers", 20]]),
        topTheme: "Mindset & leverage",
      }).id,
      "polymath",
    );
  });

  test("buildDemoWrapped produces a complete payload backed by real brains", async () => {
    const demo = await buildDemoWrapped(DATA_DIR);
    assert.equal(demo.isDemo, true);
    assert.equal(demo.year, 2026);
    assert.ok(demo.topBrains.length >= 3);
    assert.ok(demo.heroBrain);
    assert.ok(demo.totals.calls > 0);
    assert.equal(demo.hourlyActivity.length, 24);
    assert.ok(demo.brainpower.totalSources > 0);
    assert.ok(demo.archetype.title.length > 0);
  });
});
