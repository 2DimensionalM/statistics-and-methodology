// Chapter 3 quiz (stage 3.6)
import { SEE } from "./quiz_data_ch1.js";
const S = (...keys) => keys.map((k) => SEE[k]);
const o = (en, zh) => ({ en, zh });

const IRIS_CODE = [
  "> out1 <- lm(Petal.Length ~ Species, data = iris_sub)",
  "> summary(out1)",
  "## Coefficients:",
  "##                   Estimate Std. Error t value Pr(>|t|)",
  "## (Intercept)        1.43103    0.08161   17.54  < 2e-16 ***",
  "## Speciesversicolor  2.81308    0.11108   25.32  < 2e-16 ***",
  "## Speciesvirginica   4.06086    0.10899   37.26  < 2e-16 ***",
  "## ---",
  "## Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1",
  "##",
  "## Residual standard error: 0.4395 on 97 degrees of freedom",
  "## Multiple R-squared:  0.9361,\tAdjusted R-squared:  0.9348",
  "## F-statistic: 710.8 on 2 and 97 DF,  p-value: < 2.2e-16",
  "",
  "> # Check the contrasts:",
  "> contrasts(iris_sub$Species)",
  "##            versicolor virginica",
  "## setosa              0         0",
  "## versicolor          1         0",
  "## virginica           0         1",
].join("\n");

const ANOVA_CODE = [
  "> m1 <- lm(GNP ~ Year, data = longleyW3)",
  "> m2 <- lm(GNP ~ Year + Population, data = longleyW3)",
  "> summary(m1)$r.squared",
  "[1] 0.98749",
  "> summary(m2)$r.squared",
  "[1] 0.9894173",
  "> anova(m1, m2)",
  "Analysis of Variance Table",
  "",
  "Model 1: GNP ~ Year",
  "Model 2: GNP ~ Year + Population",
  "  Res.Df    RSS Df Sum of Sq      F Pr(>F)",
  "1     14 1718.9                           ",
  "2     13 1454.1  1    264.82 2.3675 0.1479",
].join("\n");

const CI_CODE = [
  "> m3 <- lm(GNP ~ Year + Employed, data = longleyW3)",
  "> confint(m3, \"Employed\", level = 0.99)",
  "            0.5 %  99.5 %",
  "Employed 5.015448 17.5121",
].join("\n");

export const CH3 = [
  {
    type: "tf",
    stem: o("Suppose there is a true difference in mean Reaction Time between coffee drinkers and tea drinkers. You regress Reaction Time on Drink Type (dummy coded: coffee = 0, tea = 1).", "假设喝咖啡的人和喝茶的人在平均反应时间 (Reaction Time) 上存在真实差异。你把反应时间对饮料类型 (Drink Type) 做回归（虚拟编码：coffee = 0，tea = 1）。"),
    after: o("If you rerun the regression with a different reference group for Drink Type, the overall explained variance will change.", "如果你换一个 Drink Type 的参考组重新做这个回归，总体的解释方差会改变。"),
    answer: "false",
    explain: o(
      "1. Changing the reference group only changes <strong>which group is coded 0</strong>. The dummy becomes 1 for the other group, and the sign of its coefficient flips.<br/>2. The model still compares the same two groups, so it gives exactly the <strong>same predicted values</strong> for every person, and therefore the same residuals.<br/>3. The explained variance (R²) depends on the residuals, so it <strong>does not change</strong>.<br/>The statement says it will change, so the answer is <strong>false</strong>.",
      "1. 更换参考组只是改变<strong>哪一组被编码为 0</strong>。虚拟变量对另一组变成 1，它的系数符号会反过来。<br/>2. 模型仍然在比较同样的两组，所以每个人的<strong>预测值完全相同</strong>，残差也相同。<br/>3. 解释方差 (R²) 取决于残差，所以<strong>不会改变</strong>。<br/>题干说它会改变，所以答案是<strong>错误</strong>。"
    ),
    see: S("3.3.1"),
  },
  {
    type: "single",
    stem: o("Suppose we regress satisfaction with life (SWL) onto career satisfaction (career), quality of home life (home), and frequency of recreational activities (rec). If the following represents our fitted regression model:", "假设我们把生活满意度 (SWL) 对职业满意度 (career)、家庭生活质量 (home) 和休闲活动频率 (rec) 做回归。如果下面是我们拟合出的回归模型："),
    code: "Ŷ_SWL = 0.5 + 0.75 X_career + 0.85 X_home + 0.7 X_rec",
    after: o("What is the most appropriate interpretation of the effect of career on SWL?", "下面哪一种对 career 对 SWL 效应的解释最合适？"),
    options: [
      o("For each unit increase in career satisfaction, there is an expected 0.75 unit increase in satisfaction with life, after controlling for quality of home life and frequency of recreational activities.", "职业满意度每增加 1 个单位，在控制家庭生活质量和休闲活动频率之后，生活满意度预期增加 0.75 个单位。"),
      o("For each unit increase in career satisfaction, there is an expected 0.5 unit increase in satisfaction with life, after controlling for quality of home life and frequency of recreational activities.", "职业满意度每增加 1 个单位，在控制家庭生活质量和休闲活动频率之后，生活满意度预期增加 0.5 个单位。"),
      o("For each unit increase in career satisfaction, there is an expected 0.5 unit increase in satisfaction with life, after controlling for all other predictors in the model.", "职业满意度每增加 1 个单位，在控制模型中所有其他预测变量之后，生活满意度预期增加 0.5 个单位。"),
      o("For each unit increase in career satisfaction, there is an expected 0.75 unit increase in satisfaction with life.", "职业满意度每增加 1 个单位，生活满意度预期增加 0.75 个单位。"),
    ],
    answer: 0,
    explain: o(
      "1. Find the coefficient of <code>X_career</code>: it is <strong>0.75</strong>. So B and C, which use 0.5, are wrong: 0.5 is the intercept.<br/>2. In a multiple regression, each slope is a <strong>partial</strong> slope: it describes the change in Y when this predictor increases by 1 and the other predictors stay the same.<br/>3. D gives the right number but leaves out “after controlling for the other predictors”, so it is not the most appropriate interpretation.<br/>A has both the right number and the “after controlling for …” part.",
      "1. 找到 <code>X_career</code> 的系数：它是 <strong>0.75</strong>。所以用了 0.5 的 B 和 C 是错的：0.5 是截距。<br/>2. 在多元回归中，每个斜率都是<strong>偏</strong>斜率：它描述的是这个预测变量增加 1、其他预测变量保持不变时，Y 的变化。<br/>3. D 的数字对，但漏掉了“在控制其他预测变量之后”，所以不是最合适的解释。<br/>A 既有正确的数字，也有“在控制……之后”这一部分。"
    ),
    see: S("3.1.2"),
  },
  {
    type: "single",
    stem: o("Assume you have regressed an outcome variable Y on a predictor X (model 1). Then you estimate another model, where you add another predictor, Z. Thus, you regress Y on X and Z (model 2). For both models, you obtain the residual variance.", "假设你把结果变量 Y 对预测变量 X 做了回归（模型 1）。然后你估计另一个模型，加入另一个预测变量 Z。也就是说，你把 Y 对 X 和 Z 做回归（模型 2）。对这两个模型，你都得到了残差方差。"),
    after: o("Which of the following statements is true?", "下面哪句话是正确的？"),
    options: [
      o("The residual variance of model 2 is smaller than or equal to the residual variance of model 1.", "模型 2 的残差方差小于或等于模型 1 的残差方差。"),
      o("The residual variance of model 2 is in any case equal to the residual variance of model 1.", "模型 2 的残差方差在任何情况下都等于模型 1 的残差方差。"),
      o("The residual variance of model 2 is larger than or equal to the residual variance of model 1.", "模型 2 的残差方差大于或等于模型 1 的残差方差。"),
      o("The residual variance of model 2 is smaller or larger than the residual variance of model 1.", "模型 2 的残差方差小于或大于模型 1 的残差方差。"),
    ],
    answer: 0,
    explain: o(
      "1. OLS chooses the coefficients that make the residual sum of squares as small as possible.<br/>2. Model 1 is a special case of model 2 in which the coefficient of Z is forced to be 0. Model 2 is free to choose that coefficient.<br/>3. With more freedom, the smallest possible residual sum of squares can only <strong>stay the same or become smaller</strong>. It stays the same only if Z adds nothing.<br/>4. So the residual variance of model 2 is <strong>smaller than or equal to</strong> that of model 1.<br/>B is wrong because the residual variance usually decreases. C says the opposite. D says it can be larger, which cannot happen on the same data.",
      "1. OLS 选择让残差平方和尽可能小的系数。<br/>2. 模型 1 是模型 2 的一个特例，即 Z 的系数被强制为 0。模型 2 可以自由选择这个系数。<br/>3. 有了更多自由，能达到的最小残差平方和只可能<strong>保持不变或变小</strong>。只有当 Z 没有带来任何信息时才保持不变。<br/>4. 所以模型 2 的残差方差<strong>小于或等于</strong>模型 1 的残差方差。<br/>B 错，因为残差方差通常会减小。C 说反了。D 说它可能变大，但在同一批数据上这不可能发生。"
    ),
    see: S("3.2.1", "3.2.3"),
  },
  {
    type: "numeric",
    stem: o("The output below compares two models for GNP: model 1 uses only Year, and model 2 adds Population.", "下面的输出比较了两个 GNP 模型：模型 1 只用 Year，模型 2 加入了 Population。"),
    code: ANOVA_CODE,
    after: o("What is the value of the test statistic used to test whether adding Population significantly increases R²?", "用来检验“加入 Population 是否显著提高 R²”的检验统计量的值是多少？"),
    note: o("Report your answer with a precision of at least two decimal places.", "答案至少保留两位小数。"),
    answer: 2.37,
    tol: 0.005,
    explain: o(
      "Adding one predictor is tested with the <strong>nested F test</strong>, shown by <code>anova(m1, m2)</code>.<br/>1. Model 1 is nested in model 2, because model 2 contains all predictors of model 1 plus Population.<br/>2. In the <code>anova</code> table, read the <code>F</code> column in row 2: F = 2.3675.<br/>3. Rounded to two decimal places: <strong>2.37</strong>.<br/>The p-value 0.1479 is not the test statistic; the question asks for the test statistic.",
      "加入一个预测变量要用<strong>嵌套 F 检验</strong>来检验，也就是 <code>anova(m1, m2)</code> 的结果。<br/>1. 模型 1 嵌套在模型 2 中，因为模型 2 包含模型 1 的所有预测变量，再加上 Population。<br/>2. 在 <code>anova</code> 表中，读第 2 行的 <code>F</code> 列：F = 2.3675。<br/>3. 保留两位小数：<strong>2.37</strong>。<br/>p 值 0.1479 不是检验统计量；题目问的是检验统计量。"
    ),
    see: S("3.2.3"),
  },
  {
    type: "numeric",
    stem: o("The output below shows the 99% confidence interval for the partial effect of Employed on GNP, after controlling for Year.", "下面的输出显示了在控制 Year 之后，Employed 对 GNP 的偏效应的 99% 置信区间。"),
    code: CI_CODE,
    after: o("What is the lower bound of this confidence interval?", "这个置信区间的下界是多少？"),
    note: o("Report your answer with a precision of at least two decimal places.", "答案至少保留两位小数。"),
    answer: 5.02,
    tol: 0.005,
    explain: o(
      "1. The lower bound is the left column, labelled <code>0.5 %</code>: 5.015448.<br/>2. Rounded to two decimal places: <strong>5.02</strong>.<br/>Check that the interval is the 99% one: the command uses <code>level = 0.99</code>. The upper bound 17.5121 is not asked for.",
      "1. 下界是左边一列，标为 <code>0.5 %</code>：5.015448。<br/>2. 保留两位小数：<strong>5.02</strong>。<br/>确认这是 99% 的区间：命令里用了 <code>level = 0.99</code>。题目没有问上界 17.5121。"
    ),
    see: S("1.3.11", "3.1.2"),
  },
  {
    type: "numeric",
    stem: o("The output below compares two models for GNP: model 1 uses only Year, and model 2 adds Population.", "下面的输出比较了两个 GNP 模型：模型 1 只用 Year，模型 2 加入了 Population。"),
    code: ANOVA_CODE,
    after: o("What is the difference in R² between the simple linear regression of GNP on Year and the multiple linear regression of GNP on Year and Population?", "GNP 对 Year 的简单线性回归，与 GNP 对 Year 和 Population 的多元线性回归之间，R² 的差值是多少？"),
    note: o("Report your answer as a proportion, with a precision of at least four decimal places.", "答案用比例表示，至少保留四位小数。"),
    answer: 0.0019,
    tol: 0.00005,
    explain: o(
      "1. R² of model 2 (Year + Population) = 0.9894173.<br/>2. R² of model 1 (Year) = 0.98749.<br/>3. Difference = 0.9894173 − 0.98749 = 0.0019273.<br/>4. As a proportion with four decimal places: <strong>0.0019</strong>.<br/>Adding Population explains only a tiny extra share of the variance, which fits the non-significant F = 2.37 above.",
      "1. 模型 2（Year + Population）的 R² = 0.9894173。<br/>2. 模型 1（Year）的 R² = 0.98749。<br/>3. 差值 = 0.9894173 − 0.98749 = 0.0019273。<br/>4. 用比例表示并保留四位小数：<strong>0.0019</strong>。<br/>加入 Population 只多解释了很小一部分方差，这和上面不显著的 F = 2.37 是一致的。"
    ),
    calc: [
      { cells: [o("Model", "模型"), "R²"] },
      { cells: [o("Model 2: GNP ~ Year + Population", "模型 2：GNP ~ Year + Population"), "0.9894173"] },
      { cells: [o("Model 1: GNP ~ Year", "模型 1：GNP ~ Year"), "0.98749"] },
      { cells: [o("Difference", "差值"), "0.0019273 ≈ 0.0019"], total: true },
    ],
    see: S("3.2.3"),
  },
  {
    type: "numeric",
    stem: o("Suppose I regress Career Satisfaction onto the dummy-coded representation of the four-level grouping factor Profession = {Statistician, Artist, Journalist, Physician}. If the following equation represents my fitted model, what is the expected Career Satisfaction score for Statisticians?", "假设我把职业满意度 (Career Satisfaction) 对四水平分组因素 Profession = {Statistician, Artist, Journalist, Physician} 的虚拟编码做回归。如果下面的方程是我拟合出的模型，那么 Statistician 的期望职业满意度分数是多少？"),
    code: "Ŷ_CS = 2.50 + 2.42 X_statistician + 0.53 X_journalist + 1.78 X_physician",
    note: o("Report your answer with a precision of at least two decimal places.", "答案至少保留两位小数。"),
    answer: 4.92,
    tol: 0.005,
    explain: o(
      "1. Four groups need 4 − 1 = 3 dummies. The group with no dummy in the equation is the reference group: <strong>Artist</strong>. So the intercept 2.50 is the expected score for Artists.<br/>2. For a Statistician, X_statistician = 1 and the other dummies are 0.<br/>3. Ŷ = 2.50 + 2.42 × 1 = <strong>4.92</strong>.",
      "1. 四个组需要 4 − 1 = 3 个虚拟变量。方程中没有对应虚拟变量的那一组是参考组：<strong>Artist</strong>。所以截距 2.50 是 Artist 的期望分数。<br/>2. 对于 Statistician，X_statistician = 1，其他虚拟变量为 0。<br/>3. Ŷ = 2.50 + 2.42 × 1 = <strong>4.92</strong>。"
    ),
    calc: [
      { cells: [o("Term", "项"), o("Value for Statistician", "Statistician 的取值"), o("Contribution", "贡献")] },
      { cells: [o("Intercept (reference = Artist)", "截距（参考组 = Artist）"), "—", "2.50"] },
      { cells: ["2.42 × X_statistician", "1", "2.42"] },
      { cells: ["0.53 × X_journalist", "0", "0"] },
      { cells: ["1.78 × X_physician", "0", "0"] },
      { cells: [o("Expected score", "期望分数"), "", "4.92"], total: true },
    ],
    see: S("3.3.2"),
  },
  {
    type: "numeric",
    stem: o("Consider the output of the regression analysis below in which petal length is regressed onto the categorical predictor species. You can see the type of coding from the output of the <code>contrasts()</code> function. What is the expected petal length of the versicolor species?", "下面是把花瓣长度 (petal length) 对分类预测变量 species 做回归的输出。你可以从 <code>contrasts()</code> 函数的输出看出编码方式。versicolor 这个物种的期望花瓣长度是多少？"),
    code: IRIS_CODE,
    note: o("Report your answer with a precision of at least two decimal places.", "答案至少保留两位小数。"),
    answer: 4.24,
    tol: 0.005,
    explain: o(
      "1. The <code>contrasts()</code> output shows that <strong>setosa</strong> has 0 on both dummies, so setosa is the reference group.<br/>2. The intercept 1.43103 is therefore the expected petal length of setosa.<br/>3. For versicolor, Speciesversicolor = 1 and Speciesvirginica = 0.<br/>4. Expected petal length = 1.43103 + 2.81308 = 4.24411 ≈ <strong>4.24</strong>.",
      "1. <code>contrasts()</code> 的输出显示 <strong>setosa</strong> 在两个虚拟变量上都是 0，所以 setosa 是参考组。<br/>2. 因此截距 1.43103 是 setosa 的期望花瓣长度。<br/>3. 对于 versicolor，Speciesversicolor = 1，Speciesvirginica = 0。<br/>4. 期望花瓣长度 = 1.43103 + 2.81308 = 4.24411 ≈ <strong>4.24</strong>。"
    ),
    calc: [
      { cells: [o("Term", "项"), o("Value for versicolor", "versicolor 的取值"), o("Contribution", "贡献")] },
      { cells: [o("Intercept (reference = setosa)", "截距（参考组 = setosa）"), "—", "1.43103"] },
      { cells: ["2.81308 × Speciesversicolor", "1", "2.81308"] },
      { cells: ["4.06086 × Speciesvirginica", "0", "0"] },
      { cells: [o("Expected petal length", "期望花瓣长度"), "", "4.24411 ≈ 4.24"], total: true },
    ],
    see: S("3.3.2"),
  },
];
