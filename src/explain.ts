import type { Coefficient } from "./coefficients";
import {
    readCategory,
    readCategoryLogOutcome,
    readLogBoth,
    readLogOutcome,
    readLogPredictor,
    readPlain,
} from "./readings";
import type { Summary } from "./summary";
import { classify } from "./terms";

/** Explains the intercept, which is only an average when the model has no variables. */
function readIntercept(outcome: string, summary: Summary): string {
    if (summary.formula?.endsWith("~ 1")) {
        return `This model has no variables, so the intercept is the ${summary.weighted ? "weighted " : ""}average of ${outcome}.`;
    }
    const hasCategory = summary.coefficients.some((c) => classify(c, summary).kind === "category");
    const baseline = hasCategory ? " For a category, 0 means its baseline group." : "";
    return `The intercept is the model's starting point: the ${outcome} it predicts when everything else in the table is 0. That is often not a realistic case.${baseline}`;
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

    if (kind === "number") {
        if (outcomeLogged) return readLogOutcome(row, outcome, others);
        return readPlain(row, outcome, others);
    }

    if (kind === "logged") {
        if (outcomeLogged) return readLogBoth(row, outcome, others);
        return readLogPredictor(row, outcome, others);
    }

    if (kind === "category") {
        if (outcomeLogged) return readCategoryLogOutcome(row, variable, outcome, others);
        return readCategory(row, variable, outcome, others);
    }

    return `EngliStats can't explain ${row.name} yet.`;
}
