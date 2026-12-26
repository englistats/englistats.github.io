import example from "../samples/gdp.txt?raw";
import { parseSummary, type Summary } from "../src/summary";
import { renderDemo, renderDocsMenu, renderFooter, renderGlossary, renderHeader, renderTool } from "./render";

/** Reads the GDP example, which the demo and the glossary show. */
function readExample(): Summary {
    const summary = parseSummary(example);
    if (summary === null) throw new Error("samples/gdp.txt has no coefficient table");
    return summary;
}

/**
 * Writes the menu and the main content into the pages when the site is built.
 * The pages then have real text before any script runs, which visitors see
 * sooner and search engines can read.
 */
export function fillPage(html: string, path: string): string {
    const address = path.replace("index.html", "");
    // Functions, because a "$" in plain replacement text has a special meaning.
    return html
        .replace("<!-- header -->", () => renderHeader(address))
        .replace("<!-- tool -->", () => renderTool())
        .replace("<!-- demo -->", () => renderDemo(example, readExample()))
        .replace("<!-- docs menu -->", () => renderDocsMenu(address, html))
        .replace("<!-- glossary -->", () => renderGlossary(readExample()))
        .replace("<!-- footer -->", () => renderFooter());
}
