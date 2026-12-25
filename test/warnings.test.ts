import { expect, test } from "vitest";
import { parseSummary } from "../src/summary";
import { findWarnings, warnDroppedRows, warnWeakFit } from "../src/warnings";
import { sample } from "./sample";

/** Reads a sample, with some of its values replaced if needed. */
function read(name: string, changes = {}) {
    const summary = parseSummary(sample(name));
    if (summary === null) throw new Error(`Can't read ${name}`);
    return { ...summary, ...changes };
}

test("rows left out because of missing values", () => {
    expect(warnDroppedRows(read("missing-values"))).toContain("R left out 37 rows");
    expect(warnDroppedRows(read("missing-values", { droppedRows: 1 }))).toContain("R left out 1 row with");
    expect(warnDroppedRows(read("simple"))).toBeNull();
});

test("a significant model that explains little", () => {
    expect(warnWeakFit(read("gdp"))).toContain("explains only about 19% of the variation");
});

test("no weak-fit warning when the model isn't significant", () => {
    expect(warnWeakFit(read("weak-fit"))).toBeNull();
});

test("no weak-fit warning when the model explains a lot", () => {
    expect(warnWeakFit(read("simple"))).toBeNull();
});

test("no weak-fit warning when R-squared can't be read the usual way", () => {
    const rSquared = { multiple: 0.1, adjusted: 0.1 };
    expect(warnWeakFit(read("no-intercept", { rSquared }))).toBeNull();
    expect(warnWeakFit(read("intercept-only"))).toBeNull();
});

test("collects only the warnings that apply", () => {
    expect(findWarnings(read("gdp"))).toHaveLength(1);
    expect(findWarnings(read("missing-values"))).toHaveLength(1);
    expect(findWarnings(read("simple"))).toEqual([]);
});
