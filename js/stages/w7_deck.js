// Stage 7.1: All-Course Cheat Deck (All 25 Tool Cards from Ch. 1–6, filterable by chapter)
import { el, t } from "../engine.js";

export function mountW7Deck(container, onComplete) {
  const ALL_CARDS = [
    { ch: "1", icon: "📐", name: t("SLR Equation & Residuals", "SLR 回归方程与残差"), en: "SLR & Residual vs Error", rule: t("ŷ = β̂₀ + β̂₁X predicts the average trend (watch for X=0 extrapolation). Residual eᵢ = yᵢ − ŷᵢ (observable) vs Error εᵢ (unobservable population noise).", "ŷ = β̂₀ + β̂₁X 预测平均趋势（防 X=0 外推）；残差 eᵢ = yᵢ − ŷᵢ (样本可算)，误差 εᵢ (总体不可见)。"), formula: "eᵢ = yᵢ − ŷᵢ" },
    { ch: "1", icon: "🧲", name: t("OLS & Mean-Centering", "OLS 最小二乘法与中心化"), en: "OLS & Centering", rule: t("OLS minimizes Σeᵢ². Centering X_c = X − X̄ makes the intercept the predicted mean at X̄ and shrinks SE(b₀); slope and R² stay unchanged.", "OLS 最小化 Σeᵢ²；中心化 X_c = X − X̄ 让截距成为均值处预测值并缩小 SE(b₀)，斜率与 R² 不变。"), formula: "min Σeᵢ² | X_c = X − X̄" },
    { ch: "1", icon: "📊", name: t("R², MSE & RSE", "R²、MSE 与 RSE"), en: "R² / MSE / RSE", rule: t("R² = 1 − SS_res/SS_tot; MSE = SS_res/(n−2), RSE = √MSE. High R² ≠ causation and high R² ≠ linearity.", "R² = 1 − SS_res/SS_tot；MSE = SS_res/(n−2)，RSE = √MSE；高 R² ≠ 因果，高 R² ≠ 线性。"), formula: "R² = 1 − SS_res / SS_tot" },
    { ch: "1", icon: "⚖️", name: t("t-Test, SE & Two-Sided p", "t 检验、SE 与双侧 p 值"), en: "t-statistic & p-value", rule: t("t = (β̂₁ − β₁,₀)/SE; p is NOT the probability H₀ is true. If SE is wrong, t, p, and CI are all wrong (β̂₁ is unaffected).", "t = (β̂₁ − β₁,₀)/SE；p 值不是 H₀ 为真的概率；SE 不准 → t 值、p 值、CI 全受影响。"), formula: "t = (β̂₁ − β₁,₀) / SE, df = n−2" },
    { ch: "1", icon: "📏", name: t("95% CI (More Informative than p)", "95% 置信区间（信息量 > p 值）"), en: "95% Confidence Interval", rule: t("CI width reflects precision (99% is wider than 95%). CI tells you magnitude + precision, unlike p alone. 0 ∉ 95% CI ⇔ p < 0.05.", "CI 宽度反映精度（99% 比 95% 宽）；CI 信息量大于 p 值；0 ∉ 95% CI ⇔ p < 0.05。"), formula: "β̂₁ ± t* · SE(β̂₁)" },
    { ch: "2", icon: "🧪", name: t("Data Science Cycle & Experiments", "Data Science Cycle & 实验设计"), en: "DS Cycle & Confounding", rule: t("Define problem is mandatory; collect data / hypotheses are as-needed. Only randomized experiments break confounding for causation.", "Define problem 必做，Collect data / Hypotheses 按需；仅随机实验可断混淆推因果。"), formula: "Randomization → Causal" },
    { ch: "2", icon: "🔍", name: t("EDA vs CDA (Plot First!)", "EDA vs CDA（先画图）"), en: "Anscombe & EDA ≠ CDA", rule: t("Identical regression summaries can hide curves or outliers. EDA discovers clues; CDA tests pre-specified hypotheses on fresh data.", "相同回归摘要可能藏着弧线/异常点；EDA 找线索，CDA 用独立数据验证预设假设。"), formula: "Plot first! EDA ≠ CDA" },
    { ch: "2", icon: "🧩", name: t("Missingness, md.pattern & Mechanisms", "缺失比例、md.pattern 与机制"), en: "Cov. Coverage & MCAR/MAR/MNAR", rule: t("Covariance coverage = pairwise non-missing share; md.pattern() checks complete rows. MCAR = unrelated / MAR = depends on observed / MNAR = depends on unobserved.", "Covariance Coverage = 成对共非缺失比例；md.pattern() 查完整行；MCAR 无关 / MAR 依已观测 / MNAR 依未观测。"), formula: "Nothing / Obs / Unobs" },
    { ch: "2", icon: "⚠️", name: t("Avoid Mean Imputation & Blind Deletion", "远离均值填补与乱删行"), en: "Ad-hoc Imputation Traps", rule: t("Mean imputation shrinks variance, biases slopes, and underestimates SE (inflating Type I errors). Listwise deletion is unbiased only under MCAR.", "Mean Imputation 压扁方差、扭曲斜率、低估 SE（Type I 假阳性暴涨）；Listwise 仅 MCAR 无偏。"), formula: "Avoid Mean Imp → Use MI" },
    { ch: "3", icon: "🎚️", name: t("Partial Regression Slope", "偏回归系数 (Partial Slope)"), en: "Holding Other Predictors Constant", rule: t("bⱼ is the average change in Y per +1 in Xⱼ while holding all other predictors constant. In a centered MLR, the intercept is the predicted Y when all Xs are at their means.", "bⱼ 表示「控制其他所有 X 不变」时 Xⱼ 每加 1 的平均变化；中心化 MLR 截距 = 全均值处预测值。"), formula: "ŷ = b₀ + b₁X₁ + b₂X₂" },
    { ch: "3", icon: "⚖️", name: t("Adjusted R², Overall F & Nested ΔF", "Adjusted R²、整模 F 与嵌套 ΔF"), en: "Adjusted R² & anova(m1, m2)", rule: t("Plain R² always rises when adding predictors. Compare nested models with Adjusted R² and anova(m1, m2) (strictly nested, same sample).", "普通 R² 加变量必涨；比较嵌套模型用 Adjusted R² 与 anova(m1, m2)（严格嵌套且同样本）。"), formula: "anova(m_reduced, m_full)" },
    { ch: "3", icon: "🏷️", name: t("Dummy Coding (G−1 Rule)", "Dummy Coding (G−1 原则)"), en: "Reference Group & Dummies", rule: t("G groups need G−1 binary 0/1 columns. Intercept = reference mean; dummy slope = target − reference (watch the sign!).", "G 组用 G−1 个 0/1 列；截距 = 参考组均值，dummy 斜率 = 比较组 − 参考组（注意正负方向！）。"), formula: "Group mean = b₀ + b_dummy" },
    { ch: "3", icon: "📦", name: t("3 Rules for Testing Categoricals", "分类变量检验三法则"), en: "Categorical Significance Rules", rule: t("① Single categorical → overall F; ② 2-level in MLR → single dummy t; ③ ≥3 levels in MLR → drop the whole block and run anova().", "①单分类看整模 F；②2水平在 MLR 看单个 dummy t；③≥3水平在 MLR 必须拿掉整组跑 anova()。"), formula: "Drop entire factor → ΔF" },
    { ch: "4", icon: "🎯", name: t("CI vs PI, R² vs MSE & Centered Prediction", "CI vs PI、R² vs MSE 与中心化预测"), en: "CI/PI & Centered Prediction", rule: t("PI (new individual) is always wider than CI (mean). R² = variance explained; Test MSE = prediction error. Always subtract training mean X̄_train when predicting with a centered model.", "PI 估新个体永远比 CI 宽；R² 衡量解释力，Test MSE 衡量预测误差；中心化模型新样本需先减训练集均值。"), formula: "X_c = X_new − X̄_train" },
    { ch: "4", icon: "📉", name: t("Overfitting & U-Shaped Test MSE", "过拟合与 U 型 Test MSE"), en: "Bias-Variance & Overfitting", rule: t("Higher complexity always lowers Train MSE, but Test MSE forms a U-shape. Pick predictive models by out-of-sample error.", "复杂度越高 Train MSE 越低，但 Test MSE 呈 U 型反弹；预测选模只看新数据误差。"), formula: "min Test MSE" },
    { ch: "4", icon: "🔄", name: t("K-Fold CV & 3-Way Split", "K-Fold CV 与三分法"), en: "CV & 3-Way Split", rule: t("K-fold cv.lm() averages K validation errors. A 2-way split does selection OR evaluation; a 3-way split keeps a fresh Final Test Set for unbiased reporting.", "K 折 cv.lm() 算出 K 个误差取平均；两分法只选模或只评模，三分法用独立 Final Test Set 报最终无偏成绩。"), formula: "Train / Val(CV) / Final Test" },
    { ch: "4", icon: "🧬", name: t("MICE (PNE), Rubin's Rules & FMI", "MICE (PNE)、Rubin 合并与 FMI"), en: "MI, Rubin's Rules & FMI", rule: t("PNE restores all 3 layers of uncertainty. Impute→Analyze→Pool Late (smaller B is better; FMI is reported only after pooling). Increase maxit if trace plots don't mix.", "PNE 补足三层不确定性；Impute→Analyze→Pool Late（B 越小越好，FMI 仅在 Pool 后报告）；不收敛加 maxit。"), formula: "T = Ū + (1+1/m)B" },
    { ch: "5", icon: "🎛️", name: t("Conditional Main Effects & Moderation", "条件主效应与带协变量调节方程"), en: "Conditional Main Effects", rule: t("With b₃XZ in the model, b₁ is only the conditional slope at Z = 0! Include main effects + covariates + product term; b₃ is the moderation effect.", "有交互项 b₃XZ 时，b₁ 只是 Z=0 处的条件斜率！写方程需含主效应+协变量+乘积项，交互系数才是调节效应。"), formula: "Slope(X|Z) = b₁ + b₃Z" },
    { ch: "5", icon: "🔦", name: t("Simple Slopes & J-N Plot", "Simple Slopes & J-N 图"), en: "J-N Significance Boundary", rule: t("J-N is ONLY for continuous moderators! Distinguish the significance boundary (95% CI edge hits 0) from the zero-effect point (f(Z) = 0).", "J-N 仅限连续调节变量！区分显著性边界（95% CI 边缘碰 0）与效应零点（f(Z)=0）。"), formula: "0 ∉ CI(f(Z)) → Sig." },
    { ch: "5", icon: "🔀", name: t("Categorical Moderation (G−1 Interactions)", "分类调节（G−1 个交互项）"), en: "Categorical Moderation", rule: t("A G-level categorical moderator creates G−1 interaction terms (allowing different slopes per group). Test overall moderation with anova(additive, interaction).", "G 水平分类调节产生 G−1 个交互项（允许各组斜率不同）；整体调节检验跑 anova(加法, 交互)。"), formula: "G levels → G−1 interactions" },
    { ch: "5", icon: "🌈", name: t("Polynomial Regression (X_c + X_c²)", "多项式回归 (X_c + X_c²)"), en: "Polynomial Regression", rule: t("b₂ > 0 opens upward (U-shape); b₂ < 0 opens downward (inverted-U). After centering, b₁ is the instantaneous tangent slope at X_c = 0.", "b₂ > 0 开口向上 U 型，b₂ < 0 开口向下倒 U 型；中心化后 b₁ 是 X_c=0 处的瞬时切线斜率。"), formula: "dŷ/dX_c = b₁ + 2b₂X_c" },
    { ch: "6", icon: "🩺", name: t("LINE Assumptions (Post-Fit)", "LINE 四大假设（拟合后查残差）"), en: "Post-Fit Diagnostics", rule: t("Check errors ε after fitting (not raw X/Y)! Non-linearity biases slopes + inference; non-independence / heteroscedasticity leave OLS unbiased but bias SE.", "拟合后查误差 ε（非 X/Y）！违背线性歪斜率+推断；违背独立/等方差 OLS 仍无偏但 SE 有偏。"), formula: "Linear · Indep · Norm · Equal Var" },
    { ch: "6", icon: "🛡️", name: t("HC / Sandwich Robust SE & VIF", "HC / Sandwich 稳健 SE & VIF"), en: "HC 3 Columns & VIF", rule: t("Under HC/Sandwich: Estimate stays unchanged; only Std. Error, t value, and Pr(>|t|) change. Multicollinearity inflates SE by √VIF.", "异方差开 HC/Sandwich：Estimate 不变，仅 Std. Error / t value / Pr(>|t|) 改变；SE 放大 √VIF 倍。"), formula: "VIF = 1 / (1 − R²ⱼ)" },
    { ch: "6", icon: "⚖️", name: t("Leverage · Outlier · Cook's D", "Leverage · 离群点 · Cook's D"), en: "Influence Diagnostics", rule: t("Leverage = extreme X; Externally Studentized Residual = leave-one-out Y deviation; Cook's D combines both.", "Leverage 看 X 极端度，Externally Studentized Residual 删点看 Y 偏离，Cook's D 综合两者。"), formula: "Influence ≈ Discrepancy × Leverage" },
    { ch: "6", icon: "🔬", name: t("Sensitivity Analysis (Don't Blindly Delete)", "敏感性分析（不盲删点）"), en: "Sensitivity Analysis", rule: t("Never quietly delete genuine extreme points to boost R². Compare results with vs without them transparently, and watch for masking.", "真实极端点不可偷偷删除刷 R²；应做删点前后对比并透明报告，注意多点互相抵消。"), formula: "Compare with vs without" },
  ];

  const chLabel = (ch) => t(`Ch. ${ch}`, `第 ${ch} 章`);
  let filter = "ALL";
  const wrap = el("div", { className: "stage-card" });
  wrap.appendChild(el("span", { className: "step-badge teal", text: t("All 25 High-Density Review Cards", "全课程 25 张高密度考前速查卡") }));
  wrap.appendChild(el("h2", { className: "step-title", text: t("5-Minute Pocket Cheat Deck (Ch. 1–6)", "考前 5 分钟口袋速查卡 (第 1–6 章)") }));
  wrap.appendChild(el("p", { className: "step-body", html: t("Filter by chapter to review every core concept and formula across the course.", "按章筛选复习全部核心工具卡，随时按章复习全部核心概念。") }));

  const bar = el("div", { className: "toggle-group", style: "margin:10px 0 12px;flex-wrap:wrap;" });
  const chapters = ["ALL", "1", "2", "3", "4", "5", "6"];
  const btns = [];
  const grid = el("div", { className: "deck-grid" });

  function render() {
    grid.innerHTML = "";
    const list = filter === "ALL" ? ALL_CARDS : ALL_CARDS.filter((c) => c.ch === filter);
    list.forEach((c) => {
      grid.appendChild(
        el("div", { className: "tool-card" }, [
          el("div", { className: "tc-head" }, [
            el("div", { className: "tc-icon", text: c.icon }),
            el("div", {}, [
              el("div", { className: "tc-name", text: `[${chLabel(c.ch)}] ${c.name}` }),
              el("div", { className: "tc-en", text: c.en }),
            ]),
          ]),
          el("div", { className: "tc-rule", text: c.rule }),
          el("div", { className: "tc-formula", text: c.formula }),
        ])
      );
    });
  }

  chapters.forEach((ch) => {
    const b = el("button", { className: `toggle-btn ${ch === "ALL" ? "active" : ""}`, text: ch === "ALL" ? t("All (25)", "全部 (25)") : chLabel(ch) });
    b.onclick = () => { filter = ch; btns.forEach((x) => x.classList.remove("active")); b.classList.add("active"); render(); };
    btns.push(b);
    bar.appendChild(b);
  });

  const footer = el("div", { className: "step-footer" });
  const doneBtn = el("button", { className: "btn btn-primary", text: t("Done reviewing — Start the 18-Question Review Quiz →", "速查完毕，进入 18 题复习测验 →") });
  doneBtn.onclick = () => onComplete?.();
  footer.appendChild(doneBtn);

  wrap.appendChild(bar);
  wrap.appendChild(grid);
  wrap.appendChild(footer);
  container.appendChild(wrap);
  render();
}
