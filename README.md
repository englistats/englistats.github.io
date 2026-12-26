![EngliStats](assets/englistats_logo_rectangle.png)

# EngliStats

[![Status: in development](https://img.shields.io/badge/Status-In%20Development-1f3fd1?labelColor=1b1b1f)](#roadmap)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-1f3fd1?labelColor=1b1b1f)](./src)
[![License: MIT](https://img.shields.io/badge/License-MIT-1f3fd1?labelColor=1b1b1f)](./LICENSE)

**EngliStats** takes what `summary(lm(...))` prints in R and writes out what each number means in plain English.

**[Try it](https://englistats.github.io)** · [Demo](https://englistats.github.io/demo/) · [Docs](https://englistats.github.io/docs/) · [Glossary](https://englistats.github.io/glossary/) · [About](https://englistats.github.io/about/)

## Example

R prints this:

```
                 Estimate Std. Error t value Pr(>|t|)
(Intercept)      -1207.77    1310.11  -0.922  0.36085
urbanization_pct    87.51      25.19   3.474  0.00104 **
```

EngliStats says this:

> For each additional unit of urbanization_pct, gdp is 87.51 units higher on average. This result is an estimate: the true difference could plausibly be as small as 37 units or as large as 138 units (the 95% confidence interval).

The [demo](https://englistats.github.io/demo/) shows the full result.

## Key Features

- **Plain English:** Explains each row of the table, and then the model as a whole.
- **Aware of the model:** Reads logged variables and categories differently from ordinary numbers.
- **Shows uncertainty:** Works out a 95% confidence interval for each variable it explains.
- **Warns about misreadings:** Points out significant but weak models, results that aren't significant, and missing rows.
- **Predictable and private:** Uses fixed rules and no AI, and runs entirely in the browser.

The [technical reference](https://englistats.github.io/docs/reference/) has the rules and formulas behind each explanation, and what EngliStats doesn't cover.

## Quick Start

1. In R, run `summary()` on a model made with `lm()`, and copy everything it prints.
2. Open [englistats.github.io](https://englistats.github.io), and paste it into the **Result** box. The **Function** box fills itself in.
3. Click **Explain it**.

The [guide](https://englistats.github.io/docs/) shows each step with an example.

## Development

With [Node.js](https://nodejs.org) installed, run these in a copy of this repository:

```bash
npm install
npm run dev        # open the web page on your own computer
npm test           # run the automated tests
npm run typecheck
```

| Folder | What is in it |
|---|---|
| `src/` | Reads R's output and writes the explanations. It doesn't depend on the web page. |
| `web/` | The design and behavior of the web page |
| `demo/`, `docs/`, `glossary/`, `about/` | The other pages, next to `index.html` |
| `samples/` | 21 real R outputs. [`make_samples.R`](./samples/make_samples.R) creates all of them except `gdp.txt`. |
| `test/` | The automated tests, which use the samples |

Each push to `main` tests, builds and publishes the site.

## Roadmap

- [x] Explain each row and the model as a whole
- [x] Add confidence intervals, warnings and a glossary
- [x] Build the web page and its docs
- [ ] Offer a short version of the results to paste into an AI assistant
- [ ] Publish an npm package
- [ ] Support regression output from Python

## Credits

EngliStats is created and maintained by [Arnab Karmokar](https://github.com/arnabkk).

## License

[MIT](./LICENSE)
