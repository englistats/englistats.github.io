import { expect, test } from "vitest";
import { parseDroppedRows } from "../src/droppedRows";
import { sample } from "./sample";

test("reads the number of dropped rows", () => {
  expect(parseDroppedRows(sample("missing-values"))).toBe(37);
});

test("returns 0 when R dropped nothing", () => {
  expect(parseDroppedRows(sample("simple"))).toBe(0);
});

test("reads a single dropped row, where R writes observation without an s", () => {
  expect(parseDroppedRows("  (1 observation deleted due to missingness)\n")).toBe(1);
});
