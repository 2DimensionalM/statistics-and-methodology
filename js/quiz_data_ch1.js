// Chapter quiz question data for stages x.6 and 7.3.
// Question text and answer options follow the source questions; the
// explanations are written for this app and point back to the teaching steps.

export const SEE = {
  "1.1.4": { stage: "w1_model", step: 4, num: "1.1", name: { en: "Population vs Sample", zh: "总体与样本" } },
  "1.1.5": { stage: "w1_model", step: 5, num: "1.1", name: { en: "Reading Coefficients", zh: "正确解读系数" } },
  "1.2.3": { stage: "w1_estimation", step: 3, num: "1.2", name: { en: "Centering", zh: "中心化" } },
  "1.2.6": { stage: "w1_estimation", step: 6, num: "1.2", name: { en: "R² (Goodness of Fit)", zh: "R² 拟合优度" } },
  "1.3.4": { stage: "w1_inference", step: 4, num: "1.3", name: { en: "The Null Hypothesis H₀", zh: "零假设 H₀ 的逻辑" } },
  "1.3.6": { stage: "w1_inference", step: 6, num: "1.3", name: { en: "SE as the Ruler (t-Statistic)", zh: "用 SE 当尺子量出 t 值" } },
  "1.3.8": { stage: "w1_inference", step: 8, num: "1.3", name: { en: "The Two-Tailed p-Value", zh: "认识双侧 p 值" } },
  "1.3.9": { stage: "w1_inference", step: 9, num: "1.3", name: { en: "The α = 0.05 Decision Rule", zh: "用 α = 0.05 做决策" } },
  "1.3.11": { stage: "w1_inference", step: 11, num: "1.3", name: { en: "95% Confidence Interval", zh: "95% 置信区间与精度" } },
  "1.3.12": { stage: "w1_inference", step: 12, num: "1.3", name: { en: "When SE Goes Wrong", zh: "SE 算错的连锁反应" } },
  "1.3.13": { stage: "w1_inference", step: 13, num: "1.3", name: { en: "Real R Output", zh: "读懂真实 R 输出" } },
  "2.1.1": { stage: "w2_design", step: 1, num: "2.1", name: { en: "Data Science Cycle", zh: "数据科学周期" } },
  "2.1.2": { stage: "w2_design", step: 2, num: "2.1", name: { en: "Experiment vs Observational", zh: "实验 vs 观察" } },
  "2.1.4": { stage: "w2_design", step: 4, num: "2.1", name: { en: "EDA vs CDA", zh: "EDA 与 CDA 分工" } },
  "2.2.1": { stage: "w2_missing", step: 1, num: "2.2", name: { en: "Missingness Patterns", zh: "缺失形状" } },
  "2.2.2": { stage: "w2_missing", step: 2, num: "2.2", name: { en: "Covariance Coverage", zh: "协方差覆盖率" } },
  "2.2.3": { stage: "w2_missing", step: 3, num: "2.2", name: { en: "Reading md.pattern()", zh: "读懂 md.pattern()" } },
  "2.2.4": { stage: "w2_missing", step: 4, num: "2.2", name: { en: "Three Mechanisms", zh: "核心三大机制" } },
  "2.3.2": { stage: "w2_traps", step: 2, num: "2.3", name: { en: "Comparing Methods", zh: "对比速查" } },
  "3.1.2": { stage: "w3_partial", step: 2, num: "3.1", name: { en: "Interpreting Partial Slopes", zh: "偏系数标准话术" } },
  "3.2.1": { stage: "w3_variance", step: 1, num: "3.2", name: { en: "The Flaw in Plain R²", zh: "R² 的漏洞" } },
  "3.2.2": { stage: "w3_variance", step: 2, num: "3.2", name: { en: "Omnibus F-Test", zh: "整体 F 检验" } },
  "3.2.3": { stage: "w3_variance", step: 3, num: "3.2", name: { en: "Nested Model ΔF Test", zh: "嵌套模型比较 ΔF" } },
  "3.3.1": { stage: "w3_dummy", step: 1, num: "3.3", name: { en: "Dummy Coding Intuition", zh: "虚拟变量直觉" } },
  "3.3.2": { stage: "w3_dummy", step: 2, num: "3.3", name: { en: "Plugging in 0 and 1", zh: "核心计算" } },
  "3.3.3": { stage: "w3_dummy", step: 3, num: "3.3", name: { en: "3 Rules for Testing Categories", zh: "分类变量检验三法则" } },
  "4.1.3": { stage: "w4_pred", step: 3, num: "4.1", name: { en: "R² vs MSE", zh: "R² vs MSE" } },
  "4.2.1": { stage: "w4_cv", step: 1, num: "4.2", name: { en: "K-Fold Cross-Validation", zh: "K 折交叉验证" } },
  "4.2.2": { stage: "w4_cv", step: 2, num: "4.2", name: { en: "2-Way vs 3-Way Split", zh: "二分法 vs 三分法" } },
  "4.3.1": { stage: "w4_mi", step: 1, num: "4.3", name: { en: "Three Layers of Uncertainty", zh: "三层不确定性" } },
  "4.3.2": { stage: "w4_mi", step: 2, num: "4.3", name: { en: "Pool Late", zh: "合并要晚" } },
  "4.3.3": { stage: "w4_mi", step: 3, num: "4.3", name: { en: "Rubin's Rules & FMI", zh: "Rubin 合并与 FMI" } },
  "5.1.2": { stage: "w5_mod", step: 2, num: "5.1", name: { en: "Conditional Main Effects", zh: "条件主效应" } },
  "5.1.3": { stage: "w5_mod", step: 3, num: "5.1", name: { en: "Moderation with Covariates", zh: "写调节方程" } },
  "5.2.1": { stage: "w5_jn", step: 1, num: "5.2", name: { en: "Johnson-Neyman Plot", zh: "J-N 图" } },
  "5.2.2": { stage: "w5_jn", step: 2, num: "5.2", name: { en: "Boundary vs Zero Point", zh: "边界 vs 零点" } },
  "5.2.3": { stage: "w5_jn", step: 3, num: "5.2", name: { en: "When J-N Applies", zh: "适用前提" } },
  "5.3.1": { stage: "w5_catpoly", step: 1, num: "5.3", name: { en: "Categorical Moderation", zh: "分类调节" } },
  "5.4.1": { stage: "w5_clinic", step: 1, num: "5.4", name: { en: "Misreading Interaction Tables", zh: "R 交互表误读" } },
  "6.1.1": { stage: "w6_assumptions", step: 1, num: "6.1", name: { en: "Post-Fit Residual Plots", zh: "拟合后查残差" } },
  "6.1.2": { stage: "w6_assumptions", step: 2, num: "6.1", name: { en: "Normality (Q-Q Plot)", zh: "正态性 (Q-Q 图)" } },
  "6.1.3": { stage: "w6_assumptions", step: 3, num: "6.1", name: { en: "Independence (Study Design)", zh: "独立性 (研究设计)" } },
  "6.1.4": { stage: "w6_assumptions", step: 4, num: "6.1", name: { en: "HC / Sandwich Robust SE", zh: "HC / Sandwich 稳健 SE" } },
  "6.2.1": { stage: "w6_influence", step: 1, num: "6.2", name: { en: "Leverage & Cook's D", zh: "杠杆与 Cook's D" } },
  "6.2.2": { stage: "w6_influence", step: 2, num: "6.2", name: { en: "Externally Studentized Residuals", zh: "外部学生化残差" } },
  "6.3.1": { stage: "w6_sensitivity", step: 1, num: "6.3", name: { en: "Sensitivity Analysis", zh: "敏感性分析" } },
};
const S = (...keys) => keys.map((k) => SEE[k]);
const o = (en, zh) => ({ en, zh });

const BP_CODE = [
  "## Coefficients:",
  "##                Estimate Std. Error t value Pr(>|t|)",
  "## (Intercept)    77.47605    2.38132  32.535  < 2e-16",
  "## age             0.35391    0.04739   7.469  4.39e-13",
  "##",
  "## Residual standard error: 13.04 on 440 degrees of freedom",
  "## Multiple R-squared:  0.1125,\tAdjusted R-squared:  0.1105",
  "## F-statistic: 55.78 on 1 and 440 DF,  p-value: 4.393e-13",
].join("\n");

export const CH1 = [
  {
    type: "single",
    stem: o("Consider the following output from a simple linear regression example, in which we regress blood pressure on age.", "下面是简单线性回归示例中的输出，其中我们把血压 (blood pressure) 对年龄 (age) 做回归。"),
    code: BP_CODE,
    after: o("The test statistic that we use to test whether the effect of age on blood pressure is significantly different from zero is equal to:", "用来检验“年龄对血压的效应是否显著不为 0”的检验统计量等于："),
    options: [o("0.35391", "0.35391"), o("0.04739", "0.04739"), o("4.39e-13", "4.39e-13"), o("7.469", "7.469")],
    answer: 3,
    explain: o(
      "The question asks for the <strong>test statistic</strong>, which for a slope is the t value: t = (estimate − 0) / SE.<br/>1. Find the row of the predictor being tested: <code>age</code>.<br/>2. Read the <code>t value</code> column in that row: <strong>7.469</strong>.<br/>3. Check it from the other two columns: (0.35391 − 0) / 0.04739 ≈ 7.47, the same value apart from rounding. So the estimated slope is about 7.47 standard errors away from 0.<br/>Why the others are wrong: 0.35391 is the slope estimate itself, 0.04739 is its standard error, and 4.39e-13 is the p-value. None of them is the test statistic.",
      "题目问的是<strong>检验统计量</strong>。检验斜率时，检验统计量就是 t 值：t = (估计值 − 0) / SE。<br/>1. 找到被检验的预测变量所在的行：<code>age</code>。<br/>2. 读这一行的 <code>t value</code> 列：<strong>7.469</strong>。<br/>3. 用另外两列验算：(0.35391 − 0) / 0.04739 ≈ 7.47，除了舍入误差外与 7.469 一致。也就是说，估计的斜率离 0 大约有 7.47 个标准误那么远。<br/>其他选项为什么不对：0.35391 是斜率估计值本身，0.04739 是它的标准误，4.39e-13 是 p 值。它们都不是检验统计量。"
    ),
    calc: [
      { cells: [o("Quantity", "量"), o("Value", "数值"), o("Role", "作用")] },
      { cells: [o("age estimate", "age 的估计值"), "0.35391", o("slope", "斜率")] },
      { cells: [o("age Std. Error", "age 的标准误"), "0.04739", o("ruler (SE)", "尺子 (SE)")] },
      { cells: ["t = 0.35391 / 0.04739", "≈ 7.47", o("test statistic", "检验统计量")], total: true },
    ],
    see: S("1.3.6", "1.3.13"),
  },
  {
    type: "single",
    stem: o("Assume you have estimated a regression coefficient of β = 2.22 with an associated 95% confidence interval of CI = [1.35; 3.67]. Which of the following interpretations is most correct?", "假设你估计出一个回归系数 β = 2.22，对应的 95% 置信区间为 CI = [1.35; 3.67]。下面哪种解释最正确？"),
    options: [
      o("We can be 95% confident that the true value of β is 2.22.", "我们有 95% 的把握认为 β 的真值是 2.22。"),
      o("Over infinite repeated sampling, 95% of the true β values will fall between 1.35 and 3.67.", "在无限次重复抽样中，95% 的 β 真值会落在 1.35 和 3.67 之间。"),
      o("The probability of the true value of β being somewhere between 1.35 and 3.67 is 0.95.", "β 的真值落在 1.35 和 3.67 之间的概率是 0.95。"),
      o("We can be 95% confident that the true value of β is somewhere between 1.35 and 3.67.", "我们有 95% 的把握认为 β 的真值位于 1.35 和 3.67 之间的某个位置。"),
    ],
    answer: 3,
    explain: o(
      "A 95% confidence interval gives a <strong>range of plausible values</strong> for the true coefficient, not one single value.<br/>• A is wrong because 2.22 is only the estimate from this sample; the true β could be anywhere in the interval.<br/>• B is wrong because the true β is one fixed number. What changes from sample to sample is the interval, not the true β.<br/>• C is wrong because, once the interval is computed, the true β either is inside it or is not. The 95% describes how often the method produces an interval that contains the true β over repeated samples, not a probability for this one fixed interval.<br/>• D uses the standard wording: we are 95% confident that the true β lies between 1.35 and 3.67.",
      "95% 置信区间给出的是真系数的<strong>一段合理取值范围</strong>，而不是某一个单独的值。<br/>• A 错，因为 2.22 只是这个样本算出的估计值；β 的真值可能是区间里的任何一个位置。<br/>• B 错，因为 β 的真值是一个固定的数。换样本时会变的是区间，而不是 β 的真值。<br/>• C 错，因为区间一旦算出来，真值要么在里面，要么不在里面。95% 描述的是：重复抽样时，这种方法算出的区间包含真值的比例；它不是针对这一个固定区间的概率。<br/>• D 是标准说法：我们有 95% 的把握认为 β 的真值在 1.35 和 3.67 之间。"
    ),
    see: S("1.3.11"),
  },
  {
    type: "single",
    stem: o("What would be the Null hypothesis for a linear regression model of Age (Independent variable) and Income (dependent variable)?", "对于以 Age（自变量）和 Income（因变量）建立的线性回归模型，零假设是什么？"),
    options: [
      o("There is no linear relationship between Age and Income.", "Age 和 Income 之间没有线性关系。"),
      o("There is a linear relationship between Age and Income, which could be either positive or negative", "Age 和 Income 之间有线性关系，可能是正的，也可能是负的。"),
      o("There is a negative linear relationship between Age and Income.", "Age 和 Income 之间有负的线性关系。"),
      o("There is a positive linear relationship between Age and Income.", "Age 和 Income 之间有正的线性关系。"),
    ],
    answer: 0,
    explain: o(
      "In simple linear regression, the usual null hypothesis is <strong>H₀: β₁ = 0</strong>.<br/>If the slope β₁ is 0, the line is flat, so a change in Age does not go together with a change in the expected Income. In words, that means there is <strong>no linear relationship</strong> between Age and Income.<br/>The other options all claim that a relationship exists (in some direction), which is what the alternative hypothesis H₁ says, not the null hypothesis.",
      "在简单线性回归中，常用的零假设是 <strong>H₀: β₁ = 0</strong>。<br/>如果斜率 β₁ 为 0，直线就是平的，所以 Age 的变化不会伴随期望 Income 的变化。换句话说，Age 和 Income 之间<strong>没有线性关系</strong>。<br/>其他选项都声称存在某种方向的关系，这是备择假设 H₁ 的内容，不是零假设。"
    ),
    see: S("1.3.4"),
  },
  {
    type: "single",
    stem: o("In a simple linear regression model estimating the effect of X (study hours per week) on Y (exam score), you obtain an estimated slope coefficient b1 = 3.2 with a t-statistic of t = 2.45 and an associated p-value of p = 0.017.", "在一个估计 X（每周学习小时数）对 Y（考试分数）效应的简单线性回归模型中，你得到斜率估计 b1 = 3.2，t 统计量 t = 2.45，对应的 p 值 p = 0.017。"),
    after: o("Which of the following interpretations is correct?", "下面哪种解释是正确的？"),
    options: [
      o("There is a 1.7% chance that the observed effect is due to chance alone.", "观察到的效应仅仅由偶然造成的概率是 1.7%。"),
      o("There is a 1.7% chance of observing a t-statistic of t = 2.45, if the null hypothesis is true.", "如果零假设为真，观察到 t 统计量恰好等于 t = 2.45 的概率是 1.7%。"),
      o("There is a 1.7% chance that the true t-value is zero.", "真实的 t 值为 0 的概率是 1.7%。"),
      o("There is a 1.7% chance of observing a t-statistic with a magnitude of at least 2.45, if the null hypothesis is true.", "如果零假设为真，观察到绝对值至少为 2.45 的 t 统计量的概率是 1.7%。"),
    ],
    answer: 3,
    explain: o(
      "The p-value is computed <strong>assuming that H₀ is true</strong>. It is the probability of getting a result <strong>at least as extreme</strong> as the one observed.<br/>1. The observed test statistic is t = 2.45.<br/>2. “At least as extreme” in a two-tailed test means |t| ≥ 2.45, that is t ≥ 2.45 or t ≤ −2.45.<br/>3. The area in those two tails is p = 0.017 = 1.7%.<br/>Why the others are wrong: A treats p as the probability that the effect is chance, which p does not say. B only talks about exactly t = 2.45, but the probability of any single exact value is 0. C talks about the “true t-value”, which is not what p measures.",
      "p 值是<strong>假设 H₀ 为真</strong>时计算出来的。它表示得到一个<strong>至少和观察到的结果一样极端</strong>的结果的概率。<br/>1. 观察到的检验统计量是 t = 2.45。<br/>2. 在双侧检验中，“至少一样极端”指 |t| ≥ 2.45，也就是 t ≥ 2.45 或 t ≤ −2.45。<br/>3. 这两侧尾部的面积就是 p = 0.017 = 1.7%。<br/>其他选项为什么不对：A 把 p 当成“效应由偶然造成的概率”，p 值并没有这个意思。B 只说恰好等于 t = 2.45，而任何一个精确值的概率都是 0。C 说的是“真实的 t 值”，这不是 p 值衡量的东西。"
    ),
    see: S("1.3.8"),
  },
  {
    type: "match",
    stem: o("A researcher examines whether Age is associated with Income using simple linear regression. He repeats the analysis for three different datasets. For each analysis, a 95% confidence interval is reported for the regression coefficient of Age. Based on these results, the researcher decides whether the relationship between age and income is significant for each analysis.", "一位研究者用简单线性回归考察 Age 是否与 Income 相关。他在三个不同的数据集上重复了这个分析。每次分析都报告了 Age 回归系数的 95% 置信区间。根据这些结果，研究者对每次分析判断年龄与收入之间的关系是否显著。"),
    after: o("Sort each confidence interval into the appropriate category:", "把每个置信区间归入合适的类别："),
    cats: [
      { id: "sig", label: o("significant", "显著") },
      { id: "nonsig", label: o("non-significant", "不显著") },
    ],
    rows: [
      { prompt: "[0.2; 0.5]", correct: "sig" },
      { prompt: "[-0.4; 2.1]", correct: "nonsig" },
      { prompt: "[-0.5; -0.2]", correct: "sig" },
    ],
    explain: o(
      "Rule: at α = 0.05, the slope is <strong>significant if the 95% CI does not contain 0</strong>, and not significant if it does contain 0.<br/>• [0.2; 0.5]: both ends are above 0, so 0 is outside → <strong>significant</strong>.<br/>• [−0.4; 2.1]: the interval goes from negative to positive, so it contains 0 → <strong>non-significant</strong>.<br/>• [−0.5; −0.2]: both ends are below 0, so 0 is outside → <strong>significant</strong>. A negative interval still means a significant relationship; the sign only tells the direction.",
      "规则：在 α = 0.05 下，如果 <strong>95% CI 不包含 0，斜率就显著</strong>；如果包含 0，就不显著。<br/>• [0.2; 0.5]：两端都大于 0，所以 0 在区间外 → <strong>显著</strong>。<br/>• [−0.4; 2.1]：区间从负数跨到正数，所以包含 0 → <strong>不显著</strong>。<br/>• [−0.5; −0.2]：两端都小于 0，所以 0 在区间外 → <strong>显著</strong>。区间为负同样表示关系显著；正负号只说明方向。"
    ),
    see: S("1.3.11"),
  },
  {
    type: "single",
    stem: o("The <u>width</u> of a confidence interval tells us the most about which of the following quantities?", "置信区间的<u>宽度</u>最能说明下面哪个量？"),
    options: [
      o("The <u>bias</u> of the parameter estimate.", "参数估计的<u>偏倚 (bias)</u>。"),
      o("The <u>validity</u> of the parameter estimate.", "参数估计的<u>效度 (validity)</u>。"),
      o("The <u>reliability</u> of the parameter estimate.", "参数估计的<u>信度 (reliability)</u>。"),
      o("The <u>precision</u> of the estimated parameter.", "所估计参数的<u>精度 (precision)</u>。"),
    ],
    answer: 3,
    explain: o(
      "The width of a CI is 2 × t_crit × SE. For the same confidence level and degrees of freedom, a smaller SE gives a narrower interval.<br/>A small SE means the estimate would wobble only a little from sample to sample, so the estimate is <strong>precise</strong>. Therefore the width tells us most about <strong>precision</strong>.<br/>The width does not tell us whether the estimate is biased (systematically off), whether it measures what we want (validity), or how consistent a measurement instrument is (reliability).",
      "CI 的宽度 = 2 × t_crit × SE。在置信水平和自由度相同的情况下，SE 越小，区间越窄。<br/>SE 小，说明换一批样本时估计值只会小幅晃动，也就是估计很<strong>精确</strong>。所以宽度最能说明<strong>精度 (precision)</strong>。<br/>宽度不能说明估计是否有偏（系统性偏离），不能说明它是否测到了我们想测的东西（效度），也不能说明测量工具是否稳定一致（信度）。"
    ),
    see: S("1.3.11"),
  },
  {
    type: "single",
    stem: o("Consider the following output (from a simple linear regression example), in which we regress blood pressure on age.", "下面是简单线性回归示例中的输出，其中我们把血压 (blood pressure) 对年龄 (age) 做回归。"),
    code: BP_CODE,
    after: o("Based on this regression, for a unit increase in age, blood pressure increases by:", "根据这个回归，年龄每增加 1 个单位，血压增加："),
    options: [o("0.35391", "0.35391"), o("77.47605", "77.47605"), o("0.04739", "0.04739"), o("0.1125", "0.1125")],
    answer: 0,
    explain: o(
      "The slope tells us how much the predicted Y changes when X increases by 1 unit.<br/>1. The predictor is <code>age</code>, so look at the <code>age</code> row.<br/>2. The slope is in the <code>Estimate</code> column: <strong>0.35391</strong>.<br/>So for each extra year of age, the predicted blood pressure is on average 0.35391 higher.<br/>77.47605 is the intercept (predicted blood pressure at age 0), 0.04739 is the SE of the slope, and 0.1125 is R².",
      "斜率告诉我们：X 每增加 1 个单位，预测的 Y 会变化多少。<br/>1. 预测变量是 <code>age</code>，所以看 <code>age</code> 这一行。<br/>2. 斜率在 <code>Estimate</code> 列：<strong>0.35391</strong>。<br/>所以年龄每增加 1 岁，预测的血压平均高 0.35391。<br/>77.47605 是截距（年龄为 0 时的预测血压），0.04739 是斜率的 SE，0.1125 是 R²。"
    ),
    see: S("1.1.5", "1.3.13"),
  },
  {
    type: "single",
    stem: o("In a regression model predicting Income from Age, Age is <u>mean-centered</u> before being entered into the model. Which statement correctly describes the interpretation of the intercept?", "在一个用 Age 预测 Income 的回归模型中，Age 在进入模型之前先做了<u>均值中心化</u>。下面哪句话正确描述了截距的含义？"),
    options: [
      o("The intercept cannot be interpreted.", "截距无法解释。"),
      o("The expected income for a person whose age is 0 years.", "年龄为 0 岁的人的期望收入。"),
      o("The expected income for a person who is one standard deviation older than the sample mean age.", "比样本平均年龄大一个标准差的人的期望收入。"),
      o("The expected income for a person whose age is equal to the average age in the sample.", "年龄等于样本平均年龄的人的期望收入。"),
    ],
    answer: 3,
    explain: o(
      "Mean-centering computes Age_c = Age − mean(Age).<br/>1. The intercept is the predicted Y when the predictor equals 0.<br/>2. Age_c = 0 means Age − mean(Age) = 0, so Age = mean(Age).<br/>3. Therefore the intercept is the expected income for a person whose age equals the <strong>average age in the sample</strong>.<br/>Age = 0 years would be the meaning of the intercept only without centering. One standard deviation is not part of centering; centering subtracts the mean only.",
      "均值中心化就是计算 Age_c = Age − mean(Age)。<br/>1. 截距是预测变量等于 0 时的预测 Y。<br/>2. Age_c = 0 意味着 Age − mean(Age) = 0，也就是 Age = mean(Age)。<br/>3. 所以截距是年龄等于<strong>样本平均年龄</strong>的人的期望收入。<br/>只有在不中心化时，截距才表示年龄为 0 岁的情况。中心化只减去均值，和“一个标准差”无关。"
    ),
    see: S("1.2.3"),
  },
  {
    type: "tf",
    stem: o("If we estimate the population regression model Y_job_satisfaction = β₀ + β₁X_bonus_pay + ε, the confidence interval for β₀ represents a plausible range for the true job satisfaction levels of people who get no bonus pay.", "如果我们估计总体回归模型 Y_job_satisfaction = β₀ + β₁X_bonus_pay + ε，那么 β₀ 的置信区间表示：没有拿到奖金 (bonus pay) 的人的真实工作满意度的一个合理范围。"),
    answer: "true",
    explain: o(
      "1. The intercept β₀ is the expected Y when X = 0.<br/>2. Here X is bonus pay, so X = 0 means people who get <strong>no bonus pay</strong>.<br/>3. So β₀ is the true average job satisfaction of people with no bonus pay, and a confidence interval for β₀ is a plausible range for that average.<br/>The word “levels” in the statement refers to this average level for the group, so the statement is <strong>true</strong>.",
      "1. 截距 β₀ 是 X = 0 时 Y 的期望值。<br/>2. 这里 X 是奖金 (bonus pay)，所以 X = 0 表示<strong>没有拿到奖金</strong>的人。<br/>3. 因此 β₀ 是没有奖金的人的真实平均工作满意度，β₀ 的置信区间就是这个平均值的合理范围。<br/>题干中的“满意度水平”指的就是这一组的平均水平，所以这个说法是<strong>正确的</strong>。"
    ),
    see: S("1.1.5"),
  },
  {
    type: "tf",
    stem: o("You perform a simple linear regression analysis twice. The only difference is that once you use non-centered and once you use the mean-centered predictor variable. The explained variances in terms of the R-squared can differ for the two analyses.", "你把一个简单线性回归做了两次。唯一的区别是：一次用未中心化的预测变量，一次用均值中心化的预测变量。两次分析的解释方差（用 R 平方表示）可能不同。"),
    answer: "false",
    explain: o(
      "1. Centering subtracts the mean from X. This only moves the X axis; it does not change the distances between the X values.<br/>2. Because of this, the fitted line gives exactly the <strong>same predicted values and the same residuals</strong>.<br/>3. R² = 1 − SS_res / SS_tot depends only on the residuals and on Y, so R² <strong>stays the same</strong>. Only the intercept changes its meaning.<br/>The statement says the R² values “can differ”, which is not true, so the answer is <strong>false</strong>.",
      "1. 中心化是从 X 中减去均值。这只是移动了 X 轴，不会改变各个 X 值之间的距离。<br/>2. 因此，拟合直线给出的<strong>预测值和残差完全相同</strong>。<br/>3. R² = 1 − SS_res / SS_tot 只取决于残差和 Y，所以 R² <strong>保持不变</strong>。改变的只是截距的含义。<br/>题干说两次的 R² “可能不同”，这不对，所以答案是<strong>错误</strong>。"
    ),
    see: S("1.2.3", "1.2.6"),
  },
  {
    type: "tf",
    stem: o("We can make stronger inferences with confidence intervals than we can with p-values.", "用置信区间能做出比用 p 值更强的推断。"),
    answer: "false",
    explain: o(
      "A confidence interval and a p-value are built from the <strong>same ingredients</strong>: the estimate, its SE, and the t distribution. They are two views of the same evidence.<br/>• A 95% CI that excludes 0 corresponds exactly to a two-tailed p < 0.05, so the two always give the same yes/no decision about H₀.<br/>• The CI also shows a plausible range and the precision, while the p-value shows how surprising the result is under H₀. This makes them complementary, but it does not make the CI a “stronger” inference.<br/>So the statement is <strong>false</strong>.",
      "置信区间和 p 值是用<strong>同样的材料</strong>算出来的：估计值、它的 SE 和 t 分布。它们是同一份证据的两种呈现方式。<br/>• 95% CI 不包含 0，恰好等价于双侧 p < 0.05，所以两者对 H₀ 的是/否判断总是一致的。<br/>• CI 还显示合理范围和精度，p 值则显示在 H₀ 下这个结果有多令人意外。这说明两者互补，但不能说明 CI 是“更强”的推断。<br/>所以这个说法是<strong>错误的</strong>。"
    ),
    see: S("1.3.11"),
  },
  {
    type: "single",
    stem: o("Complete the sentence: In the population model, Y = β₀ + β₁X + ε, the ε term represents a vector of…", "补全句子：在总体模型 Y = β₀ + β₁X + ε 中，ε 这一项表示一个由……组成的向量。"),
    options: [o("residuals.", "残差 (residuals)。"), o("errors.", "误差 (errors)。")],
    answer: 1,
    explain: o(
      "The population model describes the true, unobserved relationship. The part of Y that the line does not explain in the population is the <strong>error ε</strong>.<br/>A <strong>residual e</strong> is what we compute from a sample after fitting a line: eᵢ = yᵢ − ŷᵢ. Residuals are our estimates of the errors.<br/>The model here is the population model (it uses Greek letters β₀ and β₁), so ε is a vector of <strong>errors</strong>.",
      "总体模型描述的是真实的、无法直接观察到的关系。在总体中，Y 里直线解释不了的那部分就是<strong>误差 ε</strong>。<br/><strong>残差 e</strong> 是我们在样本中拟合直线之后算出来的：eᵢ = yᵢ − ŷᵢ。残差是我们对误差的估计。<br/>这里的模型是总体模型（用了希腊字母 β₀ 和 β₁），所以 ε 是一个由<strong>误差</strong>组成的向量。"
    ),
    see: S("1.1.4"),
  },
];
