/**
 * Short meanings for the statistical terms in R's output, for readers who
 * haven't met them or have forgotten them.
 */
export const GLOSSARY = {
    "Intercept":
        "The model's starting point: the outcome it predicts when everything else in the table is 0.",
    "Estimate":
        "The number the model gives each row, also called the coefficient. For an ordinary number variable, it is how much higher or lower the outcome is, on average, for each additional unit.",
    "Unit":
        "Whatever a variable is measured in, such as dollars, years or percentage points. R's output doesn't say which.",
    "Standard error":
        "Roughly how far an estimate tends to be from the true number, because the data is only a sample. Smaller means more precise.",
    "t value":
        "The estimate divided by its standard error. The further it is from 0, the harder the result is to put down to chance.",
    "p-value":
        "How likely a result at least this strong would be if there were really no relationship. It is not the chance that the result is wrong.",
    "Statistically significant":
        "Usually means a p-value below 0.05, so a result like this would be unlikely if there were no relationship. It doesn't mean the relationship is strong or important.",
    "95% confidence interval":
        "A range of values for the true number that fit the data reasonably well. If the study were repeated many times, about 95% of the ranges made this way would contain the true number.",
    "Baseline group":
        "The group of a category that R compares the other groups with. It has no row of its own in the table.",
    "Residual standard error":
        "Roughly how far the model's predictions typically are from the real values, in the same units as the outcome.",
    "Degrees of freedom":
        "For the residual standard error, the number of rows used minus the number of estimates in the table. More of them means more data to judge the model with.",
    "R-squared":
        "The share of the differences in the outcome that the model accounts for, from 0 (none) to 1 (all). For example, 0.19 means about 19%. R calls it Multiple R-squared.",
    "Adjusted R-squared":
        "R-squared with a penalty for each variable, because adding a variable never lowers R-squared, even if it's useless. It helps when comparing models of the same outcome.",
    "F-statistic":
        "Tests all the variables together, to see if the model does better than having no variables. Its p-value is the easiest part to read.",
};
