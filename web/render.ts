import type { Coefficient } from "../src/coefficients";
import { explainRow } from "../src/explain";
import { GLOSSARY } from "../src/glossary";
import { confidenceInterval } from "../src/interval";
import { explainModel } from "../src/model";
import type { Summary } from "../src/summary";
import { classify } from "../src/terms";
import { findWarnings } from "../src/warnings";

type TermName = keyof typeof GLOSSARY;

/** One number with the glossary term that names it. */
type LabelledNumber = [term: TermName, value: string];

/** The columns of the table with the key numbers. */
const COLUMNS: TermName[] = ["Estimate", "95% confidence interval", "Standard error", "t value", "p-value"];

/**
 * Makes text safe to put inside HTML. The names in the output come from
 * whatever was pasted, so they must never be treated as HTML.
 */
export function escapeHtml(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

/** Shows a p-value the way R does, with "<" when it was too small to print. */
function formatP(pValue: number, pIsBelow: boolean): string {
    // R writes 0.00000322 as 3.22e-06, with two digits after the "e-".
    const text = pValue > 0 && pValue < 0.0001 ? pValue.toExponential().replace(/e-(\d)$/, "e-0$1") : `${pValue}`;
    return pIsBelow ? `< ${text}` : text;
}

/** Shows a term as a button. Pressing it shows its meaning in the line above the numbers. */
function renderTerm(term: TermName): string {
    return `<button type="button" data-term="${term}" aria-pressed="false">${term}</button>`;
}

/** Shows a group of numbers, with a line above it for the meaning of a term. */
function renderNumbers(title: string, numbers: string): string {
    return `<div class="numbers">
<h3>${title}</h3>
<p class="meaning" aria-live="polite">Select an underlined term to see what it means.</p>
${numbers}
</div>`;
}

/** Writes a 95% confidence interval as "37 to 138", with the same rounding as the sentences. */
function formatInterval(row: Coefficient, summary: Summary): string {
    const interval = confidenceInterval(row, summary);
    if (interval === null) return "not known";
    const [low, high] = [interval.low, interval.high].map((value) => Number(value.toPrecision(3)));
    return `${low} to ${high}`;
}

/** Shows one row of the table with the key numbers. */
function renderTableRow(row: Coefficient, summary: Summary): string {
    const name = `<th scope="row"><code>${escapeHtml(row.name)}</code></th>`;
    if (Number.isNaN(row.estimate)) return `<tr>${name}<td colspan="${COLUMNS.length}">Left out by R</td></tr>`;

    const values = [
        `${row.estimate}`,
        formatInterval(row, summary),
        `${row.stdError}`,
        `${row.tValue}`,
        formatP(row.pValue, row.pIsBelow),
    ];
    // On a phone, each number shows its own label instead of the column's.
    const cells = values.map((value, i) => `<td data-label="${COLUMNS[i]}">${escapeHtml(value)}</td>`);
    return `<tr>${name}${cells.join("")}</tr>`;
}

/** Shows the key numbers of every row as a table. */
function renderTable(rows: Coefficient[], summary: Summary): string {
    const headings = COLUMNS.map((term) => `<th scope="col">${renderTerm(term)}</th>`);
    return renderNumbers(
        "Each row",
        `<table>
<thead><tr><td></td>${headings.join("")}</tr></thead>
<tbody>${rows.map((row) => renderTableRow(row, summary)).join("")}</tbody>
</table>`,
    );
}

/** Shows an explanation with its first sentence large, because that one has the main point. */
function renderExplanation(text: string): string {
    const [first, ...rest] = text.split(/(?<=\.) (?=[A-Z])/);
    const more = rest.length === 0 ? "" : `<p>${escapeHtml(rest.join(" "))}</p>`;
    return `<p class="main-point">${escapeHtml(first)}</p>${more}`;
}

/**
 * Draws the 95% confidence interval as a bar next to a line at 0, so it's easy
 * to see whether "no difference" is inside it. Returns nothing for rows that
 * can't be read on their own.
 */
function renderInterval(row: Coefficient, summary: Summary): string {
    const { kind } = classify(row, summary);
    const interval = confidenceInterval(row, summary);
    if (interval === null || !["number", "logged", "category"].includes(kind)) return "";

    // The picture covers 0 and the whole interval, with some space at each end.
    const start = Math.min(0, interval.low);
    const width = Math.max(0, interval.high) - start;
    if (width === 0) return "";
    const position = (value: number) => (6 + (88 * (value - start)) / width).toFixed(1);

    const zero = position(0);
    const low = position(interval.low);
    const high = position(interval.high);
    const side = Number(zero) > 50 ? "left" : "right";
    return `<div class="interval" aria-hidden="true">
<i class="zero ${side}" style="left:${zero}%"><span>no difference</span></i>
<i class="bar" style="left:${low}%;right:${(100 - Number(high)).toFixed(1)}%"></i>
<i class="dot" style="left:${position(row.estimate)}%"></i>
</div>`;
}

/** Shows what one row means: its name, explanation and picture. */
function renderRow(row: Coefficient, summary: Summary): string {
    return `<article>
<h3><code>${escapeHtml(row.name)}</code></h3>
${renderExplanation(explainRow(row, summary))}
${renderInterval(row, summary)}
</article>`;
}

/** Shows the numbers about the whole model, or nothing if the output had none of them. */
function renderModelNumbers(summary: Summary): string {
    const { rSquared, fStatistic, residualError } = summary;
    const numbers: LabelledNumber[] = [];
    if (rSquared !== null) {
        numbers.push(["R-squared", `${rSquared.multiple}`], ["Adjusted R-squared", `${rSquared.adjusted}`]);
    }
    if (fStatistic !== null) {
        numbers.push(
            ["F-statistic", `${fStatistic.value}`],
            ["p-value", formatP(fStatistic.pValue, fStatistic.pIsBelow)],
        );
    }
    if (residualError !== null) {
        numbers.push(["Residual standard error", `${residualError.value}`], ["Degrees of freedom", `${residualError.df}`]);
    }
    if (numbers.length === 0) return "";

    const pairs = numbers.map(([term, value]) => `<div><dt>${renderTerm(term)}</dt><dd>${escapeHtml(value)}</dd></div>`);
    return renderNumbers("The model as a whole", `<dl class="pairs">${pairs.join("")}</dl>`);
}

/** Shows what the model as a whole means, or nothing if there is nothing to say about it. */
function renderModel(summary: Summary): string {
    const [first, ...rest] = explainModel(summary);
    if (first === undefined) return "";
    const others = rest.map((sentence) => `<p>${escapeHtml(sentence)}</p>`);
    return `<article><h3>The model as a whole</h3>
${renderExplanation(first)}${others.join("")}</article>`;
}

/** Shows the warnings, or nothing if there are none. */
function renderWarnings(summary: Summary): string {
    const warnings = findWarnings(summary);
    if (warnings.length === 0) return "";
    const items = warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`);
    return `<article class="warnings"><h3>Easy to misread</h3><ul>${items.join("")}</ul></article>`;
}

/** Shows everything EngliStats has to say about one result: first the numbers, then what they mean. */
export function renderResults(summary: Summary): string {
    // The variables are what people want to know about, so the intercept goes last.
    const variables = summary.coefficients.filter((row) => row.name !== "(Intercept)");
    const intercept = summary.coefficients.filter((row) => row.name === "(Intercept)");
    const rows = [...variables, ...intercept];

    return `<section>
<h2>Key numbers</h2>
${renderTable(rows, summary)}
${renderModelNumbers(summary)}
</section>
<section>
<h2>In plain English</h2>
${rows.map((row) => renderRow(row, summary)).join("")}
${renderModel(summary)}
${renderWarnings(summary)}
</section>`;
}

/** Shown when there is no result. */
export function renderEmpty(): string {
    return `<section class="message"><h2>The result is empty</h2>
<p>In R, run <code>summary()</code> on your model, copy everything it prints, and paste it into the second box.</p></section>`;
}

/** Shown when the result has no coefficient table. */
export function renderNotFound(): string {
    return `<section class="message"><h2>No coefficient table found</h2>
<p>EngliStats looks for the table that starts with <code>Estimate Std. Error</code>. Copy everything that <code>summary()</code> prints into the second box.</p></section>`;
}

/** Shown when the result is from another kind of model, whose numbers mean something else. */
export function renderOtherModel(): string {
    return `<section class="message"><h2>This isn't from lm()</h2>
<p>EngliStats only explains linear regressions made with <code>lm()</code>. The numbers in other models, such as <code>glm()</code>, mean something else.</p></section>`;
}

/** Shown when neither box has the formula, which says what each variable is. */
export function renderNoFormula(): string {
    return `<section class="message"><h2>The function is missing</h2>
<p>Write the function you used in the first box, such as <code>lm(y ~ x)</code>. It says what the model is about.</p></section>`;
}

/** Shown when the function has other variables than the result. */
export function renderMismatch(): string {
    return `<section class="message"><h2>The function and the result don't match</h2>
<p>They have different variables. Check that the function is the one that gave this result.</p></section>`;
}

/** The pages in the menu, with their addresses. */
const PAGES = [
    ["/", "Explain"],
    ["/demo/", "Demo"],
    ["/docs/", "Docs"],
    ["/glossary/", "Glossary"],
    ["/about/", "About"],
];

/** GitHub's own mark. */
const GITHUB_ICON = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>`;

/** The logo, set as text. */
const LOGO = "Engli<span>Stats</span>";

/** Shows the bar at the top of every page, with the current page marked in the menu. */
export function renderHeader(current: string): string {
    const links = PAGES.map(
        ([address, name]) => {
            // The menu has one link for all the docs, so it stays marked on each of them.
            const isCurrent = address === current || (address === "/docs/" && current.startsWith(address));
            return `<a href="${address}"${isCurrent ? ' aria-current="page"' : ""}>${name}</a>`;
        },
    );
    return `<header>
<a class="logo" href="/">${LOGO}</a>
<nav>${links.join("")}</nav>
<a class="github" href="https://github.com/englistats/englistats.github.io" aria-label="EngliStats on GitHub" title="EngliStats on GitHub">${GITHUB_ICON}</a>
</header>`;
}

/** The pages in the docs, with their addresses. */
const DOCS = [
    ["/docs/", "How to use"],
    ["/docs/reference/", "Technical reference"],
];

/** Shows the menu beside the docs: every page, with the headings of the current one below it. */
export function renderDocsMenu(current: string, html: string): string {
    const headings = [...html.matchAll(/<h2 id="(.+?)">(.+?)<\/h2>/g)];
    const sections = `<ul>${headings.map(([, id, text]) => `<li><a href="#${id}">${text}</a></li>`).join("")}</ul>`;
    const pages = DOCS.map(([address, name]) =>
        address === current
            ? `<li><a href="${address}" aria-current="page">${name}</a>${sections}</li>`
            : `<li><a href="${address}">${name}</a></li>`,
    );
    return `<nav class="docs-menu" aria-label="Docs"><ul>${pages.join("")}</ul></nav>`;
}

/** Shows the license and the copyright at the bottom of every page. */
export function renderFooter(): string {
    return `<footer>
<p>Released under the <a href="https://opensource.org/licenses/MIT">MIT License</a>.</p>
<p>Copyright © 2026 <a href="https://github.com/arnabkk">Arnab Karmokar</a></p>
</footer>`;
}

/** What the empty boxes show, as a hint of what to paste. */
const FUNCTION_HINT = "lm(y ~ x, data = my_data)";
const RESULT_HINT = `Coefficients:
            Estimate Std. Error t value Pr(>|t|)
...`;

/** Shows the first page: the two boxes, with room for the results below it. */
export function renderTool(): string {
    return `<main class="tool">
<form class="paste"><div class="paste-inner">
<p class="logo big-logo" aria-hidden="true">${LOGO}</p>
<h1>Your regression output, in plain English.</h1>
<p class="intro">Paste your <code>lm()</code> function and its <code>summary()</code> from R, and read what each number means.</p>
<div class="box">
<label for="function">Function</label>
<input id="function" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="${escapeHtml(FUNCTION_HINT)}">
<label for="result">Result</label>
<textarea id="result" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" placeholder="${escapeHtml(RESULT_HINT)}"></textarea>
<div id="problem" role="alert"></div>
<div class="actions">
<button type="submit">Explain it</button>
<a class="to-demo" href="/demo/">Try a sample dataset</a>
<a class="to-start" href="/">Start over</a>
<p class="private">What you paste is never uploaded.</p>
</div>
</div>
</div></form>
<div id="results" tabindex="-1"></div>
</main>`;
}

/** Keeps the lines of a result that EngliStats reads: the coefficient table and the lines about the model. */
function shorten(output: string): string {
    const lines = output.trimEnd().split("\n");
    const table = lines.slice(lines.indexOf("Coefficients:") + 1, lines.indexOf("---"));
    const model = lines.slice(lines.findIndex((line) => line.startsWith("Residual standard error")));
    return [...table, "", ...model].join("\n");
}

/** Shows the demo: a short introduction, what R prints, and the results below. */
export function renderDemo(output: string, summary: Summary): string {
    return `<main>
<div class="demo">
<div>
<h1>Urbanization and GDP in Africa</h1>
<p>A real model of GDP per capita and urbanization in 54 African countries. R prints a table. EngliStats tells you what it says.</p>
<a href="/">Try it with your own output</a>
</div>
<dl class="example">
<dt>Function</dt>
<dd><pre tabindex="0">lm(${escapeHtml(summary.formula ?? "")})</pre></dd>
<dt>Result</dt>
<dd><pre tabindex="0">${escapeHtml(shorten(output))}</pre></dd>
</dl>
<p class="more" aria-hidden="true">Scroll for more</p>
</div>
<div id="results">${renderResults(summary)}</div>
</main>`;
}

/** The number each term has in the demo. Terms that don't have one there are left out. */
function findExamples(summary: Summary): Partial<Record<TermName, string>> {
    const row = summary.coefficients.find((c) => c.name !== "(Intercept)");
    const intercept = summary.coefficients.find((c) => c.name === "(Intercept)");
    const { rSquared, fStatistic, residualError } = summary;
    if (!row || !intercept || !rSquared || !fStatistic || !residualError) return {};

    const pValue = formatP(row.pValue, row.pIsBelow);
    return {
        "Intercept": `${intercept.estimate}`,
        "Estimate": `${row.estimate}`,
        "Standard error": `${row.stdError}`,
        "t value": `${row.tValue}`,
        "p-value": pValue,
        "Statistically significant": row.pValue < 0.05 ? `${pValue} is below 0.05` : `${pValue} is not below 0.05`,
        "95% confidence interval": formatInterval(row, summary),
        "Residual standard error": `${residualError.value}`,
        "Degrees of freedom": `${residualError.df}`,
        "R-squared": `${rSquared.multiple}`,
        "Adjusted R-squared": `${rSquared.adjusted}`,
        "F-statistic": `${fStatistic.value}`,
    };
}

/** The address of a term on the glossary page, such as "p-value" or "r-squared". */
function termId(term: string): string {
    return term.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");
}

/** Shows the glossary: every term in a list, with the meaning of the selected one beside it. */
export function renderGlossary(demo: Summary): string {
    const examples = findExamples(demo);
    const entries = Object.entries(GLOSSARY) as [TermName, string][];
    const links = entries.map(
        ([term], i) => `<li><a href="#${termId(term)}"${i === 0 ? ' aria-current="true"' : ""}>${term}</a></li>`,
    );
    const meanings = entries.map(([term, meaning], i) => {
        const example = examples[term];
        return `<article id="${termId(term)}"${i === 0 ? ' class="selected"' : ""}>
<h2>${term}</h2>
<p>${escapeHtml(meaning)}</p>
${example === undefined ? "" : `<p class="in-demo"><a href="/demo/">In the demo</a> <b>${escapeHtml(example)}</b></p>`}
</article>`;
    });
    return `<main class="glossary">
<div class="terms">
<h1>What the terms mean</h1>
<ul>${links.join("")}</ul>
</div>
<div class="meanings" aria-live="polite">${meanings.join("")}</div>
</main>`;
}
