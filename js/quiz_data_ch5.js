// Chapter 5 quiz (stage 5.6)
import { SEE } from "./quiz_data_ch1.js";
const S = (...keys) => keys.map((k) => SEE[k]);
const o = (en, zh) => ({ en, zh });

const MSQ_CODE = [
  "> msq2$na10 <- msq2$NegAff - 10",
  "> summary(out1.10)",
  "",
  "Call:",
  "lm(formula = TA ~ PA + EA * na10, data = msq2)",
  "",
  "Residuals:",
  "     Min       1Q   Median       3Q      Max ",
  "-11.0925  -2.4258  -0.0154   2.6029  12.1184 ",
  "",
  "Coefficients:",
  "             Estimate Std. Error t value Pr(>|t|)    ",
  "(Intercept) 12.557552   0.624513  20.108  < 2e-16 ***",
  "PA          -0.200275   0.042801  -4.679 3.72e-06 ***",
  "EA           0.493442   0.056665   8.708  < 2e-16 ***",
  "na10         0.460938   0.078850   5.846 9.16e-09 ***",
  "EA:na10      0.019562   0.006173   3.169  0.00162 ** ",
  "---",
  "Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1",
  "",
  "Residual standard error: 3.865 on 495 degrees of freedom",
  "Multiple R-squared:  0.4297,\tAdjusted R-squared:  0.425 ",
  "F-statistic: 93.22 on 4 and 495 DF,  p-value: < 2.2e-16",
].join("\n");

const ELEPHANT_CODE = [
  "> out1 <- lm(goals ~ elephant_african * experience, data = Elephant_Football)",
  "> summary(out1)",
  "",
  "Call:",
  "lm(formula = goals ~ elephant_african * experience, data = Elephant_Football)",
  "",
  "Residuals:",
  "    Min      1Q  Median      3Q     Max ",
  "-5.1502 -1.5033  0.1665  1.4370  4.4532 ",
  "",
  "Coefficients:",
  "                             Estimate Std. Error t value Pr(>|t|)    ",
  "(Intercept)                  3.433699   0.709451   4.840 4.04e-06 ***",
  "elephant_african            -0.243519   0.956827  -0.255   0.7996    ",
  "experience                   0.008078   0.054195   0.149   0.8818    ",
  "elephant_african:experience  0.318598   0.146931   2.168   0.0322 *  ",
  "---",
  "Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1",
  "",
  "Residual standard error: 1.842 on 116 degrees of freedom",
  "Multiple R-squared:  0.122,\tAdjusted R-squared:  0.0993 ",
  "F-statistic: 5.373 on 3 and 116 DF,  p-value: 0.001687",
].join("\n");

const LEAF_TABLE = {
  headers: ["location", "n", "simple slope of Leaf Width on Leaf Length"],
  rows: [
    ["Sabah", "…", "1.5609"],
    ["Panama", "…", "1.1792"],
    ["Costa Rica", "…", "0.9692"],
    ["N Queensland", "…", "1.8671"],
    ["S Queensland", "…", "0.9585"],
    ["Tasmania", "9", "4.0882"],
  ],
};
LEAF_TABLE.rows.forEach((r) => { if (r[1] === "…") r[1] = "–"; });

export const CH5 = [
  {
    type: "tf",
    stem: o("When probing a significant interaction that involves a categorical moderator, we can use either simple slopes analysis or the Johnson-Neyman technique.", "当我们对一个涉及分类调节变量的显著交互作用进行深入分析时，既可以用简单斜率分析 (simple slopes analysis)，也可以用 Johnson-Neyman 方法。"),
    answer: "false",
    explain: o(
      "1. Simple slopes analysis tests the slope of X at chosen values of the moderator. For a categorical moderator, the groups are the natural values, so we can compute and test the simple slope in each group.<br/>2. The Johnson-Neyman technique finds the <strong>range of values of a continuous moderator</strong> for which the simple slope is significant. It needs a moderator that runs along a continuous number line.<br/>3. A categorical moderator has only separate groups, so a J-N range does not make sense.<br/>The statement says we can use <em>either</em> method, so it is <strong>false</strong>: for a categorical moderator we use simple slopes only.",
      "1. 简单斜率分析是在调节变量的某些选定取值上检验 X 的斜率。对于分类调节变量，各个组就是天然的取值，所以我们可以在每一组里计算并检验简单斜率。<br/>2. Johnson-Neyman 方法找出<strong>连续调节变量的哪些取值范围</strong>内简单斜率是显著的。它需要一个沿着连续数轴变化的调节变量。<br/>3. 分类调节变量只有分开的几个组，所以 J-N 的范围没有意义。<br/>题干说两种方法<em>都可以</em>用，所以是<strong>错误的</strong>：对于分类调节变量，只用简单斜率。"
    ),
    see: S("5.2.3", "5.3.1"),
  },
  {
    type: "single",
    stem: o("Suppose you fit a moderated regression model to test if Career Satisfaction affects the relationship between Income and Satisfaction with Life (where the latter is the dependent variable in your model). You do not center any of the variables in your model; you find that moderation, so you conduct a Johnson-Neyman analysis; the two points that delineate the region of significance are 1.98 and 8.57; and in the results (the output) of your original moderated regression model, you see that the conditional effect of Income on Satisfaction with Life is nonsignificant.", "假设你拟合了一个调节回归模型，检验职业满意度 (Career Satisfaction) 是否影响收入 (Income) 与生活满意度 (Satisfaction with Life) 之间的关系（后者是模型的因变量）。你没有对模型中的任何变量做中心化；你发现存在调节作用，于是做了 Johnson-Neyman 分析；划分显著性区域的两个点是 1.98 和 8.57；在你原来的调节回归模型的结果（输出）中，你看到 Income 对 Satisfaction with Life 的条件效应不显著。"),
    after: o("How should you interpret the results of your Johnson-Neyman analysis?", "你应该如何解释 Johnson-Neyman 分析的结果？"),
    options: [
      o("Values of Income higher than 1.98 and lower than 8.57 will produce significant simple slopes of Career Satisfaction on Satisfaction with Life.", "Income 高于 1.98 且低于 8.57 的取值，会使 Career Satisfaction 对 Satisfaction with Life 的简单斜率显著。"),
      o("Values of Career Satisfaction lower than 1.98 or higher than 8.57 will produce significant simple slopes of Income on Satisfaction with Life.", "Career Satisfaction 低于 1.98 或高于 8.57 的取值，会使 Income 对 Satisfaction with Life 的简单斜率显著。"),
      o("Values of Income lower than 1.98 or higher than 8.57 will produce significant simple slopes of Career Satisfaction on Satisfaction with Life.", "Income 低于 1.98 或高于 8.57 的取值，会使 Career Satisfaction 对 Satisfaction with Life 的简单斜率显著。"),
      o("Values of Career Satisfaction higher than 1.98 and lower than 8.57 will produce significant simple slopes of Income on Satisfaction with Life.", "Career Satisfaction 高于 1.98 且低于 8.57 的取值，会使 Income 对 Satisfaction with Life 的简单斜率显著。"),
    ],
    answer: 3,
    explain: o(
      "1. Identify the roles. The outcome is Satisfaction with Life. The focal predictor is <strong>Income</strong>, and the moderator is <strong>Career Satisfaction</strong>. The J-N boundaries lie on the moderator axis, so 1.98 and 8.57 are values of Career Satisfaction. Options A and C put them on Income, so they are wrong.<br/>2. Decide whether the significant region is inside or outside the two boundaries. No variable was centered, so the conditional effect of Income in the output is the simple slope when Career Satisfaction = <strong>0</strong>.<br/>3. The output says this conditional effect is nonsignificant, and 0 is below 1.98, so it lies <strong>outside</strong> the interval [1.98; 8.57].<br/>4. Therefore the outside is the non-significant region, and the <strong>inside</strong> is significant: Career Satisfaction higher than 1.98 and lower than 8.57. Option B has inside and outside reversed.",
      "1. 先分清角色。结果变量是 Satisfaction with Life。焦点预测变量是 <strong>Income</strong>，调节变量是 <strong>Career Satisfaction</strong>。J-N 的边界位于调节变量的轴上，所以 1.98 和 8.57 是 Career Satisfaction 的取值。选项 A 和 C 把它们放到了 Income 上，所以是错的。<br/>2. 判断显著区域在两个边界之内还是之外。所有变量都没有中心化，所以输出中 Income 的条件效应，就是 Career Satisfaction = <strong>0</strong> 时的简单斜率。<br/>3. 输出说这个条件效应不显著，而 0 小于 1.98，所以它在区间 [1.98; 8.57] <strong>之外</strong>。<br/>4. 因此区间外是不显著区域，<strong>区间内</strong>是显著区域：Career Satisfaction 高于 1.98 且低于 8.57。选项 B 把内外弄反了。"
    ),
    see: S("5.2.1", "5.2.2", "5.1.2"),
  },
  {
    type: "single",
    stem: o("Considering the regression results presented below, which of the following statements is justified?", "根据下面给出的回归结果，下面哪句话是有依据的？"),
    code: MSQ_CODE,
    after: o("(Note: TA = Tangible Satisfaction; PA = Positive Affect, EA = Energetic Arousal, NegAff = Negative Affect; all significance tests should be interpreted with respect to a significance level of α = 0.05)", "（注：TA = Tangible Satisfaction；PA = Positive Affect，EA = Energetic Arousal，NegAff = Negative Affect；所有显著性检验都按显著性水平 α = 0.05 来解释）"),
    options: [
      o("The conditional effect of Positive Affect on Tangible Satisfaction is significant.", "Positive Affect 对 Tangible Satisfaction 的条件效应是显著的。"),
      o("The explained variance in Tangible Satisfaction is non-significant.", "Tangible Satisfaction 的解释方差是不显著的。"),
      o("The effect of Negative Affect on Tangible Satisfaction is equal to 0.460938, after controlling for Positive Affect, Energetic Arousal, and the interaction between Energetic Arousal and Negative Affect.", "在控制 Positive Affect、Energetic Arousal 以及 Energetic Arousal 与 Negative Affect 的交互之后，Negative Affect 对 Tangible Satisfaction 的效应等于 0.460938。"),
      o("The effect of Energetic Arousal on Tangible Satisfaction for a Negative Affect score of 10 is equal to 0.493442, after controlling for Positive Affect.", "在控制 Positive Affect 之后，当 Negative Affect 分数为 10 时，Energetic Arousal 对 Tangible Satisfaction 的效应等于 0.493442。"),
    ],
    answer: 3,
    explain: o(
      "The key line is <code>msq2$na10 <- msq2$NegAff - 10</code>: the moderator was <strong>re-centered at 10</strong>.<br/>• In an interaction model, the coefficient of EA is the effect of EA when the moderator equals 0. Here the moderator is na10, and na10 = 0 means NegAff = 10. So EA = 0.493442 is the effect of EA when <strong>NegAff = 10</strong>, controlling for PA. That is option D.<br/>• A: PA is not part of any interaction, so its effect is a plain partial effect, not a “conditional effect”. The word conditional is used for effects that depend on a moderator.<br/>• B: the explained variance is tested by the overall F: F = 93.22, p < 2.2e-16, which is significant. So “non-significant” is wrong.<br/>• C: na10 = 0.460938 is the effect of NegAff when EA = 0. It is a conditional effect at EA = 0, not a general “effect after controlling for” everything.",
      "关键的一行是 <code>msq2$na10 <- msq2$NegAff - 10</code>：调节变量被<strong>重新中心化到 10</strong>。<br/>• 在交互模型中，EA 的系数是调节变量等于 0 时 EA 的效应。这里调节变量是 na10，而 na10 = 0 意味着 NegAff = 10。所以 EA = 0.493442 是在<strong>NegAff = 10</strong> 时、控制 PA 之后 EA 的效应。这就是选项 D。<br/>• A：PA 不在任何交互项里，所以它的效应是普通的偏效应，不是“条件效应”。条件效应这个词用于依赖调节变量的效应。<br/>• B：解释方差由整体 F 检验：F = 93.22，p < 2.2e-16，是显著的。所以“不显著”是错的。<br/>• C：na10 = 0.460938 是 EA = 0 时 NegAff 的效应。它是 EA = 0 处的条件效应，而不是笼统的“控制了所有变量之后的效应”。"
    ),
    see: S("5.1.2", "5.4.1"),
  },
  {
    type: "single",
    stem: o("The table shows, for each location, the simple slope of Leaf Width on Leaf Length from a model that lets this effect differ between locations.", "下表给出了每个地点 (location) 中，Leaf Width 对 Leaf Length 的简单斜率，来自一个允许该效应在不同地点之间不同的模型。"),
    table: LEAF_TABLE,
    after: o("In which location is the effect of Leaf Width on Leaf Length strongest?", "在哪个地点，Leaf Width 对 Leaf Length 的效应最强？"),
    options: [o("Sabah", "Sabah"), o("Costa Rica", "Costa Rica"), o("S Queensland", "S Queensland"), o("Tasmania", "Tasmania"), o("Panama", "Panama"), o("N Queensland", "N Queensland")],
    answer: 3,
    explain: o(
      "“Strongest” means the <strong>largest slope</strong>, that is, the steepest relationship.<br/>Compare the slopes: Sabah 1.5609, Panama 1.1792, Costa Rica 0.9692, N Queensland 1.8671, S Queensland 0.9585, Tasmania 4.0882.<br/>The largest is 4.0882, so the answer is <strong>Tasmania</strong>.<br/>A caveat: Tasmania has only 9 observations, so this steep slope is based on little data and should be interpreted with care.",
      "“最强”指的是<strong>最大的斜率</strong>，也就是最陡的关系。<br/>比较各斜率：Sabah 1.5609、Panama 1.1792、Costa Rica 0.9692、N Queensland 1.8671、S Queensland 0.9585、Tasmania 4.0882。<br/>最大的是 4.0882，所以答案是 <strong>Tasmania</strong>。<br/>需要注意：Tasmania 只有 9 个观测，所以这个很陡的斜率依据的数据很少，解释时要谨慎。"
    ),
    see: S("5.3.1"),
  },
  {
    type: "single",
    stem: o("Consider the following output, in which we assess whether elephant type (with two levels) moderates the effect of experience on goals. Dummy coding was used to code the elephant type (with Asian elephant being the reference group).", "看下面的输出，我们用它评估大象类型（两个水平）是否调节经验 (experience) 对进球数 (goals) 的效应。大象类型使用虚拟编码（以亚洲象 Asian elephant 为参考组）。"),
    code: ELEPHANT_CODE,
    after: o("Which of the following conclusions can we draw by looking at the output?", "通过观察这个输出，我们可以得出下面哪个结论？"),
    options: [
      o("The effect of experience on goals is non-significant, after controlling for the elephant type.", "在控制大象类型之后，experience 对 goals 的效应不显著。"),
      o("The effect of elephant type on goals is non-significant, after controlling for experience.", "在控制 experience 之后，大象类型对 goals 的效应不显著。"),
      o("The effect of experience on goals is non-significant for Asian elephants.", "对于亚洲象，experience 对 goals 的效应不显著。"),
      o("Elephant type does not significantly moderate the effect of experience on goals.", "大象类型没有显著调节 experience 对 goals 的效应。"),
    ],
    answer: 2,
    explain: o(
      "1. First check the interaction: elephant_african:experience has p = 0.0322 < 0.05, so elephant type <strong>does</strong> significantly moderate the effect. D is wrong.<br/>2. Because there is an interaction, the “main effect” rows are <strong>conditional</strong> effects at the point where the other variable is 0 (the reference group).<br/>3. Asian elephants are the reference group (elephant_african = 0). So the <code>experience</code> row, 0.008078 with p = 0.8818, is the effect of experience <strong>for Asian elephants</strong>, and it is non-significant. That is C.<br/>4. A claims a general effect “after controlling for elephant type”, but in an interaction model there is no single effect of experience. B reads elephant_african (p = 0.7996) as a general effect, but it is only the type difference when experience = 0.",
      "1. 先看交互项：elephant_african:experience 的 p = 0.0322 < 0.05，所以大象类型<strong>确实</strong>显著调节了这个效应。D 错。<br/>2. 因为存在交互，那些“主效应”行是<strong>条件</strong>效应，即另一个变量为 0（参考组）时的效应。<br/>3. 亚洲象是参考组 (elephant_african = 0)。所以 <code>experience</code> 这一行，0.008078，p = 0.8818，是<strong>对亚洲象而言</strong> experience 的效应，而且不显著。这就是 C。<br/>4. A 声称存在一个“控制大象类型之后”的总体效应，但在交互模型中 experience 没有单一的效应。B 把 elephant_african (p = 0.7996) 读成总体效应，但它只是 experience = 0 时类型之间的差异。"
    ),
    see: S("5.3.1", "5.1.2", "5.4.1"),
  },
  {
    type: "single",
    stem: o("Which of the following statements best describes the difference between simple slopes analysis and the Johnson-Neyman technique?", "下面哪句话最好地描述了简单斜率分析 (simple slopes analysis) 和 Johnson-Neyman 方法之间的区别？"),
    options: [
      o("The Johnson-Neyman technique allows us to compute confidence intervals for the simple slopes, whereas simple slopes analysis does not.", "Johnson-Neyman 方法让我们能够计算简单斜率的置信区间，而简单斜率分析不能。"),
      o("Simple slopes analysis involves testing simple slopes for significance; Johnson-Neyman involves testing conditional values of the focal effect for significance.", "简单斜率分析是检验简单斜率是否显著；Johnson-Neyman 是检验焦点效应的条件值是否显著。"),
      o("Simple slopes analysis is more informative than the Johnson-Neyman technique.", "简单斜率分析比 Johnson-Neyman 方法提供的信息更多。"),
      o("In simple slopes analysis, we test a specific set of simple slopes for significance; in Johnson-Neyman, we find the moderator values that produce significant simple slopes.", "在简单斜率分析中，我们检验一组特定的简单斜率是否显著；在 Johnson-Neyman 方法中，我们找出哪些调节变量取值会使简单斜率显著。"),
    ],
    answer: 3,
    explain: o(
      "• Simple slopes: pick a few moderator values (for example the mean and ±1 SD), compute the simple slope at each, and test each one.<br/>• Johnson-Neyman: instead of picking values, solve for the moderator values where the simple slope becomes just significant. This gives the boundaries of the region of significance.<br/>So D describes the difference correctly.<br/>A is wrong because both methods can give confidence intervals. B is wrong because J-N also tests simple slopes, just along the whole moderator axis. C is wrong because the two methods answer different questions; one is not simply more informative.",
      "• 简单斜率：选几个调节变量的取值（例如均值和 ±1 SD），在每个取值上计算简单斜率，并逐个检验。<br/>• Johnson-Neyman：不预先选值，而是解出简单斜率刚好变为显著时的调节变量取值。这样就得到显著性区域的边界。<br/>所以 D 正确描述了两者的区别。<br/>A 错，因为两种方法都能给出置信区间。B 错，因为 J-N 检验的也是简单斜率，只是沿着整条调节变量轴来做。C 错，因为两种方法回答的是不同的问题，不能简单地说哪一个信息更多。"
    ),
    see: S("5.2.1"),
  },
  {
    type: "numeric",
    stem: o("A model tests whether Negative Affect (NegAff) moderates the effect of Energetic Arousal (EA) on Tense Arousal (TA), controlling for Positive Affect (PA): TA ~ EA × NegAff + PA. A Johnson-Neyman analysis gives the boundaries of the region of significance as −46.54 and −7.35. The observed NegAff scores range from 0 to 28.", "一个模型检验负性情绪 (NegAff) 是否调节高能唤醒 (EA) 对紧张唤醒 (TA) 的效应，并控制正性情绪 (PA)：TA ~ EA × NegAff + PA。Johnson-Neyman 分析给出的显著性区域边界是 −46.54 和 −7.35。观测到的 NegAff 分数范围是 0 到 28。"),
    after: o("What is the lower bound of the Johnson-Neyman region of significance?", "Johnson-Neyman 显著性区域的下界是多少？"),
    note: o("Report your answer with a precision of at least two decimal places. Include the sign.", "答案至少保留两位小数，并带上正负号。"),
    answer: -46.54,
    tol: 0.005,
    explain: o(
      "1. The two boundaries are −46.54 and −7.35.<br/>2. The <strong>lower</strong> bound is the smaller of the two: <strong>−46.54</strong>.<br/>3. Both boundaries are below the observed range of NegAff (0 to 28). So within the observed data, the effect of EA on TA is significant for all observed NegAff values. This does not change the answer; the question asks for the lower bound itself.",
      "1. 两个边界是 −46.54 和 −7.35。<br/>2. <strong>下</strong>界是两者中较小的那个：<strong>−46.54</strong>。<br/>3. 两个边界都低于 NegAff 的观测范围 (0 到 28)。所以在观测数据范围内，EA 对 TA 的效应在所有观测到的 NegAff 取值上都是显著的。这不改变答案；题目问的就是下界本身。"
    ),
    see: S("5.2.1", "5.2.2"),
  },
  {
    type: "numeric",
    stem: o("In a linear regression model, we want to assess whether a categorical variable (stress), with 3 levels (low, moderate, high), moderates the effect of a continuous variable (support) on an outcome variable (depression). We use dummy coding for the categorical variable stress. How many interaction terms does the model contain to represent the moderation effect of stress on the relationship between support and depression?", "在一个线性回归模型中，我们想评估一个有 3 个水平（low、moderate、high）的分类变量 (stress)，是否调节连续变量 (support) 对结果变量 (depression) 的效应。我们对分类变量 stress 使用虚拟编码。为了表示 stress 对 support 与 depression 之间关系的调节效应，模型中包含多少个交互项？"),
    answer: 2,
    tol: 0,
    explain: o(
      "1. A categorical variable with G levels needs <strong>G − 1</strong> dummy variables.<br/>2. Here G = 3, so stress is represented by 3 − 1 = 2 dummies (for example moderate and high, with low as the reference).<br/>3. The moderation is represented by multiplying <strong>each</strong> dummy by support, so there is one interaction term per dummy.<br/>4. Number of interaction terms = <strong>2</strong>.",
      "1. 有 G 个水平的分类变量需要 <strong>G − 1</strong> 个虚拟变量。<br/>2. 这里 G = 3，所以 stress 用 3 − 1 = 2 个虚拟变量表示（例如 moderate 和 high，以 low 为参考组）。<br/>3. 调节作用是把<strong>每个</strong>虚拟变量与 support 相乘来表示的，所以每个虚拟变量对应一个交互项。<br/>4. 交互项个数 = <strong>2</strong>。"
    ),
    see: S("5.3.1"),
  },
  {
    type: "numeric",
    stem: o("The table shows, for each location, the simple slope of Leaf Width on Leaf Length from a model that lets this effect differ between locations.", "下表给出了每个地点 (location) 中，Leaf Width 对 Leaf Length 的简单斜率，来自一个允许该效应在不同地点之间不同的模型。"),
    table: LEAF_TABLE,
    after: o("What is the simple slope of Leaf Width on Leaf Length in Sabah?", "在 Sabah，Leaf Width 对 Leaf Length 的简单斜率是多少？"),
    note: o("Report your answer with a precision of at least two decimal places.", "答案至少保留两位小数。"),
    answer: 1.56,
    tol: 0.005,
    explain: o(
      "1. Find the row <strong>Sabah</strong> in the table.<br/>2. Read the simple slope: 1.5609.<br/>3. Rounded to two decimal places: <strong>1.56</strong>.<br/>The same value is obtained by fitting the regression separately in the Sabah group, or by making Sabah the reference group in the full interaction model and reading the slope of Leaf Width.",
      "1. 在表中找到 <strong>Sabah</strong> 这一行。<br/>2. 读出简单斜率：1.5609。<br/>3. 保留两位小数：<strong>1.56</strong>。<br/>在 Sabah 组内单独做回归，或者在完整的交互模型中把 Sabah 设为参考组再读 Leaf Width 的斜率，都会得到相同的值。"
    ),
    see: S("5.3.1"),
  },
];
