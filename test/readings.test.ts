import { expect, test } from "vitest";
import { parseCoefficients, type Coefficient } from "../src/coefficients";
import {
    readCategory,
    readCategoryLogOutcome,
    readLogBoth,
    readLogOutcome,
    readLogPredictor,
    readPlain,
} from "../src/readings";
import { sample } from "./sample";

/** Finds one row of a sample's coefficient table by name. */
function row(sampleName: string, name: string): Coefficient {
    const found = parseCoefficients(sample(sampleName)).find((r) => r.name === name);
    if (found === undefined) throw new Error(`No row called ${name} in ${sampleName}`);
    return found;
}

test("plain: a negative estimate means lower", () => {
    expect(readPlain(row("simple", "wt"), "mpg", [])).toBe(
        "Each extra unit of wt goes with mpg being 5.3445 units lower on average.",
    );
});

test("plain: a positive estimate means higher, and other variables are named", () => {
    expect(readPlain(row("several-variables", "qsec"), "mpg", ["wt", "hp"])).toBe(
        "Each extra unit of qsec goes with mpg being 0.51083 units higher on average, holding wt and hp fixed.",
    );
});

test("logged outcome: gives a percentage", () => {
    expect(readLogOutcome(row("log-outcome", "wt"), "mpg", [])).toBe(
        "Each extra unit of wt goes with a typical mpg that is 23.8% lower.",
    );
});

test("logged outcome: a positive estimate means higher, and other variables are named", () => {
    const positive = { ...row("log-outcome", "wt"), estimate: 0.5 };
    expect(readLogOutcome(positive, "mpg", ["hp"])).toBe(
        "Each extra unit of wt goes with a typical mpg that is 64.9% higher, holding hp fixed.",
    );
});

test("logged predictor: a 1% rise gives a change in units", () => {
    expect(readLogPredictor(row("log-predictor", "log(hp)"), "mpg", [])).toBe(
        "A 1% rise in hp goes with mpg being about 0.108 units lower on average.",
    );
});

test("both logged: a 1% rise gives a percentage", () => {
    expect(readLogBoth(row("log-both", "log(hp)"), "mpg", ["wt"])).toBe(
        "A 1% rise in hp goes with a typical mpg that is about 0.53% lower, holding wt fixed.",
    );
});

test("category: compares a group with the baseline", () => {
    expect(readCategory(row("category", "factor(cyl)6"), "factor(cyl)", "mpg", ["wt"])).toBe(
        "Compared with the baseline group of cyl, group 6 goes with mpg being 4.2556 units lower on average, holding wt fixed.",
    );
});

test("category: works when the variable is text, without factor()", () => {
    expect(readCategory(row("category-text", "Speciesvirginica"), "Species", "Sepal.Length", [])).toBe(
        "Compared with the baseline group of Species, group virginica goes with Sepal.Length being 1.582 units higher on average.",
    );
});

test("category with a logged outcome: gives a percentage", () => {
    const logged = { ...row("category", "factor(cyl)6"), estimate: -0.2 };
    expect(readCategoryLogOutcome(logged, "factor(cyl)", "mpg", [])).toBe(
        "Compared with the baseline group of cyl, group 6 goes with a typical mpg that is 18.1% lower.",
    );
});
