import type { Summary } from "./summary";

/** The outcome as written in the formula, such as "gdp" or "log(mpg)". */
export function outcomeName(summary: Summary): string {
    return summary.formula?.split("~")[0].trim() ?? "the outcome";
}

/** True for a normal model. "0 +" in a formula takes the intercept out. */
export function hasIntercept(summary: Summary): boolean {
    return summary.coefficients.some((c) => c.name === "(Intercept)");
}

/** Explains R-squared: how much of the outcome's differences the model accounts for. */
export function readRSquared(summary: Summary): string | null {
    const { rSquared } = summary;
    if (rSquared === null) return null;
    if (!hasIntercept(summary)) {
        return "R-squared can't be read in the usual way here, because the model has no intercept.";
    }

    const percent = Number((100 * rSquared.multiple).toPrecision(2));
    return `R-squared is ${rSquared.multiple}, so the model accounts for about ${percent}% of the differences in ${outcomeName(summary)}.`;
}

/** Explains the F-statistic, which tests all the variables together. */
export function readFStatistic(summary: Summary): string | null {
    const { fStatistic } = summary;
    if (fStatistic === null || !hasIntercept(summary)) return null;

    const pValue = fStatistic.pValue < 0.001 ? "below 0.001" : `${fStatistic.pValue}`;
    let meaning = "would be unlikely if";
    if (fStatistic.pValue >= 0.05) meaning = "wouldn't be unusual even if";
    return `The F-statistic tests the whole model at once. Its p-value is ${pValue}, so a result like this ${meaning} none of the variables were related to ${outcomeName(summary)}.`;
}

/**
 * Explains the residual standard error, which is the model's typical miss.
 * A changed outcome, such as log(mpg), or weights would change its units, so
 * those models get no sentence.
 */
export function readTypicalError(summary: Summary): string | null {
    const outcome = outcomeName(summary);
    if (summary.residualError === null || summary.weighted || outcome.includes("(")) return null;
    return `The model's predictions of ${outcome} are typically off by about ${summary.residualError.value} units (the residual standard error).`;
}

/** Explains the model as a whole, one sentence or two for each part that applies. */
export function explainModel(summary: Summary): string[] {
    const parts = [readRSquared(summary), readFStatistic(summary), readTypicalError(summary)];
    return parts.filter((part) => part !== null);
}
