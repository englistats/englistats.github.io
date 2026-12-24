import { expect, test } from "vitest";
import { parseRSquared } from "../src/rSquared";
import { sample } from "./sample";

test("reads both values", () => {
  expect(parseRSquared(sample("simple"))).toEqual({ multiple: 0.7528, adjusted: 0.7446 });
});

test("handles the extra spaces R adds to line numbers up", () => {
  expect(parseRSquared(sample("category"))).toEqual({ multiple: 0.8374, adjusted: 0.82 });
});

test("handles a negative adjusted R-squared", () => {
  expect(parseRSquared(sample("weak-fit"))).toEqual({ multiple: 0.008318, adjusted: -0.02474 });
});

test("returns null when R prints no R-squared", () => {
  expect(parseRSquared(sample("intercept-only"))).toBeNull();
});
