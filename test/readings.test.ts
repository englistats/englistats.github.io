import { expect, test } from "vitest";
import { parseCoefficients, type Coefficient } from "../src/coefficients";
import { readLogOutcome, readPlain } from "../src/readings";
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
