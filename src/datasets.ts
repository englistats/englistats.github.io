import type { Summary } from "./summary";

// The dataset in front of a variable, such as "mtcars$" in "mtcars$wt".
const DATASET = /(?:[\p{L}.][\p{L}\d._]*\$)+/gu;

/**
 * Takes the dataset off every name, so "mtcars$wt" becomes "wt" and reads the
 * same as a model with "data = mtcars". With more than one dataset the names
 * stay as they are, because two variables could end up with the same name.
 */
export function withoutDatasets(summary: Summary): Summary {
    const datasets = new Set(summary.formula?.match(DATASET));
    if (summary.formula === null || datasets.size !== 1) return summary;

    const [dataset] = datasets;
    const coefficients = summary.coefficients.map((c) => ({ ...c, name: c.name.replaceAll(dataset, "") }));
    if (new Set(coefficients.map((c) => c.name)).size < coefficients.length) return summary;

    return { ...summary, formula: summary.formula.replaceAll(dataset, ""), coefficients };
}
