import type { Coefficient } from "./coefficients";

/** "higher" for a positive number, "lower" for a negative one. */
function direction(change: number): string {
    return change < 0 ? "lower" : "higher";
}

/** Rounds to 3 meaningful digits, so 23.797 becomes 23.8 and 0.04123 becomes 0.0412. */
function round(value: number): number {
    return Number(value.toPrecision(3));
}

/** Joins names into a list, such as "wt, hp and qsec". */
function list(names: string[]): string {
    if (names.length < 2) return names.join("");
    return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Ends a sentence by naming the other variables in the model, if there are any. */
function sameOthers(others: string[]): string {
    if (others.length === 0) return ".";
    return `, comparing cases with the same ${list(others)}.`;
}

/** Says which group is the baseline, since R never names it. */
function baselineNote(variable: string): string {
    return `The baseline is the group of ${withoutFactor(variable)} that has no row in the table.`;
}

/**
 * Explains a number variable when neither side is logged, as in mpg ~ wt.
 * The estimate is the change in the outcome for one more unit of the variable.
 */
export function readPlain(row: Coefficient, outcome: string, others: string[]): string {
    const size = Math.abs(row.estimate);
    return `For each additional unit of ${row.name}, ${outcome} is ${size} units ${direction(row.estimate)} on average${sameOthers(others)}`;
}

/**
 * Explains a number variable when the outcome is logged, as in log(mpg) ~ wt.
 * The change is a percentage: 100 * (exp(estimate) - 1).
 */
export function readLogOutcome(row: Coefficient, outcome: string, others: string[]): string {
    const percent = 100 * (Math.exp(row.estimate) - 1);
    const size = round(Math.abs(percent));
    return `For each additional unit of ${row.name}, a typical ${outcome} is ${size}% ${direction(percent)}${sameOthers(others)}`;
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
    return `For each 1% increase in ${withoutLog(row.name)}, ${outcome} is about ${size} units ${direction(change)} on average${sameOthers(others)}`;
}

/**
 * Explains a logged variable when the outcome is logged too, as in
 * log(mpg) ~ log(hp). A 1% rise goes with a change of about estimate percent.
 */
export function readLogBoth(row: Coefficient, outcome: string, others: string[]): string {
    const size = round(Math.abs(row.estimate));
    return `For each 1% increase in ${withoutLog(row.name)}, a typical ${outcome} is about ${size}% ${direction(row.estimate)}${sameOthers(others)}`;
}

/** Takes factor() or as.factor() off a name, so "factor(cyl)" becomes "cyl". */
function withoutFactor(name: string): string {
    return name.replace(/^(?:as\.)?factor\((.+)\)$/, "$1");
}

/**
 * Explains one group of a category, as in the row "factor(cyl)6". R joins the
 * variable and the group into one name, so the variable is passed in to split it.
 * R never prints the baseline group, so the sentence can only call it that.
 */
export function readCategory(row: Coefficient, variable: string, outcome: string, others: string[]): string {
    const group = row.name.slice(variable.length);
    const size = Math.abs(row.estimate);
    return `In group ${group} of ${withoutFactor(variable)}, ${outcome} is ${size} units ${direction(row.estimate)} on average than in the baseline group${sameOthers(others)} ${baselineNote(variable)}`;
}

/** The same as readCategory, for a logged outcome, so the change is a percentage. */
export function readCategoryLogOutcome(row: Coefficient, variable: string, outcome: string, others: string[]): string {
    const group = row.name.slice(variable.length);
    const percent = 100 * (Math.exp(row.estimate) - 1);
    const size = round(Math.abs(percent));
    return `In group ${group} of ${withoutFactor(variable)}, a typical ${outcome} is ${size}% ${direction(percent)} than in the baseline group${sameOthers(others)} ${baselineNote(variable)}`;
}

/**
 * Explains a 95% confidence interval that is already in the reading's own
 * units, such as " units" or "%". Below 0 means lower and above 0 means higher.
 */
export function readInterval(low: number, high: number, unit: string): string {
    // The words show the direction, so the numbers don't need a minus sign.
    const lowSize = round(Math.abs(low));
    const highSize = round(Math.abs(high));

    if (low < 0 && high > 0) {
        return `This result is an estimate: the true difference could plausibly be anywhere from ${lowSize}${unit} lower to ${highSize}${unit} higher, including no difference at all (the 95% confidence interval).`;
    }

    // The reading before this one already says which direction it is.
    const smallest = Math.min(lowSize, highSize);
    const largest = Math.max(lowSize, highSize);
    return `This result is an estimate: the true difference could plausibly be as small as ${smallest}${unit} or as large as ${largest}${unit} (the 95% confidence interval).`;
}
