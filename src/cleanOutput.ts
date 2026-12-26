// Matches "## " or "#> " at the start of a line, with or without the space.
const PREFIX = /^#[#>] ?/gm;

// Two numbers in a row with a decimal comma, as in "-3,878  0,633". R only
// prints these when it is set to use commas, so other output never matches.
const DECIMAL_COMMAS = /\s-?\d+,\d+\s+-?\d+,\d+\s/;

// One such number. The space before it leaves names such as "poly(x,2)" alone.
const COMMA_NUMBER = /(?<=\s)(-?\d+),(?=\d)/g;

/**
 * Removes the marks that R Markdown puts at the start of every output line,
 * and writes decimal commas as points.
 */
export function cleanOutput(text: string): string {
    const output = text.replace(PREFIX, "");
    return DECIMAL_COMMAS.test(output) ? output.replace(COMMA_NUMBER, "$1.") : output;
}
