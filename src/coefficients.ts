// Matches one row of the table, such as:
//   factor(cyl)6  -4.2556     1.3861  -3.070 0.004718 **
//
//   ^(.+?)     the name, which can have spaces in it, as in "poly(wt, 2)1"
//   (<)?\s*    the "<" R prints when a p-value is too small to show
//   [*.\s]*$   the stars, if there are any, up to the end of the line
const ROW = /^(.+?)\s+(\S+)\s+(\S+)\s+(\S+)\s+(<)?\s*(\S+)[*.\s]*$/;

export interface Coefficient {
    name: string;
    estimate: number;
    stdError: number;
    tValue: number;
    pValue: number;
    /** True when R printed "<", so the real p-value is smaller than pValue. */
    pIsBelow: boolean;
}

/**
 * Reads the coefficient table, one entry per row. A variable that R dropped
 * has NaN for its numbers. Returns an empty list if there is no table.
 */
export function parseCoefficients(output: string): Coefficient[] {
    const rows: Coefficient[] = [];
    let inTable = false;

    for (const line of output.split("\n")) {
        if (line.includes("Estimate Std. Error")) {
            inTable = true;
            continue;
        }
        if (!inTable) continue;
        if (line.trim() === "" || line.startsWith("---")) break;

        const match = line.match(ROW);
        if (match === null) continue;

        rows.push({
            name: match[1],
            estimate: Number(match[2]),
            stdError: Number(match[3]),
            tValue: Number(match[4]),
            pValue: Number(match[6]),
            pIsBelow: match[5] === "<",
        });
    }
    return rows;
}