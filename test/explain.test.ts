import { expect, test } from "vitest";
import { explainRow } from "../src/explain";
import { parseSummary } from "../src/summary";
import { sample } from "./sample";

/** Explains one row of an output, found by its name. */
function explain(output: string, name: string): string {
    const summary = parseSummary(output);
    const row = summary?.coefficients.find((r) => r.name === name);
    if (!summary || !row) throw new Error(`No row called ${name}`);
    return explainRow(row, summary);
}

/** Makes a small output for a formula that isn't in the samples. */
function output(formula: string, names: string[]): string {
    const rows = names.map((name) => `${name}  0.5  0.1  5.0  0.01 *`).join("\n");
    return `Call:\nlm(formula = ${formula}, data = d)\n\nCoefficients:\n  Estimate Std. Error t value Pr(>|t|)\n${rows}\n\n`;
}

test("a number variable", () => {
    expect(explain(sample("simple"), "wt")).toBe(
        "For each additional unit of wt, mpg is 5.3445 units lower on average. This result is an estimate: the true difference could plausibly be as small as 4.2 units or as large as 6.49 units (the 95% confidence interval).",
    );
});

test("a confidence interval in the same units as the sentence before it", () => {
    expect(explain(sample("log-outcome"), "wt")).toContain("as small as 19.8% or as large as 27.6%");
    expect(explain(sample("log-predictor"), "log(hp)")).toContain("as small as 0.0826 units or as large as 0.133 units");
    expect(explain(sample("log-both"), "log(hp)")).toContain("as small as 0.406% or as large as 0.655%");
});

test("a confidence interval that includes 0", () => {
    expect(explain(sample("few-rows"), "speed")).toContain(
        "anywhere from 4.41 units lower to 9.27 units higher, including no difference at all",
    );
});

test("a number variable with a logged outcome", () => {
    expect(explain(sample("log-outcome"), "wt")).toContain("23.8% lower");
});

test("a logged variable", () => {
    expect(explain(sample("log-predictor"), "log(hp)")).toContain("about 0.108 units lower");
});

test("a logged variable with a logged outcome", () => {
    expect(explain(sample("log-both"), "log(hp)")).toContain("about 0.53% lower");
});

test("a category", () => {
    expect(explain(sample("category"), "factor(cyl)6")).toBe(
        "In group 6 of cyl, mpg is 4.2556 units lower on average than in the baseline group, comparing cases with the same wt. The baseline is the group of cyl that has no row in the table. This result is an estimate: the true difference could plausibly be as small as 1.42 units or as large as 7.09 units (the 95% confidence interval).",
    );
});

test("variables with their dataset in front, and as.factor()", () => {
    const [, ...rows] = parseSummary(sample("dataset-names"))!.coefficients.map((c) => c.name);
    expect(rows).toEqual(["wt", "as.factor(cyl)6", "as.factor(cyl)8"]);
    for (const [name, same] of [["wt", "wt"], ["as.factor(cyl)6", "factor(cyl)6"]]) {
        expect(explain(sample("dataset-names"), name)).toBe(explain(sample("category"), same));
    }
});

test("variables from two datasets keep their full names", () => {
    const summary = parseSummary(output("a$y ~ a$x + b$x", ["a$x", "b$x"]));
    expect(summary?.coefficients.map((c) => c.name)).toEqual(["a$x", "b$x"]);
});

test("a category with a logged outcome", () => {
    const logged = output("log(mpg) ~ factor(cyl)", ["(Intercept)", "factor(cyl)6"]);
    expect(explain(logged, "factor(cyl)6")).toContain("In group 6 of cyl, a typical mpg is 64.9% higher");
});

test("an intercept", () => {
    expect(explain(sample("simple"), "(Intercept)")).toContain("often not a realistic case");
    expect(explain(sample("simple"), "(Intercept)")).not.toContain("category");
    expect(explain(sample("category"), "(Intercept)")).toContain("For a category, 0 means its baseline group.");
    expect(explain(sample("intercept-only"), "(Intercept)")).toContain("average of mpg");
});

test("a variable R dropped, which the other rows must not hold fixed", () => {
    expect(explain(sample("redundant-variable"), "wt_doubled")).toContain("R left out wt_doubled");
    expect(explain(sample("redundant-variable"), "wt")).not.toContain("comparing");
});

test("rows that can't be read alone", () => {
    for (const name of ["wt", "hp", "wt:hp"]) {
        expect(explain(sample("interaction"), name)).toContain("can't be read on its own");
    }
    expect(explain(sample("polynomial"), "poly(wt, 2)1")).toContain("can't be read on its own");
    const curve = output("mpg ~ wt + I(wt^2)", ["(Intercept)", "wt", "I(wt^2)"]);
    expect(explain(curve, "wt")).toContain("can't be read on its own");
});

test("says so when it doesn't know how to read a row", () => {
    const root = output("sqrt(mpg) ~ wt", ["(Intercept)", "wt"]);
    expect(explain(root, "wt")).toBe("EngliStats can't explain wt yet.");
    const noBaseline = output("mpg ~ 0 + factor(cyl)", ["factor(cyl)4", "factor(cyl)6"]);
    expect(explain(noBaseline, "factor(cyl)4")).toContain("can't explain");
    const ordered = output("y ~ size", ["(Intercept)", "size.L"]);
    expect(explain(ordered, "size.L")).toContain("can't explain");
});

test("still works when the formula is missing", () => {
    const noFormula = sample("simple").split("Residuals:")[1];
    expect(explain(noFormula, "(Intercept)")).toContain("the outcome it predicts");
    expect(explain(noFormula, "wt")).toContain("can't explain");
});

test("a real course project: GDP per capita and urbanization", () => {
    expect(explain(sample("gdp"), "urbanization_pct")).toBe(
        "For each additional unit of urbanization_pct, gdp is 87.51 units higher on average. This result is an estimate: the true difference could plausibly be as small as 37 units or as large as 138 units (the 95% confidence interval).",
    );
});
