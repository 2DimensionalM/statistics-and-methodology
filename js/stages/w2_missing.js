// Stage 2.2: Missing Data Definition & Notation, Patterns, Nonresponse Rates, Covariance Coverage, md.pattern(), MCAR/MAR/MNAR, Why the Mechanism Is Unknown
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

const ROWS = [
  { id: "S1", age: 21, inc: 2200, mcar: false, mar: false, mnar: false },
  { id: "S2", age: 24, inc: 2800, mcar: true,  mar: false, mnar: false },
  { id: "S3", age: 35, inc: 4500, mcar: false, mar: false, mnar: false },
  { id: "S4", age: 52, inc: 5200, mcar: false, mar: true,  mnar: false },
  { id: "S5", age: 58, inc: 8900, mcar: false, mar: true,  mnar: true  },
  { id: "S6", age: 61, inc: 9600, mcar: true,  mar: true,  mnar: true  },
];

export function mountW2Missing(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · What Is Missing Data?", "第 1 步 · 什么是缺失数据？"),
      title: t("Missing data: empty cells where a value should be, and the notation Y, Ymis, Yobs, R", "缺失数据：本该有值却空着的格子，以及记号 Y、Ymis、Yobs、R"),
      body:
        t("<strong>Missing data</strong> are <strong>empty cells in a dataset where there should be observed values</strong>. The missing cells correspond to true values, but we have not observed those values. For example, a person has an income, but the income cell in the table is empty.<br/>But <strong>not every empty cell is a missing datum</strong>. Sometimes a cell is empty because no value exists or the question does not apply. The slides give three cases:", "<strong>缺失数据</strong>是<strong>数据集中本该有观测值、却空着的格子</strong>。这些缺失的格子对应真实存在的值，只是我们没有观测到。例如，一个人有收入，但表中的收入格子是空的。<br/>但是，<strong>并不是每个空格都是缺失数据</strong>。有时空格是因为根本不存在这个值，或者这个问题不适用。课件给出三种情况："),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Empty cell that is NOT missing</th><th>Why no value should be there</th></tr></thead><tbody><tr><td>Firm profitability after the company goes out of business</td><td>The firm no longer exists, so there is no profit to observe.</td></tr><tr><td>Self-reported satisfaction with work for unemployed individuals</td><td>They have no job, so there is no work satisfaction.</td></tr><tr><td>Empty blocks of data following “gateway” items</td><td>A gateway question decides whether later questions apply. If someone answers “No” to “Do you smoke?”, the follow-up questions about smoking are skipped by design.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>不是缺失的空格</th><th>为什么那里本不该有值</th></tr></thead><tbody><tr><td>公司破产之后的盈利能力</td><td>公司已经不存在，所以没有可观测的利润。</td></tr><tr><td>失业者对工作的自我报告满意度</td><td>他们没有工作，所以没有工作满意度。</td></tr><tr><td>“门槛题 (gateway items)”之后的空白区块</td><td>门槛题决定后面的问题是否适用。如果有人对“你吸烟吗？”回答“否”，后面关于吸烟的问题按设计就会跳过。</td></tr></tbody></table></div>")}
<div style='font-weight:700;margin-top:10px;'>${t("Notation used in the missing-data slides", "缺失数据课件使用的记号")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody><tr><td><strong>Y</strong></td><td>An <strong>N × P data matrix</strong>: N rows (cases) and P columns (variables). Here Y is the whole data table, not only the outcome variable as in Chapter 1.</td></tr><tr><td><strong>Ymis</strong></td><td>The <strong>missing part</strong> of Y: the values that exist but were not observed.</td></tr><tr><td><strong>Yobs</strong></td><td>The <strong>observed part</strong> of Y: the values we did see.</td></tr><tr><td><strong>R</strong></td><td>An <strong>N × P pattern matrix</strong> that encodes nonresponse: for every cell of Y, it records whether the value was observed or missing. R has the same size as Y.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>符号</th><th>含义</th></tr></thead><tbody><tr><td><strong>Y</strong></td><td>一个 <strong>N × P 的数据矩阵</strong>：N 行（个案）、P 列（变量）。这里的 Y 是整张数据表，不像第 1 章那样只指结果变量。</td></tr><tr><td><strong>Ymis</strong></td><td>Y 的<strong>缺失部分</strong>：存在但没有被观测到的值。</td></tr><tr><td><strong>Yobs</strong></td><td>Y 的<strong>已观测部分</strong>：我们看到的值。</td></tr><tr><td><strong>R</strong></td><td>一个<strong>记录未应答的 N × P 模式矩阵</strong>：对 Y 的每个格子，记录该值是观测到了还是缺失了。R 与 Y 大小相同。</td></tr></tbody></table></div>")}
<div style='font-weight:700;margin-top:10px;'>${t("Example: 4 people, 2 variables", "例子：4 人、2 个变量")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>Row</th><th>X</th><th>Y</th><th>R for X</th><th>R for Y</th></tr></thead><tbody><tr><td>1</td><td>x</td><td>y</td><td>1</td><td>1</td></tr><tr><td>2</td><td>x</td><td><span style='color:#E03131'>.</span></td><td>1</td><td>0</td></tr><tr><td>3</td><td><span style='color:#E03131'>.</span></td><td>y</td><td>0</td><td>1</td></tr><tr><td>4</td><td><span style='color:#E03131'>.</span></td><td><span style='color:#E03131'>.</span></td><td>0</td><td>0</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>行</th><th>X</th><th>Y</th><th>X 的 R</th><th>Y 的 R</th></tr></thead><tbody><tr><td>1</td><td>x</td><td>y</td><td>1</td><td>1</td></tr><tr><td>2</td><td>x</td><td><span style='color:#E03131'>.</span></td><td>1</td><td>0</td></tr><tr><td>3</td><td><span style='color:#E03131'>.</span></td><td>y</td><td>0</td><td>1</td></tr><tr><td>4</td><td><span style='color:#E03131'>.</span></td><td><span style='color:#E03131'>.</span></td><td>0</td><td>0</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("In R, <strong>1 = observed</strong> and <strong>0 = missing</strong>. Row 2 has X observed and Y missing, so its R row is (1, 0). Yobs contains the visible values (row 1: x, y; row 2: x; row 3: y), and Ymis contains the values behind the dots.", "在 R 中，<strong>1 = 观测到</strong>，<strong>0 = 缺失</strong>。第 2 行 X 有值、Y 缺失，所以它的 R 行是 (1, 0)。Yobs 包含看得见的值（第 1 行：x、y；第 2 行：x；第 3 行：y），Ymis 包含点号背后的值。")}</div>`;
      },
    },
    {
      badge: t("Step 2 · Missingness Patterns", "第 2 步 · 缺失形状"),
      title: t("Missing data patterns: how many are possible, and what shapes they form", "缺失数据模式：可能有多少种，排成什么形状"),
      body:
        t("A <strong>missing data pattern</strong> (or response pattern) is a <strong>unique combination of observed and missing items</strong>. With <strong>P</strong> variables there are <strong>2<sup>P</sup> possible patterns</strong>, because each variable can be observed or missing. So P = 2 gives 2² = 4 patterns, and P = 3 gives 2³ = 8 patterns. Not every possible pattern has to appear in a dataset.<br/>The pattern idea is also used to classify the <strong>shape</strong> of the missing cells. Toggle the three shapes below: <span class='term-pill'>Univariate</span> means missing data occur on <strong>only one variable</strong>; <span class='term-pill teal'>Monotone</span> means that the proportion of complete elements, in both rows and columns, decreases as you move through the data set, so the observed cells can be arranged into a <strong>staircase</strong> (longitudinal dropout is one example); <span class='term-pill coral'>Arbitrary</span> means the missing values are scattered throughout the data set and cannot be arranged into a staircase.", "一个<strong>缺失数据模式 (missing data pattern)</strong>（也叫应答模式）是<strong>观测与缺失项目的一种独特组合</strong>。有 <strong>P</strong> 个变量时，共有 <strong>2<sup>P</sup> 种可能的模式</strong>，因为每个变量都可以是观测到或缺失。所以 P = 2 时有 2² = 4 种模式，P = 3 时有 2³ = 8 种模式。并不是每种可能的模式都会在数据中出现。<br/>模式的概念也用来给缺失格子的<strong>形状</strong>分类。切换下面三种形状：<span class='term-pill'>Univariate（单变量）</span>表示缺失<strong>只出现在一个变量上</strong>；<span class='term-pill teal'>Monotone（单调）</span>表示沿着数据集移动时，行和列中完整元素的比例都在下降，所以观测到的格子能排成<strong>阶梯</strong>（纵向研究中的退出就是一个例子）；<span class='term-pill coral'>Arbitrary（任意）</span>表示缺失值散布在整个数据集中，排不成阶梯。"),
      mount({ stageHost, extraHost }) {
        let pat = "uni";
        const box = el("div", { style: "padding:4px 0;" });
        stageHost.appendChild(box);
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn active", text: t("Univariate", "Univariate 单变量") });
        const b2 = el("button", { className: "toggle-btn", text: t("Monotone", "Monotone 单调阶梯") });
        const b3 = el("button", { className: "toggle-btn", text: t("Arbitrary", "Arbitrary 任意") });
        toggle.appendChild(b1); toggle.appendChild(b2); toggle.appendChild(b3);
        extraHost.appendChild(toggle);

        const GRIDS = {
          uni: [[1,1,1,1],[1,1,1,1],[1,1,1,0],[1,1,1,0],[1,1,1,0]],
          mono: [[1,1,1,1],[1,1,1,0],[1,1,0,0],[1,1,0,0],[1,0,0,0]],
          arb: [[1,0,1,1],[1,1,0,1],[0,1,1,0],[1,1,1,0],[0,1,0,1]],
        };
        function draw() {
          const g = GRIDS[pat];
          box.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:260px;margin:0 auto;">
              ${["X1","X2","X3","Y"].map(h=>`<div style="text-align:center;font-size:11px;font-family:var(--font-mono);color:var(--text-subtle);font-weight:700;">${h}</div>`).join("")}
              ${g.flat().map(v=>`<div style="height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;font-family:var(--font-mono);background:${v?"#EDF2FF":"#FFF5F5"};color:${v?"#3B5BDB":"#E03131"};border:1px solid ${v?"#C5D0FA":"#FFC9C9"};">${v?t("Obs","有值"):"NA"}</div>`).join("")}
            </div>
          `;
        }
        const bs = [b1, b2, b3], ks = ["uni", "mono", "arb"];
        bs.forEach((b, i) => b.onclick = () => { pat = ks[i]; bs.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        draw();
        extraHost.insertAdjacentHTML("beforeend", `<div style='font-weight:700;margin-top:10px;'>${t("All possible patterns for P = 2 and P = 3 (1 = observed, 0 = missing)", "P = 2 和 P = 3 时所有可能的模式（1 = 观测到，0 = 缺失）")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>Pattern</th><th>X</th><th>Y</th></tr></thead><tbody><tr><td>1</td><td>1</td><td>1</td></tr><tr><td>2</td><td>1</td><td>0</td></tr><tr><td>3</td><td>0</td><td>1</td></tr><tr><td>4</td><td>0</td><td>0</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>模式</th><th>X</th><th>Y</th></tr></thead><tbody><tr><td>1</td><td>1</td><td>1</td></tr><tr><td>2</td><td>1</td><td>0</td></tr><tr><td>3</td><td>0</td><td>1</td></tr><tr><td>4</td><td>0</td><td>0</td></tr></tbody></table></div>")}
${t("<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>Pattern</th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody><tr><td>1</td><td>1</td><td>1</td><td>1</td></tr><tr><td>2</td><td>1</td><td>1</td><td>0</td></tr><tr><td>3</td><td>1</td><td>0</td><td>1</td></tr><tr><td>4</td><td>0</td><td>1</td><td>1</td></tr><tr><td>5</td><td>1</td><td>0</td><td>0</td></tr><tr><td>6</td><td>0</td><td>0</td><td>1</td></tr><tr><td>7</td><td>0</td><td>1</td><td>0</td></tr><tr><td>8</td><td>0</td><td>0</td><td>0</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>模式</th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody><tr><td>1</td><td>1</td><td>1</td><td>1</td></tr><tr><td>2</td><td>1</td><td>1</td><td>0</td></tr><tr><td>3</td><td>1</td><td>0</td><td>1</td></tr><tr><td>4</td><td>0</td><td>1</td><td>1</td></tr><tr><td>5</td><td>1</td><td>0</td><td>0</td></tr><tr><td>6</td><td>0</td><td>0</td><td>1</td></tr><tr><td>7</td><td>0</td><td>1</td><td>0</td></tr><tr><td>8</td><td>0</td><td>0</td><td>0</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("Count: 4 = 2² and 8 = 2³. Each extra variable doubles the number of possible patterns, because it can be observed or missing in combination with every pattern of the other variables.", "数一数：4 = 2²，8 = 2³。每多一个变量，可能的模式数就翻倍，因为这个变量可以观测到或缺失，并与其他变量的每一种模式组合。")}</div>`);
      },
    },
    {
      badge: t("Step 3 · Nonresponse Rates", "第 3 步 · 未应答率"),
      badgeTone: "teal",
      title: t("How much is missing? Five nonresponse rates with different denominators", "缺了多少？五种分母不同的未应答率"),
      body:
        t("After we know that some cells are empty, we ask how much usable data is left. One overall percentage cannot answer this, because the denominator can be the cells of one variable, the people from an earlier wave, the people who are complete, or the people who have both variables of a pair. The slides list five <strong>nonresponse rates</strong>.", "知道有些格子空着之后，我们要问还剩多少可用的数据。一个总的百分比回答不了这个问题，因为分母可以是某个变量的格子、上一波的人数、完整的人数，或者某一对变量都有值的人数。课件列出了五种<strong>未应答率 (nonresponse rates)</strong>。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Rate</th><th>Definition</th><th>What the slides say</th></tr></thead><tbody><tr><td><strong>Percent / proportion missing</strong></td><td>The proportion of cells that contain missing data.</td><td>A good early screening measure. It should be computed <strong>for each variable</strong>, not for the entire dataset.</td></tr><tr><td><strong>Attrition rate</strong></td><td>The proportion of participants that drop out of a study at each measurement occasion.</td><td>Used for longitudinal studies with several waves.</td></tr><tr><td><strong>Percent / proportion of complete cases</strong></td><td>The proportion of observations with no missing data.</td><td><strong>Often reported but nearly useless</strong> quantity.</td></tr><tr><td><strong>Covariance coverage</strong></td><td>The proportion of cases available to estimate a given pairwise relationship, such as a covariance between two variables.</td><td>It is very important to have adequate coverage for the parameters you want to estimate. Computed in Step 4.</td></tr><tr><td><strong>Fraction of missing information (FMI)</strong></td><td>The proportion of the sampling variability of a parameter estimate that is attributable to the missing data.</td><td>Associated with an <strong>estimated parameter</strong> (e.g., a mean or variance), not with an incomplete variable. It shows how much the missing data and their treatment influenced the estimates. It is the <strong>most important diagnostic</strong> for missing data problems, and it can only be computed <strong>after</strong> treating the missing data.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>指标</th><th>定义</th><th>课件的说明</th></tr></thead><tbody><tr><td><strong>缺失百分比／比例</strong></td><td>含有缺失数据的格子所占的比例。</td><td>一个很好的早期筛查指标。应当<strong>对每个变量分别</strong>计算，而不是对整个数据集计算。</td></tr><tr><td><strong>流失率 (Attrition rate)</strong></td><td>在每个测量时点退出研究的参与者所占的比例。</td><td>用于有多个波次的纵向研究。</td></tr><tr><td><strong>完整个案百分比／比例</strong></td><td>没有任何缺失数据的观测所占的比例。</td><td><strong>经常被报告，但几乎没有用处</strong>的量。</td></tr><tr><td><strong>协方差覆盖率 (Covariance coverage)</strong></td><td>可用于估计某个两两关系（例如两个变量之间的协方差）的个案所占的比例。</td><td>对于你想估计的参数，有足够的覆盖率非常重要。第 4 步会计算它。</td></tr><tr><td><strong>缺失信息比例 (FMI)</strong></td><td>某个参数估计的抽样变异中，由缺失数据造成的那一部分所占的比例。</td><td>它属于某个<strong>估计出的参数</strong>（例如均值或方差），而不属于某个不完整的变量。它显示缺失数据及其处理方式对估计的影响有多大。它是缺失数据问题<strong>最重要的诊断量</strong>，而且只能在处理缺失数据<strong>之后</strong>计算。</td></tr></tbody></table></div>")}`;
        extraHost.innerHTML = `<div style='font-weight:700;'>${t("Worked example: percent missing per variable (lab data bfiOE, 564 rows)", "算例：每个变量的缺失百分比（实验数据 bfiOE，564 行）")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Step</th><th>Calculation</th><th>Result</th></tr></thead><tbody><tr><td>O1: missing values</td><td>count of empty cells in O1</td><td>22</td></tr><tr><td>Proportion missing</td><td>22 / 564</td><td>0.039007</td></tr><tr><td>Percentage missing</td><td>0.039007 × 100</td><td><strong>3.9%</strong></td></tr><tr><td>E1: observed values</td><td>564 − 23 missing</td><td><strong>541</strong></td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>步骤</th><th>计算</th><th>结果</th></tr></thead><tbody><tr><td>O1：缺失值个数</td><td>O1 中空格的个数</td><td>22</td></tr><tr><td>缺失比例</td><td>22 / 564</td><td>0.039007</td></tr><tr><td>缺失百分比</td><td>0.039007 × 100</td><td><strong>3.9%</strong></td></tr><tr><td>E1：观测值个数</td><td>564 − 23 个缺失</td><td><strong>541</strong></td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("In R, <code>colMeans(is.na(data)) * 100</code> gives the percentage missing for each variable, and <code>colSums(!is.na(data))</code> gives the number of observed values. Because R treats TRUE as 1 and FALSE as 0, the mean of <code>is.na()</code> is exactly the proportion missing.", "在 R 中，<code>colMeans(is.na(data)) * 100</code> 给出每个变量的缺失百分比，<code>colSums(!is.na(data))</code> 给出观测值的个数。因为 R 把 TRUE 当作 1、FALSE 当作 0，所以 <code>is.na()</code> 的均值正好就是缺失比例。")}</div>
<div style='font-weight:700;margin-top:10px;'>${t("Worked example: attrition rate", "算例：流失率")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>Wave</th><th>Participants still in the study</th><th>Dropped out since the previous wave</th><th>Attrition rate</th></tr></thead><tbody><tr><td>1</td><td>100</td><td>—</td><td>—</td></tr><tr><td>2</td><td>85</td><td>100 − 85 = 15</td><td>15 / 100 = <strong>15%</strong></td></tr><tr><td>3</td><td>70</td><td>85 − 70 = 15</td><td>15 / 85 ≈ <strong>17.6%</strong></td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>波次</th><th>仍在研究中的人数</th><th>与上一波相比退出的人数</th><th>流失率</th></tr></thead><tbody><tr><td>1</td><td>100</td><td>—</td><td>—</td></tr><tr><td>2</td><td>85</td><td>100 − 85 = 15</td><td>15 / 100 = <strong>15%</strong></td></tr><tr><td>3</td><td>70</td><td>85 − 70 = 15</td><td>15 / 85 ≈ <strong>17.6%</strong></td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("The denominator is the number of participants who were still in the study at the <strong>previous</strong> wave. So wave 3 uses 85, not the original 100.", "分母是<strong>上一</strong>波仍在研究中的人数。所以第 3 波用 85，而不是最初的 100。")}</div>
<div style='font-weight:700;margin-top:10px;'>${t("Why the proportion of complete cases is nearly useless", "为什么完整个案比例几乎没有用处")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("Suppose 5 variables each have 10% missing. If the missing cells are spread independently, the chance that one person is complete on all 5 is 0.9 × 0.9 × 0.9 × 0.9 × 0.9 = <strong>0.59049 ≈ 59%</strong>. If the same 10 of 100 people are missing on all 5 variables and everyone else is complete, each variable is still 10% missing, but <strong>90%</strong> of people are complete. The same per-variable missing rate can give very different complete-case proportions, and the complete-case proportion says nothing about the pairs of variables you actually use. That is why covariance coverage is more informative.", "假设 5 个变量各有 10% 缺失。如果缺失格子相互独立地分散，一个人在 5 个变量上都完整的概率是 0.9 × 0.9 × 0.9 × 0.9 × 0.9 = <strong>0.59049 ≈ 59%</strong>。如果 100 人中同样的 10 人在 5 个变量上都缺失、其余人都完整，那么每个变量仍然缺失 10%，但有 <strong>90%</strong> 的人是完整的。相同的单变量缺失率可以给出差别很大的完整个案比例，而且完整个案比例不能说明你实际使用的变量对的情况。所以协方差覆盖率更有信息量。")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("<strong>FMI illustration:</strong> if one quarter of the sampling variability of an estimated mean comes from the missing data, its FMI is 0.25. A variable that is almost never missing can have an FMI close to 0 for its mean. FMI is explained further with multiple imputation in Chapter 4.", "<strong>FMI 示意：</strong>如果某个估计均值的抽样变异中有四分之一来自缺失数据，它的 FMI 就是 0.25。几乎不缺失的变量，其均值的 FMI 可以接近 0。第 4 章会结合多重插补进一步讲解 FMI。")}</div>`;
      },
    },
    {
      badge: t("Step 4 · Covariance Coverage", "第 4 步 · 协方差覆盖率"),
      badgeTone: "teal",
      title: t("Covariance Coverage: how often are two variables both observed?", "协方差覆盖率 (Covariance Coverage)：这一对变量同时有值占几成？"),
      body:
        t("<strong>Covariance Coverage</strong> asks: for a given pair of variables (say <strong>X and Z</strong>), what percentage of rows have <strong>both columns observed</strong>? In the 4-row table below, only rows 1 and 3 have both X and Z present → <strong>2 / 4 = 50%</strong>!", "期末综合测验有原题让你算百分比！<strong>Covariance Coverage</strong> 问的是：对于任意一对变量（比如 <strong>X 和 Z</strong>），<strong>两列同时都不缺</strong>的行数占总行数的百分之几？看下表共 4 人，只有第 1、3 行 X 和 Z 同时有值 → <strong>2 / 4 = 50%</strong>！"),
      mount({ stageHost, extraHost }) {
        stageHost.innerHTML = `
          <table style="width:100%;border-collapse:collapse;font-size:13px;font-family:var(--font-mono);text-align:center;">
            <thead><tr style="border-bottom:1.5px solid var(--border);color:var(--text-subtle);">
              ${t(`<th style="padding:5px;">Row</th><th style="padding:5px;">X</th><th style="padding:5px;">Y</th><th style="padding:5px;">Z</th><th style="padding:5px;">Both X & Z observed?</th>`, `<th style="padding:5px;">行</th><th style="padding:5px;">X</th><th style="padding:5px;">Y</th><th style="padding:5px;">Z</th><th style="padding:5px;">X 与 Z 同时有值？</th>`)}
            </tr></thead>
            <tbody>
              <tr style="background:#E6FCF5;"><td style="padding:5px;">1</td><td>12</td><td>5</td><td>8</td><td style="color:#087F5B;font-weight:700;">${t("Yes ✓", "是 ✓")}</td></tr>
              <tr><td style="padding:5px;">2</td><td>15</td><td>7</td><td style="color:#E03131;font-weight:700;">.</td><td style="color:#E03131;">${t("No", "否")}</td></tr>
              <tr style="background:#E6FCF5;"><td style="padding:5px;">3</td><td>9</td><td style="color:#E03131;font-weight:700;">.</td><td>6</td><td style="color:#087F5B;font-weight:700;">${t("Yes ✓", "是 ✓")}</td></tr>
              <tr><td style="padding:5px;">4</td><td style="color:#E03131;font-weight:700;">.</td><td>4</td><td>11</td><td style="color:#E03131;">${t("No", "否")}</td></tr>
            </tbody>
          </table>
          <div class="formula-box" style="margin-top:8px;font-size:12.5px;">Covariance Coverage(X, Z) = 2 / 4 = <strong>50%</strong>${t(" (regardless of whether Y is missing!)", "（不管 Y 缺不缺！）")}</div>
        `;
        stageHost.insertAdjacentHTML("beforeend", `<div style='font-weight:700;margin-top:10px;'>${t("The slide example: 10 people, grouped by pattern", "课件例子：10 人，按模式分组")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>People</th><th>W</th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody><tr><td>5</td><td>w</td><td>x</td><td>y</td><td><span style='color:#E03131'>.</span></td></tr><tr><td>5</td><td>w</td><td><span style='color:#E03131'>.</span></td><td>y</td><td>z</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl'><thead><tr><th>人数</th><th>W</th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody><tr><td>5</td><td>w</td><td>x</td><td>y</td><td><span style='color:#E03131'>.</span></td></tr><tr><td>5</td><td>w</td><td><span style='color:#E03131'>.</span></td><td>y</td><td>z</td></tr></tbody></table></div>")}
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Pair</th><th>Who counts</th><th>Coverage</th></tr></thead><tbody><tr><td>cov(X, Y)</td><td>Group 1 has both X and Y; group 2 is missing X, so none of its 5 count</td><td>5 / 10 = <strong>50%</strong></td></tr><tr><td>cov(W, Y)</td><td>Both groups have W and Y</td><td>10 / 10 = <strong>100%</strong></td></tr><tr><td>cov(X, Z)</td><td>Group 1 is missing Z and group 2 is missing X, so nobody has both</td><td>0 / 10 = <strong>0%</strong></td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>变量对</th><th>哪些人算进去</th><th>覆盖率</th></tr></thead><tbody><tr><td>cov(X, Y)</td><td>第 1 组 X、Y 都有；第 2 组缺 X，所以这 5 人都不算</td><td>5 / 10 = <strong>50%</strong></td></tr><tr><td>cov(W, Y)</td><td>两组的 W 和 Y 都有</td><td>10 / 10 = <strong>100%</strong></td></tr><tr><td>cov(X, Z)</td><td>第 1 组缺 Z，第 2 组缺 X，没有人两者都有</td><td>0 / 10 = <strong>0%</strong></td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Reading the coverage matrix (lab):</strong> <code>md.pairs(data)$rr / nrow(data)</code> gives a matrix of coverages. The diagonal compares each variable with itself, so it is the proportion observed for that variable. The matrix is symmetric, so count each pair of different variables only once: look only below (or only above) the diagonal. Quiz 2 asks how many covariance coverages are below 0.75; count <strong>pairs</strong>, even if two pairs happen to have the same coverage value.", "<strong>读覆盖率矩阵（实验）：</strong><code>md.pairs(data)$rr / nrow(data)</code> 给出覆盖率矩阵。对角线是每个变量与自己比较，所以是该变量的观测比例。矩阵是对称的，所以每一对不同的变量只数一次：只看对角线下方（或只看上方）。Quiz 2 问有多少个协方差覆盖率小于 0.75；要数的是<strong>变量对</strong>，即使两对恰好有相同的覆盖率也要分别计数。")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("In <code>md.pairs()</code>, <code>$rr</code> counts cases where both variables are observed (r = response). The other three matrices are <code>$rm</code>, <code>$mr</code> and <code>$mm</code> (m = missing).", "在 <code>md.pairs()</code> 中，<code>$rr</code> 数的是两个变量都观测到的个案（r = response，应答）。另外三个矩阵是 <code>$rm</code>、<code>$mr</code> 和 <code>$mm</code>（m = missing，缺失）。")}</div>`);
      },
    },
    {
      badge: t("Step 5 · Reading md.pattern()", "第 5 步 · 读懂 md.pattern()"),
      badgeTone: "teal",
      title: t("Reading R's mice::md.pattern(): which number is complete cases?", "看懂 R 的 mice::md.pattern() 矩阵：哪个数是完整样本数？"),
      body:
        t("For large datasets, R summarizes missing patterns with <code>md.pattern(data)</code>. Below is an <strong>R output example</strong>. It is a <strong>summary table</strong>: each row is one <strong>missing pattern</strong>, not one person. Inside the matrix, <strong>1 = observed, 0 = missing</strong>; the <strong>left column</strong> counts how many people have that pattern, so adding the whole left column gives the total: <strong>N = 420+38+22+4 = 484</strong>; the <strong>right column</strong> counts missing columns. So the left count on the <strong>all-1s top row</strong> is the number of <strong>Complete Cases</strong>!", "刚才用手算了 4 人的两两覆盖率；真实数据动辄几百上千人，R 会用 <code>md.pattern(data)</code> 帮我们汇总。下面是一份 <strong>R 软件输出示例</strong>。它是一张<strong>汇总表</strong>：每一行不是一个人，而是一种<strong>缺失模式</strong>。中间的 <strong>1 = 有值、0 = 缺失</strong>；<strong>最左列</strong>是有多少人属于这种模式，所以把最左列全部加起来就是总人数：<strong>N = 420+38+22+4 = 484 人</strong>；<strong>最右列</strong>是该组合缺了几列。所以<strong>第一行全是 1（最右为 0）</strong>对应的最左数字，就是<strong>完整样本数 (Complete Cases)</strong>！"),
      mount({ stageHost, extraHost }) {
        stageHost.innerHTML = `
          <div class="r-output">
            <div class="r-dim">&gt; mice::md.pattern(data)</div>
            <table>
              ${t("<thead><tr><th>Count</th><th>A1</th><th>C1</th><th>N1</th><th>E1</th><th># Missing</th></tr></thead>", "<thead><tr><th>人数(左)</th><th>A1</th><th>C1</th><th>N1</th><th>E1</th><th>缺几列(右)</th></tr></thead>")}
              <tbody>
                <tr style="background:rgba(12,166,120,0.22);"><td style="color:#63E6BE;font-weight:700;">420</td><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td></tr>
                <tr><td>38</td><td>1</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
                <tr><td>22</td><td>1</td><td>1</td><td>0</td><td>1</td><td>1</td></tr>
                <tr><td>4</td><td>1</td><td>1</td><td>0</td><td>0</td><td>2</td></tr>
              </tbody>
            </table>
            <div style="margin-top:6px;color:#63E6BE;">${t("→ Top row is all 1s, so <strong>420</strong> on the left is the number of complete cases!", "→ 第一行全为 1，最左列 <strong>420</strong> 就是完整无缺失的样本人数！")}</div>
          </div>
        `;
        stageHost.insertAdjacentHTML("beforeend", `<div style='font-weight:700;margin-top:10px;'>${t("Small example: 15 people, 3 variables", "小例子：15 人、3 个变量")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("People 1–10 answered everything, people 11–13 are missing only C, and people 14–15 are missing A and C. The 15 rows have only 3 different patterns.", "第 1–10 人全部作答，第 11–13 人只缺 C，第 14–15 人缺 A 和 C。这 15 行只有 3 种不同的模式。")}</div>
<div class='r-output'><table>${t("<thead><tr><th>Count (left)</th><th>A</th><th>B</th><th>C</th><th># Missing (right)</th></tr></thead>", "<thead><tr><th>人数（左）</th><th>A</th><th>B</th><th>C</th><th>缺几个变量（右）</th></tr></thead>")}<tbody><tr style='background:rgba(12,166,120,0.22);'><td>10</td><td>1</td><td>1</td><td>1</td><td>0</td></tr><tr><td>3</td><td>1</td><td>1</td><td>0</td><td>1</td></tr><tr><td>2</td><td>0</td><td>1</td><td>0</td><td>2</td></tr><tr style='border-top:1.5px solid #8B949E;'><td></td><td>2</td><td>0</td><td>5</td><td>7</td></tr></tbody></table></div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Place in the output</th><th>What it shows</th><th>In this example</th></tr></thead><tbody><tr><td>Middle: 1 or 0</td><td>Which variables are observed (1) or missing (0) in this pattern.</td><td>The third row 0 1 0 means A and C are missing.</td></tr><tr><td>Left column (row names)</td><td>How many people have this pattern.</td><td>10, 3, 2; they add up to 10 + 3 + 2 = <strong>15</strong> = total sample size.</td></tr><tr><td>Right column</td><td>How many variables are missing in this pattern.</td><td>0, 1, 2</td></tr><tr><td>Last row</td><td>How many values each variable is missing in the whole data set.</td><td>A: 2; B: 0; C: 3 + 2 = 5</td></tr><tr><td>Bottom-right corner</td><td>Total number of missing cells in the whole table.</td><td>2 + 0 + 5 = 7, and also 10×0 + 3×1 + 2×2 = 7</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>输出中的位置</th><th>它表示什么</th><th>本例中</th></tr></thead><tbody><tr><td>中间：1 或 0</td><td>这种模式中哪些变量观测到（1）或缺失（0）。</td><td>第三行 0 1 0 表示 A 和 C 缺失。</td></tr><tr><td>最左列（行名）</td><td>有多少人属于这种模式。</td><td>10、3、2；加起来 10 + 3 + 2 = <strong>15</strong> = 总样本量。</td></tr><tr><td>最右列</td><td>这种模式缺失几个变量。</td><td>0、1、2</td></tr><tr><td>最后一行</td><td>每个变量在整个数据集中缺失多少个值。</td><td>A：2；B：0；C：3 + 2 = 5</td></tr><tr><td>右下角</td><td>整张表中缺失格子的总数。</td><td>2 + 0 + 5 = 7，也可以算 10×0 + 3×1 + 2×2 = 7</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Lab questions:</strong> the <strong>last row is a total, not a pattern</strong>, so the number of distinct patterns is the number of rows minus 1. To count patterns with only one missing value, count the rows whose right column equals 1 (Quiz 2 answer: 10). To count the observations affected by those patterns, add their left-column counts. Do not mix up patterns (rows) with people (left counts).", "<strong>实验题：</strong><strong>最后一行是合计，不是一种模式</strong>，所以不同模式的个数 = 行数 − 1。要数只缺一个值的模式，就数最右列等于 1 的行（Quiz 2 答案：10）。要数这些模式涉及多少个观测，就把它们最左列的人数加起来。不要把模式（行）和人（左边的人数）混在一起。")}</div>`);
      },
    },
    {
      badge: t("Step 6 · Three Mechanisms", "第 6 步 · 核心三大机制"),
      badgeTone: "coral",
      title: t("Why are values missing? MCAR, MAR, and MNAR", "为什么会缺失？一眼看透 MCAR / MAR / MNAR"),
      body:
        t("Toggle the three mechanisms below and watch who turns <span class='term-pill coral'>NA</span> in the Income column. The key question is always: <strong>what does the probability of missingness depend on?</strong> (Tap “Peek” to verify!)", "切换下面三种机制，观察「收入 (Income)」列哪些人变成了 <span class='term-pill coral'>NA</span>！考试核心就问一句话：<strong>缺失的概率到底取决于谁？</strong>（点「偷看真实值」验证！）"),
      mount({ stageHost, extraHost }) {
        let mech = "mcar";
        let peek = false;
        const tbl = el("div");
        const desc = el("div", { className: "feedback-box ok", style: "margin-top:8px;" });
        stageHost.appendChild(tbl);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:6px;" });
        const b1 = el("button", { className: "toggle-btn active", text: "MCAR" });
        const b2 = el("button", { className: "toggle-btn", text: "MAR" });
        const b3 = el("button", { className: "toggle-btn", text: "MNAR" });
        toggle.appendChild(b1); toggle.appendChild(b2); toggle.appendChild(b3);
        const btnPeek = el("button", { className: "btn btn-secondary btn-sm", text: t("Peek at hidden true incomes", "偷看被藏起来的真实收入"), style: "width:100%; margin-top:8px;" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(btnPeek);
        extraHost.appendChild(desc);

        const DESC = {
          mcar: t("<strong>MCAR (Missing Completely At Random)</strong>: missingness is pure chance (e.g., coffee spilled on surveys), unrelated to Age or Income.", "<strong>MCAR (Missing Completely At Random)</strong>：缺失纯属随机（如问卷被泼咖啡），跟年龄、跟本人收入高低都<strong>完全无关</strong>。"),
          mar: t("<strong>MAR (Missing At Random)</strong>: missingness depends on <strong>other observed variables</strong> (people over 50 skip more often, but within the same age group high and low earners skip at the same rate). Note: despite its name, MAR is <strong>not</strong> pure random!", "<strong>MAR (Missing At Random)</strong>：缺失概率取决于<strong>已观测到的其他变量</strong>（50 岁以上更不爱填，但同龄人里高薪低薪漏填率相同）。注意：MAR 名字带 Random 但<strong>不是纯随机</strong>！"),
          mnar: t("<strong>MNAR (Missing Not At Random)</strong>: missingness depends on the <strong>unobserved missing value itself</strong>—for example, high earners themselves refuse to report income!", "<strong>MNAR (Missing Not At Random)</strong>：缺失概率取决于<strong>缺失值本身（未观测到的值）</strong>——比如收入越高的人自己越不愿报收入！"),
        };

        function draw() {
          tbl.innerHTML = `
            <table style="width:100%;border-collapse:collapse;font-size:13px;font-family:var(--font-mono);">
              <thead><tr style="border-bottom:1px solid var(--border);color:var(--text-subtle);">
                ${t(`<th style="text-align:left;padding:5px;">Person</th><th style="text-align:right;padding:5px;">Age (Observed)</th><th style="text-align:right;padding:5px;">Monthly Income (€)</th>`, `<th style="text-align:left;padding:5px;">受访者</th><th style="text-align:right;padding:5px;">年龄 (已观测)</th><th style="text-align:right;padding:5px;">月收入 (€)</th>`)}
              </tr></thead>
              <tbody>
                ${ROWS.map(r => {
                  const isNa = r[mech];
                  const cell = isNa
                    ? (peek ? `<span style="color:#E03131;font-weight:700;">${t(`NA (true €${r.inc})`, `NA (实为 €${r.inc})`)}</span>` : `<span style="background:#FFF5F5;color:#E03131;padding:2px 8px;border-radius:6px;font-weight:700;">NA</span>`)
                    : `€${r.inc}`;
                  return `<tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:5px;">${r.id}</td><td style="text-align:right;padding:5px;">${r.age}${t(" yrs", " 岁")}</td><td style="text-align:right;padding:5px;">${cell}</td></tr>`;
                }).join("")}
              </tbody>
            </table>
          `;
          desc.innerHTML = DESC[mech];
          btnPeek.textContent = peek ? t("Hide true values again", "重新遮住 NA 值") : t("Peek at hidden true incomes", "偷看被藏起来的真实收入");
        }
        const bs = [b1, b2, b3], ks = ["mcar", "mar", "mnar"];
        bs.forEach((b, i) => b.onclick = () => { mech = ks[i]; bs.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        btnPeek.onclick = () => { peek = !peek; draw(); };
        draw();
        extraHost.insertAdjacentHTML("beforeend", `<div style='font-weight:700;margin-top:10px;'>${t("The three mechanisms in probability notation", "用概率记号表示的三种机制")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Mechanism</th><th>Formula</th><th>How to read it</th></tr></thead><tbody><tr><td><strong>MCAR</strong><br/>Missing Completely at Random</td><td>P(R | Ymis, Yobs) = P(R)</td><td>The probability of nonresponse does not depend on the observed or the missing data.</td></tr><tr><td><strong>MAR</strong><br/>Missing at Random</td><td>P(R | Ymis, Yobs) = P(R | Yobs)</td><td>The probability of nonresponse depends only on the observed part of the data, so missingness is predictable from other variables in the data set.</td></tr><tr><td><strong>MNAR</strong><br/>Missing Not at Random</td><td>P(R | Ymis, Yobs) ≠ P(R | Yobs)</td><td>We cannot exclude any part on the left-hand side: even after using the observed data, missingness still depends on the missing values.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>机制</th><th>公式</th><th>怎样读</th></tr></thead><tbody><tr><td><strong>MCAR</strong><br/>完全随机缺失</td><td>P(R | Ymis, Yobs) = P(R)</td><td>未应答的概率不依赖于已观测的数据，也不依赖于缺失的数据。</td></tr><tr><td><strong>MAR</strong><br/>随机缺失</td><td>P(R | Ymis, Yobs) = P(R | Yobs)</td><td>未应答的概率只依赖于数据的已观测部分，所以缺失可以由数据集中的其他变量预测。</td></tr><tr><td><strong>MNAR</strong><br/>非随机缺失</td><td>P(R | Ymis, Yobs) ≠ P(R | Yobs)</td><td>左边不能去掉任何部分：即使利用了已观测数据，缺失仍然依赖于缺失的值。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("The vertical bar “|” means “given”. The recap says you do not need to remember the statements if you do not find them helpful, but you <strong>do have to remember the meaning</strong> of the three mechanisms. MCAR is a special case of MAR: if missingness depends on nothing, it also does not depend on the missing values once the observed data are fixed.", "竖线“|”读作“在……条件下”。复盘课说，如果这些式子对你没有帮助，不必记住它们，但<strong>必须记住</strong>三种机制的含义。MCAR 是 MAR 的特例：如果缺失与任何东西都无关，那么在固定已观测数据之后，它也不会依赖于缺失的值。")}</div>
<div style='font-weight:700;margin-top:10px;'>${t("Examples from the recap lecture", "复盘课中的例子")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Example</th><th>Mechanism</th><th>Why</th></tr></thead><tbody><tr><td>The weighting scale ran out of batteries.</td><td><strong>MCAR</strong></td><td>The battery failure has nothing to do with anyone’s weight or other variables.</td></tr><tr><td>Older people are more likely to skip a question than younger people, and age is available in the dataset.</td><td><strong>MAR</strong></td><td>Missingness depends on age, and age is observed.</td></tr><tr><td>Older people are more likely to skip a question, but age is NOT available (or is ignored in the multiple imputation).</td><td><strong>MNAR</strong></td><td>The variable that explains the missingness is not available, so the observed data cannot account for it.</td></tr><tr><td>The probability of not indicating age depends on age itself (older people may feel less comfortable indicating their age).</td><td><strong>MNAR</strong></td><td>Missingness depends on the missing value itself.</td></tr><tr><td>Companies are less likely to report their financial performance if they are experiencing financial difficulties.</td><td><strong>MNAR</strong></td><td>The missing financial performance is related to the level of performance itself.</td></tr><tr><td>App survey: users with very high satisfaction ratings (9 or 10) are more likely to skip the frequency-of-use question, and satisfaction is recorded.</td><td><strong>MAR</strong></td><td>The reason for missingness is known, and that variable (satisfaction) is available in the data.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>例子</th><th>机制</th><th>为什么</th></tr></thead><tbody><tr><td>体重秤的电池没电了。</td><td><strong>MCAR</strong></td><td>电池没电与任何人的体重或其他变量都无关。</td></tr><tr><td>年纪大的人比年轻的人更可能跳过某道题，而且数据集中有年龄。</td><td><strong>MAR</strong></td><td>缺失依赖于年龄，而年龄是观测到的。</td></tr><tr><td>年纪大的人更可能跳过某道题，但年龄不在数据中（或者在多重插补时被忽略了）。</td><td><strong>MNAR</strong></td><td>能解释缺失的变量不可用，所以已观测数据无法解释它。</td></tr><tr><td>不填写年龄的概率取决于年龄本身（年纪大的人可能不太愿意填写年龄）。</td><td><strong>MNAR</strong></td><td>缺失依赖于缺失值本身。</td></tr><tr><td>公司遇到财务困难时，不太愿意报告自己的财务表现。</td><td><strong>MNAR</strong></td><td>缺失的财务表现与表现水平本身有关。</td></tr><tr><td>应用调查：满意度评分很高（9 或 10）的用户更可能跳过使用频率题，而满意度有记录。</td><td><strong>MAR</strong></td><td>缺失的原因已知，而且这个变量（满意度）在数据中可用。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Key comparison:</strong> in the financial example, missingness depends on the missing value itself, so it is MNAR. In the app example, missingness depends on <em>another</em> variable that is observed, so it is MAR. Also, the same age-related skipping is MAR when age is in the data and MNAR when age is not available or is ignored.", "<strong>关键对比：</strong>财务例子中，缺失依赖于缺失值本身，所以是 MNAR。应用例子中，缺失依赖于<strong>另一个</strong>已观测的变量，所以是 MAR。另外，同样是与年龄有关的跳过，年龄在数据中时是 MAR，年龄不可用或被忽略时是 MNAR。")}</div>`);
      },
    },
    {
      badge: t("Step 7 · Which Mechanism Do We Have?", "第 7 步 · 我们面对的是哪种机制？"),
      badgeTone: "coral",
      title: t("Why we cannot know the missing-data mechanism from the data", "为什么无法从数据中知道缺失机制"),
      body:
        t("A common approach is to use <strong>logistic regression</strong> to predict the binary nonresponse indicator (missing = 1, observed = 0) from the observed variables. Two popular conclusions from this are <strong>misconceptions</strong>.", "一种常见做法是用<strong>逻辑回归 (logistic regression)</strong>，从已观测变量预测二值的未应答指标（缺失 = 1，观测到 = 0）。从中得出的两个流行结论都是<strong>误解</strong>。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Result of the logistic regression</th><th>Misconception</th><th>Reality</th></tr></thead><tbody><tr><td>Some predictors are significant</td><td>“The data are MAR.”</td><td>This <strong>rules out MCAR</strong>, but does <strong>not confirm MAR</strong>, because you cannot be sure that all relevant predictors of nonresponse have been measured.</td></tr><tr><td>No predictor is significant</td><td>“The data are MCAR.”</td><td>This <strong>only rules out MAR</strong>, and leaves ambiguity between <strong>MCAR and MNAR</strong>.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>逻辑回归的结果</th><th>误解</th><th>实际情况</th></tr></thead><tbody><tr><td>有些预测变量显著</td><td>“数据是 MAR。”</td><td>这<strong>排除了 MCAR</strong>，但<strong>不能证实 MAR</strong>，因为你无法确定所有与未应答有关的预测变量都已被测量。</td></tr><tr><td>没有预测变量显著</td><td>“数据是 MCAR。”</td><td>这<strong>只能排除 MAR</strong>，在 <strong>MCAR 与 MNAR</strong> 之间仍有歧义。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("The reason is that MAR and MNAR differ in whether missingness depends on the <strong>unobserved</strong> values, and those values are exactly the ones we do not have. So no test on the observed data can settle it. The pattern table only shows <em>where</em> data are missing, not <em>why</em>.", "原因是 MAR 与 MNAR 的区别在于缺失是否依赖于<strong>未观测</strong>的值，而这些值恰恰是我们没有的。所以对已观测数据做任何检验都无法确定。模式表只显示数据<strong>在哪里</strong>缺失，不显示<strong>为什么</strong>缺失。")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Conclusion of the recap:</strong> → Always use multiple imputation (it doesn’t hurt if you have MCAR or MNAR). Also, putting a variable into the imputation model does not change the true mechanism; if a relevant variable is ignored, the situation can become MNAR.", "<strong>复盘课的结论：</strong>→ 总是使用多重插补（即使是 MCAR 或 MNAR，它也不会有害）。另外，把某个变量放进插补模型并不会改变真实的机制；如果忽略了相关变量，情况可能变成 MNAR。")}</div>`;
      },
    },
    {
      badge: t("Step 8 · Quick Check", "第 8 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: MAR or MNAR?", "关键辨析：这是 MAR 还是 MNAR？"),
      body:
        t("In a mental health survey, <strong>people with more severe depression are more likely to skip the depression item itself</strong> (with no other variable explaining why). Which mechanism is this?", "一项心理健康问卷中，<strong>抑郁症状越严重的人越容易跳过「抑郁量表」这一题</strong>（而表里没有其他变量能解释这种漏填）。这属于哪种缺失机制？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("Cause of missingness = the unobserved depression score itself", "缺失原因 = 「抑郁量表本身得分太高（没被观测到）」")}</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. MCAR (Missing Completely At Random)", "A. MCAR（完全随机缺失）"),
              t("B. MAR (Missing At Random)", "B. MAR（随机缺失）"),
              t("C. <strong>MNAR (Missing Not At Random)</strong>: missingness depends directly on the unobserved depression score itself.", "C. <strong>MNAR（非随机缺失）</strong>：因为缺失的概率直接取决于未观测到的抑郁得分本身。"),
            ],
            correctIndex: 2,
            okText: t("<strong>Spot on!</strong> Depends on the missing value itself = <strong>MNAR</strong>; depends only on other observed variables = <strong>MAR</strong>; depends on nothing = <strong>MCAR</strong>.", "<strong>精准！</strong> 取决于「没填的那个值本身」= <strong>MNAR</strong>；只取决于「已观测到的其他列（如年龄/GPA）」= <strong>MAR</strong>；谁都不依赖 = <strong>MCAR</strong>。"),
            badText: t("Think again: people skip because their own unobserved depression score is high—the cause is the missing value itself!", "再想想：这里是因为「抑郁得分本身太高」才漏填，缺失原因藏在缺失值自己身上！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.2 & see missing-data traps", "完成 2.2，看缺失值处理陷阱"), onComplete });
}

