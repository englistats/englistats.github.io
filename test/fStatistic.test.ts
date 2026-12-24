import { expect, test } from "vitest";
import { parseFStatistic } from "../src/fStatistic";
import { sample } from "./sample";

test("reads every number on the line", () => {
  expect(parseFStatistic(sample("weak-fit"))).toEqual({
    value: 0.2516,
    df1: 1,
    df2: 30,
    pValue: 0.6196,
    pIsBelow: false,
  });
});

test("handles extra spaces and a p-value in scientific notation", () => {
  expect(parseFStatistic(sample("log-predictor"))).toEqual({
    value: 77.3,
    df1: 1,
    df2: 30,
    pValue: 8.387e-10,
    pIsBelow: false,
  });
});

test("returns null when R prints no F-statistic", () => {
  expect(parseFStatistic(sample("intercept-only"))).toBeNull();
});

test("notices when R only says the p-value is below a limit", () => {
  expect(parseFStatistic(sample("category-text"))).toEqual({
    value: 119.3,
    df1: 2,
    df2: 147,
    pValue: 2.2e-16,
    pIsBelow: true,
  });
});
