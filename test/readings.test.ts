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
        "For each additional unit of wt, mpg is 5.3445 units lower on average.",
    );
});

test("plain: a positive estimate means higher, and other variables are named", () => {
    expect(readPlain(row("several-variables", "qsec"), "mpg", ["wt", "hp"])).toBe(
        "For each additional unit of qsec, mpg is 0.51083 units higher on average, comparing cases with the same wt and hp.",
    );
});

test("three or more other variables are written as a list", () => {
    expect(readPlain(row("simple", "wt"), "mpg", ["hp", "qsec", "drat"])).toContain("the same hp, qsec and drat.");
});

test("logged outcome: gives a percentage", () => {
    expect(readLogOutcome(row("log-outcome", "wt"), "mpg", [])).toBe(
        "For each additional unit of wt, a typical mpg is 23.8% lower.",
    );
});

test("logged outcome: a positive estimate means higher, and other variables are named", () => {
    const positive = { ...row("log-outcome", "wt"), estimate: 0.5 };
    expect(readLogOutcome(positive, "mpg", ["hp"])).toBe(
        "For each additional unit of wt, a typical mpg is 64.9% higher, comparing cases with the same hp.",
    );
});

test("logged predictor: a 1% rise gives a change in units", () => {
    expect(readLogPredictor(row("log-predictor", "log(hp)"), "mpg", [])).toBe(
        "For each 1% increase in hp, mpg is about 0.108 units lower on average.",
    );
});

test("both logged: a 1% rise gives a percentage", () => {
    expect(readLogBoth(row("log-both", "log(hp)"), "mpg", ["wt"])).toBe(
        "For each 1% increase in hp, a typical mpg is about 0.53% lower, comparing cases with the same wt.",
    );
});

test("category: compares a group with the baseline", () => {
    expect(readCategory(row("category", "factor(cyl)6"), "factor(cyl)", "mpg", ["wt"])).toBe(
        "In group 6 of cyl, mpg is 4.2556 units lower on average than in the baseline group, comparing cases with the same wt. The baseline is the group of cyl that has no row in the table.",
    );
});

test("category: works when the variable is text, without factor()", () => {
    expect(readCategory(row("category-text", "Speciesvirginica"), "Species", "Sepal.Length", [])).toBe(
        "In group virginica of Species, Sepal.Length is 1.582 units higher on average than in the baseline group. The baseline is the group of Species that has no row in the table.",
    );
});

test("category with a logged outcome: gives a percentage", () => {
    const logged = { ...row("category", "factor(cyl)6"), estimate: -0.2 };
    expect(readCategoryLogOutcome(logged, "factor(cyl)", "mpg", [])).toBe(
        "In group 6 of cyl, a typical mpg is 18.1% lower than in the baseline group. The baseline is the group of cyl that has no row in the table.",
    );
});
