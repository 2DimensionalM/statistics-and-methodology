// Stage 7.2: 18-question full-course review quiz (Ch. 1-6, 3 per chapter)
import { el, svgEl, t } from "../engine.js";

function miniResidualFunnelSvg() {
  const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 340 130" });
  svg.appendChild(svgEl("line", { x1: 30, y1: 65, x2: 320, y2: 65, stroke: "#8C928C", "stroke-dasharray": "4 3" }));
  svg.appendChild(svgEl("line", { x1: 30, y1: 112, x2: 320, y2: 112, stroke: "#BDB9AE" }));
  svg.appendChild(svgEl("line", { x1: 30, y1: 15, x2: 30, y2: 112, stroke: "#BDB9AE" }));
  for (let i = 0; i < 26; i++) {
    const u = i / 25;
    const x = 42 + u * 265;
    const spread = 4 + u * 42;
    const y = 65 + Math.sin(i * 2.3) * spread;
    svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 3.6, fill: "#E8590C", opacity: 0.85 }));
  }
  const lbl = svgEl("text", { x: 175, y: 126, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
  lbl.textContent = "Residuals vs Fitted Values (ŷ)";
  svg.appendChild(lbl);
  return svg;
}

function miniJnSvg() {
  const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 340 130" });
  svg.appendChild(svgEl("rect", { x: 205, y: 14, width: 115, height: 92, fill: "rgba(12,166,120,0.13)" }));
  svg.appendChild(svgEl("line", { x1: 30, y1: 72, x2: 320, y2: 72, stroke: "#E03131", "stroke-width": 1.4, "stroke-dasharray": "4 3" }));
  svg.appendChild(svgEl("line", { x1: 205, y1: 14, x2: 205, y2: 106, stroke: "#0CA678", "stroke-dasharray": "3 3" }));
  svg.appendChild(svgEl("path", { d: "M 35 96 L 315 24 L 315 48 L 35 112 Z", fill: "rgba(59,91,219,0.2)" }));
  svg.appendChild(svgEl("line", { x1: 35, y1: 104, x2: 315, y2: 36, stroke: "#3B5BDB", "stroke-width": 2.2 }));
  const l1 = svgEl("text", { x: 205, y: 119, "text-anchor": "middle", fill: "#0CA678", "font-size": 10, "font-weight": 700 });
  l1.textContent = t("Z = 1.4 (Sig. boundary)", "Z = 1.4 (显著性边界)");
  const l2 = svgEl("text", { x: 160, y: 66, fill: "#E03131", "font-size": 10 });
  l2.textContent = t("0 line", "0 线");
  svg.appendChild(l1); svg.appendChild(l2);
  return svg;
}

function miniTraceSvg() {
  const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 340 120" });
  svg.appendChild(svgEl("line", { x1: 28, y1: 100, x2: 320, y2: 100, stroke: "#BDB9AE" }));
  const cols = ["#3B5BDB", "#0CA678", "#E8590C"];
  cols.forEach((col, c) => {
    let d = "";
    for (let i = 0; i <= 15; i++) {
      const x = 32 + (i / 15) * 282;
      const y = 88 - c * 14 - (i / 15) * 38 + Math.sin(i * 1.9 + c) * 3;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
    }
    svg.appendChild(svgEl("path", { d, fill: "none", stroke: col, "stroke-width": 2 }));
  });
  const lbl = svgEl("text", { x: 175, y: 114, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
  lbl.textContent = "MICE Trace Plot (maxit = 5)";
  svg.appendChild(lbl);
  return svg;
}

export function mountW7Mock(container, onComplete, jumpToWeek) {
  const chLabel = (ch) => t(`Ch. ${ch}`, `第 ${ch} 章`);
  const QUESTIONS = [
    {
      ch: "1",
      q: t("1. A sample slope is β̂₁ = −4.2 with SE = 0.6. You test H₀: β₁ = −1.2 (note: not 0!). What is the t-statistic?", "1. 样本斜率 β̂₁ = −4.2，SE = 0.6，检验零假设 H₀: β₁ = −1.2（注意非 0！）。检验统计量 t 值是多少？"),
      opts: ["A. −7.0", "B. −5.0", "C. −3.0", "D. +5.0"],
      ans: 1,
      exp: t("General formula: t = (β̂₁ − β₁,₀) / SE = (−4.2 − (−1.2)) / 0.6 = <strong>−5.0</strong> (5 SEs below the null value).", "一般形式 t = (β̂₁ − β₁,₀) / SE = (−4.2 − (−1.2)) / 0.6 = <strong>−5.0</strong>（比假设值低 5 个 SE）。"),
    },
    {
      ch: "1",
      q: t("2. A simple linear regression gives 95% CI = [−0.08, 0.54]. For a two-sided test of H₀: β₁ = 0 (α = 0.05), which statement is correct?", "2. 某简单线性回归输出 95% CI = [−0.08, 0.54]。关于双侧假设检验 H₀: β₁ = 0 (α = 0.05)，哪项正确？"),
      opts: [
        t("A. p < 0.05, because most of the interval is above 0.", "A. p < 0.05，因为大部分区间都在 0 右边。"),
        t("B. p ≥ 0.05 (do not reject H₀), because 0 lies inside the 95% CI.", "B. p ≥ 0.05（不能拒绝 H₀），因为 0 落在 95% CI 内部。"),
        t("C. There is a 95% probability that H₀ is true.", "C. 说明有 95% 概率 H₀ 为真。"),
        t("D. You cannot tell whether p < 0.05 from a 95% CI.", "D. 无法从 95% CI 判断 p 是否小于 0.05。"),
      ],
      ans: 1,
      exp: t("Golden equivalence: <strong>0 ∈ 95% CI ⇔ two-sided p ≥ 0.05 (do not reject H₀)</strong>.", "常用等价关系：<strong>0 ∈ 95% CI ⇔ 双侧检验 p ≥ 0.05（不拒绝 H₀）</strong>。"),
    },
    {
      ch: "1",
      q: t("3. After mean-centering predictor X (X_c = X − X̄) in simple linear regression, what changes?", "3. 对简单线性回归的预测变量 X 做中心化（X_c = X − X̄）后，以下哪项会发生改变？"),
      opts: [
        t("A. The slope β̂₁ increases.", "A. 斜率 β̂₁ 会变大。"),
        t("B. Multiple R-squared increases.", "B. Multiple R-squared 会提高。"),
        t("C. The intercept β̂₀ (now the predicted mean at X̄) and its SE(β̂₀) change, while the slope and R² stay identical.", "C. 截距 β̂₀（变为均值处预测值）及其标准误 SE(β̂₀) 会改变，而斜率与 R² 保持完全不变。"),
        t("D. All residuals eᵢ change.", "D. 所有残差 eᵢ 都会改变。"),
      ],
      ans: 2,
      exp: t("Centering shifts the y-axis to X̄: the intercept becomes the predicted mean at X̄ and SE(β̂₀) shrinks, while slope, residuals, and R² remain 100% unchanged.", "中心化只是平移纵轴到 X̄ 处：截距变为均值处预测值且 SE(β̂₀) 缩小，斜率、残差、R² 均 100% 不变。"),
    },
    {
      ch: "2",
      q: t("4. In a survey, younger respondents skip the income question far more often than older respondents, but within any age group skipping is unrelated to actual income. What is the missingness mechanism?", "4. 问卷中「年轻组漏填收入的比例远高于老年组」，但在同龄人内部，漏填与收入高低本身无关。该缺失机制是？"),
      opts: [
        "A. MCAR",
        t("B. MAR (Missing At Random)", "B. MAR（Missing At Random）"),
        "C. MNAR",
        t("D. Impossible to tell; it must be completely random.", "D. 无法判断，一定是完全随机"),
      ],
      ans: 1,
      exp: t("Missingness depends on an <strong>observed variable (age)</strong> rather than the missing income value itself → <strong>MAR</strong>.", "缺失概率取决于<strong>已观测变量（年龄）</strong>，而不依赖缺失值本身 → <strong>MAR</strong>。"),
    },
    {
      ch: "2",
      q: t("5. What happens if you fill in 30% missing values with Mean Imputation and run ordinary OLS?", "5. 对含有 30% 缺失值的数据使用「列均值填补 (Mean Imputation)」再跑普通 OLS，会造成什么后果？"),
      opts: [
        t("A. Slopes are guaranteed unbiased under MAR.", "A. 保证在 MAR 下斜率无偏。"),
        t("B. It artificially shrinks variance, biases slopes, and severely underestimates SE (causing false positives).", "B. 人为压小方差、扭曲变量间斜率、严重低估标准误 SE（导致假显著）。"),
        t("C. It only slightly increases SE, making it safely conservative.", "C. 只会略微增大 SE，非常保守安全。"),
        t("D. It works just as well as Multiple Imputation (MI).", "D. 效果等同于多重插补 (MI)。"),
      ],
      ans: 1,
      exp: t("Mean imputation artificially compresses variance and pretends the dataset is complete, biasing slopes and underestimating SEs.", "均值填补是经典大坑：人为压扁方差并假装样本完整，导致斜率有偏且 SE 严重低估。"),
    },
    {
      ch: "2",
      q: t("6. What core data-science principle does Anscombe's Quartet illustrate?", "6. Anscombe's Quartet 揭示的核心数据科学原则是什么？"),
      opts: [
        t("A. If R² > 0.65 and p < 0.01, you don't need scatterplots.", "A. 只要 R² > 0.65 且 p < 0.01，就不需要画散点图。"),
        t("B. Identical means, slopes, and R² can hide very different curves or outliers—always do visual EDA first.", "B. 相同的均值、斜率和 R² 背后可能隐藏着完全不同的非线性或极端异常点，必须先做 EDA 画图。"),
        t("C. Large observational datasets automatically prove causation.", "C. 观察性研究样本够大就能直接证明因果。"),
        t("D. Patterns discovered in EDA can be confirmed via CDA on the exact same data.", "D. EDA 发现的规律可以直接拿同一批数据做 CDA 验证。"),
      ],
      ans: 1,
      exp: t("Always visualize your data with EDA first—never rely on numerical summaries alone!", "永远先做 EDA 可视化检查数据分布与形状，不能只看回归数字摘要！"),
    },
    {
      ch: "3",
      q: t("7. In lm(Price ~ DriveTrain) with 4WD as reference, R outputs (Intercept) = 17.6, DriveTrainRear = +11.3, DriveTrainFront = −0.1. What is the predicted mean price for Rear?", "7. 模型 lm(Price ~ DriveTrain) 以 4WD 为参考组，输出 (Intercept)=17.6, DriveTrainRear=+11.3, DriveTrainFront=−0.1。Rear 组的预测平均车价是多少？"),
      opts: ["A. 11.3", "B. 17.6", "C. 28.9", "D. 28.8"],
      ans: 2,
      exp: t("For Rear, D_Rear = 1 and D_Front = 0 → ŷ = 17.6 + 11.3 = <strong>28.9</strong>.", "Rear 组时 D_Rear = 1, D_Front = 0 → ŷ = 17.6 + 11.3 = <strong>28.9</strong>。"),
    },
    {
      ch: "3",
      q: t("8. In lm(Salary ~ Exp + Dept), Dept has 5 departments (4 dummies). How do you test whether Dept is significant overall after controlling for Exp?", "8. 模型 lm(Salary ~ Exp + Dept) 中 Dept 有 5 个部门（4 个 dummy）。想检验控制工龄后 Dept 整体上是否显著，该怎么做？"),
      opts: [
        t("A. Check if any single dummy has p < 0.05.", "A. 只要其中任意 1 个 dummy 的 p < 0.05 即可。"),
        t("B. Read the overall omnibus F-test at the bottom of summary().", "B. 看模型最底部的整体 Omnibus F 检验。"),
        t("C. Drop all 4 Dept dummies together and run a nested F-test: anova(lm(Salary ~ Exp), lm(Salary ~ Exp + Dept)).", "C. 拿掉 Dept 整组 4 个 dummy，跑嵌套增量 F 检验 anova(lm(Salary ~ Exp), lm(Salary ~ Exp + Dept))。"),
        t("D. Rotate the reference group 5 times and average the p-values.", "D. 换 5 次参考组把 p 值求平均。"),
      ],
      ans: 2,
      exp: t("To test a multi-level categorical predictor inside an MLR, drop the entire block of dummies and run nested <code>anova()</code>!", "多水平分类变量在多元模型中的整体检验，必须拿掉整组 dummy 跑嵌套 <code>anova()</code>！"),
    },
    {
      ch: "3",
      q: t("9. You add 3 pure random-noise predictors unrelated to Y into a regression. How do Multiple R² and Adjusted R² behave?", "9. 往回归模型里额外塞进 3 个与 Y 毫无关系的随机噪声变量，Multiple R² 和 Adjusted R² 会怎么变化？"),
      opts: [
        t("A. Both decrease.", "A. 两者都会下降。"),
        t("B. Multiple R² never decreases (ticks slightly up), while Adjusted R² drops due to its complexity penalty.", "B. Multiple R² 只升不降（略有上升），而 Adjusted R² 会下降（惩罚多余参数）。"),
        t("C. Both stay identical.", "C. 两者保持完全不变。"),
        t("D. Adjusted R² is guaranteed to increase.", "D. Adjusted R² 一定会上升。"),
      ],
      ans: 1,
      exp: t("Plain R² never drops when adding predictors; Adjusted R² penalizes extra degrees of freedom, so noise variables push it down.", "普通 R² 加任何变量都不会降；Adjusted R² 引入自由度惩罚，加垃圾变量时会下降。"),
    },
    {
      ch: "4",
      q: t("10. A doctor wants to tell one specific new patient the 95% range for their personal blood pressure. Which interval should be reported, and how does its width compare to the 95% CI for the mean?", "10. 医生想告诉一位具体的新患者「他个人的血压 95% 可能落在什么范围」，应该报哪种区间？与均值的 95% CI 相比谁更宽？"),
      opts: [
        t("A. Report 95% CI; CI is wider than PI.", "A. 报 95% CI，且 CI 比 PI 更宽。"),
        t("B. Report 95% PI (Prediction Interval); PI is always wider than CI.", "B. 报 95% PI (Prediction Interval)，且 PI 永远比 CI 更宽。"),
        t("C. Report 95% PI; PI is narrower than CI.", "C. 报 95% PI，且 PI 比 CI 更窄。"),
        t("D. Both have the exact same width.", "D. 两者宽度完全相同。"),
      ],
      ans: 1,
      exp: t("A single new individual has extra random error ε on top of line uncertainty, so report <strong>95% PI</strong>—always wider than CI!", "单个新个体比群体均值多了一份个体随机误差 ε，所以必须报 <strong>95% PI</strong> 且 PI 永远更宽！"),
    },
    {
      ch: "4",
      q: t("11. You used 5-Fold CV to pick the best of 12 candidate models (CV MSE = 6.2). What is the best way to report an unbiased estimate of its future prediction error?", "11. 用 5-Fold CV 从 12 个候选模型里挑出了 CV MSE 最低的模型（6.2），想报告该模型对未来新数据的无偏预测误差，最佳做法是？"),
      opts: [
        t("A. Report 6.2 directly—it is completely unbiased.", "A. 直接报告 6.2，它完全无偏。"),
        t("B. Report its Training MSE.", "B. 报告该模型在训练集上的 Training MSE。"),
        t("C. Evaluate it once on a separate Final Test Set that was never used for model selection (3-way split).", "C. 在从未参与过选模的独立 Final Test Set 上评估一次并报告（三分法）。"),
        t("D. Pool all 5 folds and report R² instead.", "D. 把 5 折数据合起来再算一次 R²。"),
      ],
      ans: 2,
      exp: t("The winning CV score is slightly optimistic from selection, so use a <strong>3-way split</strong> and evaluate once on an untouched Final Test Set!", "挑冠军用的 CV 分数偏乐观，必须遵循<strong>三分法</strong>用从未碰过的 Final Test Set 报最终成绩！"),
    },
    {
      ch: "4",
      q: t("12. Below is the trace plot from mice(df, m=3, maxit=5): the three chains trend upward without mixing. What should you do next?", "12. 下图是跑完 mice(df, m=3, maxit=5) 的 Trace Plot，三条链一直在上升且互相分离。下一步该怎么改？"),
      visual: miniTraceSvg,
      opts: [
        t("A. It has converged—average the 3 datasets into 1 table and fit lm().", "A. 已经收敛，可以直接把 3 份数据求平均合并成 1 张表跑 lm()。"),
        t("B. Not converged! Increase maxit (e.g., 20–30) until chains flatten and mix freely, then analyze each dataset separately and pool with Rubin's Rules.", "B. 尚未收敛！应调大 maxit（如 20–30）直到链条无趋势且自由交织，再分别建模并用 Rubin's Rules 合并。"),
        t("C. Increase m from 3 to 50 and ignore maxit.", "C. 把 m 从 3 改成 50 即可自动收敛，不用管 maxit。"),
        t("D. Switch to mean imputation.", "D. 改成均值填补。"),
      ],
      ans: 1,
      exp: t("Trending, unmixed chains mean <strong>non-convergence</strong>: increase <code>maxit</code>, and always follow Impute → Analyze → Pool!", "Trace plot 有趋势/未交织说明<strong>未收敛</strong>，必须调大迭代次数 <code>maxit</code>，并且严格遵循 Impute → Analyze → Pool！"),
    },
    {
      ch: "5",
      q: t("13. In the interaction model ŷ = 10 + 2X + 3Z + 0.5(X·Z), what is the Simple Slope of X on Y when Z = 4?", "13. 交互模型 ŷ = 10 + 2X + 3Z + 0.5(X·Z) 中，当 Z = 4 时，X 对 Y 的简单斜率 (Simple Slope) 是多少？"),
      opts: ["A. 2.0", "B. 4.0", "C. 5.0", "D. 14.0"],
      ans: 1,
      exp: t("Simple Slope f(Z) = b₁ + b₃Z = 2 + 0.5 × 4 = <strong>4.0</strong>.", "Simple Slope f(Z) = b₁ + b₃Z = 2 + 0.5 × 4 = <strong>4.0</strong>。"),
    },
    {
      ch: "5",
      q: t("14. Look at the Johnson-Neyman plot below (blue line = simple slope, light-blue band = 95% CI, red dashed line = 0). For which values of Z is the simple slope of X significantly greater than 0?", "14. 观察下面这张 Johnson-Neyman 图（蓝线是简单斜率，浅蓝带是 95% 置信带，红虚线是 0）。在什么范围的 Z 下，X 的简单斜率显著大于 0？"),
      visual: miniJnSvg,
      opts: [
        t("A. Z > 1.4 (where the entire 95% confidence band lies above 0).", "A. Z > 1.4（整个 95% 置信带完全在 0 线之上）。"),
        t("B. Every Z where the blue line itself is above 0.", "B. 只要蓝线本身大于 0 的所有 Z 都显著。"),
        t("C. Only at the single point Z = 1.4.", "C. 只有 Z = 1.4 这一单个点显著。"),
        t("D. All values of Z.", "D. 所有 Z 都显著。"),
      ],
      ans: 0,
      exp: t("On a J-N plot, significance requires the <strong>entire 95% confidence band to stay off 0</strong> (here, the green region Z > 1.4)!", "J-N 图看显著区只认<strong>整个 95% 置信带不跨 0</strong> 的区域（这里即绿底 Z > 1.4）！"),
    },
    {
      ch: "5",
      q: t("15. In an uncentered interaction model lm(Y ~ X * Z) where Z ranges from 50 to 100, X:Z is highly significant (p < 0.001) while X has p = 0.81. What does this mean?", "15. 在未中心化的交互模型 lm(Y ~ X * Z) 中（Z 范围 50~100），交互项 X:Z 极显著 (p < 0.001)，但 X 这一行的 p = 0.81。这说明？"),
      opts: [
        t("A. X has no effect on Y overall and should be dropped.", "A. X 对 Y 总体上没有任何作用，应删除 X。"),
        t("B. p = 0.81 only tests the conditional slope at Z = 0 (far outside the data!)—you cannot conclude X is useless.", "B. p = 0.81 仅仅是在 Z = 0（远在样本范围之外！）这一点的条件斜率检验，不能由此断定 X 没用。"),
        t("C. The model must be miscalculated.", "C. 模型一定算错了。"),
        t("D. You should drop the interaction term X:Z.", "D. 应该删除交互项 X:Z。"),
      ],
      ans: 1,
      exp: t("In an interaction model, the coefficient of X is only the <strong>conditional slope at Z = 0</strong>! Center Z and inspect Simple Slopes / J-N plots.", "交互模型中 X 的系数只是 <strong>Z = 0 处的条件主效应</strong>！交互显著时应做中心化并看 Simple Slopes / J-N 图。"),
    },
    {
      ch: "6",
      q: t("16. Look at the Residuals vs Fitted plot below. Which assumption is violated, and what is the best fix?", "16. 观察下面这张 Residuals vs Fitted 残差图，它违背了哪条回归假设？最合适的修正方法是？"),
      visual: miniResidualFunnelSvg,
      opts: [
        t("A. Equal variance (heteroscedasticity / fan shape); use HC / Sandwich robust SEs to fix SE and p-values (OLS slopes stay unchanged).", "A. 违背等方差假设（异方差/喇叭口）；用 HC / Sandwich 稳健标准误修正 SE 和 p 值（OLS 斜率不变）。"),
        t("B. Normality; delete every point on the right side.", "B. 违背正态性；应删掉右边所有点。"),
        t("C. Completely healthy—no action needed.", "C. 完全健康，无需任何处理。"),
        t("D. Linearity; add a random noise predictor.", "D. 违背线性；加一个随机噪声变量即可。"),
      ],
      ans: 0,
      exp: t("A clear widening fan = <strong>heteroscedasticity</strong> → use <strong>HC / Sandwich robust SEs</strong> to fix inference while OLS point estimates remain unchanged.", "明显左窄右宽的喇叭口 = <strong>异方差 (Heteroscedasticity)</strong> → 用 <strong>HC / Sandwich 稳健 SE</strong> 修正推断，OLS 点估计不变。"),
    },
    {
      ch: "6",
      q: t("17. One point has high Leverage (hᵢ = 0.58) but an Externally Studentized Residual of 0.05 (almost right on the line). Which is true about its Cook's D?", "17. 某数据点的 Leverage hᵢ = 0.58（很高），但它的 Externally Studentized Residual = 0.05（几乎落在回归线上）。关于它的 Cook's D，哪项正确？"),
      opts: [
        t("A. Cook's D must be huge and the point must be deleted immediately.", "A. Cook's D 一定极大，必须立刻删除。"),
        t("B. Cook's D is tiny—even though X is extreme, the point follows the trend and removing it barely moves the line.", "B. Cook's D 很小，因为虽然 X 很极端，但它顺着趋势线走，删掉它几乎不改变回归线。"),
        t("C. The model must have severe multicollinearity.", "C. 说明模型一定存在严重多重共线性。"),
        t("D. Cook's D depends only on Leverage, not on residuals.", "D. Cook's D 只取决于 Leverage，跟残差无关。"),
      ],
      ans: 1,
      exp: t("<strong>Influence (Cook's D) ≈ Residual² × Leverage</strong>: high leverage + tiny residual → tiny Cook's D (and it actually improves slope precision)!", "<strong>Influence (Cook's D) ≈ Residual² × Leverage</strong>：高杠杆 + 极小残差 → 极小 Cook's D（反而提高斜率精度）！"),
    },
    {
      ch: "6",
      q: t("18. Predictor X₁ has VIF = 9. What does this mean for its slope standard error SE(β̂₁)?", "18. 预测变量 X₁ 的 VIF = 9，这对其回归斜率标准误 SE(β̂₁) 意味着什么？"),
      opts: [
        t("A. SE shrinks to 1/9 of its original size.", "A. SE 被缩小为原来的 1/9。"),
        t("B. SE is inflated by √9 = 3× (multicollinearity makes estimates unstable and p-values larger).", "B. SE 被放大了 √9 = 3 倍（多重共线性导致估计变不稳、p 值变大）。"),
        t("C. Residuals are severely non-normal.", "C. 说明残差严重非正态。"),
        t("D. You must delete 9 outliers.", "D. 说明必须删除 9 个异常点。"),
      ],
      ans: 1,
      exp: t("Multicollinearity inflates slope SE by <strong>√VIF</strong> (VIF = 9 → SE triples).", "多重共线性通过 <strong>√VIF</strong> 放大斜率的标准误 SE（VIF = 9 → SE 膨胀 3 倍）。"),
    },
  ];

  let idx = 0;
  const results = [];

  function renderQuestion() {
    container.innerHTML = "";
    const item = QUESTIONS[idx];
    const player = el("div", { className: "frame-player" });

    player.appendChild(
      el("div", { className: "step-dots" }, QUESTIONS.map((_, i) => {
        const cls = i < idx ? "step-dot done" : i === idx ? "step-dot active" : "step-dot";
        return el("div", { className: cls });
      }))
    );

    const card = el("div", { className: "canvas-card" });
    card.appendChild(
      el("div", { className: "canvas-header" }, [
        el("span", { className: "canvas-badge amber", text: `${t("Review", "复习")} · ${chLabel(item.ch)}` }),
        el("span", { className: "step-counter", text: `${idx + 1} / ${QUESTIONS.length}` }),
      ])
    );
    card.appendChild(el("div", { style: "font-weight:700;font-size:15px;line-height:1.55;margin-bottom:8px;", html: item.q }));
    if (typeof item.visual === "function") card.appendChild(item.visual());
    player.appendChild(card);

    const ansCard = el("div", { className: "narrative-card" });
    const list = el("div", { className: "choice-list", style: "margin-top:0;" });
    const fb = el("div", { className: "feedback-box hidden" });
    let answered = false;

    const btnNext = el("button", {
      className: "btn btn-primary",
      text: idx === QUESTIONS.length - 1 ? t("View Chapter Score Report", "查看各章成绩报告") : t("Next Question →", "下一题 →"),
      disabled: "true",
      onClick: () => {
        if (idx < QUESTIONS.length - 1) {
          idx++;
          renderQuestion();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          renderSummary();
        }
      },
    });
    btnNext.disabled = true;

    const btns = item.opts.map((opt, oIdx) => {
      const b = el("button", {
        className: "choice-btn",
        html: opt,
        onClick: () => {
          if (answered) return;
          answered = true;
          const ok = oIdx === item.ans;
          results.push({ ch: item.ch, ok });
          btns.forEach((x, j) => {
            x.disabled = true;
            if (j === item.ans) x.classList.add("correct");
            else if (j === oIdx && !ok) x.classList.add("wrong");
          });
          fb.className = ok ? "feedback-box ok" : "feedback-box bad";
          fb.innerHTML = `<strong>${ok ? t("Correct!", "答对了！") : t(`Not quite (Topic: ${chLabel(item.ch)})`, `答错了（知识点：${chLabel(item.ch)}）`)}</strong><br/>${item.exp}`;
          btnNext.disabled = false;
        },
      });
      list.appendChild(b);
      return b;
    });

    ansCard.appendChild(list);
    ansCard.appendChild(fb);
    player.appendChild(ansCard);
    player.appendChild(el("div", { className: "btn-row" }, [btnNext]));
    container.appendChild(player);
  }

  function renderSummary() {
    container.innerHTML = "";
    const total = results.length;
    const correct = results.filter((r) => r.ok).length;
    const pct = Math.round((correct / total) * 100);

    container.appendChild(
      el("section", { className: "hero" }, [
        el("span", { className: "hero-eyebrow", text: t("18-Question Review Quiz Complete!", "18 题综合测验完成！") }),
        el("h1", { text: t(`Score: ${correct} / ${total} (${pct}%)`, `总分：${correct} / ${total}（${pct}%）`) }),
        el("p", {
          text: pct >= 80
            ? t("Very solid! You've mastered the core concepts across all 6 chapters—a quick glance at any weaker chapter's card deck is all you need.", "非常稳！6 章核心知识点已基本掌握，考前再瞄一眼弱项章的卡组即可上场。")
            : t("Weak spots spotted! The highlighted chapters below are the best places to review for the biggest score jump:", "已经摸清薄弱点！下面标橙的章就是你最值得回刷一轮的提分区："),
        }),
      ])
    );

    const chapters = ["1", "2", "3", "4", "5", "6"];
    const breakdown = el("section", { className: "stage-list" });
    chapters.forEach((ch) => {
      const wr = results.filter((r) => r.ch === ch);
      const wc = wr.filter((r) => r.ok).length;
      const good = wc === wr.length;
      breakdown.appendChild(
        el("div", {
          className: `stage-item ${good ? "done" : "clinic"}`,
          onClick: () => jumpToWeek && jumpToWeek("w" + ch),
        }, [
          el("div", { className: "stage-num", text: chLabel(ch) }),
          el("div", { className: "stage-info" }, [
            el("div", { className: "stage-name", text: t(`${chLabel(ch)} accuracy: ${wc} / ${wr.length}`, `${chLabel(ch)} 正确率：${wc} / ${wr.length}`) }),
            el("div", { className: "stage-desc", text: good ? t("Solid mastery ✓", "本章知识点很稳 ✓") : t("Tap to jump back and review this chapter", "建议点此回到本章快速复盘") }),
          ]),
          el("div", { className: "stage-status", text: good ? t("Solid", "稳") : t("Review →", "去复习 →") }),
        ])
      );
    });
    container.appendChild(breakdown);

    container.appendChild(
      el("div", { className: "btn-row" }, [
        el("button", { className: "btn btn-secondary", text: t("Retake Review Quiz", "再刷一遍综合测验"), onClick: () => { idx = 0; results.length = 0; renderQuestion(); } }),
        el("button", { className: "btn btn-teal", text: t("Mark Complete & Return", "标记完成并返回"), onClick: onComplete }),
      ])
    );
  }

  renderQuestion();
  return null;
}
