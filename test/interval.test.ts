import { expect, test } from "vitest";
import { confidenceInterval } from "../src/interval";
import { parseSummary } from "../src/summary";
import { tCritical } from "../src/tDistribution";
import { sample } from "./sample";

/** Works out the interval for one row of a sample, found by its name. */
function interval(sampleName: string, name: string) {
    const summary = parseSummary(sample(sampleName));
    const row = summary?.coefficients.find((c) => c.name === name);
    if (!summary || !row) throw new Error(`No row called ${name}`);
    return confidenceInterval(row, summary);
}

test("the number of standard errors matches R's qt(0.975, df)", () => {
    expect(tCritical(1)).toBeCloseTo(12.7062, 4);
    expect(tCritical(2)).toBeCloseTo(4.302653, 5);
    expect(tCritical(3)).toBeCloseTo(3.182446, 5);
    expect(tCritical(30)).toBeCloseTo(2.042272, 5);
    expect(tCritical(52)).toBeCloseTo(2.006647, 5);
    expect(tCritical(1_000_000)).toBeCloseTo(1.96, 3);
});

test("a 95% interval matches R's confint()", () => {
    const found = interval("simple", "wt");
    expect(found?.low).toBeCloseTo(-6.4863, 3);
    expect(found?.high).toBeCloseTo(-4.2026, 3);
});

test("the interval for the GDP example", () => {
    const found = interval("gdp", "urbanization_pct");
    expect(found?.low).toBeCloseTo(36.96, 1);
    expect(found?.high).toBeCloseTo(138.06, 1);
});

test("an interval that includes 0 when the result isn't significant", () => {
    const found = interval("few-rows", "speed");
    expect(found?.low).toBeLessThan(0);
    expect(found?.high).toBeGreaterThan(0);
});

test("no interval for a variable R dropped", () => {
    expect(interval("redundant-variable", "wt_doubled")).toBeNull();
});
