// Chapter 4 quiz (stage 4.6)
import { SEE } from "./quiz_data_ch1.js";
const S = (...keys) => keys.map((k) => SEE[k]);
const o = (en, zh) => ({ en, zh });

const MSE_TABLE = {
  headers: ["model", "predictors added to Age + Sex", "training-set MSE", "test-set MSE"],
  rows: [
    ["1", "Keeping.promises, Empathy, Friends.versus.money, Charity", "0.9512", "1.0059"],
    ["2", "Branded.clothing, Entertainment.spending, Spending.on.looks, Spending.on.gadgets", "0.9603", "0.9590"],
    ["3", "Workaholism, Reliability, Responding.to.a.serious.letter, Assertiveness", "0.9388", "1.0828"],
  ],
};

const MI_CODE = [
  "> fit <- with(imp, lm(A1 ~ C1 + N1 + education + age + sex))",
  "> summary(pool(fit))",
  "         term    estimate   std.error statistic       df      p.value",
  "1 (Intercept)  4.51283041 0.241107532 18.717021 412.5561 0.000000e+00",
  "2          C1  0.12104933 0.024513087  4.938151 398.2107 1.107523e-06",
  "3          N1 -0.05871204 0.022901365 -2.563681 405.8823 1.071288e-02",
  "4   education  0.07335192 0.041209873  1.779958 180.4412 7.678124e-02",
  "5         age -0.02190147 0.005314428 -4.121138 421.0376 4.512908e-05",
  "6         sex -0.11042851 0.079930117 -1.381563 430.6619 1.678433e-01",
].join("\n");

export const CH4 = [
  {
    type: "single",
    stem: o("When dealing with missing data using the proper multiple imputation method, the ______ the between-imputation variance, the better.", "用正规的多重插补方法处理缺失数据时，插补间方差 (between-imputation variance) ______，越好。"),
    options: [o("smaller", "越小 (smaller)"), o("larger", "越大 (larger)")],
    answer: 0,
    explain: o(
      "1. The between-imputation variance <strong>B</strong> measures how much the estimates of the same parameter differ across the m imputed datasets.<br/>2. If the imputed datasets give very similar estimates, B is small. This means the missing values add little extra uncertainty.<br/>3. If the estimates differ a lot, B is large, and the missing values add a lot of uncertainty.<br/>So <strong>smaller</strong> between-imputation variance is better.",
      "1. 插补间方差 <strong>B</strong> 衡量的是：同一个参数的估计值在 m 份插补数据集之间相差多少。<br/>2. 如果各份插补数据集给出的估计值很接近，B 就小。这说明缺失值带来的额外不确定性小。<br/>3. 如果估计值相差很大，B 就大，缺失值带来的不确定性也大。<br/>所以插补间方差<strong>越小</strong>越好。"
    ),
    see: S("4.3.3"),
  },
  {
    type: "single",
    stem: o("Which of the following is the most appropriate reason to use multiple imputation instead of single stochastic regression imputation?", "下面哪一项是使用多重插补、而不是单次随机回归插补的最恰当理由？"),
    options: [
      o("To get accurate estimates of standard errors.", "为了得到准确的标准误估计。"),
      o("To reduce variability in the parameter estimates.", "为了减小参数估计的变异性。"),
      o("To get efficient estimates of the parameters.", "为了得到参数的有效估计。"),
      o("To get unbiased estimates of parameters.", "为了得到参数的无偏估计。"),
    ],
    answer: 0,
    explain: o(
      "1. Single stochastic regression imputation fills each missing value once with a predicted value plus random noise. Under MAR and a suitable model, the point estimates can still be unbiased.<br/>2. But the analysis then treats the filled-in values as if they were real observed data. It ignores the uncertainty of the imputation, so the <strong>standard errors are too small</strong>.<br/>3. Multiple imputation repeats the imputation m times, analyses each dataset, and pools the results with Rubin’s rules. The between-imputation variance B adds back the uncertainty caused by missing data.<br/>4. So the main reason is to get <strong>accurate standard errors</strong>, not unbiased or more efficient point estimates.",
      "1. 单次随机回归插补给每个缺失值填入一次“预测值加随机噪声”。在 MAR 和合适的模型下，点估计仍然可以是无偏的。<br/>2. 但是之后的分析把填入的值当成真实观测到的数据。它忽略了插补本身的不确定性，所以<strong>标准误会偏小</strong>。<br/>3. 多重插补把插补重复 m 次，分别分析每份数据，再用 Rubin 规则合并结果。插补间方差 B 把缺失数据造成的不确定性补了回来。<br/>4. 所以主要理由是得到<strong>准确的标准误</strong>，而不是无偏或更有效的点估计。"
    ),
    see: S("4.3.1", "4.3.3"),
  },
  {
    type: "single",
    stem: o("Which of the following is the reason to use a three-way split (i.e., training, validation, and testing data) for cross-validation instead of a two-way split (i.e., training and testing data)?", "在交叉验证中，使用三分法（即训练集、验证集和测试集）而不是二分法（即训练集和测试集）的原因是下面哪一项？"),
    options: [
      o("To allow for unbiased estimation of the prediction error.", "为了能够无偏地估计预测误差。"),
      o("To allow for unbiased model selection.", "为了能够无偏地选择模型。"),
      o("To make more efficient use of the available data.", "为了更有效地利用现有数据。"),
      o("To reduce sensitivity to the sample splitting (i.e., to reduce variability in the cross-validation estimation).", "为了降低对样本划分方式的敏感度（即减小交叉验证估计的变异性）。"),
    ],
    answer: 0,
    explain: o(
      "1. With a two-way split, if we choose the model with the lowest validation error and then report that same error, the reported error is <strong>too optimistic</strong>: we picked the winner partly because of luck in that data.<br/>2. A three-way split keeps a separate <strong>test set</strong> that is never used for fitting or for choosing the model.<br/>3. The error on this untouched test set is an <strong>unbiased</strong> estimate of the prediction error for new data.<br/>The three-way split does not use data more efficiently (it splits the data into more parts), and reducing sensitivity to the split is the reason for K-fold CV, not for the three-way split.",
      "1. 在二分法中，如果我们选出验证误差最低的模型，然后报告的又是这同一个误差，那么报告的误差会<strong>过于乐观</strong>：我们选出赢家，部分是因为那份数据里的运气。<br/>2. 三分法保留一个单独的<strong>测试集</strong>，它从不用于拟合，也不用于选择模型。<br/>3. 在这个没被动过的测试集上算出的误差，是对新数据预测误差的<strong>无偏</strong>估计。<br/>三分法并不会更有效地利用数据（它把数据分成了更多份）；降低对划分方式的敏感度是 K 折交叉验证的理由，不是三分法的理由。"
    ),
    see: S("4.2.2"),
  },
  {
    type: "single",
    stem: o("Which of the following is the reason to use K-fold cross-validation instead of simple split-sample cross-validation?", "使用 K 折交叉验证、而不是简单的样本划分交叉验证，原因是下面哪一项？"),
    options: [
      o("To reduce variability in the cross-validation results.", "为了减小交叉验证结果的变异性。"),
      o("To be able to perform cross-validation in the presence of missing data.", "为了能在有缺失数据的情况下进行交叉验证。"),
      o("To allow for unbiased estimation of prediction error.", "为了能够无偏地估计预测误差。"),
      o("For better computational efficiency.", "为了更高的计算效率。"),
    ],
    answer: 0,
    explain: o(
      "1. A single split-sample result depends a lot on <strong>which rows</strong> happened to end up in the training set and which in the validation set. A different split can give a quite different error.<br/>2. K-fold CV splits the data into K parts and repeats the process K times, so that every part is used once for validation.<br/>3. Averaging the K errors makes the result <strong>less dependent on one lucky or unlucky split</strong>, so the variability is lower.<br/>K-fold CV needs more computation, not less, and it is not a method for missing data.",
      "1. 单次样本划分的结果很大程度上取决于<strong>哪些行</strong>恰好进了训练集、哪些进了验证集。换一种划分，误差可能差别很大。<br/>2. K 折交叉验证把数据分成 K 份，并把过程重复 K 次，让每一份都当一次验证集。<br/>3. 把 K 个误差取平均，结果就<strong>不那么依赖某一次幸运或不幸的划分</strong>，所以变异性更低。<br/>K 折交叉验证需要更多计算，而不是更少；它也不是处理缺失数据的方法。"
    ),
    see: S("4.2.1"),
  },
  {
    type: "single",
    stem: o("Three models predict Number.of.friends. Each model uses Age and Sex, plus four extra predictors. The table shows the training-set and test-set MSE of each model (the sample was split into 800 training and 210 test cases).", "三个模型预测朋友数量 (Number.of.friends)。每个模型都使用 Age 和 Sex，再加上四个额外的预测变量。表中给出了每个模型在训练集和测试集上的 MSE（样本被分成 800 个训练案例和 210 个测试案例）。"),
    table: MSE_TABLE,
    after: o("Which model should be preferred based on the test-set prediction error?", "根据测试集上的预测误差，应该优先选择哪个模型？"),
    options: [o("1", "1"), o("2", "2"), o("3", "3")],
    answer: 1,
    explain: o(
      "1. The question asks about the <strong>test-set</strong> prediction error, so look only at the last column.<br/>2. Test-set MSE: model 1 = 1.0059, model 2 = 0.9590, model 3 = 1.0828.<br/>3. Lower MSE means better prediction. The lowest is 0.9590, so the answer is <strong>model 2</strong>.<br/>On the training set, model 3 has the lowest MSE (0.9388), but training error is optimistic because the model was fitted on those same rows.",
      "1. 题目问的是<strong>测试集</strong>上的预测误差，所以只看最后一列。<br/>2. 测试集 MSE：模型 1 = 1.0059，模型 2 = 0.9590，模型 3 = 1.0828。<br/>3. MSE 越低，预测越好。最低的是 0.9590，所以答案是<strong>模型 2</strong>。<br/>在训练集上，模型 3 的 MSE 最低 (0.9388)，但训练误差过于乐观，因为模型就是在这些行上拟合的。"
    ),
    see: S("4.1.3", "4.2.2"),
  },
  {
    type: "single",
    stem: o("Which of the following statements explains why we cannot average the M multiply imputed datasets before fitting the analysis models when we use multiple imputation to treat our missing data?", "当我们用多重插补处理缺失数据时，下面哪句话解释了为什么不能在拟合分析模型之前，把 M 份多重插补数据集先平均起来？"),
    options: [
      o("We cannot average data that contain missing values.", "我们不能对含有缺失值的数据求平均。"),
      o("We would not be able to compute the within-imputation variance.", "我们将无法计算插补内方差 (within-imputation variance)。"),
      o("The point estimates of our model parameters would be biased.", "我们模型参数的点估计会有偏。"),
      o("We would not be able to compute the between-imputation variance.", "我们将无法计算插补间方差 (between-imputation variance)。"),
    ],
    answer: 3,
    explain: o(
      "1. Multiple imputation works in three steps: impute m datasets, analyse <strong>each</strong> dataset separately, and pool the m results at the end (pool late).<br/>2. Rubin’s rules need the <strong>between-imputation variance B</strong>: how much the m estimates of the same parameter differ.<br/>3. If we average the datasets first, we have only one dataset and one estimate. With one estimate there are no differences between estimates, so <strong>B cannot be computed</strong>, and the extra uncertainty from missing data is lost.<br/>So the answer is the between-imputation variance.",
      "1. 多重插补分三步：插补出 m 份数据集，<strong>分别</strong>分析每一份，最后再合并 m 个结果（合并要晚）。<br/>2. Rubin 规则需要<strong>插补间方差 B</strong>：同一个参数的 m 个估计值之间相差多少。<br/>3. 如果先把数据集平均起来，就只剩一份数据和一个估计值。只有一个估计值，就没有估计值之间的差异，所以<strong>无法计算 B</strong>，缺失数据带来的额外不确定性也就丢失了。<br/>所以答案是插补间方差。"
    ),
    see: S("4.3.2"),
  },
  {
    type: "numeric",
    stem: o("Missing values in a personality dataset were handled with multiple imputation (m = 25). For each imputed dataset, A1 was regressed on C1, N1, education, age, and sex, and the results were pooled. The pooled output is shown below.", "一个人格数据集中的缺失值用多重插补处理 (m = 25)。对每份插补数据集，把 A1 对 C1、N1、education、age 和 sex 做回归，然后合并结果。合并后的输出如下。"),
    code: MI_CODE,
    after: o("What is the MI estimate of the slope of age on A1?", "age 对 A1 的斜率的多重插补估计值是多少？"),
    note: o("Report your answer with a precision of at least two decimal places. Include the sign.", "答案至少保留两位小数，并带上正负号。"),
    answer: -0.0219,
    tol: 0.005,
    explain: o(
      "1. Find the row <code>age</code> in the pooled output.<br/>2. Read the <code>estimate</code> column: −0.02190147.<br/>3. Rounded to four decimal places: <strong>−0.0219</strong>. Two decimal places would give −0.02, but four decimals keep the value clear.<br/>Do not forget the minus sign: the slope is negative.",
      "1. 在合并后的输出中找到 <code>age</code> 这一行。<br/>2. 读 <code>estimate</code> 列：−0.02190147。<br/>3. 保留四位小数：<strong>−0.0219</strong>。保留两位小数会得到 −0.02，但四位小数能更清楚地表示这个值。<br/>不要忘记负号：这个斜率是负的。"
    ),
    see: S("4.3.2", "4.3.3"),
  },
  {
    type: "numeric",
    stem: o("If you run 10-fold cross-validation with the <code>cv.lm()</code> function to compare 7 models, how many estimated cross-validation errors will the algorithm output?", "如果你用 <code>cv.lm()</code> 函数做 10 折交叉验证来比较 7 个模型，算法会输出多少个估计的交叉验证误差？"),
    answer: 7,
    tol: 0,
    explain: o(
      "1. For each model, <code>cv.lm()</code> computes the error in each of the K folds.<br/>2. It then <strong>averages</strong> those K fold errors into <strong>one</strong> cross-validation error for that model.<br/>3. With 7 models, it outputs one error per model: <strong>7</strong>.<br/>The 10 folds are only used inside the averaging; they are not 10 separate outputs.",
      "1. 对每个模型，<code>cv.lm()</code> 会计算 K 折中每一折的误差。<br/>2. 然后它把这 K 个折的误差<strong>平均</strong>成该模型的<strong>一个</strong>交叉验证误差。<br/>3. 有 7 个模型，就每个模型输出一个误差：<strong>7</strong> 个。<br/>10 折只在平均的内部使用，不会输出 10 个单独的结果。"
    ),
    see: S("4.2.1"),
  },
  {
    type: "numeric",
    stem: o("Suppose you handle missing data using multiple imputation with 15 imputations and perform linear regression to predict academic performance based on average study time per week and high school grades for each imputed dataset. How many intercept estimates will you have prior to the pooling phase?", "假设你用多重插补处理缺失数据，共做 15 次插补，并对每份插补数据集做线性回归，用每周平均学习时间和高中成绩预测学业表现。在合并阶段之前，你会有多少个截距估计值？"),
    answer: 15,
    tol: 0,
    explain: o(
      "1. Multiple imputation creates m = 15 imputed datasets.<br/>2. The regression is fitted separately on <strong>each</strong> imputed dataset, and each fit gives one intercept estimate.<br/>3. So before pooling there are <strong>15</strong> intercept estimates. Pooling then combines them into one final intercept.<br/>The number of predictors does not matter here.",
      "1. 多重插补生成 m = 15 份插补数据集。<br/>2. 回归在<strong>每一份</strong>插补数据集上分别拟合，每次拟合给出一个截距估计值。<br/>3. 所以在合并之前有 <strong>15</strong> 个截距估计值。之后合并会把它们合成一个最终的截距。<br/>这里预测变量的个数没有影响。"
    ),
    see: S("4.3.2"),
  },
];
