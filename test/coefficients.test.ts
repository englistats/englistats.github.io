import { expect, test } from "vitest";
import { parseCoefficients } from "../src/coefficients";
import { sample } from "./sample";

test("reads every column of a row", () => {
    expect(parseCoefficients(sample("simple"))[1]).toEqual({
        name: "wt",
        estimate: -5.3445,
        stdError: 0.5591,
        tValue: -9.559,
        pValue: 1.29e-10,
        pIsBelow: false,
    });
});

test("reads every row and stops at the end of the table", () => {
    const names = parseCoefficients(sample("category")).map((row) => row.name);
    expect(names).toEqual(["(Intercept)", "wt", "factor(cyl)6", "factor(cyl)8"]);
});

test("reads p-values below a limit, with or without a space after <", () => {
    const withSpace = parseCoefficients(sample("simple"))[0];
    const withoutSpace = parseCoefficients(sample("intercept-only"))[0];
    expect(withSpace).toMatchObject({ pValue: 2e-16, pIsBelow: true });
    expect(withoutSpace).toMatchObject({ pValue: 2e-16, pIsBelow: true });
});

test("reads a table with no stars", () => {
    expect(parseCoefficients(sample("few-rows"))[1]).toMatchObject({ name: "speed", pValue: 0.341 });
});

test("keeps spaces inside a name", () => {
    expect(parseCoefficients(sample("polynomial"))[1]).toMatchObject({
        name: "poly(wt, 2)1",
        estimate: -29.1157,
    });
});

test("keeps a variable R dropped, with NaN for its numbers", () => {
    expect(parseCoefficients(sample("redundant-variable"))[2]).toMatchObject({
        name: "wt_doubled",
        estimate: NaN,
        pValue: NaN,
    });
});

test("returns an empty list when there is no table", () => {
    expect(parseCoefficients("Call:\nlm(formula = mpg ~ wt)\n")).toEqual([]);
});
