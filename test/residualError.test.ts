import { expect, test } from "vitest";
import { parseResidualError } from "../src/residualError";
import { sample } from "./sample";

test("reads the residual standard error and its degrees of freedom", () => {
    expect(parseResidualError(sample("simple"))).toEqual({ value: 3.046, df: 30 });
});

test("returns null when the line is missing", () => {
    expect(parseResidualError("Call:\nlm(formula = mpg ~ wt)\n")).toBeNull();
});