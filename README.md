![EngliStats](assets/englistats_logo_rectangle.png)

# EngliStats

[![Status: in development](https://img.shields.io/badge/Status-In%20Development-1f3fd1?labelColor=1b1b1f)](#roadmap)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-1f3fd1?labelColor=1b1b1f)](./src)
[![License: MIT](https://img.shields.io/badge/License-MIT-1f3fd1?labelColor=1b1b1f)](./LICENSE)

**EngliStats** turns the regression output of `summary(lm(...))` in R into plain English. It explains the main numbers, gives a range for each estimate it explains, and warns about three common misreadings.

It aims to simplify the output without hiding the statistics. Terms such as R-squared and confidence interval stay in the explanations, and a glossary gives their meanings, to help readers understand their analysis and not just get a shorter version of it.

Think of it as a translation layer: R does the calculations, and EngliStats explains the result.

> [!NOTE]
> EngliStats is in development. The code that reads, explains and checks the output works today. The web page, where anyone will be able to paste their output, is the next step.

## Table of Contents

- [Why EngliStats?](#why-englistats)
- [Key Features](#key-features)
- [When Not to Use EngliStats](#when-not-to-use-englistats)
- [Quick Start](#quick-start)
- [How It Works](#how-it-works)
- [What It Reads](#what-it-reads)
- [What It Explains](#what-it-explains)
- [Confidence Intervals](#confidence-intervals)
- [Warnings](#warnings)
- [Glossary](#glossary)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)
- [Credits](#credits)

## Why EngliStats?

**Regression output is easy to produce and easy to misread.** R prints a dense table of numbers and leaves the interpretation to the reader. A result can be statistically significant and still explain very little, and the same number means different things in different models.

EngliStats was inspired by a statistics project that Arnab Karmokar completed earlier in 2026, on how urbanization relates to GDP per capita across 54 African countries. In that project, the results were interpreted by hand. This is what R printed:

```
                 Estimate Std. Error t value Pr(>|t|)
(Intercept)      -1207.77    1310.11  -0.922  0.36085
urbanization_pct    87.51      25.19   3.474  0.00104 **

Residual standard error: 3403 on 52 degrees of freedom
Multiple R-squared:  0.1884,	Adjusted R-squared:  0.1728
F-statistic: 12.07 on 1 and 52 DF,  p-value: 0.001042
```

This is what EngliStats says about it:

| Part | Explanation |
|---|---|
| **Intercept** | The intercept is the model's starting point: the gdp it predicts when everything else in the table is 0. That is often not a realistic case. |
| **urbanization_pct** | For each additional unit of urbanization_pct, gdp is 87.51 units higher on average. This result is an estimate: the true difference could plausibly be as small as 37 units or as large as 138 units (the 95% confidence interval). |
| **R-squared** | R-squared is 0.1884, so the model accounts for about 19% of the differences in gdp. |
| **F-statistic** | The F-statistic tests the whole model at once. Its p-value is 0.001042, so a result like this would be unlikely if none of the variables were related to gdp. |
| **Residual standard error** | The model's predictions of gdp are typically off by about 3403 units (the residual standard error). |

> [!WARNING]
> This model is statistically significant, but that doesn't mean the relationship is strong. Its R-squared is 0.1884, which means it accounts for only about 19% of the differences in gdp. The rest comes from things that aren't in the model, or from chance.

Every sentence above is the exact text the code produces for that output.

## Key Features

- **Plain English:** Explains each row of the coefficient table, and then the model as a whole.
- **Aware of the model:** Reads the formula first, so variables inside `log()` and categories are interpreted differently from ordinary numbers.
- **Shows uncertainty:** Works out a 95% confidence interval for each variable it explains.
- **Warns about three misreadings:** Points out significant but weak models, results that aren't significant, and missing rows.
- **Includes a glossary:** Gives short meanings for 14 statistical terms, which the web page will show next to the numbers.
- **Predictable:** Uses fixed rules and no AI, so the same output always gives the same explanation.

## When Not to Use EngliStats

EngliStats covers ordinary linear regression in R. Use something else, or a statistician, when:

- **The model isn't from `lm()`.** Logistic regression (`glm`), mixed models and output from Python aren't supported.
- **The question is about cause.** EngliStats says that one value is higher or lower alongside another, never that one changes the other. A regression on its own can't show that.
- **The model needs checking.** The printed summary doesn't show whether the assumptions of linear regression hold, so EngliStats can't tell either.
- **The interest is in an interaction or a curve.** Those rows can't be read one at a time. EngliStats says so instead of giving a misleading sentence.

## Quick Start

**Work in progress.** EngliStats isn't ready to use yet. There will be two ways to use it:

- **Web page:** paste the output from R and read the explanation, with nothing to install.
- **npm package:** add EngliStats to other tools and projects.

## How It Works

```mermaid
flowchart LR
    A[Pasted R output] --> B[1. Clean]
    B --> C[2. Read]
    C --> D[3. Recognize]
    D --> E[4. Explain]
    C --> F[5. Check]
    E --> G[Plain English]
    F --> G
```

| Step | What it does | For the `urbanization_pct` row |
|---|---|---|
| **1. Clean** | Removes the `##` or `#>` that R Markdown puts in front of each line | Nothing to remove |
| **2. Read** | Finds each number and records what it is | Estimate 87.51, standard error 25.19, p-value 0.00104 |
| **3. Recognize** | Compares the row with the formula, `gdp ~ urbanization_pct`, to see what kind of variable it is | A number, with neither side logged |
| **4. Explain** | Picks the sentence for that kind of variable and fills in the numbers | "For each additional unit of urbanization_pct…" |
| **5. Check** | Tests the whole model against each warning rule | Significant, but with a low R-squared |

The steps don't depend on a web page. They take text in and give text back, so the same code can be used on a page, in a package or in another tool.

## What It Reads

`parseSummary` turns the pasted text into one structured object:

| Field | Meaning | GDP example |
|---|---|---|
| `formula` | The model formula from the `Call:` section | `gdp ~ urbanization_pct` |
| `weighted` | Whether the model was fitted with weights | `false` |
| `coefficients` | One entry per row: name, estimate, standard error, t value and p-value | 2 rows |
| `residualError` | The residual standard error and its degrees of freedom | 3403 on 52 |
| `rSquared` | Multiple and adjusted R-squared | 0.1884 and 0.1728 |
| `fStatistic` | The F-statistic, its two degrees of freedom and its p-value | 12.07 on 1 and 52, p = 0.001042 |
| `droppedRows` | How many rows R left out because of missing values | 0 |

<details>
<summary><strong>The full object for the GDP example</strong></summary>

```json
{
  "formula": "gdp ~ urbanization_pct",
  "weighted": false,
  "coefficients": [
    {
      "name": "(Intercept)",
      "estimate": -1207.77,
      "stdError": 1310.11,
      "tValue": -0.922,
      "pValue": 0.36085,
      "pIsBelow": false
    },
    {
      "name": "urbanization_pct",
      "estimate": 87.51,
      "stdError": 25.19,
      "tValue": 3.474,
      "pValue": 0.00104,
      "pIsBelow": false
    }
  ],
  "residualError": { "value": 3403, "df": 52 },
  "rSquared": { "multiple": 0.1884, "adjusted": 0.1728 },
  "fStatistic": {
    "value": 12.07,
    "df1": 1,
    "df2": 52,
    "pValue": 0.001042,
    "pIsBelow": false
  },
  "droppedRows": 0
}
```

</details>

Some details of R's output need special care:

- **Long formulas:** R splits them over several lines. The parser counts brackets to find where the formula really ends, so `log(hp)` or `poly(wt, 2)` doesn't cut it short.
- **Tiny p-values:** R prints `< 2e-16` when a p-value is too small to show. `pIsBelow` records that the real value is smaller than the number given.
- **Variables R left out:** when a variable repeats information already in the model, its row is `NA`. EngliStats says that it was left out, and doesn't count it as part of the model.
- **Missing parts:** a part that isn't in the pasted text is recorded as `null`, and the sentences that need it are skipped.

## What It Explains

The formula decides how a number should be read. In these examples, *b* is the estimate:

| Kind of model | Example | Calculation | Explanation |
|---|---|---|---|
| Number variable | `mpg ~ wt` | *b* | For each additional unit of wt, mpg is 5.3445 units lower on average. |
| Logged outcome | `log(mpg) ~ wt` | 100 × (e<sup>*b*</sup> − 1) | For each additional unit of wt, a typical mpg is 23.8% lower. |
| Logged variable | `mpg ~ log(hp)` | *b* ÷ 100 | For each 1% increase in hp, mpg is about 0.108 units lower on average. |
| Both logged | `log(mpg) ~ log(hp)` | *b*, as a percentage | For each 1% increase in hp, a typical mpg is about 0.53% lower. |
| Category | `mpg ~ wt + factor(cyl)` | *b* | In group 6 of cyl, mpg is 4.2556 units lower on average than in the baseline group, comparing cases with the same wt. The baseline is the group of cyl that has no row in the table. |

A category with a logged outcome uses the same percentage calculation as any other logged outcome. When a model has several variables, each sentence names the ones being held equal.

Some rows get a different kind of answer:

| Row | What EngliStats says |
|---|---|
| Part of an interaction or curve, such as `wt:hp` or `poly(wt, 2)1` | wt:hp can't be read on its own, because its meaning depends on other rows in the table. |
| Left out by R | R left out wt_doubled because it repeats information already in the model. |
| Not recognized, such as a variable inside `sqrt()` | EngliStats can't explain sqrt(wt) yet. |

## Confidence Intervals

An estimate comes from limited data, so the true number could be somewhat lower or higher. EngliStats works out a 95% confidence interval for each number, logged and category row:

```
margin   = t × standard error
interval = estimate − margin  to  estimate + margin
```

The value of *t* comes from the t distribution and depends on the degrees of freedom. It is close to 2 for most models, and larger when there are few rows. For the GDP example it is 2.007, so the margin is 2.007 × 25.19 ≈ 50.5, and the interval is about 37 to 138.

Three details:

- **No statistics library:** *t* is calculated in `tDistribution.ts`, using a standard formula for whole degrees of freedom (Abramowitz and Stegun, 26.7.3 and 26.7.4).
- **Logged models:** each end of the interval is converted in the same way as the estimate, so the range is in the same units as the sentence.
- **Rounding:** R prints rounded numbers, so the last digit can differ slightly from R's own `confint()`.

When the interval includes 0, the explanation says that the true difference could be "no difference at all".

## Warnings

| Warning | When it appears | Why it matters |
|---|---|---|
| **Significant, but weak** | The model's p-value is below 0.05 and its R-squared is below 0.25 | "Significant" is easily mistaken for "strong" |
| **Not significant** | A variable's p-value is 0.05 or more | A high p-value doesn't prove there is no relationship |
| **Rows left out** | R dropped rows with missing values | The results only describe the complete rows |

The 0.05 limit is the usual convention. The 0.25 limit is a choice made for EngliStats, not a statistical rule, because what counts as a low R-squared differs between fields.

## Glossary

EngliStats includes short meanings for 14 terms in regression output, which the web page will show next to the numbers. For example:

- **p-value:** How likely a result at least this strong would be if there were really no relationship. It is not the chance that the result is wrong.
- **Standard error:** Roughly how far an estimate tends to be from the true number, because the data is only a sample. Smaller means more precise.
- **R-squared:** The share of the differences in the outcome that the model accounts for, from 0 (none) to 1 (all). For example, 0.19 means about 19%. R calls it Multiple R-squared.

The full list is in [`glossary.ts`](./src/glossary.ts).

## Testing

With [Node.js](https://nodejs.org) installed, run these in a copy of this repository:

```bash
npm install
npm test
npm run typecheck
```

80 automated tests check the numbers and the sentences. They use 19 real R outputs from the [`samples`](./samples) folder, covering logged models, categories, interactions, curves, weights, missing values and more. The confidence intervals are checked against results from R itself.

All the samples except `gdp.txt` use datasets that come with R, and [`make_samples.R`](./samples/make_samples.R) creates them again.

## Project Structure

| File | What it does |
|---|---|
| **Clean and read** | |
| `src/cleanOutput.ts` | Removes the marks that R Markdown adds |
| `src/formula.ts`, `coefficients.ts`, `rSquared.ts`, `fStatistic.ts`, `residualError.ts`, `droppedRows.ts` | Read one part of the output each |
| `src/summary.ts` | Puts the parts together into one object |
| **Recognize and explain** | |
| `src/terms.ts` | Works out what kind of variable each row stands for |
| `src/readings.ts` | Holds the sentence for each kind of variable |
| `src/explain.ts` | Chooses the right sentence for a row |
| `src/interval.ts`, `tDistribution.ts` | Work out the confidence intervals |
| `src/model.ts` | Explains the model as a whole |
| **Check and teach** | |
| `src/warnings.ts` | Checks for common misreadings |
| `src/glossary.ts` | Holds the meanings of statistical terms |
| **Test** | |
| `samples/` | Real R outputs |
| `test/` | The automated tests |

## Roadmap

- [x] Read the output of `summary(lm(...))`
- [x] Explain each row, with a 95% confidence interval for the variables
- [x] Explain the model as a whole
- [x] Warn about three common misreadings
- [ ] Build the web page, with the meaning of each term next to the numbers
- [ ] Offer a short version of the results to paste into an AI assistant
- [ ] Publish an npm package
- [ ] Support regression output from Python

## Credits

EngliStats is created and maintained by [Arnab Karmokar](https://github.com/arnabkk).

## License

[MIT](./LICENSE)
