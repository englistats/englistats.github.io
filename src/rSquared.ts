export interface RSquared {
  multiple: number;
  adjusted: number;
}

// Matches a line such as:
//   Multiple R-squared:  0.8374,	Adjusted R-squared:   0.82
//
//   \s*   any amount of spacing, because R pads numbers to line them up
//   (…)   a group: the part of the match to keep
//   \S+   one or more characters that aren't spaces, so -0.02 and 7.2e-05 both fit
//   [^,\s]+  the same, but stopping before the comma
const R_SQUARED_LINE = /Multiple R-squared:\s*([^,\s]+),\s*Adjusted R-squared:\s*(\S+)/;

/** Reads both R-squared values, or returns null if the output has no R-squared line. */
export function parseRSquared(output: string): RSquared | null {
  const match = output.match(R_SQUARED_LINE);
  if (match === null) return null;

  // match[0] is the whole match, so the two groups are at 1 and 2.
  return { multiple: Number(match[1]), adjusted: Number(match[2]) };
}
