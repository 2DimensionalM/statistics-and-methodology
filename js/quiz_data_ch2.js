// Chapter 2 quiz (stage 2.6)
import { SEE } from "./quiz_data_ch1.js";
const S = (...keys) => keys.map((k) => SEE[k]);
const o = (en, zh) => ({ en, zh });

const PATTERN_TABLE = [
  "      E1 E2 E3 E4 E5 O1 O2 O3 O4 O5 sex education age   ",
  "205    1  1  1  1  1  1  1  1  1  1   1         1   1   0",
  "210    1  1  1  1  1  1  1  1  1  1   1         0   1   1",
  " 17    0  1  1  1  1  1  1  1  1  1   1         1   1   1",
  " 17    1  1  1  1  0  1  1  1  1  1   1         1   1   1",
  " 17    1  1  1  1  1  0  1  1  1  1   1         1   1   1",
  " 16    1  1  0  1  1  1  1  1  1  1   1         1   1   1",
  " 16    1  1  1  1  1  1  1  0  1  1   1         1   1   1",
  " 14    1  0  1  1  1  1  1  1  1  1   1         1   1   1",
  " 13    1  1  1  1  1  1  1  1  0  1   1         1   1   1",
  " 12    1  1  1  1  1  1  1  1  1  0   1         1   1   1",
  "  6    1  1  1  0  1  1  1  1  1  1   1         1   1   1",
  "  2    1  1  1  0  1  1  1  1  1  1   1         0   1   2",
  "  2    1  1  1  1  1  1  1  0  1  1   1         0   1   2",
  "  1    0  1  1  1  1  1  1  0  1  1   1         1   1   2",
  "  1    0  1  1  1  1  1  1  1  1  1   1         0   1   2",
  "  1    1  0  1  1  1  0  1  1  1  1   1         1   1   2",
  "  1    1  0  1  1  1  1  1  1  1  0   1         1   1   2",
  "  1    1  1  1  0  1  1  1  1  0  1   1         1   1   2",
  "  1    1  1  1  0  1  1  1  1  1  1   1         0   1   2",
  "  1    1  1  1  1  0  1  1  1  0  1   1         1   1   2",
  "  1    1  1  1  1  1  0  1  1  1  1   1         0   1   2",
  "  1    1  1  1  1  1  1  1  1  0  1   1         0   1   2",
  "  1    1  1  1  1  1  1  1  1  1  0   1         0   1   2",
  "  1    1  1  1  0  1  1  1  1  0  1   1         1   1   3",
  "  1    1  1  1  0  1  1  1  1  0  1   1         0   1   3",
  "  1    1  1  1  0  1  1  1  1  0  1   1         0   1   4",
  "  2    0  1  0  1  0  0  1  0  1  0   1         1   1   6",
  "  1    0  1  0  1  1  0  1  0  1  0   1         0   1   6",
  "  1    0  1  0  1  0  0  1  0  1  0   1         0   1   7",
  "     23 16 25  9 21 22  0 28 14 20   0       223   0  401",
].join("\n");

const CC_TABLE = {
  headers: ["", "E1", "E2", "E3", "E4", "E5", "O1", "O2", "O3", "O4", "O5", "sex", "education", "age"],
  rows: [
    ["E1", "0.959", "0.931", "0.922", "0.943", "0.927", "0.927", "0.959", "0.918", "0.934", "0.931", "0.959", "0.569", "0.959"],
    ["E2", "0.931", "0.972", "0.927", "0.956", "0.934", "0.934", "0.972", "0.922", "0.947", "0.938", "0.972", "0.576", "0.972"],
    ["E3", "0.922", "0.927", "0.956", "0.940", "0.924", "0.924", "0.956", "0.920", "0.931", "0.931", "0.956", "0.569", "0.956"],
    ["E4", "0.943", "0.956", "0.940", "0.984", "0.947", "0.945", "0.984", "0.936", "0.959", "0.949", "0.984", "0.592", "0.984"],
    ["E5", "0.927", "0.934", "0.924", "0.947", "0.963", "0.929", "0.963", "0.918", "0.938", "0.933", "0.963", "0.571", "0.963"],
    ["O1", "0.927", "0.934", "0.924", "0.945", "0.929", "0.961", "0.961", "0.918", "0.936", "0.933", "0.961", "0.569", "0.961"],
    ["O2", "0.959", "0.972", "0.956", "0.984", "0.963", "0.961", "1.000", "0.950", "0.975", "0.965", "1.000", "0.605", "1.000"],
    ["O3", "0.918", "0.922", "0.920", "0.936", "0.918", "0.918", "0.950", "0.950", "0.926", "0.926", "0.950", "0.566", "0.950"],
    ["O4", "0.934", "0.947", "0.931", "0.959", "0.938", "0.936", "0.975", "0.926", "0.975", "0.940", "0.975", "0.582", "0.975"],
    ["O5", "0.931", "0.938", "0.931", "0.949", "0.933", "0.933", "0.965", "0.926", "0.940", "0.965", "0.965", "0.576", "0.965"],
    ["sex", "0.959", "0.972", "0.956", "0.984", "0.963", "0.961", "1.000", "0.950", "0.975", "0.965", "1.000", "0.605", "1.000"],
    ["education", "0.569", "0.576", "0.569", "0.592", "0.571", "0.569", "0.605", "0.566", "0.582", "0.576", "0.605", "0.605", "0.605"],
    ["age", "0.959", "0.972", "0.956", "0.984", "0.963", "0.961", "1.000", "0.950", "0.975", "0.965", "1.000", "0.605", "1.000"],
  ],
};

const MISS_TABLE = {
  headers: ["variable", "missing", "observed"],
  rows: [
    ["E1", "23", "541"], ["E2", "16", "548"], ["E3", "25", "539"], ["E4", "9", "555"], ["E5", "21", "543"],
    ["O1", "22", "542"], ["O2", "0", "564"], ["O3", "28", "536"], ["O4", "14", "550"], ["O5", "20", "544"],
    ["sex", "0", "564"], ["education", "223", "341"], ["age", "0", "564"],
  ],
};

export const CH2 = [
  {
    type: "tf",
    stem: o("In the Data Science Cycle, the step “Collect data” must be included in any data analysis.", "在数据科学周期 (Data Science Cycle) 中，“Collect data（收集数据）”这一步必须包含在任何数据分析中。"),
    answer: "false",
    explain: o(
      "The Data Science Cycle always starts from a question, but not every step is needed every time.<br/>• An analysis can use <strong>existing (secondary) data</strong>, such as an existing survey or database. Then no new data has to be collected.<br/>• So “Collect data” is <strong>optional</strong>, and the statement “must be included in any data analysis” is <strong>false</strong>.<br/>Of course every analysis needs data of some kind; the point is that collecting new data yourself is not always necessary.",
      "数据科学周期总是从一个问题出发，但并不是每一步每次都需要。<br/>• 分析可以使用<strong>现成的（二手）数据</strong>，比如已有的调查或数据库。这时就不需要再收集新数据。<br/>• 所以“Collect data”是<strong>可选的</strong>，“必须包含在任何数据分析中”这个说法是<strong>错误的</strong>。<br/>当然，任何分析都需要某种数据；这里的意思是，不一定每次都要自己去收集新数据。"
    ),
    see: S("2.1.1"),
  },
  {
    type: "tf",
    stem: o("In the Data Science Cycle, the step “Formulate hypotheses” must be included in any data analysis.", "在数据科学周期 (Data Science Cycle) 中，“Formulate hypotheses（提出假设）”这一步必须包含在任何数据分析中。"),
    answer: "false",
    explain: o(
      "Hypotheses are needed when the goal is to <strong>test</strong> a specific claim (confirmatory analysis).<br/>But many analyses are <strong>exploratory or predictive</strong>: they describe patterns or predict outcomes without stating a hypothesis in advance.<br/>So “Formulate hypotheses” is <strong>optional</strong>, and the statement is <strong>false</strong>.",
      "当我们的目标是<strong>检验</strong>某个具体说法时（验证性分析），才需要假设。<br/>但很多分析是<strong>探索性或预测性</strong>的：它们描述规律或预测结果，并不事先提出假设。<br/>所以“Formulate hypotheses”是<strong>可选的</strong>，这个说法是<strong>错误的</strong>。"
    ),
    see: S("2.1.1"),
  },
  {
    type: "tf",
    stem: o("In the Data Science Cycle, the step “Define problem” must be included in any data analysis.", "在数据科学周期 (Data Science Cycle) 中，“Define problem（明确问题）”这一步必须包含在任何数据分析中。"),
    answer: "true",
    explain: o(
      "Every analysis tries to answer some question.<br/>1. Without a clearly defined problem, we cannot decide which data we need, which method fits, or how to judge the result.<br/>2. So “Define problem” is the one step that is <strong>always required</strong>.<br/>The statement is <strong>true</strong>. This does not mean the other steps are required; collecting new data and formulating hypotheses can be skipped.",
      "每个分析都是为了回答某个问题。<br/>1. 如果问题没有明确界定，我们就无法决定需要哪些数据、用什么方法合适、以及怎样判断结果。<br/>2. 所以“Define problem”是唯一<strong>永远必须</strong>的一步。<br/>这个说法是<strong>正确的</strong>。但这不表示其他步骤也必须有；收集新数据和提出假设都可以省略。"
    ),
    see: S("2.1.1"),
  },
  {
    type: "single",
    stem: o("Suppose we hypothesize a linear relationship between income and satisfaction with life but a scatter plot of these two variables clearly suggests a curvilinear trend.", "假设我们事先假定收入 (income) 与生活满意度 (satisfaction with life) 之间是线性关系，但是这两个变量的散点图清楚地显示出曲线趋势。"),
    after: o("Which of the following is the best course of action?", "下面哪种做法最好？"),
    options: [
      o("Ignore the information in the plot, and use the estimated linear model as the basis for our inference.", "忽略图中的信息，用估计出的线性模型作为推断的依据。"),
      o("Modify our hypothesis to say that we expected a curvilinear trend, and use the nonlinear model as the basis for our inference.", "修改我们的假设，说我们本来就预期曲线趋势，并用非线性模型作为推断的依据。"),
      o("Report that the data contradict our hypothesis by indicating a nonlinear trend, and suggest that future research explore the possibility of a nonlinear trend.", "报告数据显示出非线性趋势、与我们的假设相矛盾，并建议未来的研究探索非线性趋势的可能性。"),
    ],
    answer: 2,
    explain: o(
      "The scatter plot is exploratory (EDA). It gave information that the hypothesis did not predict.<br/>• Option 1 ignores clear evidence that the linear model does not fit, so the inference would be based on a wrong model.<br/>• Option 2 changes the hypothesis <strong>after</strong> seeing the data and then tests it on the same data. This is HARKing, and it makes the test invalid.<br/>• Option 3 is honest: report that the data contradict the hypothesis, and let <strong>future research with new data</strong> test the nonlinear idea. That keeps exploration (EDA) and confirmation (CDA) separate.",
      "散点图属于探索性分析 (EDA)。它给出了假设没有预料到的信息。<br/>• 选项 1 忽略了线性模型不合适的明显证据，这样推断就会建立在错误的模型上。<br/>• 选项 2 在看到数据<strong>之后</strong>修改假设，再用同一批数据去检验它。这就是 HARKing，会让检验失去效力。<br/>• 选项 3 是诚实的做法：报告数据与假设矛盾，并让<strong>未来用新数据的研究</strong>去检验非线性的想法。这样探索 (EDA) 和验证 (CDA) 就分开了。"
    ),
    see: S("2.1.4"),
  },
  {
    type: "tf",
    stem: o("Listwise deletion is always a good way to deal with data that are missing at random (MAR).", "对于随机缺失 (MAR) 的数据，整行删除 (listwise deletion) 总是一个好的处理方法。"),
    answer: "false",
    explain: o(
      "Listwise deletion removes every row that has a missing value on any variable in the analysis.<br/>1. It gives unbiased results only when the data are <strong>MCAR</strong>, because then the complete rows are a random subset of all rows.<br/>2. Under <strong>MAR</strong>, missingness depends on observed variables, so the complete rows can differ systematically from the rows that are removed. The estimates can then be biased.<br/>3. Even when it is unbiased, deleting rows throws away information.<br/>The word “<strong>always</strong>” makes the statement <strong>false</strong>. For MAR data, multiple imputation is the better choice.",
      "整行删除 (listwise deletion) 会删掉分析所用变量中任何一个有缺失的行。<br/>1. 只有当数据是 <strong>MCAR</strong> 时，它才给出无偏的结果，因为这时完整的行是所有行的一个随机子集。<br/>2. 在 <strong>MAR</strong> 下，是否缺失取决于已观测的变量，所以完整的行可能和被删掉的行有系统性差别。这时估计可能有偏。<br/>3. 即使无偏，删行也会丢掉信息。<br/>“<strong>总是 (always)</strong>”这个词让这个说法成为<strong>错误的</strong>。对于 MAR 数据，多重插补是更好的选择。"
    ),
    see: S("2.3.2"),
  },
  {
    type: "single",
    stem: o("In a thesis survey covering topics like political views and study habits, students with lower self-reported GPA were more likely to skip the question about their weekly study hours. The student writing the thesis used the variable GPA to impute the weekly study hour variable with multiple imputation to deal with the missing data. This implies that you end up with the following missing data mechanism:", "在一份涉及政治观点、学习习惯等主题的毕业论文调查中，自报 GPA 较低的学生更有可能跳过关于每周学习小时数的问题。写论文的学生用 GPA 这个变量，通过多重插补来填补每周学习小时数变量的缺失值。这意味着最终得到的缺失数据机制是："),
    options: [
      o("Missing completely at random (MCAR)", "完全随机缺失 (MCAR)"),
      o("Missing not at random (MNAR)", "非随机缺失 (MNAR)"),
      o("Missing at random (MAR)", "随机缺失 (MAR)"),
      o("Missing not completely at random (MNCAR)", "非完全随机缺失 (MNCAR)"),
    ],
    answer: 2,
    explain: o(
      "The mechanism depends on <strong>what the chance of missing depends on</strong>.<br/>1. Skipping the study-hours question is related to GPA, and GPA is <strong>observed</strong>. So the missingness is not completely random: not MCAR.<br/>2. The student uses GPA to impute study hours. This assumes that, once GPA is taken into account, missingness does not depend on the unobserved study hours themselves. That assumption is exactly <strong>MAR</strong>: missingness depends on observed variables only.<br/>3. MNAR would mean missingness depends on the missing study hours themselves (for example, students who study little skip the question even among students with the same GPA).<br/>4. “MNCAR” is not one of the three mechanisms.<br/>So the answer is <strong>MAR</strong>.",
      "缺失机制取决于<strong>缺失的概率和什么有关</strong>。<br/>1. 跳过学习小时数问题与 GPA 有关，而 GPA 是<strong>已观测</strong>的。所以缺失不是完全随机的：不是 MCAR。<br/>2. 学生用 GPA 来插补学习小时数。这假定在考虑了 GPA 之后，是否缺失不再取决于没有观测到的学习小时数本身。这个假定正是 <strong>MAR</strong>：缺失只取决于已观测的变量。<br/>3. MNAR 意味着缺失取决于缺失的学习小时数本身（例如，即使在 GPA 相同的学生中，学习少的学生也更可能跳过这个问题）。<br/>4. “MNCAR” 不是三种机制之一。<br/>所以答案是 <strong>MAR</strong>。"
    ),
    see: S("2.2.4"),
  },
  {
    type: "numeric",
    stem: o("The table below shows, for each variable of a personality questionnaire dataset with 564 rows, how many values are missing and how many are observed.", "下表是一个有 564 行的人格问卷数据集，列出了每个变量缺失值的个数和观测值的个数。"),
    table: MISS_TABLE,
    after: o("What is the number of observed values for E1?", "E1 的观测值个数是多少？"),
    answer: 541,
    tol: 0,
    explain: o(
      "Observed values = total rows − missing values.<br/>1. The dataset has 564 rows.<br/>2. E1 has 23 missing values.<br/>3. 564 − 23 = <strong>541</strong>.<br/>The table already lists 541 in the “observed” column for E1, so you can also read it off directly.",
      "观测值个数 = 总行数 − 缺失值个数。<br/>1. 数据集有 564 行。<br/>2. E1 有 23 个缺失值。<br/>3. 564 − 23 = <strong>541</strong>。<br/>表中 E1 的 “observed” 列已经列出了 541，也可以直接读出来。"
    ),
    calc: [
      { cells: [o("Step", "步骤"), o("Calculation", "计算"), o("Result", "结果")] },
      { cells: [o("Total rows", "总行数"), "564", "564"] },
      { cells: [o("Missing in E1", "E1 的缺失"), "23", "23"] },
      { cells: [o("Observed in E1", "E1 的观测值"), "564 − 23", "541"], total: true },
    ],
    see: S("2.2.1"),
  },
  {
    type: "numeric",
    stem: o("The table below shows, for each variable of a personality questionnaire dataset with 564 rows, how many values are missing and how many are observed.", "下表是一个有 564 行的人格问卷数据集，列出了每个变量缺失值的个数和观测值的个数。"),
    table: MISS_TABLE,
    after: o("What is the percentage of missing data for O1?", "O1 的缺失数据百分比是多少？"),
    note: o("Report your answer with a precision of at least one decimal place.", "答案至少保留一位小数。"),
    answer: 3.9,
    tol: 0.05,
    explain: o(
      "Percentage missing = (number missing / total rows) × 100.<br/>1. O1 has 22 missing values.<br/>2. There are 564 rows.<br/>3. 22 / 564 = 0.039007…<br/>4. 0.039007 × 100 = 3.9007…%, which is <strong>3.9</strong> to one decimal place.<br/>Use a decimal point, not a comma.",
      "缺失百分比 = (缺失个数 / 总行数) × 100。<br/>1. O1 有 22 个缺失值。<br/>2. 共有 564 行。<br/>3. 22 / 564 = 0.039007…<br/>4. 0.039007 × 100 = 3.9007…%，保留一位小数是 <strong>3.9</strong>。<br/>请用小数点，不要用逗号。"
    ),
    calc: [
      { cells: [o("Step", "步骤"), o("Calculation", "计算"), o("Result", "结果")] },
      { cells: [o("Missing in O1", "O1 的缺失"), "22", "22"] },
      { cells: [o("Proportion", "比例"), "22 / 564", "0.039007"] },
      { cells: [o("Percentage", "百分比"), "0.039007 × 100", "3.9%"], total: true },
    ],
    see: S("2.2.1"),
  },
  {
    type: "numeric",
    stem: o("The output below shows the missing data patterns of a dataset, as produced by <code>md.pattern()</code>. A 1 means observed and a 0 means missing. The left column gives the number of rows with that pattern, and the right column gives the number of missing values in that pattern.", "下面的输出是 <code>md.pattern()</code> 给出的一个数据集的缺失模式。1 表示有观测值，0 表示缺失。左边一列是具有该模式的行数，右边一列是该模式中缺失值的个数。"),
    code: PATTERN_TABLE,
    after: o("How many missing data patterns have only one missing value?", "有多少个缺失数据模式只包含一个缺失值？"),
    answer: 10,
    tol: 0,
    explain: o(
      "We count <strong>patterns</strong> (rows of the output), not observations.<br/>1. Look at the rightmost column: it counts the missing values in each pattern.<br/>2. Count the rows where this column equals <strong>1</strong>: 210, 17, 17, 17, 16, 16, 14, 13, 12 and 6.<br/>3. That is <strong>10</strong> patterns.<br/>Do not add the left-column counts (that would count observations), and do not count the last row, which is the total of missing values per variable.",
      "我们数的是<strong>模式</strong>（输出中的行），不是观测。<br/>1. 看最右边一列：它是每个模式中缺失值的个数。<br/>2. 数出这一列等于 <strong>1</strong> 的行：210、17、17、17、16、16、14、13、12 和 6。<br/>3. 一共 <strong>10</strong> 个模式。<br/>不要把左边一列的数字加起来（那样数的是观测），也不要把最后一行算进去，那一行是每个变量缺失值的总数。"
    ),
    see: S("2.2.3"),
  },
  {
    type: "numeric",
    stem: o("The table below shows the covariance coverage matrix of a dataset. Each cell is the proportion of rows in which both variables (row and column) are observed.", "下表是一个数据集的协方差覆盖率矩阵。每个格子是两个变量（行和列）都有观测值的行所占的比例。"),
    table: CC_TABLE,
    after: o("How many covariance coverages are less than 0.75? Count each pair of different variables once.", "有多少个协方差覆盖率小于 0.75？每一对不同的变量只数一次。"),
    answer: 12,
    tol: 0,
    explain: o(
      "1. The diagonal compares each variable with itself, so skip it.<br/>2. The matrix is symmetric: the cell for (E1, E2) equals the cell for (E2, E1). Count each pair only once, so look only below (or only above) the diagonal.<br/>3. All values below 0.75 are in the <strong>education</strong> row and column: 0.569, 0.576, 0.569, 0.592, 0.571, 0.569, 0.605, 0.566, 0.582, 0.576, 0.605, 0.605. Every other pair is at least 0.918.<br/>4. Education is paired with the 12 other variables, so the count is <strong>12</strong>.<br/>Note that some of these values are equal (for example 0.569 appears several times). They still count separately, because each one belongs to a different pair of variables.",
      "1. 对角线是每个变量和它自己比较，所以跳过。<br/>2. 矩阵是对称的：(E1, E2) 的格子等于 (E2, E1) 的格子。每一对只数一次，所以只看对角线下方（或只看上方）。<br/>3. 所有小于 0.75 的值都在 <strong>education</strong> 这一行和这一列：0.569、0.576、0.569、0.592、0.571、0.569、0.605、0.566、0.582、0.576、0.605、0.605。其他变量对都至少是 0.918。<br/>4. education 和另外 12 个变量配对，所以个数是 <strong>12</strong>。<br/>注意其中有些值相同（例如 0.569 出现了好几次）。它们仍然分别计数，因为每一个都属于不同的变量对。"
    ),
    see: S("2.2.2"),
  },
];
