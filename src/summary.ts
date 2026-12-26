import { cleanOutput } from "./cleanOutput";
import { parseCoefficients, type Coefficient } from "./coefficients";
import { withoutDatasets } from "./datasets";
import { parseDroppedRows } from "./droppedRows";
import { parseFormula } from "./formula";
import { parseFStatistic, type FStatistic } from "./fStatistic";
import { parseResidualError, type ResidualError } from "./residualError";
import { parseRSquared, type RSquared } from "./rSquared";

/** Everything EngliStats reads from one regression output. */
export interface Summary {
    formula: string | null;
    /** True when the model was fitted with weights. */
    weighted: boolean;
    coefficients: Coefficient[];
    residualError: ResidualError | null;
    rSquared: RSquared | null;
    fStatistic: FStatistic | null;
    droppedRows: number;
}

/**
 * Reads the whole output of summary(lm(...)). Returns null if the text has no
 * coefficient table, because then there is nothing to explain.
 */
export function parseSummary(pasted: string): Summary | null {
    const output = cleanOutput(pasted);
    const coefficients = parseCoefficients(output);
    if (coefficients.length === 0) return null;

    return withoutDatasets({
        formula: parseFormula(output),
        weighted: output.includes("Weighted Residuals:"),
        coefficients: coefficients,
        residualError: parseResidualError(output),
        rSquared: parseRSquared(output),
        fStatistic: parseFStatistic(output),
        droppedRows: parseDroppedRows(output),
    });
}