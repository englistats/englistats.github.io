import type { Summary } from "./summary";

/** Warns when R left out rows, because the results say nothing about them. */
export function warnDroppedRows(summary: Summary): string | null {
    const count = summary.droppedRows;
    if (count === 0) return null;

    const rows = count === 1 ? "1 row" : `${count} rows`;
    return `R left out ${rows} with missing values, so these results only describe the complete rows. If the rows left out are different in some way, the results could be misleading.`;
}

/**
 * Warns when a model is statistically significant but explains little of the
 * outcome, because "significant" is easy to mistake for "strong".
 */
export function warnWeakFit(summary: Summary): string | null {
    const { fStatistic, rSquared } = summary;
    if (fStatistic === null || rSquared === null) return null;

    // Without an intercept, R works out R-squared differently, so it can't be read this way.
    if (!summary.coefficients.some((c) => c.name === "(Intercept)")) return null;

    if (fStatistic.pValue >= 0.05) return null;
    if (rSquared.multiple >= 0.25) return null;

    const percent = Number((100 * rSquared.multiple).toPrecision(2));
    const outcome = summary.formula?.split("~")[0].trim() ?? "the outcome";
    return `This model is statistically significant, but that doesn't mean the relationship is strong. Its R-squared is ${rSquared.multiple}, which means it accounts for only about ${percent}% of the differences in ${outcome}. The rest comes from things that aren't in the model, or from chance.`;
}

/**
 * Warns about variables that aren't statistically significant, because that is
 * easy to mistake for proof that they have no effect.
 */
export function warnNotSignificant(summary: Summary): string | null {
    const variables = summary.coefficients.filter((c) => c.name !== "(Intercept)");

    const unclear = variables.filter((c) => c.pValue >= 0.05);

    if (unclear.length === 0) return null;

    const names = unclear.map((c) => c.name).join(", ");
    return `Not statistically significant (a p-value of 0.05 or more): ${names}. This doesn't prove there is no relationship. There may be one, but this data can't clearly tell it apart from chance.`;
}

/** Every check that EngliStats runs. */
const CHECKS = [warnDroppedRows, warnWeakFit, warnNotSignificant];

/** Returns the warnings that apply to a model, or an empty list if none do. */
export function findWarnings(summary: Summary): string[] {
    return CHECKS.map((check) => check(summary)).filter((warning) => warning !== null);
}
