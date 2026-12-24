/**
 * Reads how many rows R left out because they had missing values.
 * R only prints that line when it drops something, so no line means 0.
 */

const DROPPED_ROWS = /\((\d+) observations? deleted due to missingness\)/;

export function parseDroppedRows(output: string): number {
  const match = output.match(DROPPED_ROWS);
  if (match === null) return 0;
  return Number(match[1]);
}
