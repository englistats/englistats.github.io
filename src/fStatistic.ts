const F_STATISTIC = /F-statistic:\s*(\S+) on (\d+) and (\d+) DF,\s*p-value:\s*(<)?\s*(\S+)/;

export interface FStatistic {
  value: number;
  /** The first degrees of freedom number, before "and". */
  df1: number;
  /** The second degrees of freedom number, after "and". */
  df2: number;
  pValue: number;
  /** True when R printed "<", so the real p-value is smaller than pValue. */
  pIsBelow: boolean;
}

/** Reads the F-statistic line, or returns null if the output doesn't have one. */
export function parseFStatistic(output: string): FStatistic | null {
  const match = output.match(F_STATISTIC);
  if (match === null) return null;
  return {
    value: Number(match[1]),
    df1: Number(match[2]),
    df2: Number(match[3]),
    pValue: Number(match[5]),
    pIsBelow: match[4] === "<",
  };
}