import type { Summary } from "./summary";

/** Warns when R left out rows, because the results say nothing about them. */
export function warnDroppedRows(summary: Summary): string | null {
    const count = summary.droppedRows;
    if (count === 0) return null;

    const rows = count === 1 ? "1 row" : `${count} rows`;
    return `R left out ${rows} with missing values, so these results only describe the complete rows. If the missing ones are different in some way, the results could be misleading.`;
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
    return `This model is statistically significant, but it explains only about ${percent}% of the variation in the outcome. Significant means the pattern would be unlikely if there were no real relationship. It doesn't mean the relationship is strong.`;
}

/** Every check that EngliStats runs. */
const CHECKS = [warnDroppedRows, warnWeakFit];

/** Returns the warnings that apply to a model, or an empty list if none do. */
export function findWarnings(summary: Summary): string[] {
    return CHECKS.map((check) => check(summary)).filter((warning) => warning !== null);
}
