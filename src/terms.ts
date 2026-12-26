import type { Coefficient } from "./coefficients";
import type { Summary } from "./summary";

/**
 * What a row of the coefficient table stands for.
 *
 * - number: a variable used as it is, such as wt
 * - logged: a variable inside log(), such as log(hp)
 * - category: one group of a category, such as factor(cyl)6
 * - combined: part of an interaction or a curve, so it can't be read alone
 * - dropped: R left it out because it repeats other variables
 * - unknown: anything not recognized, which must not be explained
 */
export type Kind = "intercept" | "number" | "logged" | "category" | "combined" | "dropped" | "unknown";

export interface Term {
    kind: Kind;
    /** The variable as written in the formula, such as "factor(cyl)". */
    variable: string;
    /** The outcome without its log, such as "mpg". */
    outcome: string;
    outcomeLogged: boolean;
    /** The other variables in the model, which the reading holds fixed. */
    others: string[];
}

// A plain variable name. R allows letters, digits, dots and underscores.
const NAME = /^[\p{L}.][\p{L}\d._]*$/u;

// The endings R adds for ordered categories, such as size.L or size^4.
// Those rows describe a trend across the groups, not one group.
const TREND = /^(\.[LQC]|\^\d+)$/;

/** Splits text at any of the given characters, ignoring those inside brackets. */
function splitOutside(text: string, separators: string): string[] {
    const pieces: string[] = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === "(") depth++;
        if (text[i] === ")") depth--;
        if (depth === 0 && separators.includes(text[i])) {
            pieces.push(text.slice(start, i).trim());
            start = i + 1;
        }
    }
    pieces.push(text.slice(start).trim());
    return pieces.filter((piece) => piece !== "");
}

/** Returns what is inside a function call, so inside("log", "log(hp)") is "hp". */
function inside(name: string, text: string): string | null {
    if (!text.startsWith(`${name}(`) || !text.endsWith(")")) return null;
    const content = text.slice(name.length + 1, -1);
    return NAME.test(content) ? content : null;
}

/** The variable's own name, without log(), factor() or as.factor() around it. */
function bareName(text: string): string {
    return inside("log", text) ?? inside("factor", text) ?? inside("as.factor", text) ?? text;
}

/** True when a piece of the formula uses the variable anywhere inside it. */
function uses(piece: string, variable: string): boolean {
    const names: string[] = piece.match(/[\p{L}.][\p{L}\d._]*/gu) ?? [];
    return names.includes(variable);
}

/** True when R left the variable out, so every row it has is NA. */
function wasDropped(variable: string, coefficients: Coefficient[]): boolean {
    const rows = coefficients.filter((c) => c.name.startsWith(variable));
    return rows.length > 0 && rows.every((c) => Number.isNaN(c.estimate));
}

/** Works out what one row of the coefficient table stands for. */
export function classify(row: Coefficient, summary: Summary): Term {
    const [left = "outcome", right = ""] = (summary.formula ?? "outcome ~").split("~").map((side) => side.trim());
    const outcome = inside("log", left) ?? left;
    const term: Term = {
        kind: "unknown",
        variable: row.name,
        outcome,
        outcomeLogged: outcome !== left,
        others: [],
    };

    if (row.name === "(Intercept)") return { ...term, kind: "intercept" };
    if (Number.isNaN(row.estimate)) return { ...term, kind: "dropped" };
    if (!NAME.test(outcome)) return term;

    const added = splitOutside(right, "+-");
    const interacting = added.filter((piece) => splitOutside(piece, "*:").length > 1);
    const variables = added.flatMap((piece) => splitOutside(piece, "*:")).filter((v) => !/^\d+$/.test(v));

    if (splitOutside(row.name, ":").length > 1) return { ...term, kind: "combined" };

    // An exact match is a number. Otherwise the row is a group of the longest
    // variable it starts with, so "ageGroupold" belongs to ageGroup and not age.
    const variable =
        variables.find((v) => v === row.name) ??
        variables.filter((v) => row.name.startsWith(v)).sort((a, b) => b.length - a.length)[0];
    if (variable === undefined) return term;

    const name = bareName(variable);
    const others = [
        ...new Set(
            variables
                .filter((v) => v !== variable && !wasDropped(v, summary.coefficients))
                .map(bareName),
        ),
    ];
    const found = { ...term, variable, others };

    const usedTwice = variables.some((v) => v !== variable && uses(v, name));
    const inInteraction = interacting.some((piece) => uses(piece, name));
    const isCurve = /^(poly|I|ns|bs)\(/.test(variable);
    if (usedTwice || inInteraction || isCurve) return { ...found, kind: "combined" };

    if (!NAME.test(name)) return term;

    if (variable === row.name) {
        if (variable === name) return { ...found, kind: "number" };
        if (inside("log", variable) !== null) return { ...found, kind: "logged" };
        return term;
    }

    // Without an intercept, R prints each group's own average instead of its
    // difference from a baseline, so the category reading would be wrong.
    const hasIntercept = summary.coefficients.some((c) => c.name === "(Intercept)");
    const group = row.name.slice(variable.length);
    if (!hasIntercept || TREND.test(group) || inside("log", variable) !== null) return term;
    return { ...found, kind: "category" };
}
