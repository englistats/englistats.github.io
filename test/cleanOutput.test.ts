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

test("a whole summary reads the same with or without ##", () => {
    const plain = sample("long-formula");
    expect(parseSummary(withPrefix(plain, "## "))).toEqual(parseSummary(plain));
});
