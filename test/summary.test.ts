import { expect, test } from "vitest";
import { parseSummary } from "../src/summary";
import { sample } from "./sample";

test("reads every part of the output", () => {
    const summary = parseSummary(sample("missing-values"));
    expect(summary).toMatchObject({
        formula: "Ozone ~ Wind",
        weighted: false,
        residualError: { value: 26.47, df: 114 },
        rSquared: { multiple: 0.3619, adjusted: 0.3563 },
        fStatistic: { value: 64.64, df1: 1, df2: 114, pValue: 9.272e-13, pIsBelow: false },
        droppedRows: 37,
    });
    expect(summary?.coefficients.map((row) => row.name)).toEqual(["(Intercept)", "Wind"]);
});

test("notices when the model used weights", () => {
    expect(parseSummary(sample("weighted"))?.weighted).toBe(true);
});

test("still works when R leaves lines out", () => {
    expect(parseSummary(sample("intercept-only"))).toMatchObject({
        formula: "mpg ~ 1",
        rSquared: null,
        fStatistic: null,
        droppedRows: 0,
    });
});

test("returns null for text that isn't regression output", () => {
    expect(parseSummary("Hello, this is my homework.")).toBeNull();
});
