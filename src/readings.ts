import type { Coefficient } from "./coefficients";

/** "higher" for a positive number, "lower" for a negative one. */
function direction(change: number): string {
    return change < 0 ? "lower" : "higher";
}

/** Rounds to 3 meaningful digits, so 23.797 becomes 23.8 and 0.04123 becomes 0.0412. */
function round(value: number): number {
    return Number(value.toPrecision(3));
}

/** Ends a sentence by naming the other variables in the model, if there are any. */
function holding(others: string[]): string {
    if (others.length === 0) return ".";
    return `, holding ${others.join(" and ")} fixed.`;
}

/**
 * Explains a number variable when neither side is logged, as in mpg ~ wt.
 * The estimate is the change in the outcome for one more unit of the variable.
 */
export function readPlain(row: Coefficient, outcome: string, others: string[]): string {
    const size = Math.abs(row.estimate);
    return `Each extra unit of ${row.name} goes with ${outcome} being ${size} units ${direction(row.estimate)} on average${holding(others)}`;
}

/**
 * Explains a number variable when the outcome is logged, as in log(mpg) ~ wt.
 * The change is a percentage: 100 * (exp(estimate) - 1).
 */
export function readLogOutcome(row: Coefficient, outcome: string, others: string[]): string {
    const percent = 100 * (Math.exp(row.estimate) - 1);
    const size = round(Math.abs(percent));
    return `Each extra unit of ${row.name} goes with a typical ${outcome} that is ${size}% ${direction(percent)}${holding(others)}`;
}
