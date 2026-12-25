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

/** Takes the log off a name, so "log(hp)" becomes "hp". */
function withoutLog(name: string): string {
    return name.replace(/^log\((.+)\)$/, "$1");
}

/**
 * Explains a logged variable when the outcome isn't logged, as in mpg ~ log(hp).
 * A 1% rise in the variable changes the outcome by about estimate / 100 units.
 */
export function readLogPredictor(row: Coefficient, outcome: string, others: string[]): string {
    const change = row.estimate / 100;
    const size = round(Math.abs(change));
    return `A 1% rise in ${withoutLog(row.name)} goes with ${outcome} being about ${size} units ${direction(change)} on average${holding(others)}`;
}

/**
 * Explains a logged variable when the outcome is logged too, as in
 * log(mpg) ~ log(hp). A 1% rise goes with a change of about estimate percent.
 */
export function readLogBoth(row: Coefficient, outcome: string, others: string[]): string {
    const size = round(Math.abs(row.estimate));
    return `A 1% rise in ${withoutLog(row.name)} goes with a typical ${outcome} that is about ${size}% ${direction(row.estimate)}${holding(others)}`;
}

/** Takes factor() off a name, so "factor(cyl)" becomes "cyl". */
function withoutFactor(name: string): string {
    return name.replace(/^factor\((.+)\)$/, "$1");
}

/**
 * Explains one group of a category, as in the row "factor(cyl)6". R joins the
 * variable and the group into one name, so the variable is passed in to split it.
 * R never prints the baseline group, so the sentence can only call it that.
 */
export function readCategory(row: Coefficient, variable: string, outcome: string, others: string[]): string {
    const group = row.name.slice(variable.length);
    const size = Math.abs(row.estimate);
    return `Compared with the baseline group of ${withoutFactor(variable)}, group ${group} goes with ${outcome} being ${size} units ${direction(row.estimate)} on average${holding(others)}`;
}

/** The same as readCategory, for a logged outcome, so the change is a percentage. */
export function readCategoryLogOutcome(row: Coefficient, variable: string, outcome: string, others: string[]): string {
    const group = row.name.slice(variable.length);
    const percent = 100 * (Math.exp(row.estimate) - 1);
    const size = round(Math.abs(percent));
    return `Compared with the baseline group of ${withoutFactor(variable)}, group ${group} goes with a typical ${outcome} that is ${size}% ${direction(percent)}${holding(others)}`;
}