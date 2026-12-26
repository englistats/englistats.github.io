# Regenerates every sample in this folder. Run from the project's main folder:
#   Rscript samples/make_samples.R
#
# The one exception is gdp.txt, which comes from a course project whose data is
# not in this repo.
save <- function(name, model) {
  writeLines(capture.output(print(summary(model))), file.path("samples", paste0(name, ".txt")))
}

save("simple", lm(mpg ~ wt, data = mtcars))
save("several-variables", lm(mpg ~ wt + hp + qsec, data = mtcars))
save("category", lm(mpg ~ wt + factor(cyl), data = mtcars))
save("dataset-names", lm(mtcars$mpg ~ mtcars$wt + as.factor(mtcars$cyl)))
save("category-text", lm(Sepal.Length ~ Species, data = iris))
save("log-outcome", lm(log(mpg) ~ wt, data = mtcars))
save("log-predictor", lm(mpg ~ log(hp), data = mtcars))
save("log-both", lm(log(mpg) ~ log(hp), data = mtcars))
save("interaction", lm(mpg ~ wt * hp, data = mtcars))
save("polynomial", lm(mpg ~ poly(wt, 2), data = mtcars))
save("missing-values", lm(Ozone ~ Wind, data = airquality))
save("no-intercept", lm(mpg ~ 0 + wt, data = mtcars))
save("intercept-only", lm(mpg ~ 1, data = mtcars))
save("weighted", lm(mpg ~ wt, data = mtcars, weights = qsec))
save("few-rows", lm(dist ~ speed, data = cars[1:5, ]))
save("weak-fit", lm(qsec ~ drat, data = mtcars))

cars2 <- transform(mtcars, wt_doubled = 2 * wt)
save("redundant-variable", lm(mpg ~ wt + wt_doubled, data = cars2))

vehicles <- transform(mtcars, fuel_economy_highway = mpg, engine_displacement = disp,
                    gross_horsepower = hp, rear_axle_ratio = drat, vehicle_weight = wt)
save("long-formula", lm(fuel_economy_highway ~ engine_displacement + gross_horsepower +
                          rear_axle_ratio + vehicle_weight, data = vehicles))

options(show.signif.stars = FALSE)
save("no-stars", lm(mpg ~ wt, data = mtcars))

options(show.signif.stars = TRUE, OutDec = ",")
save("decimal-comma", lm(mpg ~ wt, data = mtcars))
