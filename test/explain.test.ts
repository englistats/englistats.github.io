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
        "Each extra unit of wt goes with mpg being 5.3445 units lower on average.",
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
        "Compared with the baseline group of cyl, group 6 goes with mpg being 4.2556 units lower on average, holding wt fixed.",
    );
});

test("a category with a logged outcome", () => {
    const logged = output("log(mpg) ~ factor(cyl)", ["(Intercept)", "factor(cyl)6"]);
    expect(explain(logged, "factor(cyl)6")).toContain("group 6 goes with a typical mpg that is 64.9% higher");
});

test("an intercept", () => {
    expect(explain(sample("simple"), "(Intercept)")).toContain("often not a realistic case");
    expect(explain(sample("intercept-only"), "(Intercept)")).toContain("average of mpg");
});

test("a variable R dropped, which the other rows must not hold fixed", () => {
    expect(explain(sample("redundant-variable"), "wt_doubled")).toContain("R left out wt_doubled");
    expect(explain(sample("redundant-variable"), "wt")).not.toContain("holding");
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
    expect(explain(noFormula, "(Intercept)")).toContain("predicted outcome");
    expect(explain(noFormula, "wt")).toContain("can't explain");
});

test("a real course project: GDP per capita and urbanization", () => {
    expect(explain(sample("gdp"), "urbanization_pct")).toBe(
        "Each extra unit of urbanization_pct goes with gdp being 87.51 units higher on average.",
    );
});
