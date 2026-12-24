# Statistics and Methodology

An interactive, mobile-first web app for building intuition in linear regression, research design, missing data, prediction, moderation, and regression diagnostics — with zero external build dependencies (plain HTML, CSS, and ES modules).

## Run Locally

```bash
python3 server.py 8787
```

Then open:
- **On this computer**: `http://127.0.0.1:8787`
- **On your phone (same Wi-Fi / LAN)**: `http://<your-computer-lan-ip>:8787`

Progress is saved automatically in your browser's `localStorage`.

## Chapters

1. **Chapter 1 — Simple Linear Regression (SLR)**: Scatter trends, intercept & slope, residuals vs errors, OLS, centering, step-by-step variance decomposition (`SS_tot = SS_reg + SS_res`), `R²`, `MSE` / `RSE`, `t`/`p`/95% CI, and reading R `summary(lm)` output.
2. **Chapter 2 — Research Design, EDA & Missing Data**: Data Science Cycle, experimental vs observational studies & confounding, Anscombe's Quartet, EDA vs CDA, missingness patterns, covariance coverage, `md.pattern()`, MCAR/MAR/MNAR, and ad-hoc imputation pitfalls.
3. **Chapter 3 — Multiple Linear Regression (MLR) & Categorical Predictors**: Partial slopes, Adjusted `R²`, omnibus `F` vs nested `ΔF` (`anova(m1, m2)`), dummy coding (`G − 1` rule), mixed-equation prediction, and joint categorical significance tests.
4. **Chapter 4 — Prediction, Cross-Validation & Multiple Imputation**: Confidence vs prediction intervals, `R²` vs `MSE`, overfitting, centered new-case prediction, K-Fold CV, 2-way vs 3-way splits, MICE (`PNE`), Pool Late, Rubin's Rules, FMI, and trace plot diagnostics.
5. **Chapter 5 — Moderation & Nonlinearity**: Interaction models, conditional main effects, moderation equations with covariates, Simple Slopes, Johnson-Neyman plots (significance boundary vs effect zero point, continuous-only rule), categorical moderation (`G − 1` interaction terms), and polynomial regression.
6. **Chapter 6 — Regression Assumptions & Influence Diagnostics**: Post-fit LINE diagnostics (Residuals vs Fitted, Q-Q plot of residuals, independence from study design), HC/Sandwich robust SE, multicollinearity & VIF, leverage, externally studentized residuals, Cook's Distance, and sensitivity analysis.
7. **Chapter 7 — Concept Deck, Review Quiz & Final Exam**: Filterable 25-card quick-reference deck, an 18-question review with chapter-by-chapter feedback, and a 30-question final exam with step-by-step explanations and a per-chapter breakdown.

Chapters 1–6 each end with **Reference Cards & Warm-up** followed by a **Chapter Quiz** with step-by-step explanations that link back to the step where each idea was taught.

*Note: Course-specific source mapping and pedagogy audit logs are kept locally in `notes/` (excluded from version control).*

## License

MIT — see [LICENSE](LICENSE).
