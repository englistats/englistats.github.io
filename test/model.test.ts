import { expect, test } from "vitest";
import { explainModel, readFStatistic, readRSquared, readTypicalError } from "../src/model";
import { parseSummary } from "../src/summary";
import { sample } from "./sample";

/** Reads a sample, which must have a coefficient table. */
function read(name: string) {
    const summary = parseSummary(sample(name));
    if (summary === null) throw new Error(`Can't read ${name}`);
    return summary;
}

test("R-squared as a percentage", () => {
    expect(readRSquared(read("gdp"))).toBe(
        "R-squared is 0.1884, so the model accounts for about 19% of the differences in gdp.",
    );
    expect(readRSquared(read("weak-fit"))).toContain("about 0.83% of the differences in qsec");
});

test("a small F-statistic p-value", () => {
    expect(readFStatistic(read("gdp"))).toBe(
        "The F-statistic tests the whole model at once. Its p-value is 0.001042, so a result like this would be unlikely if none of the variables were related to gdp.",
    );
    expect(readFStatistic(read("simple"))).toContain("Its p-value is below 0.001");
});

test("a large F-statistic p-value", () => {
    expect(readFStatistic(read("weak-fit"))).toContain(
        "Its p-value is 0.6196, so a result like this wouldn't be unusual even if none of the variables were related to qsec.",
    );
});

test("the typical error, only when it's in the outcome's own units", () => {
    expect(readTypicalError(read("gdp"))).toContain("gdp are typically off by about 3403 units");
    expect(readTypicalError(read("log-outcome"))).toBeNull();
    expect(readTypicalError(read("weighted"))).toBeNull();
});

test("models without an intercept or without variables", () => {
    expect(readRSquared(read("no-intercept"))).toContain("can't be read in the usual way");
    expect(readFStatistic(read("no-intercept"))).toBeNull();
    expect(explainModel(read("intercept-only"))).toHaveLength(1);
});

test("all the parts together", () => {
    expect(explainModel(read("gdp"))).toHaveLength(3);
});
