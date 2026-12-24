/**
 * Reads the model formula from the "Call:" part of the output, such as
 * "mpg ~ wt + factor(cyl)". Returns null if there is no formula to read.
 */

const FORMULA = /lm\(formula = ([\s\S]+)/;

export function parseFormula(output: string): string | null {
  const match = output.match(FORMULA);
  if (match === null) return null;
  const text = match[1];
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === "(") depth++;
    if (char === ")" && depth === 0) return text.slice(0, i).replace(/\s+/g, " ");
    if (char === ")") depth--;
    if (char === "," && depth === 0) return text.slice(0, i).replace(/\s+/g, " ");
  }
  return null;
}
