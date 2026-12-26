import { cleanOutput } from "../src/cleanOutput";
import { withoutDatasets } from "../src/datasets";
import { parseFormula } from "../src/formula";
import { parseSummary } from "../src/summary";
import { matchesTable, readFunction } from "./readFunction";
import { renderEmpty, renderMismatch, renderNoFormula, renderNotFound, renderOtherModel, renderResults } from "./render";

/** What to show for the two boxes, and which box to correct if they can't be explained. */
export interface Explanation {
    html: string;
    problemIn: "function" | "result" | null;
}

/** True for output of glm(), lmer() and others, which have a similar table with another meaning. */
function isOtherModel(result: string): boolean {
    const output = cleanOutput(result);
    const [, name = "lm"] = output.match(/Call:\s*([\w.:]+)\(/) ?? [];
    return !/^(stats::)?lm$/.test(name) || /Std\. Error +(z value|df)|mixed model fit/.test(output);
}

/** Turns the function and its result into the HTML to show for them. */
export function explainText(functionText: string, result: string): Explanation {
    if (result.trim() === "") return { html: renderEmpty(), problemIn: "result" };

    const summary = parseSummary(result);
    if (summary === null) return { html: renderNotFound(), problemIn: "result" };
    if (isOtherModel(result)) return { html: renderOtherModel(), problemIn: "result" };

    // R's own "Call:" line is used if the result has it, because it can't have a typo.
    if (summary.formula === null) {
        const formula = readFunction(functionText);
        if (formula === null) return { html: renderNoFormula(), problemIn: "function" };
        if (!matchesTable(formula, summary.coefficients.map((row) => row.name))) {
            return { html: renderMismatch(), problemIn: "function" };
        }
        return { html: renderResults(withoutDatasets({ ...summary, formula })), problemIn: null };
    }
    return { html: renderResults(summary), problemIn: null };
}

/** The function from the "Call:" line of a result, or null if the result doesn't have one. */
export function findFunction(result: string): string | null {
    const formula = parseFormula(cleanOutput(result));
    return formula === null ? null : `lm(${formula})`;
}
