import { expect, test } from "vitest";
import { parseFormula } from "../src/formula";
import { sample } from "./sample";

test("reads a simple formula", () => {
  expect(parseFormula(sample("simple"))).toBe("mpg ~ wt");
});

test("reads a formula with several variables", () => {
  expect(parseFormula(sample("several-variables"))).toBe("mpg ~ wt + hp + qsec");
});

test("keeps brackets that belong to the formula", () => {
  expect(parseFormula(sample("category"))).toBe("mpg ~ wt + factor(cyl)");
});

test("stops before weights as well as data", () => {
  expect(parseFormula(sample("weighted"))).toBe("mpg ~ wt");
});

test("returns null when the Call part is missing", () => {
  const withoutCall = sample("simple").split("Residuals:")[1];
  expect(parseFormula(withoutCall)).toBeNull();
});

test("joins a long formula that R split over two lines", () => {
  expect(parseFormula(sample("long-formula"))).toBe(
    "fuel_economy_highway ~ engine_displacement + gross_horsepower + rear_axle_ratio + vehicle_weight",
  );
});

test("keeps a comma inside brackets", () => {
  expect(parseFormula(sample("polynomial"))).toBe("mpg ~ poly(wt, 2)");
});

test("reads a formula when no data argument was given", () => {
  const output = "Call:\nlm(formula = mpg ~ wt)\n\nResiduals:\n";
  expect(parseFormula(output)).toBe("mpg ~ wt");
});
