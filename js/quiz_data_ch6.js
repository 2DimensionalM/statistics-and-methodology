// Chapter 6 quiz (stage 6.6)
import { SEE } from "./quiz_data_ch1.js";
const S = (...keys) => keys.map((k) => SEE[k]);
const o = (en, zh) => ({ en, zh });

const STUD_TABLE = {
  headers: ["observation", "studentized residual"],
  rows: [
    ["75", "3.235"],
    ["26", "−3.213"],
    ["27", "−2.522"],
    ["24", "−2.500"],
    ["15", "−2.208"],
    ["8", "−2.085"],
  ],
};

export const CH6 = [
  {
    type: "tf",
    stem: o("Violations of the independence assumption will NOT bias the parameter estimates (the best-fit line is still correct)", "违反独立性假设<strong>不会</strong>使参数估计有偏（最佳拟合线仍然是正确的）"),
    answer: "true",
    explain: o(
      "1. The regression coefficients are estimated by least squares, and this calculation does not depend on whether the errors are independent.<br/>2. So when errors are dependent (for example repeated measurements of the same person), the estimates themselves are still <strong>unbiased</strong>: on average, the best-fit line is still correct.<br/>3. What does go wrong is the <strong>standard errors</strong>. Dependent errors carry less independent information than the model assumes, so the usual SEs are wrong, and therefore the t tests, p-values, and confidence intervals are not trustworthy.<br/>The statement is about the parameter estimates, so it is <strong>true</strong>.",
      "1. 回归系数用最小二乘法估计，而这个计算并不依赖误差之间是否独立。<br/>2. 所以当误差不独立时（例如同一个人被重复测量），估计值本身仍然是<strong>无偏的</strong>：平均来说，最佳拟合线仍然是正确的。<br/>3. 出问题的是<strong>标准误</strong>。不独立的误差所包含的独立信息比模型假设的少，所以常规 SE 是错的，进而 t 检验、p 值和置信区间都不可靠。<br/>题干说的是参数估计，所以是<strong>正确的</strong>。"
    ),
    see: S("6.1.3", "6.1.4"),
  },
  {
    type: "tf",
    stem: o("Violations of the linearity assumption distort relationships and affect inferences.", "违反线性假设会扭曲关系，并影响推断。"),
    answer: "true",
    explain: o(
      "1. A linear model forces a straight line through the data. If the true relationship is curved, one straight line cannot describe it well.<br/>2. Because the fitted line does not follow the real pattern, the <strong>relationship is distorted</strong>: the slope is an average that is too steep in some parts of the range and too flat in others.<br/>3. The residuals then contain a systematic pattern, so the model is misspecified and the <strong>inferences</strong> (tests and intervals) are based on a wrong description of the data.<br/>So the statement is <strong>true</strong>. This is different from independence or homoscedasticity problems, which mainly affect the standard errors.",
      "1. 线性模型强行用一条直线去拟合数据。如果真实关系是弯曲的，一条直线就无法很好地描述它。<br/>2. 因为拟合线没有跟随真实的模式，<strong>关系被扭曲</strong>了：斜率是一个平均值，在取值范围的某些部分太陡，在另一些部分太平。<br/>3. 这时残差会出现系统性的模式，说明模型设定有误，而<strong>推断</strong>（检验和区间）是建立在对数据的错误描述之上的。<br/>所以这句话是<strong>正确的</strong>。这与独立性或方差齐性问题不同，后两者主要影响标准误。"
    ),
    see: S("6.1.1"),
  },
  {
    type: "tf",
    stem: o("High-leverage observations are always influential.", "高杠杆观测总是有影响力的。"),
    answer: "false",
    explain: o(
      "1. <strong>Leverage</strong> describes how unusual an observation’s predictor values are. It is measured from the predictors only.<br/>2. <strong>Influence</strong> means that removing the observation would noticeably change the fitted model.<br/>3. A high-leverage point <em>can</em> pull the line strongly, but only if its outcome does not follow the pattern of the other points. If it lies close to the line fitted to the rest of the data, the line hardly moves when it is removed, so it is not influential.<br/>Because this is not always the case, the statement is <strong>false</strong>.",
      "1. <strong>杠杆 (leverage)</strong> 描述一个观测的预测变量取值有多不寻常。它只根据预测变量来衡量。<br/>2. <strong>影响力 (influence)</strong> 指的是：如果删掉这个观测，拟合出的模型会发生明显变化。<br/>3. 高杠杆点<em>可能</em>强烈地拉动回归线，但前提是它的结果变量没有跟随其他点的模式。如果它靠近用其余数据拟合出的直线，删掉它时直线几乎不动，所以它没有影响力。<br/>因为情况并非总是如此，所以这句话是<strong>错误的</strong>。"
    ),
    see: S("6.2.1"),
  },
  {
    type: "tf",
    stem: o("Regression diagnostics are checked before fitting the regression model of interest.", "回归诊断是在拟合我们关心的回归模型之前检查的。"),
    answer: "false",
    explain: o(
      "1. Most diagnostics are based on the <strong>residuals</strong>: the differences between observed and fitted values.<br/>2. Residuals only exist <strong>after</strong> the model has been fitted, because fitted values come from the estimated model.<br/>3. Leverage, studentized residuals, and Cook’s distance are also computed from the fitted model.<br/>So diagnostics are checked after fitting, and the statement is <strong>false</strong>.",
      "1. 大多数诊断都基于<strong>残差</strong>：观测值与拟合值之间的差。<br/>2. 残差只有在模型拟合<strong>之后</strong>才存在，因为拟合值来自估计出的模型。<br/>3. 杠杆值、学生化残差和 Cook 距离也都是根据拟合好的模型计算的。<br/>所以诊断是在拟合之后检查的，这句话是<strong>错误的</strong>。"
    ),
    see: S("6.1.1"),
  },
  {
    type: "match",
    stem: o("Match the terms with their correct definitions describing outliers and high-leverage observations.", "把描述异常值和高杠杆观测的术语与正确的定义配对。"),
    cats: [
      { id: "leverage", label: o("High-leverage observations", "高杠杆观测") },
      { id: "outlier", label: o("Outliers", "异常值") },
    ],
    rows: [
      { prompt: "Observation with extreme predictor values, relative to other data.", correct: "leverage" },
      { prompt: "Observations with outcome values that fit the model very badly.", correct: "outlier" },
    ],
    explain: o(
      "• <strong>High-leverage observations</strong> have extreme <em>predictor</em> (X) values compared with the other data. They sit far from the center of the predictors, so they have the potential to pull the line.<br/>• <strong>Outliers</strong> have <em>outcome</em> (Y) values that the model fits very badly, so they have large residuals.<br/>The first definition talks about predictor values, so it describes high leverage. The second talks about outcome values that fit badly, so it describes outliers.",
      "• <strong>高杠杆观测</strong>的<em>预测变量</em> (X) 取值与其他数据相比非常极端。它们离预测变量的中心很远，因此有可能拉动回归线。<br/>• <strong>异常值 (outliers)</strong> 的<em>结果变量</em> (Y) 取值被模型拟合得很差，所以残差很大。<br/>第一个定义说的是预测变量取值，所以描述的是高杠杆。第二个定义说的是拟合很差的结果变量取值，所以描述的是异常值。"
    ),
    see: S("6.2.1", "6.2.2"),
  },
  {
    type: "single",
    stem: o("Consider the following two statements:", "考虑下面两个说法："),
    code: "(1) Cook's distance tells you if an observation is an outlier.\n(2) Cook's distance tells you if an observation is a high-leverage observation.",
    after: o("Which statements are true/false?", "这两个说法分别是对还是错？"),
    options: [
      o("Statement (1) is true, statement (2) is false", "说法 (1) 对，说法 (2) 错"),
      o("Statement (1) is true, statement (2) is true", "说法 (1) 对，说法 (2) 对"),
      o("Statement (1) is false, statement (2) is true", "说法 (1) 错，说法 (2) 对"),
      o("Statement (1) is false, statement (2) is false", "说法 (1) 错，说法 (2) 错"),
    ],
    answer: 3,
    explain: o(
      "1. <strong>Cook’s distance</strong> measures <strong>influence</strong>: how much the fitted coefficients change when an observation is removed.<br/>2. An observation is influential when it combines a large residual (an outlier in Y) with high leverage (unusual X values). Cook’s distance summarizes this combined effect, but it does not tell you which of the two causes is present.<br/>3. To check whether an observation is an <strong>outlier</strong>, we look at the (studentized) residuals. Statement (1) is false.<br/>4. To check whether an observation has <strong>high leverage</strong>, we look at the leverage values (hat values). Statement (2) is false.<br/>So both statements are false.",
      "1. <strong>Cook 距离</strong>衡量的是<strong>影响力</strong>：删掉某个观测后，拟合系数会改变多少。<br/>2. 当一个观测同时有很大的残差（Y 方向的异常值）和很高的杠杆（不寻常的 X 取值）时，它才有影响力。Cook 距离概括了这种综合效应，但它不能告诉你这两种原因中是哪一种存在。<br/>3. 要检查一个观测是否是<strong>异常值</strong>，我们看（学生化）残差。所以说法 (1) 是错的。<br/>4. 要检查一个观测是否有<strong>高杠杆</strong>，我们看杠杆值（hat 值）。所以说法 (2) 是错的。<br/>因此两个说法都是错的。"
    ),
    see: S("6.2.1", "6.2.2"),
  },
  {
    type: "numeric",
    stem: o("For a regression model of temperature on ozone, wind, solar radiation, and the square of ozone, the studentized residuals were computed. The table lists the six observations with the largest studentized residuals in absolute value.", "对一个用臭氧、风速、太阳辐射以及臭氧平方来回归温度的模型，计算了学生化残差。下表列出了学生化残差绝对值最大的六个观测。"),
    table: STUD_TABLE,
    after: o("What are the observation numbers for the two most probable outliers according to these residuals? Provide one of the two numbers.", "根据这些残差，最可能是异常值的两个观测的编号是多少？请填写这两个编号中的一个。"),
    answer: 75,
    alsoAccept: [26],
    tol: 0,
    explain: o(
      "1. A common rule of thumb is that an observation is a likely outlier when its studentized residual is larger than about <strong>3</strong> in absolute value.<br/>2. Look at the absolute values: 75 → |3.235| = 3.235, 26 → |−3.213| = 3.213, 27 → 2.522, 24 → 2.500, 15 → 2.208, 8 → 2.085.<br/>3. Only observations <strong>75</strong> and <strong>26</strong> exceed 3. They are the two most probable outliers.<br/>4. The question accepts either number: 75 or 26.<br/>Note that a large residual flags a possible outlier; whether it is also influential is checked with Cook’s distance.",
      "1. 一个常用的经验法则是：当一个观测的学生化残差绝对值大于约 <strong>3</strong> 时，它很可能是异常值。<br/>2. 看绝对值：75 → |3.235| = 3.235，26 → |−3.213| = 3.213，27 → 2.522，24 → 2.500，15 → 2.208，8 → 2.085。<br/>3. 只有观测 <strong>75</strong> 和 <strong>26</strong> 超过 3。它们是最可能的两个异常值。<br/>4. 题目接受其中任意一个编号：75 或 26。<br/>注意，大残差只是标记出可能的异常值；它是否也有影响力，要用 Cook 距离来检查。"
    ),
    see: S("6.2.2"),
  },
  {
    type: "single",
    stem: o("A regression model of temperature on ozone, wind, and solar radiation is fitted. In the plot of its residuals against its fitted values, the residuals show a clear curved (U-shaped) pattern instead of scattering randomly around zero.", "拟合了一个用臭氧、风速和太阳辐射来回归温度的模型。在残差对拟合值的图中，残差呈现出明显的弯曲（U 形）模式，而不是随机散布在零的周围。"),
    after: o("What do you think is the best course of action to correct this non-linearity issue?", "你认为纠正这个非线性问题的最佳做法是什么？"),
    options: [
      o("Include some non-linear terms.", "加入一些非线性项。"),
      o("Remove all data points that seem to violate the non-linearity assumption.", "删掉所有似乎违反非线性假设的数据点。"),
      o("We cannot do anything to correct the issue.", "我们无法采取任何措施来纠正这个问题。"),
    ],
    answer: 0,
    explain: o(
      "1. A curved pattern in the residuals means the straight-line form of the model does not match the data. The <strong>model specification</strong> is wrong, not the data.<br/>2. The usual fix is to let the model bend, for example by <strong>adding a squared (quadratic) term</strong> of a predictor, or by transforming a variable. Then the residuals no longer show the curve.<br/>3. Removing points (B) throws away valid data and does not fix the functional form; the curve would still be there in the remaining data.<br/>4. C is wrong because the issue can be corrected by changing the model.<br/>So the best action is to include some non-linear terms.",
      "1. 残差中的弯曲模式说明模型的直线形式与数据不符。出错的是<strong>模型设定</strong>，而不是数据。<br/>2. 通常的解决办法是让模型能够弯曲，例如<strong>加入某个预测变量的平方（二次）项</strong>，或者对变量做变换。这样残差就不再显示弯曲。<br/>3. 删掉数据点 (B) 会丢掉有效数据，而且不能修正函数形式；剩下的数据里弯曲依然存在。<br/>4. C 错，因为通过修改模型可以纠正这个问题。<br/>所以最佳做法是加入一些非线性项。"
    ),
    see: S("6.1.1"),
  },
  {
    type: "single",
    stem: o("A regression model shows signs of heteroscedasticity, so heteroscedasticity-consistent (robust) standard errors are used to test its coefficients. The results are compared with the default tests that use regular standard errors.", "一个回归模型显示出异方差的迹象，因此用异方差一致（稳健）标准误来检验它的系数。把结果与使用常规标准误的默认检验进行比较。"),
    after: o("What changes when using robust SEs? Focus on the point estimates (i.e., the estimates of the intercept and slopes), standard errors, test statistics, and p-values.", "使用稳健 SE 时有什么变化？请关注点估计（即截距和斜率的估计值）、标准误、检验统计量和 p 值。"),
    options: [
      o("None of the numbers changes: the point estimates, the standard errors, the test statistics, and the p-values are unchanged.", "所有数字都不变：点估计、标准误、检验统计量和 p 值都不变。"),
      o("All numbers change: the point estimates, the standard errors, the test statistics, and the p-values change.", "所有数字都变：点估计、标准误、检验统计量和 p 值都变。"),
      o("The point estimates are unchanged, but the standard errors, test statistics, and p-values change.", "点估计不变，但标准误、检验统计量和 p 值会变。"),
    ],
    answer: 2,
    explain: o(
      "1. Robust SEs change only how the <strong>uncertainty</strong> of the coefficients is estimated. The coefficients themselves are still the ordinary least-squares estimates.<br/>2. So the <strong>point estimates</strong> (intercept and slopes) stay exactly the same.<br/>3. The <strong>standard errors</strong> change, because the robust formula does not assume constant error variance.<br/>4. The test statistic is t = estimate / SE. The estimate is the same but the SE changes, so <strong>t changes</strong>.<br/>5. The p-value comes from t, so the <strong>p-values change</strong> too.<br/>Therefore the point estimates are unchanged, but the SEs, test statistics, and p-values change.",
      "1. 稳健 SE 只改变对系数<strong>不确定性</strong>的估计方式。系数本身仍然是普通最小二乘估计。<br/>2. 所以<strong>点估计</strong>（截距和斜率）完全不变。<br/>3. <strong>标准误</strong>会变，因为稳健公式不假设误差方差恒定。<br/>4. 检验统计量是 t = 估计值 / SE。估计值不变但 SE 变了，所以 <strong>t 会变</strong>。<br/>5. p 值由 t 得出，所以 <strong>p 值也会变</strong>。<br/>因此点估计不变，但 SE、检验统计量和 p 值会变。"
    ),
    see: S("6.1.4"),
  },
  {
    type: "match",
    stem: o("Consider the figures below, showing whether assumptions are violated; the titles are hidden:", "看下面的图，它们显示假设是否被违反；图的标题被隐藏了："),
    image: "assets/diagnostic-panels.png",
    alt: o("Three residual diagnostic panels labelled a, b, and c, with hidden titles. a: square root of the absolute standardized residuals against fitted values. b: sample quantile deviations against standard normal quantiles. c: density histogram of residuals with a normal reference curve.", "三个标为 a、b、c 的残差诊断图，标题被隐藏。a：标准化残差绝对值的平方根对拟合值。b：样本分位数偏差对标准正态分位数。c：残差的密度直方图，带正态参考曲线。"),
    after: o("For each figure, indicate which assumption can be assessed.", "对每个图，指出它能评估哪个假设。"),
    cats: [
      { id: "independence", label: o("Independence", "独立性") },
      { id: "linearity", label: o("Linearity", "线性") },
      { id: "homogeneity", label: o("Homogeneity of Variance", "方差齐性") },
      { id: "normality", label: o("Normality of Residuals", "残差正态性") },
    ],
    rows: [
      { prompt: "b", correct: "normality" },
      { prompt: "a", correct: "homogeneity" },
      { prompt: "c", correct: "normality" },
    ],
    explain: o(
      "• <strong>Figure a</strong>: the vertical axis is √|Std. residual| and the horizontal axis is the fitted value. This is the <strong>scale-location</strong> plot. If the spread of residuals is constant, the smooth reference line is flat and horizontal; here it rises, which signals unequal variance. So a assesses <strong>homogeneity of variance</strong>.<br/>• <strong>Figure b</strong>: the horizontal axis is the standard normal quantiles and the vertical axis is the sample quantile deviations, with a horizontal zero line. This is a detrended normal Q-Q plot. If residuals are normal, the points lie along the zero line. So b assesses <strong>normality of residuals</strong>.<br/>• <strong>Figure c</strong>: a density histogram of the residuals with a normal reference curve. Comparing the shape of the histogram with the curve checks <strong>normality of residuals</strong>.<br/>Independence is judged from the study design, not from these plots, and linearity is checked with a plot of residuals against fitted values.",
      "• <strong>图 a</strong>：纵轴是 √|Std. residual|，横轴是拟合值。这是<strong>尺度-位置图 (scale-location)</strong>。如果残差的离散程度恒定，平滑参考线应该是平的、水平的；这里它在上升，说明方差不相等。所以 a 评估的是<strong>方差齐性</strong>。<br/>• <strong>图 b</strong>：横轴是标准正态分位数，纵轴是样本分位数偏差，并有一条水平的零线。这是去趋势的正态 Q-Q 图。如果残差服从正态分布，点应该沿着零线分布。所以 b 评估的是<strong>残差正态性</strong>。<br/>• <strong>图 c</strong>：残差的密度直方图，带一条正态参考曲线。把直方图的形状与曲线比较，检查的是<strong>残差正态性</strong>。<br/>独立性是根据研究设计来判断的，而不是看这些图；线性则用残差对拟合值的图来检查。"
    ),
    see: S("6.1.1", "6.1.2"),
  },
];
