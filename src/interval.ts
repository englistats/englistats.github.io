import type { Coefficient } from "./coefficients";
import type { Summary } from "./summary";
import { tCritical } from "./tDistribution";

export interface Interval {
    low: number;
    high: number;
}

/**
 * Works out the 95% confidence interval for one row: the range of values for
 * the true number that fit the data reasonably well. Returns null when the
 * output doesn't have the numbers it needs.
 */
export function confidenceInterval(row: Coefficient, summary: Summary): Interval | null {
    if (summary.residualError === null || Number.isNaN(row.stdError)) return null;

    // How many standard errors to go either side of the estimate, usually about 2.
    const steps = tCritical(summary.residualError.df);

    const margin = steps * row.stdError;

    return { low: row.estimate - margin, high: row.estimate + margin };
}
