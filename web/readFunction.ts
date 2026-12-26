/** Splits text at a character, ignoring those inside brackets. Stops where the brackets around the text close. */
function splitOutside(text: string, separator: string): string[] {
    const pieces = [""];
    let depth = 0;
    for (const char of text) {
        if ("([{".includes(char)) depth++;
        if (")]}".includes(char)) depth--;
        if (depth < 0) break;
        if (char === separator && depth === 0) pieces.push("");
        else pieces[pieces.length - 1] += char;
    }
    return pieces;
}

/** Writes a formula with the same spaces as R, so its names match those in the coefficient table. */
function formatFormula(formula: string): string {
    // Quoted names and operators such as %in% can have spaces that matter.
    if (/[`"'%]/.test(formula)) return formula.trim().replace(/\s+/g, " ");
    return formula
        .replace(/\s+/g, "")
        .replace(/[~+*-]|=+/g, " $& ")
        .replaceAll(",", ", ")
        .trim();
}

/**
 * Reads the formula from a function typed by hand, such as
 * "summary(lm(gdp ~ urbanization_pct, data = africa))" or only
 * "gdp ~ urbanization_pct". Returns null if there is no lm() formula in it.
 */
export function readFunction(text: string): string | null {
    // Not glm() or another function that only ends in "lm".
    const [, inside = text] = text.match(/(?<![\w.])lm\s*\(([\s\S]*)/) ?? [];
    for (const argument of splitOutside(inside, ",")) {
        const formula = argument.replace(/^\s*formula\s*=/, "");
        const sides = splitOutside(formula, "~").filter((side) => side.trim() !== "");
        if (sides.length === 2) return formatFormula(sides.join("~"));
    }
    return null;
}

/**
 * True when the variables in the formula are the ones in the coefficient
 * table. A wrong formula would give explanations that look right but aren't.
 */
export function matchesTable(formula: string, rowNames: string[]): boolean {
    const rows = rowNames.filter((name) => name !== "(Intercept)");
    // An offset has no row in the table.
    const right = formula.split("~")[1].replace(/offset\([^)]*\)/g, "");
    // R writes "." for every other variable in the data, so there is nothing to compare.
    if (/(^|\s)\.(\s|$)/.test(right)) return true;

    // Names followed by "(" are functions, and names followed by "=" are their options.
    const names: string[] = right.match(/[\p{L}.][\p{L}\d._]*(?![\p{L}\d._]*\s*[(=])/gu) ?? [];
    const variables = names.filter((name) => name !== "TRUE" && name !== "FALSE");
    return (
        variables.every((name) => rows.some((row) => row.includes(name))) &&
        rows.every((row) => variables.some((name) => row.includes(name)))
    );
}
