# EngliStats

**Your regression output, in plain English.**

## Motivation

EngliStats was inspired by a statistics project that Arnab Karmokar completed earlier in 2026, on how urbanization relates to GDP per capita across 54 African countries.

In that project, the results were interpreted by hand, with care taken over what each number meant. EngliStats was created to do that step automatically, so that regression results are quicker to interpret and easier to understand.

## Problem

Regression output is a dense table of numbers with little explanation. It doesn't say what each number means, and it is easy to draw the wrong conclusion from it. A result can be statistically significant and still too small to matter, or show a relationship without showing a cause.

## Solution

EngliStats will turn regression output into clear, everyday language. It will explain what the results say and point out where they are commonly misread. The finished tool will be a free web page: paste in the output from R, and read the explanation.

The part that reads and explains the output already works. The warnings and the web page are still to come.

## Example

This is the result from the project that inspired EngliStats, relating the share of people living in urban areas to GDP per capita. R reports it like this:

```
                 Estimate Std. Error t value Pr(>|t|)
(Intercept)      -1207.77    1310.11  -0.922  0.36085
urbanization_pct    87.51      25.19   3.474  0.00104 **
```

EngliStats explains the same two rows like this:

> The intercept is the predicted gdp when everything else in the model is 0, or at its baseline group. That is often not a realistic case.
>
> Each extra unit of urbanization_pct goes with gdp being 87.51 units higher on average.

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
| **4. Explain** | Picks the sentence that fits that kind of variable and fills in the numbers | "Each extra unit of urbanization_pct goes with…" |

The same number means different things in different models, so the formula decides how it should be read.

## What it can explain

| Kind of model | Example | How it is explained |
|---|---|---|
| Number variable | `mpg ~ wt` | Each extra unit of wt goes with mpg being 5.3445 units lower on average. |
| Logged outcome | `log(mpg) ~ wt` | Each extra unit of wt goes with a typical mpg that is 23.8% lower. |
| Logged variable | `mpg ~ log(hp)` | A 1% rise in hp goes with mpg being about 0.108 units lower on average. |
| Both logged | `log(mpg) ~ log(hp)` | A 1% rise in hp goes with a typical mpg that is about 0.53% lower. |
| Category | `mpg ~ wt + factor(cyl)` | Compared with the baseline group of cyl, group 6 goes with mpg being 4.2556 units lower on average, holding wt fixed. |

Two principles shape every sentence:

- **No claims about cause.** Explanations say "goes with", because a regression on its own does not show that one thing causes another.
- **No guessing.** Some rows cannot be read alone, such as those in interactions and curves. EngliStats says so, and it also says when it does not recognize a model.

## Status

EngliStats is in early development and is not yet available to use.

**Done**

- [x] Read the output of `summary(lm(...))` in R: the formula, the coefficient table, R-squared, the F-statistic, the residual standard error and the number of rows left out
- [x] Handle output copied from R Markdown, models with weights, missing values and variables that R leaves out
- [x] Explain the five kinds of model in the table above

**Next**

- [ ] Warn about common misreadings, such as treating a significant result as a large one
- [ ] Explain the results for the whole model, such as R-squared and the F-statistic
- [ ] Add 95% confidence intervals
- [ ] Build the web page
- [ ] Offer a short version of the results to paste into an AI assistant

**Later**

- [ ] Publish an npm package, so that other developers can use EngliStats in their own tools
- [ ] Support regression output from Python

## Project structure

| Folder | Contents |
|---|---|
| `src` | The code. `summary.ts` covers steps 1 and 2, `terms.ts` step 3, and `explain.ts` and `readings.ts` step 4 |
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
