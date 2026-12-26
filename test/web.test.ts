import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { explainText, findFunction } from "../web/explainText";
import { fillPage } from "../web/fillPage";
import { readFunction } from "../web/readFunction";
import {
    escapeHtml,
    renderDocsMenu,
    renderEmpty,
    renderGlossary,
    renderHeader,
    renderMismatch,
    renderNoFormula,
    renderNotFound,
    renderResults,
} from "../web/render";
import { explainRow } from "../src/explain";
import { GLOSSARY } from "../src/glossary";
import { parseSummary } from "../src/summary";
import { sample } from "./sample";

/** A result without the "Call:" line, as when only the table was copied. */
function withoutCall(name: string): string {
    const output = sample(name);
    return output.slice(output.indexOf("Coefficients:"));
}

test("an empty result asks for some output", () => {
    expect(explainText("", "")).toEqual({ html: renderEmpty(), problemIn: "result" });
    expect(explainText("lm(y ~ x)", "  \n ").html).toBe(renderEmpty());
});

test("a result without a coefficient table says so", () => {
    expect(explainText("lm(y ~ x)", "hello")).toEqual({ html: renderNotFound(), problemIn: "result" });
});

test("a result without its function says what is missing", () => {
    expect(explainText("", withoutCall("gdp"))).toEqual({ html: renderNoFormula(), problemIn: "function" });
});

test("a function with other variables than the result is not used", () => {
    expect(explainText("lm(mpg ~ wt)", withoutCall("several-variables")).html).toBe(renderMismatch());
    expect(explainText("lm(gdp ~ urbanization_pct + area)", withoutCall("gdp")).html).toBe(renderMismatch());
});

test("a whole result is explained without the function", () => {
    const html = renderResults(parseSummary(sample("gdp"))!);
    expect(explainText("", sample("gdp"))).toEqual({ html, problemIn: null });
});

test("a function written by hand gives the same explanation as R's own", () => {
    const html = explainText("", sample("category")).html;
    expect(explainText("lm(mpg~wt+factor(cyl),mtcars)", withoutCall("category")).html).toBe(html);
});

test("a function with the dataset in its names works without the \"Call:\" line", () => {
    const written = "lm(mtcars$mpg ~ mtcars$wt + as.factor(mtcars$cyl))";
    const { html } = explainText(written, withoutCall("dataset-names"));
    expect(html).toBe(explainText("", sample("dataset-names")).html);
    expect(html).toContain("For each additional unit of wt, mpg is 3.2056 units lower");
});

test("the function box is filled in from the result", () => {
    expect(findFunction(sample("gdp"))).toBe("lm(gdp ~ urbanization_pct)");
    expect(findFunction(withoutCall("gdp"))).toBeNull();
});

test("a function can be written in different ways", () => {
    expect(readFunction("summary(lm(gdp ~ urban, data = africa))")).toBe("gdp ~ urban");
    expect(readFunction("model <- lm(data = africa, formula = log(gdp)~poly(urban,2))")).toBe("log(gdp) ~ poly(urban, 2)");
    expect(readFunction("gdp ~ urban")).toBe("gdp ~ urban");
    expect(readFunction("glm(gdp ~ urban)")).toBeNull();
    expect(readFunction("hello")).toBeNull();
});

test("the results show the explanations, the model and the warnings", () => {
    const html = renderResults(parseSummary(sample("gdp"))!);
    expect(html).toContain("For each additional unit of urbanization_pct, gdp is 87.51 units higher");
    expect(html).toContain("R-squared is 0.1884");
    expect(html).toContain("doesn't mean the relationship is strong");
    expect(html).toContain(">0.00104</td>");
    expect(html).toContain(">37 to 138</td>");
});

test("a tiny p-value keeps R's < sign", () => {
    expect(renderResults(parseSummary(sample("simple"))!)).toContain(">&lt; 2e-16</td>");
});

test("a small p-value is written the way R writes it", () => {
    expect(renderResults(parseSummary(sample("several-variables"))!)).toContain(">3.22e-06</td>");
});

test("a variable R left out has no numbers to show", () => {
    const html = renderResults(parseSummary(sample("redundant-variable"))!);
    expect(html).not.toContain("NaN");
    expect(html).toContain("Left out by R");
});

test("nothing in the results is hidden", () => {
    const html = renderResults(parseSummary(sample("gdp"))!);
    expect(html).not.toMatch(/<details| hidden[ >]/);
    expect(html).toContain("The intercept is the model's starting point");
    expect(html).toContain("The F-statistic tests the whole model at once");
});

test("pasted text is never treated as HTML", () => {
    const unsafe = sample("simple").replaceAll("wt", "<img/src=x>");
    const { html } = explainText("", unsafe);
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img/src=x&gt;");
});

test("the glossary shows every term", () => {
    const html = renderGlossary(parseSummary(sample("gdp"))!);
    expect(html.match(/<article/g)).toHaveLength(Object.keys(GLOSSARY).length);
    expect(html).toContain('<a href="#adjusted-r-squared">Adjusted R-squared</a>');
    expect(html).toContain('<article id="adjusted-r-squared">');
});

test("the glossary uses the numbers from the demo as examples", () => {
    const html = renderGlossary(parseSummary(sample("gdp"))!);
    expect(html).toContain("<b>0.00104 is below 0.05</b>");
    expect(html).toContain("<b>37 to 138</b>");
});

test("the menu marks the current page", () => {
    expect(renderHeader("/glossary/")).toContain('<a href="/glossary/" aria-current="page">');
    expect(renderHeader("/glossary/").match(/aria-current/g)).toHaveLength(1);
});

test("every page has a link to GitHub", () => {
    expect(renderHeader("/")).toContain('href="https://github.com/englistats/englistats.github.io"');
});

test("the footer names the license and the owner", () => {
    const html = fillPage("<!-- footer -->", "/index.html");
    expect(html).toContain("MIT License");
    expect(html).toContain("Arnab Karmokar");
});

test("the first page has the two boxes, and the demo has only its results", () => {
    expect(fillPage("<!-- tool -->", "/index.html")).toContain("<textarea");
    const demo = fillPage("<!-- demo -->", "/demo/index.html");
    expect(demo).not.toContain("<textarea");
    expect(demo).toContain("lm(gdp ~ urbanization_pct)");
    expect(demo).not.toContain("Residuals:");
    expect(demo).toContain("Residual standard error: 3403");
    expect(demo).toContain("gdp is 87.51 units higher");
});

/** The text of a page in the docs, before the menus are added to it. */
function docsPage(path: string): string {
    return readFileSync(new URL(`../docs/${path}`, import.meta.url), "utf8");
}

test("the example in the guide is what R prints and what the code says", () => {
    const page = docsPage("index.html");
    const summary = parseSummary(sample("simple"))!;
    expect(page).toContain(`<pre tabindex="0">${escapeHtml(sample("simple").trim())}</pre>`);
    expect(page).toContain(`<blockquote>${explainRow(summary.coefficients[1], summary)}</blockquote>`);
});

test("the examples in the technical reference are what the code says", () => {
    const page = docsPage("reference/index.html");
    for (const name of ["simple", "log-outcome", "log-predictor", "log-both", "category"]) {
        const summary = parseSummary(sample(name))!;
        // In the category sample, the first group comes after the intercept and wt.
        const row = summary.coefficients[name === "category" ? 2 : 1];
        const [sentence] = explainRow(row, summary).split(/(?<=\.) (?=[A-Z])/);
        expect(page).toContain(`<dd>${sentence}</dd>`);
    }
});

test("the menu of the docs lists the headings of the current page", () => {
    const menu = renderDocsMenu("/docs/", docsPage("index.html"));
    expect(menu).toContain('<a href="/docs/" aria-current="page">How to use</a>');
    expect(menu).toContain('<a href="#copy">2. Copy the summary</a>');
    expect(menu).toContain('<a href="/docs/reference/">Technical reference</a>');
});

test("output from other kinds of models is not explained", () => {
    const table = `            Estimate Std. Error z value Pr(>|z|)
(Intercept)   12.040      4.510   2.670  0.00759 **
wt            -4.024      1.436  -2.801  0.00509 **`;
    const call = "Call:\nglm(formula = am ~ wt, family = binomial, data = mtcars)\n\n";
    for (const result of [call + table, table, call + table.replace("z value", "t value")]) {
        expect(explainText("lm(am ~ wt)", result).html).toContain("This isn't from lm()");
    }
});
