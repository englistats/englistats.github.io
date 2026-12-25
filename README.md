# EngliStats

**Your regression output, in plain English.**

## Motivation

EngliStats was inspired by a statistics project that Arnab Karmokar completed earlier in 2026, on how urbanization relates to GDP per capita across 54 African countries.

In that project, the results were interpreted by hand, with care taken over what each number meant. EngliStats was created to do that step automatically, so that regression results are quicker to interpret and easier to understand.

## Problem

Regression output is a dense table of numbers with little explanation. It doesn't say what each number means, and it is easy to draw the wrong conclusion from it. A result can be statistically significant and still too small to matter, or show a relationship without showing a cause.

## Solution

EngliStats will turn regression output into clear, everyday language. It will explain what the results say and point out where they are commonly misread. It will also explain the statistical terms behind them, so that readers come away understanding their analysis better, not just with a simpler version of it. The finished tool will be a free web page: paste in the output from R, and read the explanation.

The part that reads the output, explains it and warns about common misreadings already works. The web page is still to come.

## Example

This is the result from the project that inspired EngliStats, relating the share of people living in urban areas to GDP per capita. R reports it like this:

```
                 Estimate Std. Error t value Pr(>|t|)
(Intercept)      -1207.77    1310.11  -0.922  0.36085
urbanization_pct    87.51      25.19   3.474  0.00104 **

Residual standard error: 3403 on 52 degrees of freedom
Multiple R-squared:  0.1884,	Adjusted R-squared:  0.1728
F-statistic: 12.07 on 1 and 52 DF,  p-value: 0.001042
```

EngliStats explains the two rows of the table like this:

> The intercept is the model's starting point: the gdp it predicts when everything else in the table is 0. That is often not a realistic case.
>
> For each additional unit of urbanization_pct, gdp is 87.51 units higher on average. This result is an estimate: the true difference could plausibly be as small as 37 units or as large as 138 units (the 95% confidence interval).

It also explains the model as a whole:

> R-squared is 0.1884, so the model accounts for about 19% of the differences in gdp.
>
> The F-statistic tests the whole model at once. Its p-value is 0.001042, so a result like this would be unlikely if none of the variables were related to gdp.
>
> The model's predictions of gdp are typically off by about 3403 units (the residual standard error).

Finally, it uses the last two lines to warn about a likely misreading:

> This model is statistically significant, but that doesn't mean the relationship is strong. Its R-squared is 0.1884, which means it accounts for only about 19% of the differences in gdp. The rest comes from things that aren't in the model, or from chance.

## How it works

EngliStats follows fixed rules. It does not use AI, so the same output always gives the same explanation, and every sentence can be traced back to a rule and a number.

```mermaid
flowchart LR
    A[Pasted R output] --> B[1. Clean]
    B --> C[2. Read]
    C --> D[3. Recognize]
    D --> E[4. Explain]
    E --> F[Plain English]
```

Each step hands its result to the next. This is what happens to the `urbanization_pct` row above:

| Step | What it does | Result for this row |
|---|---|---|
| **1. Clean** | Removes the `##` marks that R Markdown adds to each line | Nothing to remove here |
| **2. Read** | Finds each number and records what it is | Estimate 87.51, standard error 25.19, p-value 0.00104 |
| **3. Recognize** | Compares the row with the model's formula, `gdp ~ urbanization_pct`, to see what kind of variable it is | A number, with neither side on a log scale |
| **4. Explain** | Picks the sentence that fits that kind of variable and fills in the numbers | "For each additional unit of urbanization_pct…" |

The same number means different things in different models, so the formula decides how it should be read.

## What it can explain

| Kind of model | Example | How it is explained |
|---|---|---|
| Number variable | `mpg ~ wt` | For each additional unit of wt, mpg is 5.3445 units lower on average. |
| Logged outcome | `log(mpg) ~ wt` | For each additional unit of wt, a typical mpg is 23.8% lower. |
| Logged variable | `mpg ~ log(hp)` | For each 1% increase in hp, mpg is about 0.108 units lower on average. |
| Both logged | `log(mpg) ~ log(hp)` | For each 1% increase in hp, a typical mpg is about 0.53% lower. |
| Category | `mpg ~ wt + factor(cyl)` | In group 6 of cyl, mpg is 4.2556 units lower on average than in the baseline group, comparing cases with the same wt. The baseline is the group of cyl that has no row in the table. |

Two principles shape every sentence:

- **No claims about cause.** Explanations say that one value is higher or lower alongside another, not that one changes the other, because a regression on its own does not show that one thing causes another.
- **No guessing.** Some rows cannot be read alone, such as those in interactions and curves. EngliStats says so, and it also says when it does not recognize a model.

## Status

EngliStats is in early development and is not yet available to use.

**Done**

- [x] Read the output of `summary(lm(...))` in R: the formula, the coefficient table, R-squared, the F-statistic, the residual standard error and the number of rows left out
- [x] Handle output copied from R Markdown, models with weights, missing values and variables that R leaves out
- [x] Explain the five kinds of model in the table above, with a 95% confidence interval for each result
- [x] Explain the results for the whole model: R-squared, the F-statistic and the residual standard error
- [x] Warn about three common misreadings: rows with missing values, a significant model that explains little, and variables that aren't significant

**Next**

- [ ] Build the web page, with a short meaning for each statistical term, such as p-value and R-squared
- [ ] Offer a short version of the results to paste into an AI assistant

**Later**

- [ ] Publish an npm package, so that other developers can use EngliStats in their own tools
- [ ] Support regression output from Python

## Project structure

| Folder | Contents |
|---|---|
| `src` | The code. `summary.ts` covers steps 1 and 2, `terms.ts` step 3, and `explain.ts`, `readings.ts` and `model.ts` step 4. `warnings.ts` checks for common misreadings, and `glossary.ts` holds the meanings of statistical terms |
| `samples` | Real R outputs used to check the code |
| `test` | Automated tests that compare the results with the expected numbers and sentences |

To run the tests, install [Node.js](https://nodejs.org) and then run:

```bash
npm install
npm test
```

## Author

EngliStats is created and maintained by [Arnab Karmokar](https://github.com/arnabkk).

## License

EngliStats is released under the [MIT License](LICENSE).
