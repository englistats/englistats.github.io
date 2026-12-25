import type { Coefficient } from "./coefficients";
import { confidenceInterval } from "./interval";
import {
    readCategory,
    readCategoryLogOutcome,
    readInterval,
    readLogBoth,
    readLogOutcome,
    readLogPredictor,
    readPlain,
} from "./readings";
import type { Summary } from "./summary";
import { classify, type Kind } from "./terms";

/** Explains the intercept, which is only an average when the model has no variables. */
function readIntercept(outcome: string, summary: Summary): string {
    if (summary.formula?.endsWith("~ 1")) {
        return `This model has no variables, so the intercept is the ${summary.weighted ? "weighted " : ""}average of ${outcome}.`;
    }
    const hasCategory = summary.coefficients.some((c) => classify(c, summary).kind === "category");
    const baseline = hasCategory ? " For a category, 0 means its baseline group." : "";
    return `The intercept is the model's starting point: the ${outcome} it predicts when everything else in the table is 0. That is often not a realistic case.${baseline}`;
}

/**
 * Explains the row's 95% confidence interval, with a space in front so it can
 * follow another sentence. Logs change what the numbers mean, so each end of
 * the interval is converted in the same way as the reading before it.
 */
function intervalSentence(row: Coefficient, summary: Summary, kind: Kind, outcomeLogged: boolean): string {
    const interval = confidenceInterval(row, summary);
    if (interval === null) return "";

    function convert(value: number): number {
        if (kind === "logged") return outcomeLogged ? value : value / 100;
        return outcomeLogged ? 100 * (Math.exp(value) - 1) : value;
    }
    const unit = outcomeLogged ? "%" : " units";
    return ` ${readInterval(convert(interval.low), convert(interval.high), unit)}`;
}

/** Explains one row of the coefficient table in plain English. */
export function explainRow(row: Coefficient, summary: Summary): string {
    const { kind, variable, outcome, outcomeLogged, others } = classify(row, summary);

    if (kind === "intercept") {
        return readIntercept(outcomeLogged ? `log(${outcome})` : outcome, summary);
    }
    if (kind === "dropped") {
        return `R left out ${row.name} because it repeats information already in the model.`;
    }
    if (kind === "combined") {
        return `${row.name} can't be read on its own, because its meaning depends on other rows in the table.`;
    }

    const range = intervalSentence(row, summary, kind, outcomeLogged);

    if (kind === "number") {
        if (outcomeLogged) return readLogOutcome(row, outcome, others) + range;
        return readPlain(row, outcome, others) + range;
    }

    if (kind === "logged") {
        if (outcomeLogged) return readLogBoth(row, outcome, others) + range;
        return readLogPredictor(row, outcome, others) + range;
    }

    if (kind === "category") {
        if (outcomeLogged) return readCategoryLogOutcome(row, variable, outcome, others) + range;
        return readCategory(row, variable, outcome, others) + range;
    }

    return `EngliStats can't explain ${row.name} yet.`;
}
