// Final exam (stage 7.3): 30 questions covering chapters 1-6.
import { SEE } from "./quiz_data_ch1.js";
const S = (...keys) => keys.map((k) => SEE[k]);
const o = (en, zh) => ({ en, zh });

const COV_TABLE = {
  headers: ["ID", "W", "X", "Y", "Z"],
  rows: [
    ["1", "w", ".", "y", "z"], ["2", "w", ".", "y", "z"], ["3", "w", ".", "y", "z"],
    ["4", ".", ".", ".", "z"], ["5", ".", ".", ".", "z"],
    ["6", "w", "x", "y", "z"], ["7", "w", "x", "y", "z"], ["8", "w", "x", "y", "z"],
    ["9", ".", "x", ".", "z"], ["10", ".", "x", ".", "z"],
  ],
};

const INS1 = [
  '> dat1 <- read.csv(paste0(dataDir, "insurance.csv"))',
  "> dat1$bmi30 <- dat1$bmi - 30",
  "> dat1$age40 <- dat1$age - 40",
  "> contrasts(dat1$sex)",
  "       male",
  "female    0",
  "male      1",
  "> out1 <- lm(charges ~ age40 + sex + bmi30, data = dat1)",
  "> summary(out1)",
  "",
  "Call:",
  "lm(formula = charges ~ age40 + sex + bmi30, data = dat1)",
  "",
  "Residuals:",
  "   Min     1Q Median     3Q    Max",
  "-14974  -7073  -5072   6953  47348",
  "",
  "Coefficients:",
  "            Estimate Std. Error t value Pr(>|t|)",
  "(Intercept) 12566.71     442.58  28.394  < 2e-16 ***",
  "age40         243.19      22.28  10.917  < 2e-16 ***",
  "sexmale      1344.46     622.66   2.159   0.031 *",
  "bmi30         327.54      51.37   6.377  2.49e-10 ***",
  "",
  "Residual standard error: 11370 on 1334 degrees of freedom",
  "Multiple R-squared:  0.1203,\tAdjusted R-squared:  0.1183",
  "F-statistic: 60.78 on 3 and 1334 DF,  p-value: < 2.2e-16",
  "",
  'Note. charges = "healthcare costs"',
].join("\n");

const INS2 = [
  "> contrasts(dat1$smoker)",
  "    yes",
  "no    0",
  "yes   1",
  "> contrasts(dat1$region)",
  "          northwest southeast southwest",
  "northeast         0         0         0",
  "northwest         1         0         0",
  "southeast         0         1         0",
  "southwest         0         0         1",
  '> out2 <- update(out1, ". ~ . + smoker + region")',
  "> summary(out2)",
  "",
  "Call:",
  "lm(formula = charges ~ age40 + sex + bmi30 + smoker + region, data = dat1)",
  "",
  "Residuals:",
  "    Min      1Q  Median     3Q     Max",
  "-11852.6 -3010.9  -987.8 1515.8 29467.1",
  "",
  "Coefficients:",
  "                Estimate Std. Error t value Pr(>|t|)",
  "(Intercept)      8998.41     385.52  23.341  < 2e-16 ***",
  "age40             258.54      11.94  21.658  < 2e-16 ***",
  "sexmale          -111.57     334.26  -0.334   0.7386",
  "bmi30             340.46      28.71  11.857  < 2e-16 ***",
  "smokeryes       23862.91     414.82  57.526  < 2e-16 ***",
  "regionnorthwest  -304.10     478.01  -0.636   0.5248",
  "regionsoutheast -1039.20     480.65  -2.162   0.0308 *",
  "regionsouthwest  -916.44     479.72  -1.910   0.0563 .",
  "",
  "Residual standard error: 6087 on 1330 degrees of freedom",
  "Multiple R-squared:  0.7487,\tAdjusted R-squared:  0.7474",
  "F-statistic: 566 on 7 and 1330 DF,  p-value: < 2.2e-16",
  "",
  "> anova(out1, out2)",
  "Analysis of Variance Table",
  "",
  "Model 1: charges ~ age40 + sex + bmi30",
  "Model 2: charges ~ age40 + sex + bmi30 + smoker + region",
  "  Res.Df        RSS Df  Sum of Sq      F   Pr(>F)",
  "1   1334 1.7249e+11",
  "2   1330 4.9277e+10  4 1.2322e+11 831.42 < 2.2e-16 ***",
  "",
  'Note. charges = "healthcare costs"',
].join("\n");

const MDP = [
  "> md.pattern(data)",
  "     A1 C1 N1 E1",
  "2724  1  1  1  1  0",
  "19    1  1  1  0  1",
  "17    1  1  0  1  1",
  "4     1  1  0  0  2",
  "20    1  0  1  1  1",
  "14    0  1  1  1  1",
  "1     0  1  0  1  2",
  "1     0  0  1  1  2",
  "     16 21 22 23 82",
].join("\n");

const INT3 = [
  "> out3 <- lm(charges ~ age * bmi, data = dat1)",
  "> summary(out3)",
  "",
  "Call:",
  "lm(formula = charges ~ age * bmi, data = dat1)",
  "",
  "Residuals:",
  "   Min     1Q Median     3Q    Max",
  "-15534  -7030  -5118   7234  47992",
  "",
  "Coefficients:",
  "              Estimate Std. Error t value Pr(>|t|)",
  "(Intercept)  -9162.555   4633.918  -1.977  0.04822 *",
  "age            313.657    114.663   2.735  0.00631 **",
  "bmi            422.247    149.134   2.831  0.00471 **",
  "age:bmi         -2.321      3.640  -0.638  0.52376",
  "",
  "Residual standard error: 11390 on 1334 degrees of freedom",
  "Multiple R-squared:  0.1175,\tAdjusted R-squared:  0.1155",
  "F-statistic: 59.18 on 3 and 1334 DF,  p-value: < 2.2e-16",
  "",
  'Note. charges = "healthcare costs"',
].join("\n");

const DIAB = [
  '> dat2 <- readRDS(paste0(dataDir, "diabetes.rds"))',
  "> contrasts(dat2$sex)",
  "       male",
  "female    0",
  "male      1",
  "> out4 <- lm(progress ~ glu * bmi + tc + sex, data = dat2)",
  "> summary(out4)",
  "",
  "Call:",
  "lm(formula = progress ~ glu * bmi + tc + sex, data = dat2)",
  "",
  "Residuals:",
  "    Min      1Q  Median      3Q     Max",
  "-155.83  -44.41   -8.87   46.07  159.04",
  "",
  "Coefficients:",
  "             Estimate Std. Error t value Pr(>|t|)",
  "(Intercept) 152.34608  139.96580   1.088  0.27700",
  "glu          -2.67323    1.53456  -1.742  0.08221 .",
  "bmi          -4.73574    5.32813  -0.889  0.37459",
  "tc            0.06861    0.08964   0.765  0.44446",
  "sexmale      -5.99599    5.93722  -1.010  0.31310",
  "glu:bmi       0.14772    0.05703   2.590  0.00991 **",
  "",
  "Residual standard error: 60.86 on 436 degrees of freedom",
  "Multiple R-squared:  0.3838,\tAdjusted R-squared:  0.3767",
  "F-statistic: 54.32 on 5 and 436 DF,  p-value: < 2.2e-16",
  "",
  'Note. progress = "disease progression", glu = "blood glucose level", and tc = "total cholesterol"',
].join("\n");

const HC = [
  "> library(sandwich)",
  '> airQual <- readRDS("data/airQual.rds")',
  "> out1 <- lm(Temp ~ Ozone + Wind + Solar.R, data = airQual)",
  "> summary(out1)",
  "",
  "Call:",
  "lm(formula = Temp ~ Ozone + Wind + Solar.R, data = airQual)",
  "",
  "Residuals:",
  "    Min      1Q  Median      3Q     Max",
  "-19.4279 -5.2861  0.9516  4.7519 18.4852",
  "",
  "Coefficients:",
  "             Estimate Std. Error t value Pr(>|t|)",
  "(Intercept) 74.237739   2.637232  28.150  < 2e-16 ***",
  "Ozone        0.154565   0.020668   7.479  5.99e-12 ***",
  "Wind        -0.415996   0.193303  -2.152    0.033 *",
  "Solar.R      0.006881   0.006709   1.026    0.307",
  "",
  "Residual standard error: 7.046 on 149 degrees of freedom",
  "Multiple R-squared:  0.4568,\tAdjusted R-squared:  0.4458",
  "F-statistic: 41.76 on 3 and 149 DF,  p-value: < 2.2e-16",
].join("\n");

const TF = (en, zh) => [o(en, zh)];

export const FINAL = [
  {
    ch: 1, type: "single",
    stem: o("Imagine that you are analyzing the performance of different manufacturing processes. You have a sample of N = 62 weekly output levels for Process A and another sample of N = 47 weekly output levels for Process B. You fit a simple linear regression model where weekly output level is the dependent variable, and process type (coded as 0 = Process A, 1 = Process B) is the independent variable. The results for the one slope are as follows:", "假设你在分析不同生产流程的表现。你有流程 A 的 N = 62 个每周产量水平的样本，以及流程 B 的 N = 47 个每周产量水平的另一个样本。你拟合了一个简单线性回归模型，其中每周产量水平是因变量，流程类型（编码为 0 = 流程 A，1 = 流程 B）是自变量。唯一一个斜率的结果如下："),
    code: "β̂_B = 1.14,\nt̂ = 1.49,\np = 0.1401",
    after: o("Which of the following statements is a correct interpretation of your findings?", "下面哪句话正确解释了你的发现？"),
    options: [
      o("The probability of observing a t-statistic of 1.49, by chance alone, is 0.1401.", "仅仅由于偶然，观察到 t 统计量为 1.49 的概率是 0.1401。"),
      o("Assuming no true difference in output levels, there is a 0.1401 probability of observing a t-statistic of 1.49 or larger.", "假设产量水平没有真实差异，观察到 t 统计量大于或等于 1.49 的概率是 0.1401。"),
      o("Assuming no true difference in output levels, there is a 0.1401 probability of observing a t-statistic greater than or equal to 1.49 or a t-statistic less than or equal to -1.49.", "假设产量水平没有真实差异，观察到 t 统计量大于或等于 1.49，或者 t 统计量小于或等于 −1.49 的概率是 0.1401。"),
      o("The probability that Process A is more productive that Process B is 0.1401.", "流程 A 比流程 B 生产率更高的概率是 0.1401。"),
    ],
    answer: 2,
    explain: o(
      "1. A p-value is computed <strong>assuming that the null hypothesis is true</strong>. Here H₀ says there is no true difference in output levels between the two processes.<br/>2. The usual test is <strong>two-tailed</strong>: a difference could go in either direction. So we count both tails: t ≥ 1.49 <em>and</em> t ≤ −1.49.<br/>3. Therefore the correct reading is C: assuming no true difference, the probability of a t-statistic at least as extreme as 1.49 in either direction is 0.1401.<br/>• A is wrong because a continuous distribution gives probability 0 to one exact value; the p-value is about a range of values.<br/>• B counts only one tail.<br/>• D treats the p-value as the probability that a hypothesis is true. The p-value is not the probability of a hypothesis.",
      "1. p 值是在<strong>假设零假设为真</strong>的前提下计算的。这里 H₀ 说两个流程的产量水平没有真实差异。<br/>2. 常用的检验是<strong>双侧</strong>检验：差异可能朝任一方向。所以我们要把两个尾部都算进去：t ≥ 1.49 <em>以及</em> t ≤ −1.49。<br/>3. 因此正确的解读是 C：假设没有真实差异，t 统计量在任一方向上至少和 1.49 一样极端的概率是 0.1401。<br/>• A 错，因为连续分布下取到某一个精确值的概率是 0；p 值说的是一段取值范围。<br/>• B 只算了一个尾部。<br/>• D 把 p 值当成某个假设为真的概率。p 值不是假设成立的概率。"
    ),
    see: S("1.3.8", "1.3.4"),
  },
  {
    ch: 1, type: "single",
    stem: o("In a study on the effect of different teaching methods in higher education on learning performance, lecture-based instruction was compared to smaller-scale tutorial groups. An experiment was conducted with randomly assigned groups of students, and a simple linear regression model was used to assess the effect of teaching method on learning performance. The 95% confidence interval for the effect of tutorial groups (compared to lecture-based instruction) was [-0.07; 2.62].", "在一项研究高等教育中不同教学方法对学习成绩影响的研究中，把以讲授为主的教学与小规模的辅导小组进行了比较。实验中学生被随机分组，并用简单线性回归模型评估教学方法对学习成绩的效应。辅导小组（相对于讲授式教学）效应的 95% 置信区间为 [-0.07; 2.62]。"),
    after: o("Should the null-hypothesis of no effect be rejected?", "应该拒绝“没有效应”的零假设吗？"),
    options: [
      o("This cannot be determined; we need the confidence interval for the intercept.", "无法确定；我们需要截距的置信区间。"),
      o("Yes", "是"),
      o("This cannot be determined without a p-value.", "没有 p 值就无法确定。"),
      o("No", "否"),
    ],
    answer: 3,
    explain: o(
      "1. The null hypothesis of no effect says that the coefficient equals <strong>0</strong>.<br/>2. A 95% confidence interval and a two-sided test at α = 0.05 give the same decision: if the interval <strong>contains 0</strong>, we do not reject H₀; if it does not contain 0, we reject H₀.<br/>3. The interval [-0.07; 2.62] runs from a negative value to a positive value, so it <strong>contains 0</strong>.<br/>4. Therefore we do <strong>not</strong> reject the null hypothesis: No.<br/>We do not need the intercept interval (A) or a p-value (C), because the interval for the effect already answers the question.",
      "1. “没有效应”的零假设说的是系数等于 <strong>0</strong>。<br/>2. 95% 置信区间与 α = 0.05 的双侧检验给出相同的结论：如果区间<strong>包含 0</strong>，就不拒绝 H₀；如果不包含 0，就拒绝 H₀。<br/>3. 区间 [-0.07; 2.62] 从一个负值延伸到一个正值，所以它<strong>包含 0</strong>。<br/>4. 因此我们<strong>不</strong>拒绝零假设：否。<br/>我们不需要截距的区间 (A)，也不需要 p 值 (C)，因为效应本身的区间已经回答了这个问题。"
    ),
    see: S("1.3.11", "1.3.9"),
  },
  {
    ch: 2, type: "single",
    stem: o("Which statement about the Research Design is correct?", "关于研究设计 (Research Design)，下面哪句话是正确的？"),
    options: [
      o("Secondary data is never preferred over collecting own data.", "二手数据永远不如自己收集的数据好。"),
      o("Analyses with a priori hypotheses provide weaker answers to the original research questions than analyses without hypotheses.", "有事先假设的分析，对原始研究问题给出的答案比没有假设的分析更弱。"),
      o("The research design is always crucial to data science whether you conduct an experiment or not.", "无论是否做实验，研究设计对数据科学来说总是至关重要的。"),
      o("None of the above.", "以上都不对。"),
    ],
    answer: 2,
    explain: o(
      "• C is correct. The research design decides what the data can tell us: who was measured, how variables were measured, and whether causes were manipulated. This matters for experiments and for observational studies alike.<br/>• A is wrong because secondary data can be perfectly suitable, for example when it is large, well measured, and cheaper than collecting new data. “Never” is too strong.<br/>• B is wrong because the opposite is true: hypotheses stated <em>before</em> looking at the data (confirmatory analysis) give stronger answers than hypotheses found afterwards in the data (exploratory analysis).",
      "• C 正确。研究设计决定了数据能告诉我们什么：测量了谁、变量是怎么测量的、原因是否被操纵过。无论是实验研究还是观察研究，这一点都很重要。<br/>• A 错，因为二手数据可能完全适用，例如当它规模大、测量质量好，并且比重新收集数据更省钱时。“永远”这个说法太绝对了。<br/>• B 错，因为事实正好相反：在看数据<em>之前</em>就提出的假设（验证性分析），比事后从数据中发现的假设（探索性分析）给出的答案更强。"
    ),
    see: S("2.1.1", "2.1.2", "2.1.4"),
  },
  {
    ch: 2, type: "numeric",
    stem: o("In the table below, the dots (.) indicate missing values.", "在下表中，点 (.) 表示缺失值。"),
    table: COV_TABLE,
    after: o("What is the covariance coverage for X and Z?", "X 和 Z 的协方差覆盖率是多少？"),
    note: o("Provide the number as a percentage.", "请以百分比形式给出数字。"),
    answer: 50, tol: 0,
    explain: o(
      "1. The <strong>covariance coverage</strong> of two variables is the percentage of cases in which <strong>both</strong> variables are observed.<br/>2. Z is observed in all 10 rows. So we only need to check X.<br/>3. X is observed (value “x”) in rows 6, 7, 8, 9, and 10: <strong>5</strong> rows. X is missing in rows 1–5.<br/>4. Coverage = 5 / 10 = 0.50 = <strong>50%</strong>.",
      "1. 两个变量的<strong>协方差覆盖率</strong>，是这两个变量<strong>都</strong>被观测到的个案所占的百分比。<br/>2. Z 在全部 10 行中都被观测到。所以我们只需要检查 X。<br/>3. X 在第 6、7、8、9、10 行被观测到（值为 “x”），共 <strong>5</strong> 行。X 在第 1–5 行缺失。<br/>4. 覆盖率 = 5 / 10 = 0.50 = <strong>50%</strong>。"
    ),
    calc: [
      { cells: [o("Step", "步骤"), o("Count", "计数")] },
      { cells: [o("Total cases", "总个案数"), "10"] },
      { cells: [o("Cases with both X and Z observed", "X 和 Z 都被观测到的个案"), "5"] },
      { cells: [o("Coverage = 5 / 10 × 100%", "覆盖率 = 5 / 10 × 100%"), "50%"] },
    ],
    see: S("2.2.2"),
  },
  {
    ch: 1, type: "single",
    stem: o("If the standard errors in a regression model are inaccurate, it also leads to:", "如果回归模型中的标准误不准确，还会导致："),
    options: [
      o("Nothing; this is why inaccurate standard errors do not matter.", "什么都不会；这就是为什么不准确的标准误无关紧要。"),
      o("p-values being wrong.", "p 值出错。"),
      o("Parameter estimates being wrong.", "参数估计出错。"),
      o("Predictions from the model for unseen data being wrong.", "模型对未见过的数据的预测出错。"),
    ],
    answer: 1,
    explain: o(
      "1. The test statistic is t = estimate / SE. If the SE is wrong, <strong>t is wrong</strong>.<br/>2. The p-value is computed from t, so a wrong t gives a <strong>wrong p-value</strong>. Confidence intervals (estimate ± critical value × SE) are also wrong.<br/>3. The parameter estimates themselves come from least squares and do not use the SE, so they are not changed (C is wrong).<br/>4. Predictions use the estimates, not the SEs, so the predicted values are not changed (D is wrong).",
      "1. 检验统计量是 t = 估计值 / SE。如果 SE 错了，<strong>t 就错了</strong>。<br/>2. p 值是由 t 计算出来的，所以 t 错了就会得到<strong>错误的 p 值</strong>。置信区间（估计值 ± 临界值 × SE）也会出错。<br/>3. 参数估计本身来自最小二乘法，不使用 SE，所以不会改变（C 错）。<br/>4. 预测使用的是估计值，而不是 SE，所以预测值不会改变（D 错）。"
    ),
    see: S("1.3.12", "1.3.6"),
  },
  {
    ch: 2, type: "single",
    stem: o("Which of the following missing data treatments will produce unbiased parameter estimates when the data are missing completely at random (MCAR)?", "当数据是完全随机缺失 (MCAR) 时，下面哪些缺失数据处理方法会产生无偏的参数估计？"),
    options: [
      o("Listwise deletion", "整行删除 (Listwise deletion)"),
      o("Multiple imputation", "多重插补 (Multiple imputation)"),
      o("Stochastic regression imputation", "随机回归插补 (Stochastic regression imputation)"),
      o("All of the above", "以上全部"),
    ],
    answer: 3,
    explain: o(
      "1. <strong>MCAR</strong> means that the chance of a value being missing does not depend on any variable, observed or missing. The observed cases are then a random sample of the full data.<br/>2. <strong>Listwise deletion</strong> keeps only complete cases. Under MCAR these cases are a random subset, so the estimates stay unbiased (although some information is lost).<br/>3. <strong>Multiple imputation</strong> fills in the missing values several times with a suitable model and pools the results. Under MCAR it is unbiased.<br/>4. <strong>Stochastic regression imputation</strong> fills in predicted values plus random noise. Under MCAR it is also unbiased.<br/>So all three work under MCAR: all of the above.",
      "1. <strong>MCAR</strong> 指某个值缺失的概率不依赖任何变量，无论是观测到的还是缺失的。这时观测到的个案就是完整数据的一个随机样本。<br/>2. <strong>整行删除</strong>只保留完整个案。在 MCAR 下这些个案是随机子集，所以估计仍然无偏（虽然会损失一些信息）。<br/>3. <strong>多重插补</strong>用合适的模型多次填补缺失值，再合并结果。在 MCAR 下它是无偏的。<br/>4. <strong>随机回归插补</strong>填入预测值加上随机噪声。在 MCAR 下它也是无偏的。<br/>所以在 MCAR 下三种方法都可以：以上全部。"
    ),
    see: S("2.2.4", "2.3.2"),
  },
  {
    ch: 5, type: "single",
    stem: o("Rachel wants to know if the effect of gender on political conservativism (conservative) is moderated by religiosity, after controlling for age and socioeconomic status (SES).", "Rachel 想知道，在控制年龄和社会经济地位 (SES) 之后，性别对政治保守程度 (conservative) 的效应是否受到宗教信仰程度 (religiosity) 的调节。"),
    after: o("Which of the following models should Rachel use to test her hypothesis?", "Rachel 应该用下面哪个模型来检验她的假设？"),
    options: [
      o("Y_conservative = β₀ + β₁X_gender + β₂X_religiosity + β₃X_age + β₄X_SES + β₅X_age X_SES + ε", "Y_conservative = β₀ + β₁X_gender + β₂X_religiosity + β₃X_age + β₄X_SES + β₅X_age X_SES + ε"),
      o("Y_conservative = β₀ + β₁X_age + β₂X_SES + β₃X_gender X_religiosity + ε", "Y_conservative = β₀ + β₁X_age + β₂X_SES + β₃X_gender X_religiosity + ε"),
      o("Y_conservative = β₀ + β₁X_gender + β₂X_religiosity + β₃X_age X_SES + ε", "Y_conservative = β₀ + β₁X_gender + β₂X_religiosity + β₃X_age X_SES + ε"),
      o("Y_conservative = β₀ + β₁X_gender + β₂X_religiosity + β₃X_age + β₄X_SES + β₅X_gender X_religiosity + ε", "Y_conservative = β₀ + β₁X_gender + β₂X_religiosity + β₃X_age + β₄X_SES + β₅X_gender X_religiosity + ε"),
    ],
    answer: 3,
    explain: o(
      "A moderation model needs three ingredients:<br/>1. The <strong>focal predictor</strong>: gender.<br/>2. The <strong>moderator</strong>: religiosity.<br/>3. Their <strong>product term</strong> gender × religiosity, which carries the moderation effect.<br/>The question also says “after controlling for age and SES”, so age and SES must be included as covariates.<br/>• D has all of these: gender, religiosity, age, SES, and gender × religiosity.<br/>• A includes age × SES instead of gender × religiosity, so it tests the wrong interaction.<br/>• B and C leave out the separate main-effect terms of gender and religiosity (and C also leaves out the controls), so the product term cannot be interpreted as moderation.",
      "调节模型需要三个要素：<br/>1. <strong>焦点预测变量</strong>：gender。<br/>2. <strong>调节变量</strong>：religiosity。<br/>3. 它们的<strong>乘积项</strong> gender × religiosity，它承载调节效应。<br/>题目还说“在控制年龄和 SES 之后”，所以 age 和 SES 必须作为协变量加入。<br/>• D 包含了所有这些：gender、religiosity、age、SES，以及 gender × religiosity。<br/>• A 包含的是 age × SES，而不是 gender × religiosity，所以检验的是错误的交互。<br/>• B 和 C 漏掉了 gender 和 religiosity 各自单独的主效应项（C 还漏掉了控制变量），这样乘积项就不能解释为调节作用。"
    ),
    see: S("5.1.3", "5.1.2"),
  },
  {
    ch: 3, type: "single",
    stem: o("John estimates the following multiple linear regression model wherein he regresses annual income onto biological sex, years of work experience, age, and years of education:", "John 估计了下面的多元线性回归模型，把年收入对生理性别、工作经验年数、年龄和受教育年数做回归："),
    code: "Y_income = β₀ + β₁X_female + β₂X_experience + β₃X_age + β₄X_education + ε\n\nbiological sex is dummy-coded (0 = male, 1 = female). β₁ is significant and positive.\nJohn claims: \"males earn significantly more than females earn, after controlling for work experience, age, and education.\"",
    after: o("What is wrong with this claim?", "这个说法错在哪里？"),
    options: [
      o("He did not mention that his model contains conditional effects.", "他没有提到他的模型包含条件效应。"),
      o("He has inverted the interpretation of β₁; females earn more than males.", "他把 β₁ 的解释弄反了；是女性比男性挣得多。"),
      o("Nothing. John has reported his analysis correctly.", "没有错。John 正确地报告了他的分析。"),
      o("He cannot make claims about gender effects without including interactions.", "如果不加入交互项，他就不能对性别效应下结论。"),
    ],
    answer: 1,
    explain: o(
      "1. The dummy is coded 0 = male, 1 = female, so males are the <strong>reference group</strong>.<br/>2. β₁ is the difference <strong>female − male</strong>, after controlling for the other predictors.<br/>3. β₁ is significant and <strong>positive</strong>, so females earn significantly <em>more</em> than males.<br/>4. John says the opposite, so he inverted the direction: B.<br/>A is wrong because the model has no interaction, so the coefficients are not conditional effects. D is wrong because a group difference can be tested without interactions.",
      "1. 虚拟变量编码为 0 = 男性，1 = 女性，所以男性是<strong>参考组</strong>。<br/>2. β₁ 是在控制其他预测变量之后，<strong>女性 − 男性</strong>的差异。<br/>3. β₁ 显著且为<strong>正</strong>，所以女性挣得显著<em>多于</em>男性。<br/>4. John 说的正好相反，所以他把方向弄反了：B。<br/>A 错，因为模型没有交互项，所以系数不是条件效应。D 错，因为不需要交互项也可以检验组间差异。"
    ),
    see: S("3.3.1", "3.3.2"),
  },
  {
    ch: 4, type: "single",
    stem: o("Consider the following statements about how the R-square differs from the MSE.", "考虑下面关于 R 方与 MSE 有何不同的说法。"),
    code: "(1) The R-square quantifies how well the model explains the outcome whereas the MSE quantifies how well the model predicts.\n(2) The R-square can be used for model selection whereas the MSE cannot.",
    after: o("Which statements are true/false?", "这两个说法分别是对还是错？"),
    options: [
      o("Statement (1) is true, statement (2) is false", "说法 (1) 对，说法 (2) 错"),
      o("Statement (1) is true, statement (2) is true", "说法 (1) 对，说法 (2) 对"),
      o("Statement (1) is false, statement (2) is false", "说法 (1) 错，说法 (2) 错"),
      o("Statement (1) is false, statement (2) is true", "说法 (1) 错，说法 (2) 对"),
    ],
    answer: 0,
    explain: o(
      "• Statement (1): R² is the proportion of variance in the outcome that the model explains in the data it was fitted to, so it describes <strong>explanation</strong>. The MSE is the average squared prediction error, so it describes how close predictions are to the observed values, that is <strong>prediction</strong>. Statement (1) is true.<br/>• Statement (2): for prediction, models are selected by their <strong>MSE on new data</strong> (validation or test set), and the model with the smallest MSE is preferred. R² on the training data always increases when predictors are added, so it is a poor selection criterion for prediction. Statement (2) says the opposite, so it is false.<br/>Therefore: (1) true, (2) false.",
      "• 说法 (1)：R² 是模型在拟合数据中解释结果变量方差的比例，所以它描述的是<strong>解释</strong>。MSE 是平均平方预测误差，所以它描述预测值与观测值有多接近，也就是<strong>预测</strong>。说法 (1) 对。<br/>• 说法 (2)：在预测任务中，模型是根据它们在<strong>新数据</strong>（验证集或测试集）上的 MSE 来选择的，MSE 最小的模型更好。训练数据上的 R² 在加入预测变量时总会增大，所以作为预测模型的选择标准并不好。说法 (2) 说反了，所以是错的。<br/>因此：(1) 对，(2) 错。"
    ),
    see: S("4.1.3", "4.2.2"),
  },
  {
    ch: 4, type: "single",
    stem: o("Carter uses split-sample cross-validation to compare four competing models. He splits his sample into a training set, a validation set and a testing set. He trains each model on the training set, and he computes the MSE values for each model using the validation set. Carter finds MSE values of 127.39, 119.55, 201.34, and 99.01 for Models A, B, C, and D, respectively. He selects Model D, re-estimates the parameters on the combined training and validation set, tests the model on the test set and then reports the prediction error for his chosen model.", "Carter 用样本分割交叉验证来比较四个相互竞争的模型。他把样本分成训练集、验证集和测试集。他在训练集上训练每个模型，并用验证集计算每个模型的 MSE。Carter 发现模型 A、B、C、D 的 MSE 分别为 127.39、119.55、201.34 和 99.01。他选择了模型 D，在合并后的训练集和验证集上重新估计参数，在测试集上检验该模型，然后报告他所选模型的预测误差。"),
    after: o("What is wrong with what Carter has done?", "Carter 的做法有什么问题？"),
    options: [
      o("Carter should have selected the model with the highest MSE.", "Carter 应该选择 MSE 最高的模型。"),
      o("Nothing. Carter has correctly implemented his analysis.", "没有问题。Carter 正确地实施了他的分析。"),
      o("The prediction error Carter reported is biased because it is based on the same data that was used for model selection.", "Carter 报告的预测误差是有偏的，因为它基于与模型选择相同的数据。"),
      o("The prediction error Carter reported is biased because it was computed using split-sample cross-validation.", "Carter 报告的预测误差是有偏的，因为它是用样本分割交叉验证计算的。"),
    ],
    answer: 1,
    explain: o(
      "Check each step of the three-way split:<br/>1. <strong>Train</strong> each model on the training set. ✓<br/>2. <strong>Select</strong> the model with the lowest validation MSE. The lowest is 99.01 (Model D), so choosing D is right. A is wrong because a smaller error means better prediction.<br/>3. <strong>Re-estimate</strong> the chosen model on the combined training and validation data, so it uses more data. ✓<br/>4. <strong>Evaluate</strong> it once on the untouched test set and report that error. The test set was not used for selection, so the reported error is not biased by selection. C is wrong.<br/>D is wrong because the three-way split is exactly the correct procedure here.<br/>So nothing is wrong.",
      "逐步检查三分法的每一步：<br/>1. 在训练集上<strong>训练</strong>每个模型。✓<br/>2. <strong>选择</strong>验证集 MSE 最低的模型。最低的是 99.01（模型 D），所以选 D 是对的。A 错，因为误差越小说明预测越好。<br/>3. 在合并后的训练集和验证集上<strong>重新估计</strong>所选模型，这样可以用更多数据。✓<br/>4. 在没有被动过的测试集上<strong>评估</strong>一次，并报告这个误差。测试集没有用于选择，所以报告的误差不会因为选择而产生偏差。C 错。<br/>D 错，因为三分法正是这里的正确做法。<br/>所以没有问题。"
    ),
    see: S("4.2.2"),
  },
  {
    ch: 4, type: "single",
    stem: o("When you work with missing data, when should you report the fraction of missing information (FMI)?", "处理缺失数据时，你应该在什么时候报告缺失信息比例 (FMI)？"),
    options: [
      o("It depends, only when the amount of missing data exceeds 10%.", "视情况而定，只有当缺失数据的比例超过 10% 时才报告。"),
      o("Always, after treating missing data and fitting a model.", "总是报告，在处理缺失数据并拟合模型之后。"),
      o("Always, before treating missing data and fitting a model.", "总是报告，在处理缺失数据并拟合模型之前。"),
      o("Never, because the measure is too difficult to interpret.", "从不报告，因为这个指标太难解释。"),
    ],
    answer: 1,
    explain: o(
      "1. The FMI tells how much information about a parameter is lost because of missing data. A large FMI means the estimates are more uncertain because of the missing values.<br/>2. It is computed from the <strong>pooled multiple-imputation results</strong>, so it only exists <strong>after</strong> the missing data have been imputed and the analysis model has been fitted and pooled.<br/>3. It should always be reported, because readers need to know how strongly the missing data affect each estimate. There is no 10% rule, and the FMI is interpretable.<br/>So: always, after treating missing data and fitting a model.",
      "1. FMI 说明由于数据缺失，某个参数损失了多少信息。FMI 越大，说明估计值因为缺失值而越不确定。<br/>2. 它是根据<strong>合并后的多重插补结果</strong>计算的，所以只有在缺失数据被插补、分析模型被拟合并合并<strong>之后</strong>才存在。<br/>3. 它应该总是被报告，因为读者需要知道缺失数据对每个估计的影响有多大。不存在 10% 的规则，而且 FMI 是可以解释的。<br/>所以：总是报告，在处理缺失数据并拟合模型之后。"
    ),
    see: S("4.3.3"),
  },
  {
    ch: 3, type: "numeric",
    stem: o("Suppose you fit the following model where Job Satisfaction is regressed onto dummy-coded Department and a continuous measure of Years of Experience. Department has three levels: {Engineering, Marketing, HR}:", "假设你拟合了下面的模型，把工作满意度 (Job Satisfaction) 对虚拟编码的部门 (Department) 和一个连续的工作经验年数 (Years of Experience) 做回归。Department 有三个水平：{Engineering, Marketing, HR}："),
    code: "Y_JobSatisfaction = 5.60 + 0.85 X_Engineering − 1.30 X_Marketing + 0.20 X_Experience",
    after: o("What is the average level of Job Satisfaction for Marketing employees, after controlling for Years of Experience?", "在控制工作经验年数之后，Marketing 员工的平均工作满意度是多少？"),
    note: o("Report your answer with a precision of at least one decimal place.", "答案至少保留一位小数。"),
    answer: 4.3, tol: 0.05,
    explain: o(
      "1. There are two dummies, Engineering and Marketing. HR is not written as a dummy, so <strong>HR is the reference group</strong>.<br/>2. For Marketing employees, X_Marketing = 1 and X_Engineering = 0.<br/>3. Plug in: Ŷ = 5.60 − 1.30 + 0.20 × X_Experience.<br/>4. The group level of Marketing is given by the part that does not depend on experience: 5.60 − 1.30 = <strong>4.30</strong>. This is the predicted satisfaction of Marketing employees at 0 years of experience; controlling for experience, Marketing employees are 1.30 points below the HR reference group.<br/>Answer: 4.3.",
      "1. 模型中有两个虚拟变量：Engineering 和 Marketing。HR 没有作为虚拟变量出现，所以 <strong>HR 是参考组</strong>。<br/>2. 对于 Marketing 员工，X_Marketing = 1，X_Engineering = 0。<br/>3. 代入：Ŷ = 5.60 − 1.30 + 0.20 × X_Experience。<br/>4. Marketing 的组水平由不依赖经验的部分给出：5.60 − 1.30 = <strong>4.30</strong>。这是工作经验为 0 年的 Marketing 员工的预测满意度；在控制经验之后，Marketing 员工比 HR 参考组低 1.30 分。<br/>答案：4.3。"
    ),
    calc: [
      { cells: [o("Term", "项"), o("Value", "数值")] },
      { cells: [o("Intercept (HR)", "截距 (HR)"), "5.60"] },
      { cells: [o("Marketing dummy", "Marketing 虚拟变量"), "−1.30"] },
      { cells: [o("5.60 − 1.30", "5.60 − 1.30"), "4.30"] },
    ],
    see: S("3.3.2", "3.3.1"),
  },
  {
    ch: 5, type: "single",
    stem: o("Given the following model:", "给定下面的模型："),
    code: "Y = β₀ + β₁X + β₂Z + β₃W + β₄XZ + ε",
    after: o("Which parameter estimate tells us the extent to which X moderates the Z → Y relationship, after controlling for W?", "哪个参数估计告诉我们，在控制 W 之后，X 在多大程度上调节 Z → Y 的关系？"),
    options: [o("β̂₁", "β̂₁"), o("β̂₂", "β̂₂"), o("β̂₃", "β̂₃"), o("β̂₄", "β̂₄")],
    answer: 3,
    explain: o(
      "1. Moderation means that the effect of one predictor depends on another predictor. It is represented by the <strong>product term</strong> of the two predictors.<br/>2. In the model, the product of X and Z is XZ, and its coefficient is <strong>β₄</strong>.<br/>3. β₄ tells how much the slope of Z changes when X increases by one unit (and equally, how much the slope of X changes when Z increases by one unit).<br/>4. W is only a control variable.<br/>β₁ and β₂ are the conditional effects of X and Z when the other is 0, and β₃ is the effect of W. So the answer is β̂₄.",
      "1. 调节意味着一个预测变量的效应依赖于另一个预测变量。它由两个预测变量的<strong>乘积项</strong>来表示。<br/>2. 在模型中，X 和 Z 的乘积是 XZ，它的系数是 <strong>β₄</strong>。<br/>3. β₄ 说明当 X 增加一个单位时，Z 的斜率改变多少（同样也说明当 Z 增加一个单位时，X 的斜率改变多少）。<br/>4. W 只是一个控制变量。<br/>β₁ 和 β₂ 是另一个变量为 0 时 X 和 Z 的条件效应，β₃ 是 W 的效应。所以答案是 β̂₄。"
    ),
    see: S("5.1.3"),
  },
  {
    ch: 5, type: "single",
    stem: o("Given the following model:", "给定下面的模型："),
    code: "Y = β₀ + β₁X + β₂Z + β₃(X × Z) + ε",
    after: o("Which of the following statements is incorrect?", "下面哪句话是不正确的？"),
    options: [
      o("β̂₁ represents the effect of X when Z = 0.", "β̂₁ 表示 Z = 0 时 X 的效应。"),
      o("β̂₁, β̂₂, and β̂₃ are partial regression coefficients.", "β̂₁、β̂₂ 和 β̂₃ 是偏回归系数。"),
      o("β̂₃ represents the moderation (interaction) effect between X and Z.", "β̂₃ 表示 X 与 Z 之间的调节（交互）效应。"),
      o("β̂₂ represents the effect of Z when X = 0.", "β̂₂ 表示 X = 0 时 Z 的效应。"),
    ],
    answer: 1,
    explain: o(
      "• A is correct: when Z = 0, the terms β₂Z and β₃(X × Z) become 0, so the effect of X is β₁.<br/>• D is correct for the same reason with X = 0: the effect of Z is then β₂.<br/>• C is correct: β₃ is the coefficient of the product term, which is the interaction.<br/>• B is <strong>incorrect</strong>. In an interaction model, β₁ and β₂ are <strong>conditional</strong> effects: each holds only at the point where the other variable is 0. They are not partial coefficients in the usual sense, where a coefficient describes the effect while holding the other variables constant at any value. Only β₃ describes how the effect changes.",
      "• A 正确：当 Z = 0 时，β₂Z 和 β₃(X × Z) 都变成 0，所以 X 的效应是 β₁。<br/>• D 同理正确：当 X = 0 时，Z 的效应是 β₂。<br/>• C 正确：β₃ 是乘积项的系数，也就是交互作用。<br/>• B 是<strong>不正确的</strong>。在交互模型中，β₁ 和 β₂ 是<strong>条件</strong>效应：每一个只在另一个变量为 0 的那个点上成立。它们不是通常意义上的偏系数，因为偏系数描述的是把其他变量固定在任意取值时的效应。只有 β₃ 描述效应如何变化。"
    ),
    see: S("5.1.2", "5.4.1"),
  },
  {
    ch: 6, type: "single",
    stem: o("If the error variance of observations with large values of X (where X is the independent variable) is higher than the error variance of observations with small values of X, which assumption has been violated?", "如果 X 取值较大的观测（X 是自变量）的误差方差，高于 X 取值较小的观测的误差方差，那么违反了哪个假设？"),
    options: [o("Independence", "独立性"), o("Homoscedasticity", "方差齐性 (Homoscedasticity)"), o("Normality", "正态性"), o("Linearity", "线性")],
    answer: 1,
    explain: o(
      "1. <strong>Homoscedasticity</strong> says that the variance of the errors is the <strong>same</strong> for all values of the predictors.<br/>2. Here the error variance is larger for large X than for small X, so the variance is <strong>not constant</strong>.<br/>3. This is a violation of homoscedasticity (it is called heteroscedasticity).<br/>Independence is about errors being unrelated across observations, normality is about the shape of the error distribution, and linearity is about the form of the mean relationship.",
      "1. <strong>方差齐性</strong>说的是，对预测变量的所有取值，误差的方差都<strong>相同</strong>。<br/>2. 这里 X 较大时的误差方差大于 X 较小时的误差方差，所以方差<strong>不恒定</strong>。<br/>3. 这违反了方差齐性（称为异方差）。<br/>独立性是关于不同观测之间的误差互不相关，正态性是关于误差分布的形状，线性是关于均值关系的形式。"
    ),
    see: S("6.1.1", "6.1.4"),
  },
  {
    ch: 6, type: "single",
    stem: o("What is the consequence of violating the assumption of independence?", "违反独立性假设的后果是什么？"),
    options: [
      o("Parameter estimates will be biased.", "参数估计会有偏。"),
      o("The model will not be estimable.", "模型将无法估计。"),
      o("The model will overfit.", "模型会过拟合。"),
      o("Standard errors will be biased.", "标准误会有偏。"),
    ],
    answer: 3,
    explain: o(
      "1. Independence means the errors of different observations are not related, for example no clustering or repeated measures.<br/>2. When errors are dependent, least squares still gives <strong>unbiased</strong> coefficient estimates, and the model can still be estimated. A and B are wrong.<br/>3. But the usual SE formula assumes independent errors. With dependent errors the amount of independent information is different from what the formula assumes, so the <strong>standard errors are biased</strong>. Then t tests, p-values, and confidence intervals are not trustworthy.<br/>So the answer is D.",
      "1. 独立性意味着不同观测的误差之间没有关联，例如没有聚类或重复测量。<br/>2. 当误差不独立时，最小二乘法仍然给出<strong>无偏</strong>的系数估计，模型也仍然可以估计。A 和 B 错。<br/>3. 但是常规的 SE 公式假设误差独立。当误差不独立时，独立信息的量与公式假设的不同，所以<strong>标准误会有偏</strong>。于是 t 检验、p 值和置信区间都不可靠。<br/>所以答案是 D。"
    ),
    see: S("6.1.3", "6.1.4"),
  },
  {
    ch: 3, type: "single",
    stem: o("Consider the output below.", "看下面的输出。"),
    code: INS1,
    after: o("Which of the following statements is correct with respect to the model results?", "关于模型结果，下面哪句话是正确的？"),
    options: [
      o("The expected healthcare costs for 40-year-old men with BMIs of 30 are significantly higher than the expected healthcare costs for women.", "40 岁、BMI 为 30 的男性的期望医疗费用，显著高于女性的期望医疗费用。"),
      o("The expected healthcare costs for 40-year-old women with BMIs of 30 are significantly higher than the expected healthcare costs for men.", "40 岁、BMI 为 30 的女性的期望医疗费用，显著高于男性的期望医疗费用。"),
      o("The expected healthcare costs for men are significantly higher than the expected healthcare costs for women, after controlling for age and BMI.", "在控制年龄和 BMI 之后，男性的期望医疗费用显著高于女性。"),
      o("The expected healthcare costs for men are significantly higher than the expected healthcare costs for women.", "男性的期望医疗费用显著高于女性。"),
    ],
    answer: 2,
    explain: o(
      "1. Read the coding: <code>contrasts(dat1$sex)</code> shows female = 0 and male = 1, so female is the reference group and <code>sexmale</code> is the difference male − female.<br/>2. sexmale = 1344.46, t = 2.159, p = 0.031 < 0.05. The difference is positive and significant, so men have higher expected costs.<br/>3. The model also contains age and BMI, so the sex coefficient is a <strong>partial</strong> effect: it compares men and women <strong>with the same age and BMI</strong>.<br/>4. C states exactly this.<br/>• A and B restrict the comparison to 40-year-olds with BMI 30, and B reverses the direction. Because there is no interaction, the sex difference is the same at every age and BMI, but the statement must still mention the controls.<br/>• D leaves out “after controlling for age and BMI”, so it describes an uncontrolled comparison.",
      "1. 看编码：<code>contrasts(dat1$sex)</code> 显示 female = 0，male = 1，所以女性是参考组，<code>sexmale</code> 是男性 − 女性的差异。<br/>2. sexmale = 1344.46，t = 2.159，p = 0.031 < 0.05。差异为正且显著，所以男性的期望费用更高。<br/>3. 模型中还有 age 和 BMI，所以性别系数是<strong>偏</strong>效应：它比较的是<strong>年龄和 BMI 相同</strong>的男性和女性。<br/>4. C 恰好表达了这一点。<br/>• A 和 B 把比较限制在 40 岁、BMI 为 30 的人，而且 B 把方向弄反了。因为没有交互，性别差异在每个年龄和 BMI 上都相同，但表述中仍然必须提到控制变量。<br/>• D 漏掉了“在控制年龄和 BMI 之后”，所以它描述的是没有控制变量的比较。"
    ),
    see: S("3.1.2", "3.3.1"),
  },
  {
    ch: 3, type: "numeric",
    stem: o("Consider the output again.", "再看这个输出。"),
    code: INS1,
    after: o("What are the expected healthcare costs for a 40-year-old man with BMI = 30?", "一个 40 岁、BMI = 30 的男性，期望医疗费用是多少？"),
    note: o("Report your answer with a precision of at least two decimal places.", "答案至少保留两位小数。"),
    answer: 13911.17, tol: 0.005,
    explain: o(
      "1. Translate the person into the model variables:<br/>• age 40 → age40 = 40 − 40 = <strong>0</strong><br/>• man → sexmale = <strong>1</strong><br/>• BMI 30 → bmi30 = 30 − 30 = <strong>0</strong><br/>2. Write the equation: Ŷ = 12566.71 + 243.19 × age40 + 1344.46 × sexmale + 327.54 × bmi30.<br/>3. Plug in: Ŷ = 12566.71 + 243.19 × 0 + 1344.46 × 1 + 327.54 × 0 = 12566.71 + 1344.46 = <strong>13911.17</strong>.<br/>Because age and BMI were centered at 40 and 30, the intercept is the expected cost for a 40-year-old woman with BMI 30, and adding the male coefficient gives the man.",
      "1. 把这个人转换成模型中的变量：<br/>• 40 岁 → age40 = 40 − 40 = <strong>0</strong><br/>• 男性 → sexmale = <strong>1</strong><br/>• BMI 30 → bmi30 = 30 − 30 = <strong>0</strong><br/>2. 写出方程：Ŷ = 12566.71 + 243.19 × age40 + 1344.46 × sexmale + 327.54 × bmi30。<br/>3. 代入：Ŷ = 12566.71 + 243.19 × 0 + 1344.46 × 1 + 327.54 × 0 = 12566.71 + 1344.46 = <strong>13911.17</strong>。<br/>因为 age 和 BMI 分别以 40 和 30 为中心做了中心化，所以截距是 40 岁、BMI 为 30 的女性的期望费用，再加上男性系数就得到男性的期望费用。"
    ),
    calc: [
      { cells: [o("Term", "项"), o("Value", "数值")] },
      { cells: [o("Intercept (woman, age 40, BMI 30)", "截距（女性，40 岁，BMI 30）"), "12566.71"] },
      { cells: [o("+ sexmale × 1", "+ sexmale × 1"), "1344.46"] },
      { cells: [o("Expected cost", "期望费用"), "13911.17"] },
    ],
    see: S("3.3.2", "1.2.3"),
  },
  {
    ch: 1, type: "numeric",
    stem: o("Consider the output again.", "再看这个输出。"),
    code: INS1,
    after: o("What proportion of variability in healthcare costs do age, sex, and BMI explain?", "年龄、性别和 BMI 解释了医疗费用变异的多大比例？"),
    note: o("Report your answer with a precision of exactly four decimal places.", "答案必须恰好保留四位小数。"),
    answer: 0.1203, tol: 0.00005,
    explain: o(
      "1. The proportion of variability explained by the predictors is <strong>R²</strong>.<br/>2. Find the line “Multiple R-squared: 0.1203”.<br/>3. So age, sex, and BMI together explain <strong>0.1203</strong> (about 12.03%) of the variability in healthcare costs.<br/>Use Multiple R-squared, not Adjusted R-squared (0.1183), because the question asks for the proportion explained.",
      "1. 预测变量解释的变异比例就是 <strong>R²</strong>。<br/>2. 找到 “Multiple R-squared: 0.1203” 这一行。<br/>3. 所以年龄、性别和 BMI 一起解释了医疗费用变异的 <strong>0.1203</strong>（约 12.03%）。<br/>要用 Multiple R-squared，而不是 Adjusted R-squared (0.1183)，因为题目问的是被解释的比例。"
    ),
    see: S("1.2.6"),
  },
  {
    ch: 3, type: "numeric",
    stem: o("Consider the output below.", "看下面的输出。"),
    code: INS2,
    after: o("What is the value of the test statistic that you use to test if there is a significant effect of smoking status on healthcare costs, after controlling for age, sex, BMI, and region?", "用来检验在控制年龄、性别、BMI 和地区之后，吸烟状态对医疗费用是否有显著效应的检验统计量的值是多少？"),
    note: o("Report your answer with a precision of at least one decimal place.", "答案至少保留一位小数。"),
    answer: 57.526, tol: 0.03,
    explain: o(
      "1. Smoking status is one dummy variable (smokeryes), so its effect is tested with a <strong>t test</strong> for that single coefficient.<br/>2. Find the row <code>smokeryes</code> and read the <strong>t value</strong> column: <strong>57.526</strong>.<br/>3. Check: t = estimate / SE = 23862.91 / 414.82 ≈ 57.53, which matches.<br/>The anova F = 831.42 tests smoking <em>and</em> region together, so it is not the test for smoking status alone.",
      "1. 吸烟状态只有一个虚拟变量 (smokeryes)，所以它的效应用针对这一个系数的 <strong>t 检验</strong>。<br/>2. 找到 <code>smokeryes</code> 这一行，读 <strong>t value</strong> 列：<strong>57.526</strong>。<br/>3. 验证：t = 估计值 / SE = 23862.91 / 414.82 ≈ 57.53，吻合。<br/>anova 中的 F = 831.42 是把吸烟<em>和</em>地区放在一起检验的，所以它不是单独检验吸烟状态的统计量。"
    ),
    see: S("3.1.2", "1.3.6", "3.3.3"),
  },
  {
    ch: 3, type: "single",
    stem: o("Consider the same output again.", "再看同一个输出。"),
    code: INS2,
    after: o("How could you test whether Model 2 (adding smoking status and region into the model with only age, sex, and BMI) explains significantly more variance in healthcare costs than Model 1 (the model with only age, sex, and BMI)?", "你如何检验模型 2（在只有年龄、性别和 BMI 的模型中加入吸烟状态和地区）是否比模型 1（只有年龄、性别和 BMI 的模型）显著解释了更多的医疗费用方差？"),
    options: [
      o("With the F-statistic for Model 1.", "用模型 1 的 F 统计量。"),
      o("With the F-statistic for the increase in R² when comparing Models 1 and 2.", "用比较模型 1 和模型 2 时 R² 增量的 F 统计量。"),
      o("We cannot test this because Model 1 is not nested in Model 2.", "我们无法检验，因为模型 1 没有嵌套在模型 2 中。"),
      o("With the F-statistic for Model 2.", "用模型 2 的 F 统计量。"),
    ],
    answer: 1,
    explain: o(
      "1. Model 1 is Model 2 <strong>without</strong> smoker and region, so Model 1 is nested in Model 2. C is wrong.<br/>2. To test whether the added predictors explain significantly more variance, we compare the two models with the <strong>nested-model F test</strong> (the change-in-R² test), shown by <code>anova(out1, out2)</code>.<br/>3. Here F = 831.42, p < 2.2e-16, so Model 2 explains significantly more variance.<br/>4. The overall F of Model 1 (A) or Model 2 (D) only tests whether that one model explains more variance than a model with no predictors. It does not compare the two models.",
      "1. 模型 1 就是模型 2 <strong>去掉</strong> smoker 和 region，所以模型 1 嵌套在模型 2 中。C 错。<br/>2. 要检验新加入的预测变量是否显著解释了更多方差，我们用<strong>嵌套模型 F 检验</strong>（R² 变化检验）来比较两个模型，即 <code>anova(out1, out2)</code> 的结果。<br/>3. 这里 F = 831.42，p < 2.2e-16，所以模型 2 显著解释了更多方差。<br/>4. 模型 1 (A) 或模型 2 (D) 的整体 F 只检验该模型是否比没有预测变量的模型解释更多方差。它并不比较这两个模型。"
    ),
    see: S("3.2.3"),
  },
  {
    ch: 3, type: "single",
    stem: o("Consider the output below again.", "再看下面的输出。"),
    code: INS2,
    after: o("Is there a significant effect of smoking status on healthcare costs, after controlling for age, sex, BMI, and region?", "在控制年龄、性别、BMI 和地区之后，吸烟状态对医疗费用有显著效应吗？"),
    options: [
      o("The output does not contain enough information to answer this question.", "输出中没有足够的信息来回答这个问题。"),
      o("No.", "没有。"),
      o("Yes.", "有。"),
      o("Yes, but only for men.", "有，但只对男性而言。"),
    ],
    answer: 2,
    explain: o(
      "1. Find the row <code>smokeryes</code>.<br/>2. Read its p-value: Pr(>|t|) < 2e-16, which is far below α = 0.05.<br/>3. So smoking status has a significant effect: <strong>Yes</strong>. Smokers have expected costs about 23862.91 higher than non-smokers with the same age, sex, BMI, and region.<br/>4. D is wrong because the model has no interaction between smoking and sex, so the effect is not limited to men.",
      "1. 找到 <code>smokeryes</code> 这一行。<br/>2. 读它的 p 值：Pr(>|t|) < 2e-16，远远小于 α = 0.05。<br/>3. 所以吸烟状态有显著效应：<strong>有</strong>。在年龄、性别、BMI 和地区相同的情况下，吸烟者的期望费用比不吸烟者高约 23862.91。<br/>4. D 错，因为模型中没有吸烟与性别的交互，所以这个效应并不只限于男性。"
    ),
    see: S("3.1.2", "1.3.9"),
  },
  {
    ch: 3, type: "numeric",
    stem: o("Consider the output below again.", "再看下面的输出。"),
    code: INS2,
    after: o("What are the expected healthcare costs for a 40-year-old man with a BMI of 30, who smokes, and lives in the northwest?", "一个 40 岁、BMI 为 30、吸烟、住在西北部 (northwest) 的男性，期望医疗费用是多少？"),
    note: o("Report your answer with a precision of at least one decimal place.", "答案至少保留一位小数。"),
    answer: 32445.65, tol: 0.05,
    explain: o(
      "1. Translate the person into the model variables:<br/>• age 40 → age40 = 0<br/>• man → sexmale = 1<br/>• BMI 30 → bmi30 = 0<br/>• smokes → smokeryes = 1<br/>• northwest → regionnorthwest = 1; southeast and southwest = 0<br/>2. Add the intercept and the coefficients of the variables that equal 1:<br/>8998.41 − 111.57 + 23862.91 − 304.10.<br/>3. Step by step: 8998.41 − 111.57 = 8886.84; 8886.84 + 23862.91 = 32749.75; 32749.75 − 304.10 = <strong>32445.65</strong>.",
      "1. 把这个人转换成模型中的变量：<br/>• 40 岁 → age40 = 0<br/>• 男性 → sexmale = 1<br/>• BMI 30 → bmi30 = 0<br/>• 吸烟 → smokeryes = 1<br/>• 西北部 → regionnorthwest = 1；southeast 和 southwest = 0<br/>2. 把截距和等于 1 的变量的系数相加：<br/>8998.41 − 111.57 + 23862.91 − 304.10。<br/>3. 逐步计算：8998.41 − 111.57 = 8886.84；8886.84 + 23862.91 = 32749.75；32749.75 − 304.10 = <strong>32445.65</strong>。"
    ),
    calc: [
      { cells: [o("Term", "项"), o("Value", "数值"), o("Running total", "累计")] },
      { cells: [o("Intercept", "截距"), "8998.41", "8998.41"] },
      { cells: [o("sexmale", "sexmale"), "−111.57", "8886.84"] },
      { cells: [o("smokeryes", "smokeryes"), "23862.91", "32749.75"] },
      { cells: [o("regionnorthwest", "regionnorthwest"), "−304.10", "32445.65"] },
    ],
    see: S("3.3.2", "1.2.3"),
  },
  {
    ch: 5, type: "single",
    stem: o("The figure below contains the output of a Johnson-Neyman analysis. The two points that delineate the region of significance are 1.48 and 4.35 (note that only the value 1.48 is visible in the figure).", "下图是一个 Johnson-Neyman 分析的输出。划分显著性区域的两个点是 1.48 和 4.35（注意图中只能看到 1.48 这个值）。"),
    image: "assets/jn-plot.png",
    alt: o("Johnson-Neyman plot: the region where the moderator simplicity is below 1.48 is shaded.", "Johnson-Neyman 图：调节变量 simplicity 低于 1.48 的区域被涂上阴影。"),
    after: o("Which of the following interpretations is correct?", "下面哪种解释是正确的？"),
    options: [
      o("The simple slopes for all moderator values between 1.48 and 4.35 are significant.", "调节变量在 1.48 和 4.35 之间的所有取值，其简单斜率都是显著的。"),
      o("The simple slopes for none of the moderator values are significant.", "调节变量的所有取值，其简单斜率都不显著。"),
      o("The simple slopes for all moderator values larger than 4.35 are non-significant.", "调节变量大于 4.35 的所有取值，其简单斜率都不显著。"),
      o("The simple slopes for all moderator values lower than 1.48 are significant.", "调节变量小于 1.48 的所有取值，其简单斜率都是显著的。"),
    ],
    answer: 3,
    explain: o(
      "1. The legend says the shaded region is where the null hypothesis is <strong>rejected</strong>, that is, where the simple slope <strong>is significant</strong>.<br/>2. In the figure, the shading lies to the <strong>left of 1.48</strong>, for moderator values lower than 1.48.<br/>3. In that region the confidence band around the simple slope does not include 0. To the right of 1.48 the band includes 0, so the slope is not significant there.<br/>4. So the simple slopes for all moderator values lower than 1.48 are significant: D.<br/>A describes the region between the boundaries, which is not shaded. B contradicts the shaded region. C talks about non-significance above 4.35, but the figure shows the change at 1.48, and the statement does not describe the shaded significance region.",
      "1. 图例说明阴影区域是零假设被<strong>拒绝</strong>的区域，也就是简单斜率<strong>显著</strong>的区域。<br/>2. 图中阴影位于 <strong>1.48 的左侧</strong>，即调节变量小于 1.48 的取值。<br/>3. 在这个区域，简单斜率周围的置信带不包含 0。在 1.48 右侧，置信带包含 0，所以那里的斜率不显著。<br/>4. 所以调节变量小于 1.48 的所有取值，其简单斜率都是显著的：D。<br/>A 描述的是两个边界之间的区域，那里没有阴影。B 与阴影区域矛盾。C 说的是 4.35 以上不显著，但图中显示变化发生在 1.48，而且这句话并没有描述带阴影的显著区域。"
    ),
    see: S("5.2.1", "5.2.2"),
  },
  {
    ch: 2, type: "numeric",
    stem: o("The output below displays the missing data patterns that were generated with the md.pattern() function from the mice package.", "下面的输出显示了用 mice 包的 md.pattern() 函数生成的缺失数据模式。"),
    code: MDP,
    after: o("How many complete cases are present in the data from which this matrix was computed?", "计算这个矩阵所用的数据中，有多少个完整个案？"),
    answer: 2724, tol: 0,
    explain: o(
      "1. In <code>md.pattern()</code>, each row is one missingness pattern. A <strong>1</strong> means observed and a <strong>0</strong> means missing.<br/>2. The number at the <strong>left</strong> of a row is how many cases have that pattern. The number at the right is how many values are missing in that pattern.<br/>3. Complete cases have <strong>no</strong> missing values, so their row has 1 in every column and a 0 on the right.<br/>4. The first row is <code>2724  1  1  1  1  0</code>: all four variables are observed.<br/>5. So there are <strong>2724</strong> complete cases.",
      "1. 在 <code>md.pattern()</code> 中，每一行是一种缺失模式。<strong>1</strong> 表示观测到，<strong>0</strong> 表示缺失。<br/>2. 一行<strong>左边</strong>的数字是具有该模式的个案数。右边的数字是该模式中缺失值的个数。<br/>3. 完整个案<strong>没有</strong>缺失值，所以它们那一行每一列都是 1，右边是 0。<br/>4. 第一行是 <code>2724  1  1  1  1  0</code>：四个变量都被观测到。<br/>5. 所以有 <strong>2724</strong> 个完整个案。"
    ),
    see: S("2.2.3"),
  },
  {
    ch: 5, type: "single",
    stem: o("Considering the regression results presented in the output below.", "考虑下面输出中给出的回归结果。"),
    code: INT3,
    after: o("Which of the following statements is justified?", "下面哪句话是有依据的？"),
    options: [
      o("Age has a significant effect on healthcare costs.", "年龄对医疗费用有显著效应。"),
      o("BMI has a significant effect on healthcare costs.", "BMI 对医疗费用有显著效应。"),
      o("Both A and B.", "A 和 B 都对。"),
      o("None of the above.", "以上都不对。"),
    ],
    answer: 3,
    explain: o(
      "1. The model contains the interaction age:bmi, so the coefficients of age and bmi are <strong>conditional</strong> effects.<br/>2. age = 313.657 (p = 0.00631) is the effect of age when <strong>BMI = 0</strong>. bmi = 422.247 (p = 0.00471) is the effect of BMI when <strong>age = 0</strong>.<br/>3. BMI = 0 and age = 0 are not meaningful values, so these tests do not tell us whether age or BMI has a significant effect in general.<br/>4. A and B state general effects without saying “when the other variable is 0”, so they are not justified, and C is not justified either.<br/>So the answer is none of the above. (The interaction itself, p = 0.52376, is not significant.)",
      "1. 模型包含交互项 age:bmi，所以 age 和 bmi 的系数是<strong>条件</strong>效应。<br/>2. age = 313.657 (p = 0.00631) 是 <strong>BMI = 0</strong> 时年龄的效应。bmi = 422.247 (p = 0.00471) 是 <strong>age = 0</strong> 时 BMI 的效应。<br/>3. BMI = 0 和 age = 0 都不是有意义的取值，所以这些检验不能告诉我们年龄或 BMI 总体上是否有显著效应。<br/>4. A 和 B 说的是总体效应，却没有说明“当另一个变量为 0 时”，所以没有依据，C 同样没有依据。<br/>所以答案是以上都不对。（交互项本身 p = 0.52376，不显著。）"
    ),
    see: S("5.1.2", "5.4.1"),
  },
  {
    ch: 5, type: "numeric",
    stem: o("Consider the output below.", "看下面的输出。"),
    code: DIAB,
    after: o("After controlling for sex and total cholesterol, what is the simple slope of blood glucose on disease progression for people with a BMI of 30?", "在控制性别和总胆固醇之后，对于 BMI 为 30 的人，血糖对疾病进展的简单斜率是多少？"),
    note: o("Report your answer with a precision of at least two decimal places.", "答案至少保留两位小数。"),
    answer: 1.76, tol: 0.005,
    explain: o(
      "1. In the interaction model, the slope of glucose depends on BMI:<br/>simple slope of glu = b_glu + b_glu:bmi × BMI.<br/>2. Read the coefficients: b_glu = −2.67323 and b_glu:bmi = 0.14772.<br/>3. Plug in BMI = 30: −2.67323 + 0.14772 × 30.<br/>4. 0.14772 × 30 = 4.4316.<br/>5. −2.67323 + 4.4316 = 1.75837, which rounds to <strong>1.76</strong>.",
      "1. 在交互模型中，血糖的斜率依赖于 BMI：<br/>glu 的简单斜率 = b_glu + b_glu:bmi × BMI。<br/>2. 读出系数：b_glu = −2.67323，b_glu:bmi = 0.14772。<br/>3. 代入 BMI = 30：−2.67323 + 0.14772 × 30。<br/>4. 0.14772 × 30 = 4.4316。<br/>5. −2.67323 + 4.4316 = 1.75837，四舍五入为 <strong>1.76</strong>。"
    ),
    calc: [
      { cells: [o("Term", "项"), o("Value", "数值")] },
      { cells: [o("b_glu (slope at BMI = 0)", "b_glu（BMI = 0 时的斜率）"), "−2.67323"] },
      { cells: [o("b_glu:bmi × 30 = 0.14772 × 30", "b_glu:bmi × 30 = 0.14772 × 30"), "4.43160"] },
      { cells: [o("Simple slope at BMI = 30", "BMI = 30 时的简单斜率"), "1.75837 ≈ 1.76"] },
    ],
    see: S("5.1.2"),
  },
  {
    ch: 5, type: "single",
    stem: o("Consider the same output again.", "再看同一个输出。"),
    code: DIAB,
    after: o("Which of the following conclusions can we draw?", "我们可以得出下面哪个结论？"),
    options: [
      o("For each unit increase in BMI, the expected change in the effect of blood glucose on disease progression is 0.1477 units, for females with no cholesterol.", "对于没有胆固醇的女性，BMI 每增加一个单位，血糖对疾病进展的效应的期望变化是 0.1477 个单位。"),
      o("For each unit increase in BMI, the expected change in disease progression is 0.1477 units, after controlling for sex and total cholesterol.", "在控制性别和总胆固醇之后，BMI 每增加一个单位，疾病进展的期望变化是 0.1477 个单位。"),
      o("For each unit increase in BMI, the expected change in the effect of blood glucose on disease progression is 0.1477 units, after controlling for sex and total cholesterol.", "在控制性别和总胆固醇之后，BMI 每增加一个单位，血糖对疾病进展的效应的期望变化是 0.1477 个单位。"),
      o("For each unit increase in BMI, the expected change in blood glucose is 0.1477 units, after controlling for sex and total cholesterol.", "在控制性别和总胆固醇之后，BMI 每增加一个单位，血糖的期望变化是 0.1477 个单位。"),
    ],
    answer: 2,
    explain: o(
      "1. glu:bmi = 0.14772 (p = 0.00991) is the <strong>interaction</strong> coefficient.<br/>2. An interaction coefficient describes how the <strong>effect of one predictor changes</strong> when the other predictor increases by one unit. So 0.1477 is the change in the <em>effect of blood glucose</em> on disease progression for each unit increase in BMI.<br/>3. tc and sex are in the model, so this is after controlling for total cholesterol and sex. C says exactly this.<br/>• A restricts the interpretation to females with no cholesterol, which is not what the coefficient says.<br/>• B describes a change in disease progression itself, which would be a slope of BMI, not an interaction.<br/>• D describes a change in blood glucose, but blood glucose is a predictor, not the outcome.",
      "1. glu:bmi = 0.14772 (p = 0.00991) 是<strong>交互</strong>系数。<br/>2. 交互系数描述的是：当另一个预测变量增加一个单位时，<strong>某个预测变量的效应如何变化</strong>。所以 0.1477 是 BMI 每增加一个单位时，<em>血糖</em>对疾病进展的效应的变化。<br/>3. 模型中有 tc 和 sex，所以这是在控制总胆固醇和性别之后的结果。C 恰好表达了这一点。<br/>• A 把解释限制在没有胆固醇的女性，这不是该系数的含义。<br/>• B 描述的是疾病进展本身的变化，那应该是 BMI 的斜率，而不是交互项。<br/>• D 描述的是血糖的变化，但血糖是预测变量，不是结果变量。"
    ),
    see: S("5.1.3", "5.1.2"),
  },
  {
    ch: 6, type: "single",
    stem: o("The figure below contains a hypothetical plot of residuals against predicted values.", "下图是一个假设的残差对预测值的图。"),
    image: "assets/residuals-plot.png",
    alt: o("Residuals against fitted values: positive at both ends and negative in the middle, a U-shaped pattern.", "残差对拟合值：两端为正、中间为负，呈 U 形模式。"),
    after: o("Considering this plot, which of the following conclusions can we draw?", "根据这张图，我们可以得出下面哪个结论？"),
    options: [
      o("The normality of residuals assumption has been violated in this model.", "这个模型违反了残差正态性假设。"),
      o("There appear to be no issues with this model. Inference can proceed as planned.", "这个模型似乎没有问题。可以按计划进行推断。"),
      o("The model appears to be misspecified. Additional terms/predictors should be included in the model.", "这个模型似乎设定有误。应该在模型中加入更多的项或预测变量。"),
      o("The independence of error terms assumption has been violated in this model.", "这个模型违反了误差项独立性假设。"),
    ],
    answer: 2,
    explain: o(
      "1. If a linear model fits well, the residuals against fitted values should scatter randomly around the zero line, with no pattern.<br/>2. Here the residuals are mostly <strong>positive at the left and right ends</strong> and <strong>negative in the middle</strong>: a U-shaped curve.<br/>3. A curved pattern means the straight-line model misses part of the relationship, so the <strong>model is misspecified</strong>. The fix is to add terms that let the model bend, such as a squared term or another predictor. C.<br/>• A: normality is checked with a Q-Q plot or histogram of residuals, not with this plot.<br/>• B is wrong because there is a clear pattern.<br/>• D: independence is judged from how the data were collected, not from this plot.",
      "1. 如果线性模型拟合得好，残差对拟合值应该随机散布在零线周围，没有模式。<br/>2. 这里残差在<strong>左右两端大多为正</strong>，在<strong>中间为负</strong>：呈 U 形曲线。<br/>3. 弯曲的模式说明直线模型漏掉了关系的一部分，所以<strong>模型设定有误</strong>。解决办法是加入能让模型弯曲的项，例如平方项或另一个预测变量。C。<br/>• A：正态性用残差的 Q-Q 图或直方图来检查，而不是用这张图。<br/>• B 错，因为图中有明显的模式。<br/>• D：独立性是根据数据是如何收集的来判断的，而不是看这张图。"
    ),
    see: S("6.1.1"),
  },
  {
    ch: 6, type: "single",
    stem: o("Consider the standard regression summary output below (with columns Estimate, Std. Error, t value, and Pr(>|t|)). Suppose you diagnose heteroscedasticity and then request new output using heteroscedasticity-consistent (HC) robust standard errors via the vcov() function.", "考虑下面标准的回归汇总输出（包含 Estimate、Std. Error、t value 和 Pr(>|t|) 列）。假设你诊断出异方差，然后通过 vcov() 函数要求使用异方差一致 (HC) 稳健标准误的新输出。"),
    code: HC,
    after: o("Which of the four columns in the regression summary output will change with regard to the values when using the HC covariance matrix?", "使用 HC 协方差矩阵时，回归汇总输出的四列中，哪些列的数值会改变？"),
    options: [
      o("Only the numbers in the 3 columns Std. Error, t value, and Pr(>|t|).", "只有 Std. Error、t value 和 Pr(>|t|) 这 3 列的数字。"),
      o("Only the numbers in the column Std. Error.", "只有 Std. Error 这一列的数字。"),
      o("Numbers in all 4 columns; i.e., Estimate, Std. Error, t value, and Pr(>|t|).", "全部 4 列的数字；即 Estimate、Std. Error、t value 和 Pr(>|t|)。"),
      o("Only the numbers in the 2 columns Std. Error and Pr(>|t|).", "只有 Std. Error 和 Pr(>|t|) 这 2 列的数字。"),
    ],
    answer: 0,
    explain: o(
      "1. HC robust SEs only change how the uncertainty is computed. The coefficients are still the least-squares estimates, so the <strong>Estimate</strong> column stays the same.<br/>2. The <strong>Std. Error</strong> column changes, because the robust formula allows the error variance to differ across observations.<br/>3. t value = Estimate / Std. Error. The estimate is unchanged but the SE changes, so the <strong>t value</strong> column changes.<br/>4. Pr(>|t|) is computed from the t value, so the <strong>Pr(>|t|)</strong> column changes too.<br/>So only the three columns Std. Error, t value, and Pr(>|t|) change.",
      "1. HC 稳健 SE 只改变不确定性的计算方式。系数仍然是最小二乘估计，所以 <strong>Estimate</strong> 列不变。<br/>2. <strong>Std. Error</strong> 列会变，因为稳健公式允许误差方差在不同观测之间不同。<br/>3. t value = Estimate / Std. Error。估计值不变但 SE 变了，所以 <strong>t value</strong> 列会变。<br/>4. Pr(>|t|) 是由 t value 计算的，所以 <strong>Pr(>|t|)</strong> 列也会变。<br/>所以只有 Std. Error、t value 和 Pr(>|t|) 这三列会变。"
    ),
    see: S("6.1.4"),
  },
];
