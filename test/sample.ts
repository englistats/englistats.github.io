import { readFileSync } from "node:fs";

/** Loads one of the R outputs in the samples folder by name. */
export function sample(name: string): string {
  return readFileSync(new URL(`../samples/${name}.txt`, import.meta.url), "utf8");
}
