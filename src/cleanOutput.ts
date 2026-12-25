// Matches "## " or "#> " at the start of a line, with or without the space.
const PREFIX = /^#[#>] ?/gm;

/** Removes the marks that R Markdown puts at the start of every output line. */
export function cleanOutput(text: string): string {
    return text.replace(PREFIX, "");
}