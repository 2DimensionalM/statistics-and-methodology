# stat-studio Design Standard & Pedagogy Audit Log

## 6-Point Design Checklist (Applied to Every Frame in Every Chapter)
1. **Pyramid, no jumps**: Each frame opens with *why we need this now* (causal bridge from the previous frame), then *what it is*, then a *"so…"* takeaway.
2. **One new concept per frame**: At most one new concept, term, or symbol per frame; no undefined jargon.
3. **Numbers have provenance**: One continuous worked example with every number visibly derived; software-computed numbers explicitly labeled as R output.
4. **Narrative, not blocks**: Visuals and tables illustrate the story with prose between them; no stacked chart-block + table-block dumps.
5. **Course content is the scope**: Syllabus + lecture decks define what is taught and tested; mock exams/quizzes guide style only; quizzes cover all key points.
6. **Clean and general**: No filler slogans, no school-internal codes, dates, or platform names.

---

# stat-studio Frame-Level Pedagogy Audit Log

**Pedagogy Rules Enforced Across All 32 Stages (W1–W7)**:
1. At most **ONE new concept / term / symbol per frame** (visual first, name second).
2. **No sudden info dumps** (every frame concise, $\le 250$ visible chars of prose).
3. **No logic gaps** (every concept/symbol referenced later was explicitly taught earlier).
4. **No untaught quiz items** (every quiz, clinic, and mock exam question tests only material taught beforehand).

---

## Week-by-Week Audit & Fixes (W1–W7)

### Week 1
- **`w1_model.js`**: *Problem*: Step 5 quiz asked about Cars93 $X=0$ extrapolation and non-causal slope interpretation without a dedicated teaching frame. *Fix*: Inserted Step 5 visual teaching frame covering $X=0$ extrapolation & "average association $\ne$ causal" before Step 6 quiz.
- **`w1_estimation.js`**: *Problem*: Step 4 dumped $\bar{Y}$, $SS_{tot}$, $SS_{reg}$, $SS_{res}$, $R^2$, MSE, RSE, $df=n-2$, causation trap, and linearity trap all at once. *Fix*: Rebuilt into a 13-step visual-first micro-chain (Steps 4–12 teach 1 idea per frame before Step 13 quiz).
- **`w1_inference.js`**: *Problem*: Step 2 bundled $t$, $p$, and 95% CI; CI width/precision and SE inaccuracy consequences were missing. *Fix*: Split into 7 clean steps: SE → $t$ (general $\beta_{1,0}$) → two-tailed $p$ → 95% CI → R `summary(lm)` → CI width & SE cascade → Quiz.

### Week 2
- **`w2_design.js`**: *Problem*: Missing Data Science Cycle (required vs optional steps) and dedicated EDA vs CDA frame before quiz. *Fix*: Added Step 1 (Data Science Cycle) and Step 4 (EDA vs CDA) before Step 5 quiz.
- **`w2_missing.js`**: *Problem*: Missing Covariance Coverage (%) calculation and `mice::md.pattern()` reading. *Fix*: Added Step 2 (Covariance Coverage walkthrough) and Step 3 (`md.pattern()` matrix reading) before MCAR/MAR/MNAR & quiz.
- **`w2_traps.js`**: *Problem*: Quiz referenced `Type I error` (假阳性) before defining it; MCAR vs MAR unbiasedness needed clearer contrast. *Fix*: Explicitly defined Type I error and unbiasedness table before the quiz.

### Week 3
- **`w3_partial.js`**: *Problem*: Partial slope wording and centered MLR intercept were compressed into the quiz step. *Fix*: Added dedicated Step 2 teaching frame before Step 3 quiz.
- **`w3_variance.js`**: *Problem*: Adjusted $R^2$, Omnibus F, and nested $\Delta F$ (`anova`) were crammed together. *Fix*: Split into 4 steps (Adjusted $R^2$ → Omnibus F → Nested $\Delta F$ `anova(m1, m2)` → Quiz).
- **`w3_dummy.js`**: *Problem*: Missing sign-direction warning, mixed dummy+continuous numeric prediction walkthrough, and 3-case categorical testing table. *Fix*: Added Step 2 (numeric substitution) and Step 3 (3-case decision table) before Step 4 quiz.

### Week 4
- **`w4_pred.js`**: *Problem*: Missing $R^2$ vs MSE contrast and centered new-sample substitution rule ($X_c = X_{new} - \bar{X}_{train}$). *Fix*: Added Step 3 ($R^2$ vs MSE) and Step 4 (centering substitution) before Step 5 quiz.
- **`w4_cv.js`**: *Problem*: Missing `cv.lm()` K-error count and dedicated 2-way vs 3-way split teaching frame before quiz. *Fix*: Added `cv.lm()` note in Step 1 and Step 2 (2-way vs 3-way split) before Step 3 quiz.
- **`w4_mi.js`**: *Problem*: Single-imputation uncertainty (P/PN/PNE), Pool Late, Rubin's Rules ($B$), FMI timing, and Trace Plot were packed into too few frames. *Fix*: Split cleanly into 5 steps (P/PN/PNE → Impute/Analyze/Pool Late → Rubin's Rules + smaller $B$ + FMI timing → Trace Plot `maxit` vs `m` → Quiz).

### Week 5
- **`w5_mod.js`**: *Problem*: Conditional Main Effects and writing moderation equations with covariates needed explicit teaching before quiz. *Fix*: Added dedicated frames for Conditional Main Effects and covariate moderation equations before quiz.
- **`w5_jn.js`**: *Problem*: Quiz tested significance boundary vs effect zero point without an explicit visual contrast; continuous-only J-N rule was missing. *Fix*: Added dedicated frames for Boundary vs Zero Point and Continuous-Only prerequisite before quiz.
- **`w5_catpoly.js`**: *Problem*: $G-1$ categorical interaction count and polynomial local tangent slope ($b_1$ at $X_c=0$) were implicit. *Fix*: Explicitly taught both with visual tangent line on Step 2 before Step 3 quiz.

### Week 6
- **`w6_assumptions.js`**: *Problem*: Post-fit diagnostic timing, violation consequences (OLS unbiased vs SE biased), and HC/Sandwich 4-column effect were compressed. *Fix*: Split cleanly into 1 concept per frame with interactive plots and explicit 4-column R table before quiz.
- **`w6_influence.js`**: *Problem*: Externally Studentized Residual appeared in the quiz without a dedicated definition frame. *Fix*: Added Step 2 explicitly introducing Externally Studentized Residual and contrasting it with Leverage and Cook's D.

### Week 7
- **`w7_deck.js`**: Updated all 25 cheat-deck cards to reflect every W1–W6 nuance added above.
- **`w7_mock.js`**: Audited all 18 mock exam questions (including embedded SVG diagnostic plots); confirmed 100% alignment with explicitly taught W1–W6 frames.

---

## Final pass

**Method**: Independent automated + manual frame-by-frame walk of all **32 stages** in exact `js/main.js` curriculum order (W1 → W7) as a zero-foundation student, checking every frame's prose length, term-pill count, prerequisite order, and quiz alignment.

**Issues Caught & Fixed in Final Pass (5 frames)**:
1. **`w2_traps.js` Step 2 (245 chars)**: Bundled the method comparison table (Listwise/Pairwise/Mean Imp/MI) AND the new concept `Type I error (假阳性)` into one frame. → **Fixed**: Split into Step 2 (Unbiasedness comparison table) + Step 3 (Dedicated `Type I error` chain) + Step 4 (Quiz).
2. **`w5_mod.js` Step 2 (266 chars — exceeded 250-char threshold)**: Bundled two distinct concepts (Conditional Main Effects + Writing a moderation equation with covariate $W$). → **Fixed**: Split into Step 2 (Conditional Main Effects) + Step 3 (Writing moderation equations with covariate $W$) + Step 4 (Quiz).
3. **`w5_jn.js` Step 2 (237 chars)**: Bundled two distinct ideas (Significance Boundary vs Effect Zero Point + Continuous-only J-N prerequisite). → **Fixed**: Split into Step 2 (Boundary vs Zero Point) + Step 3 (Continuous-only J-N rule) + Step 4 (Quiz).
4. **`w6_assumptions.js` Step 2 (214 chars)**: Bundled Normality (Q-Q plot) and Independence (study design + unbiased OLS / biased SE consequences) in one frame. → **Fixed**: Split into Step 2 (Normality Q-Q of residuals) + Step 3 (Independence & consequences) + Step 4 (HC/Sandwich) + Step 5 (VIF) + Step 6 (Quiz).
5. **`w6_influence.js` Step 2 (3 term pills)**: Highlighted all 3 terms as new pills even though Leverage and Cook's D were already introduced in Step 1. → **Fixed**: Reframed Step 2 to introduce ONLY the 1 new term (`Externally Studentized Residual`) and contrast it against Step 1's Leverage & Cook's D.

**Final Pass Verification Result**:
- **32 / 32 stages** walked in order (**105 total interactive steps** + 25 cheat cards + 18 mock exam questions).
- **0 frames > 250 chars**, **0 undefined symbols/terms**, **0 logic gaps**, **0 untaught quiz/clinic/mock items**.
- **34 / 34 JS files** pass `node --check`.
- **37 / 37 live HTTP endpoints** on `http://127.0.0.1:8787` return `HTTP 200`; live `server.py` (PID `11628`) remained running and untouched throughout; `localStorage` key `stat_studio_progress_v1` and all 32 stage IDs preserved.
---

## Number provenance pass

**Trigger**: Travis's feedback on W1 1.2 Step 7 (`SS_tot = 1437, SS_reg = 1355, SS_res = 82` appearing without visible derivation) and on the MSE/RSE frames feeling too direct/formula-dump.

### 1. Continuous 5-Student Worked Example Across W1 1.1 & 1.2
- **Unified Dataset**: 5 students `(1, 48), (2, 48), (3, 58), (4, 68), (5, 68)` (`X̄ = 3`, `Ȳ = 58`, exact OLS `ŷ = 40 + 6X`). Shown as an explicit table in `w1_model.js` Step 1 and carried continuously through all of 1.1 and 1.2:
  - **Step 1–2 (Why square & OLS)**: `e = [+2, −4, 0, +4, −2]`, `Σeᵢ = 0`, `Σeᵢ² = 4 + 16 + 0 + 16 + 4 = 40`.
  - **Step 3 (Centering)**: `X_c = X − 3` shifts intercept from `40` to exact `Ȳ = 58`, leaving `b₁ = 6` and `Σeᵢ² = 40` unchanged.
  - **Step 4 (`SS_tot`)**: Animated 5-row table of `Y, Ȳ=58, Y−Ȳ, (Y−Ȳ)² = [100,100,0,100,100]` → **`SS_tot = 400`**.
  - **Step 5 (`SS_res`)**: 5-row table of `Y, ŷ=40+6X, e, e² = [4,16,0,16,4]` → **`SS_res = 40`**.
  - **Step 6 (`SS_reg`)**: `SS_reg = 400 − 40 = 360`, verified via `(ŷ − Ȳ)² = [144,36,0,36,144] → 360`; stacked bar matches `360 (90%) + 40 (10%) = 400`.
  - **Step 7 (`R²` + High/Low toggle)**: `R² = 360/400 = 90%`; Low-`R²` toggle uses a matching 5-student dataset `(1,60),(2,44),(3,58),(4,72),(5,56)` with identical `Ȳ=58, SS_tot=400` (`ŷ=52+2X, SS_reg=40, SS_res=360, R²=10%`) and displays its live 5-row derivation table.
  - **Steps 8–12 (5-Frame Motivation-First MSE & RSE Chain)**:
    1. *Why `R²` isn't enough*: Two models both have `R² = 90%` (exam score ~3分 vs house price ~30万€).
    2. *MSE*: `40 / 5 = 8.0` with awkward unit `分²`.
    3. *Take square root*: `√8.0 ≈ 2.83 分` back in Y's original units.
    4. *Why `n − 2` (RSE)*: Visual 2-point proof (line fits 2 points with 0 residual because 2 parameters `b₀, b₁` use up 2 pieces of info) → `df = 5 − 2 = 3` → `RSE = √(40/3) ≈ 3.65 分` vs `√MSE = 2.83 分`.
    5. *R summary preview*: Shows the exact `Residual standard error: 3.651 on 3 degrees of freedom` & `Multiple R-squared: 0.9000` lines for our 5 students.
  - **Step 14 (Curved high `R²`)**: `R²` computed live via `computeOLS(CURVE_PTS)` instead of hardcoded.

### 2. Number Provenance Fixes Across W1–W7 (14 files updated)
- **W1 (4 files)**: `w1_model.js` (unified 5-student table + Cars93 labeled as R output), `w1_estimation.js` (full worked example + 5-frame MSE/RSE chain + live curved `R²`), `w1_inference.js` (S5 Cars93 table explicitly labeled as R software output), `w1_clinic.js` (S2 Cars93 table labeled as R output).
- **W2 (2 files)**: `w2_missing.js` (S3 `md.pattern()` labeled as R software output with visible `N = 2724+19+17 = 2760`), `w2_traps.js` (S1 shows exact observed-mean derivation `(20+24+27+31+36+39+44+49)/8 = 33.75`).
- **W3 (3 files)**: `w3_partial.js` (S2 BP equation labeled as R output), `w3_variance.js` (S3 `anova(m1, m2)` labeled as R output + explicit `ΔRSS=2400, Δdf=2, F=(2400/2)/(11800/96)=9.76` check), `w3_dummy.js` (S2 equation labeled as R output).
- **W4 (2 files)**: `w4_pred.js` (S4 centered equation labeled as training-set R output with `ŷ=128` derivation), `w4_mi.js` (S3 Rubin's Rules given concrete `m=2` numeric example: `Q̂=[4,6] → Q̄=5, Ū=1, B=2 → T=4.0`).
- **W5 (2 files)**: `w5_jn.js` (S2 explicitly derives `Z=−0.80` and `Z=0 → f(0)=+0.40, SE=√0.06≈0.245, 95% CI=[−0.09,+0.89]` from Step 1's `f(Z)=0.40+0.50Z`), `w5_catpoly.js` (S2 interactive curve aligned to Step 3's exact equation `20 + 1.5·X_c − 0.4·X_c²`).
- **W6 (1 file)**: `w6_sensitivity.js` (S1 Cars93 table explicitly labeled as R software output matching W1's Cars93 dataset).
- **W7**: Audited all 25 cards and 18 mock exam questions; all numeric questions supply all required inputs.
---

## Narrative flow pass

**Goal**: Merge the original smooth, causal pyramid narrative ("这个是啥 → 那个是啥 → 所以这个是啥") with the 5-student worked example (`(1,48),(2,48),(3,58),(4,68),(5,68)`) and 5-frame MSE/RSE motivation chain — one focused visual per frame, zero chart+table stacks.

- **W1 (`w1_model.js`, `w1_estimation.js`, `w1_inference.js`)**:
  - Rebuilt 1.2 Step 1 opening into a true pyramid: *we want the line that misses least → how to measure total miss? → natural idea: add residuals → they cancel to 0 (+2−4+0+4−2=0) → so square them → sum of squared residuals = 40 → OLS minimizes it*.
  - Removed stacked chart+table blocks in 1.1 S1 and 1.2 S1/S4/S5/S6/S7; each step has one focused visual with opening bridges and "所以……" takeaways.
  - Added causal opening bridges across 1.3 (`w1_inference.js` S1–S4).
- **W2–W6 Connective Bridges & Originality (11 files)**:
  - `w2_missing.js` S3 (bridge + original `N=480` `md.pattern()` counts `420/38/22`), `w2_traps.js` S2–S3.
  - `w3_variance.js` S3, `w3_dummy.js` S2–S3 (bridges + original equation `6.20 + 0.90·D_Eng − 1.10·D_Mkt + 0.25·Exp → 5.10`).
  - `w4_pred.js` S4, `w4_cv.js` S2, `w4_mi.js` S2–S3.
  - `w5_mod.js` S2–S3, `w5_jn.js` S2.
  - `w6_assumptions.js` S2–S3.
- **W7 (`w7_mock.js`)**: Refreshed Q1 to original numbers (`β̂₁ = −4.2, SE = 0.6, H₀: β₁ = −1.2 → t = −5.0`).

## Original-merge & bilingual EN/ZH pass (2026-12-23)

### 1. Chapter 1 Rebuild (from `notes/original-build-0336/js/stages/` backbone)
- **`w1_model.js` (6 steps)**: Restored original Steps 1–4 backbone using the consistent 5-student dataset `(1,48),(2,48),(3,58),(4,68),(5,68)` (`X̄=3, Ȳ=58, ŷ=40+6X`). Inserted Step 5 (`X=0` extrapolation warning + non-causal slope with Cars93 R output). Kept original Step 5 quiz as Step 6.
- **`w1_estimation.js` (11 steps)**: Kept original Step 1 (with pyramid build for why residuals cancel to 0 and must be squared), Step 2 (OLS orange squares + snap animation on the 5-student dataset), and Step 3 (Cars93 centering toggle linked to the 5-student centered intercept 58). Split the old Step 4 concept dump into 1-concept-per-frame steps: Step 4 (`SS_tot = 400`, row-by-row reveal), Step 5 (`SS_res = 40`, `SS_reg = 360`), Step 6 (`R² = 0.90` + high/low R² toggle), Step 7 (`MSE = 8` → `√MSE ≈ 2.83`), Step 8 (`df = n−2`, 2-point zero-residual demo, `RSE ≈ 3.65`, R `summary(lm)` preview), Step 9 (`R² ≠ causation`, hot weather confounder diagram), Step 10 (`R² ≠ linearity`, curved data with high R²), Step 11 (quiz).
- **`w1_inference.js` (8 steps)**: Kept original Step 1 (resampling & SE); split original Step 2 into Step 2 (`t` value with general `β₁,₀`) and Step 3 (two-tailed `p-value` + golden rule); kept original Step 3 as Step 4 (95% CI) and Step 4 as Step 5 (clickable Cars93 R table); added Step 6 (CI width = precision & why CI > p-value) and Step 7 (SE inaccuracy cascade: SE → t, p, CI wrong; β̂₁ unaffected); kept quiz as Step 8.
- **`w1_clinic.js` & `w1_cards.js`**: Restored original clinic & cards, cleaned spacing artifacts.

### 2. Chapters 2–6 Restoration
- Restored warmer original phrasing and transitions where later passes clipped/flattened them (`w2_design`, `w2_missing`, `w3_partial`, `w3_variance`, `w4_pred`, `w5_mod`, `w5_jn`, `w6_assumptions`, `w6_influence`), while keeping all real content-gap additions.
- Replaced `"考场真题风："` with `"过关小测："` across 13 stage files and cleaned card spacing artifacts.

### 3. Full Bilingual EN/ZH Support (Default: English)
- Added top-right `EN | 中文` toggle in `.topbar` (`index.html`, `css/app.css`), visible on every screen.
- Added `getLang()`, `setLang()`, `onLangChange()`, `t(en, zh)` (default `"en"`, persisted in `localStorage` key `stat_studio_lang`), plus `getActiveStepIdx()` / `setPendingStepIdx()` in `js/engine.js` so toggling language mid-stage re-renders on the exact same step without losing progress (`stat_studio_progress_v1` unchanged).
- Localized `js/main.js` (all 7 chapters, 32 stage names/descriptions, home/progress/reset UI) and all 32 stage files (`w1_*` through `w7_*`), moving top-level card/scenario/question arrays inside `mount*()` functions so language switching updates them dynamically.

### 4. Verification
- `node --check` (ESM): **34/34** JS files pass.
- Dynamic ESM import & runtime mount across all steps in Node: **32/32 EN** (0 errors, **0 untranslated CJK leaks**), **32/32 ZH** (0 errors).
- Forbidden-term & escape scan: **0 hits**.
- Live HTTP 200 check on `127.0.0.1:8787`: **38/38** (`/`, `/v1/`, `index.html`, `css/app.css`, `js/engine.js`, `js/main.js`, 32 stages).
