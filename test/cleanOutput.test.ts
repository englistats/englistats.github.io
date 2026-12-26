import { expect, test } from "vitest";
import { cleanOutput } from "../src/cleanOutput";
import { parseSummary } from "../src/summary";
import { sample } from "./sample";

/** Adds a prefix to every line, the way R Markdown does. */
function withPrefix(text: string, prefix: string): string {
    return text
        .split("\n")
        .map((line) => prefix + line)
        .join("\n");
}

test("removes ## from the start of every line", () => {
    expect(cleanOutput("## Call:\n## lm(formula = mpg ~ wt)\n##\n")).toBe(
        "Call:\nlm(formula = mpg ~ wt)\n\n",
    );
});

test("removes #> as well", () => {
    expect(cleanOutput("#> Call:\n#> Residuals:")).toBe("Call:\nResiduals:");
});

test("leaves ordinary output alone", () => {
    expect(cleanOutput(sample("simple"))).toBe(sample("simple"));
});

test("decimal commas read the same as points", () => {
    expect(parseSummary(sample("decimal-comma"))).toEqual(parseSummary(sample("simple")));
});

test("a comma that isn't in a number stays", () => {
    const text = "lm(formula = y ~ poly(x, 2) + cut(z, 3))\ncut(z, 3)(1,2]  -3,878  0,633  -6,129 1,12e-06 ***\n";
    expect(cleanOutput(text)).toBe(
        "lm(formula = y ~ poly(x, 2) + cut(z, 3))\ncut(z, 3)(1,2]  -3.878  0.633  -6.129 1.12e-06 ***\n",
    );
});

test("a whole summary reads the same with or without ##", () => {
    const plain = sample("long-formula");
    expect(parseSummary(withPrefix(plain, "## "))).toEqual(parseSummary(plain));
});
