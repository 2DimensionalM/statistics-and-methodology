// Stage 2.2: Missing Data Definition & Notation, Patterns, Nonresponse Rates, Covariance Coverage, md.pattern(), MCAR/MAR/MNAR, Why the Mechanism Is Unknown
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW2Missing(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · What Is Missing Data?", "第 1 步 · 什么是缺失数据？"),
      title: t("Missing data: empty cells where a value should be", "缺失数据：本该有值却空着的格子"),
      body:
        t("Look at the Income column. Ana has an income, but her cell is empty: that empty cell is <strong>missing data</strong>. The true value exists; we just did not observe it. Tap a column to count its gaps.", "看收入这一列。Ana 有收入，但她的格子是空的：这个空格就是<strong>缺失数据</strong>。真实的值存在，只是我们没有观测到。点一列，数一数它的空格。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>Person</div><div class='h'>Age</div><div class='h'>Income</div><div class='h'>Hours</div><div class='c Ana' data-r='0' data-c='0'>Ana</div><div class='c' data-r='0' data-c='1'>34</div><div class='c na' data-r='0' data-c='2'>NA</div><div class='c' data-r='0' data-c='3'>38</div><div class='c Ben' data-r='1' data-c='0'>Ben</div><div class='c' data-r='1' data-c='1'>41</div><div class='c' data-r='1' data-c='2'>3100</div><div class='c' data-r='1' data-c='3'>40</div><div class='c Chen' data-r='2' data-c='0'>Chen</div><div class='c' data-r='2' data-c='1'>29</div><div class='c' data-r='2' data-c='2'>2400</div><div class='c na' data-r='2' data-c='3'>NA</div><div class='c Dina' data-r='3' data-c='0'>Dina</div><div class='c' data-r='3' data-c='1'>52</div><div class='c na' data-r='3' data-c='2'>NA</div><div class='c' data-r='3' data-c='3'>35</div><div class='c Emre' data-r='4' data-c='0'>Emre</div><div class='c' data-r='4' data-c='1'>46</div><div class='c' data-r='4' data-c='2'>5200</div><div class='c' data-r='4' data-c='3'>42</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>受访者</div><div class='h'>年龄</div><div class='h'>收入</div><div class='h'>工时</div><div class='c Ana' data-r='0' data-c='0'>Ana</div><div class='c' data-r='0' data-c='1'>34</div><div class='c na' data-r='0' data-c='2'>NA</div><div class='c' data-r='0' data-c='3'>38</div><div class='c Ben' data-r='1' data-c='0'>Ben</div><div class='c' data-r='1' data-c='1'>41</div><div class='c' data-r='1' data-c='2'>3100</div><div class='c' data-r='1' data-c='3'>40</div><div class='c Chen' data-r='2' data-c='0'>Chen</div><div class='c' data-r='2' data-c='1'>29</div><div class='c' data-r='2' data-c='2'>2400</div><div class='c na' data-r='2' data-c='3'>NA</div><div class='c Dina' data-r='3' data-c='0'>Dina</div><div class='c' data-r='3' data-c='1'>52</div><div class='c na' data-r='3' data-c='2'>NA</div><div class='c' data-r='3' data-c='3'>35</div><div class='c Emre' data-r='4' data-c='0'>Emre</div><div class='c' data-r='4' data-c='1'>46</div><div class='c' data-r='4' data-c='2'>5200</div><div class='c' data-r='4' data-c='3'>42</div></div>")}<div class='w3-cap'></div>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("Missing data = empty cells in a dataset <strong>where there should be observed values</strong>.", "缺失数据 = 数据集中<strong>本该有观测值</strong>、却空着的格子。")}</div>`;
        const cells = [...stageHost.querySelectorAll('.w3-grid .c')];
        const heads = [...stageHost.querySelectorAll('.w3-grid .h')];
        const cap = stageHost.querySelector('.w3-cap');
        const col = (j) => {
          const cc = cells.filter((c) => +c.dataset.c === j);
          cells.forEach((c) => c.classList.toggle('dim', j !== null && +c.dataset.c !== j));
          const m = cc.filter((c) => c.classList.contains('na')).length;
          cap.innerHTML = j === null ? t("Grey cells are empty.", "灰色格子是空的。") : '<strong>' + heads[j].textContent + '</strong>: ' + m + ' / ' + cc.length + ' ' + t("cells empty", "个格子是空的");
        };
        heads.forEach((h, j) => { h.style.cursor = 'pointer'; h.onclick = () => col(j); });
        cells.forEach((c) => c.onclick = () => col(+c.dataset.c));
        col(2);
      },
    },
    {
      badge: t("Step 2 · Empty ≠ Missing", "第 2 步 · 空着 ≠ 缺失"),
      badgeTone: "teal",
      title: t("Not every empty cell is a missing datum", "并不是每个空格都是缺失数据"),
      body:
        t("Sometimes a cell is empty because <strong>no value exists</strong> or the question does not apply. Nothing is missing there, because there is nothing to observe.", "有时空格是因为<strong>根本不存在这个值</strong>，或者这个问题不适用。那里没有缺失，因为本来就没有可观测的东西。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c1'><div class='w3-card info'><b>Firm profit after bankruptcy</b><span>The firm no longer exists, so there is no profit.</span></div><div class='w3-card info'><b>Work satisfaction if unemployed</b><span>No job, so no satisfaction with work.</span></div><div class='w3-card info'><b>After a gateway question</b><span>“Do you smoke?” = No, so the smoking follow-ups are skipped by design.</span></div></div>", "<div class='w3-cards c1'><div class='w3-card info'><b>公司破产后的利润</b><span>公司已不存在，所以没有利润。</span></div><div class='w3-card info'><b>失业者的工作满意度</b><span>没有工作，就没有对工作的满意度。</span></div><div class='w3-card info'><b>门槛题之后</b><span>“你吸烟吗？”= 否，后面的吸烟问题按设计跳过。</span></div></div>")}`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("Missing = a value <strong>should</strong> be there but was not observed. Empty because no value exists = <strong>not</strong> missing.", "缺失 = 那里<strong>应该</strong>有值，但没有观测到。因为不存在值而空着 = <strong>不</strong>算缺失。")}</div>`;
      },
    },
    {
      badge: t("Step 3 · Notation Y and R", "第 3 步 · 记号 Y 与 R"),
      badgeTone: "teal",
      title: t("The data table Y, its observed and missing parts, and the pattern matrix R", "数据表 Y、它的已观测与缺失部分，以及模式矩阵 R"),
      body:
        t("Tap a row. The left grid is <strong>Y</strong>; the right grid is <strong>R</strong>, which records for every cell whether it was observed.", "点一行。左边是 <strong>Y</strong>；右边是 <strong>R</strong>，它记录每个格子是否被观测到。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div style='display:grid;grid-template-columns:1fr 1fr;gap:10px;'><div><div class='w3-cap' style='margin:0 0 2px;'><strong>Y</strong></div>${t("<div class='w3-grid' style='grid-template-columns:repeat(2, minmax(0, 1fr))'><div class='h'>X</div><div class='h'>Y</div><div class='c miss' data-r='0' data-c='0'>–</div><div class='c' data-r='0' data-c='1'>y</div><div class='c miss' data-r='1' data-c='0'>–</div><div class='c na' data-r='1' data-c='1'>NA</div><div class='c na' data-r='2' data-c='0'>NA</div><div class='c' data-r='2' data-c='1'>y</div><div class='c na' data-r='3' data-c='0'>NA</div><div class='c na' data-r='3' data-c='1'>NA</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(2, minmax(0, 1fr))'><div class='h'>X</div><div class='h'>Y</div><div class='c miss' data-r='0' data-c='0'>–</div><div class='c' data-r='0' data-c='1'>y</div><div class='c miss' data-r='1' data-c='0'>–</div><div class='c na' data-r='1' data-c='1'>NA</div><div class='c na' data-r='2' data-c='0'>NA</div><div class='c' data-r='2' data-c='1'>y</div><div class='c na' data-r='3' data-c='0'>NA</div><div class='c na' data-r='3' data-c='1'>NA</div></div>")}</div><div><div class='w3-cap' style='margin:0 0 2px;'><strong>R</strong></div>${t("<div class='w3-grid' style='grid-template-columns:repeat(2, minmax(0, 1fr))'><div class='h'>X</div><div class='h'>Y</div><div class='c' data-r='0' data-c='0'>1</div><div class='c' data-r='0' data-c='1'>1</div><div class='c' data-r='1' data-c='0'>1</div><div class='c' data-r='1' data-c='1'>0</div><div class='c' data-r='2' data-c='0'>0</div><div class='c' data-r='2' data-c='1'>1</div><div class='c' data-r='3' data-c='0'>0</div><div class='c' data-r='3' data-c='1'>0</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(2, minmax(0, 1fr))'><div class='h'>X</div><div class='h'>Y</div><div class='c' data-r='0' data-c='0'>1</div><div class='c' data-r='0' data-c='1'>1</div><div class='c' data-r='1' data-c='0'>1</div><div class='c' data-r='1' data-c='1'>0</div><div class='c' data-r='2' data-c='0'>0</div><div class='c' data-r='2' data-c='1'>1</div><div class='c' data-r='3' data-c='0'>0</div><div class='c' data-r='3' data-c='1'>0</div></div>")}</div></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `${t("<div class='w3-cards c2'><div class='w3-card'><b>Y</b><span>The whole N × P data table (N rows, P variables), not only the outcome.</span></div><div class='w3-card'><b>Yobs</b><span>The part of Y we did observe.</span></div><div class='w3-card'><b>Ymis</b><span>The part that exists but was not observed.</span></div><div class='w3-card'><b>R</b><span>N × P matrix: 1 = observed, 0 = missing (in R).</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>Y</b><span>整张 N × P 数据表（N 行、P 个变量），不只是结果变量。</span></div><div class='w3-card'><b>Yobs</b><span>Y 中我们观测到的部分。</span></div><div class='w3-card'><b>Ymis</b><span>存在但没有被观测到的部分。</span></div><div class='w3-card'><b>R</b><span>N × P 矩阵：在 R 软件中 1 = 观测到，0 = 缺失。</span></div></div>")}`;
        const gs = [...stageHost.querySelectorAll('.w3-grid')];
        const det = stageHost.querySelector('.w3-detail');
        const INFO = [
          t("Row 1: X and Y are both observed, so R = (1, 1). Both values are in Yobs.", "第 1 行：X 和 Y 都观测到了，所以 R = (1, 1)。两个值都属于 Yobs。"),
          t("Row 2: X is observed, Y is missing, so R = (1, 0). X is in Yobs; the value behind Y’s dot is in Ymis.", "第 2 行：X 观测到，Y 缺失，所以 R = (1, 0)。X 属于 Yobs；Y 的点号背后的值属于 Ymis。"),
          t("Row 3: X is missing, Y is observed, so R = (0, 1). Y is in Yobs; X’s true value is in Ymis.", "第 3 行：X 缺失，Y 观测到，所以 R = (0, 1)。Y 属于 Yobs；X 的真实值属于 Ymis。"),
          t("Row 4: both are missing, so R = (0, 0). Both true values are in Ymis.", "第 4 行：两者都缺失，所以 R = (0, 0)。两个真实值都属于 Ymis。"),
        ];
        const pick = (i) => { gs.forEach((g) => [...g.querySelectorAll('.c')].forEach((c) => c.classList.toggle('sel', +c.dataset.r === i))); det.innerHTML = INFO[i]; };
        gs.forEach((g) => [...g.querySelectorAll('.c')].forEach((c) => { c.classList.add('tap'); c.onclick = () => pick(+c.dataset.r); }));
        pick(1);
      },
    },
    {
      badge: t("Step 4 · Missing Data Patterns", "第 4 步 · 缺失数据模式"),
      badgeTone: "teal",
      title: t("A pattern is one combination of observed and missing", "一种模式就是观测与缺失的一种组合"),
      body:
        t("Each variable is either observed (1) or missing (0). Move the slider to add variables and watch how many patterns are possible.", "每个变量要么观测到（1），要么缺失（0）。拖动滑块增加变量，看可能有多少种模式。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-grid w3-pats'></div><div class='w3-cap w3-cnt'></div>`;
        extraHost.innerHTML = `<div class='w3-line'><span>P =</span><input type='range' min='1' max='4' step='1' value='2' class='w3-p'><strong class='w3-pv'>2</strong></div><div class='recap-box' style='margin-top:8px;'>${t("A <strong>missing data pattern</strong> (response pattern) is a unique combination of observed and missing items. With P variables there are <strong>2<sup>P</sup></strong> possible patterns. Not every possible pattern has to appear in a dataset.", "一个<strong>缺失数据模式</strong>（应答模式）是观测与缺失项目的一种独特组合。有 P 个变量时，共有 <strong>2<sup>P</sup></strong> 种可能的模式。并不是每种可能的模式都会出现在数据中。")}</div>`;
        const box = stageHost.querySelector('.w3-pats');
        const cnt = stageHost.querySelector('.w3-cnt');
        const sl = extraHost.querySelector('.w3-p');
        const pv = extraHost.querySelector('.w3-pv');
        const draw = () => {
          const P = +sl.value; pv.textContent = P;
          const names = ['X', 'Y', 'Z', 'W'].slice(0, P);
          const total = Math.pow(2, P);
          box.style.gridTemplateColumns = '26px repeat(' + P + ', minmax(0, 1fr))';
          let h = '<div class="h"></div>' + names.map((n) => '<div class="h">' + n + '</div>').join('');
          for (let k = 0; k < total; k++) {
            h += '<div class="rl">' + (k + 1) + '</div>';
            for (let j = 0; j < P; j++) {
              const v = (k >> (P - 1 - j)) & 1 ? 0 : 1;
              h += '<div class="c' + (v ? '"' : ' na"') + '>' + v + '</div>';
            }
          }
          box.innerHTML = h;
          cnt.innerHTML = 'P = ' + P + ' → 2<sup>' + P + '</sup> = <strong>' + total + '</strong> ' + t("possible patterns", "种可能的模式");
        };
        sl.oninput = draw; draw();
      },
    },
    {
      badge: t("Step 5 · Pattern Shapes", "第 5 步 · 模式的形状"),
      badgeTone: "teal",
      title: t("Missing cells can form three shapes", "缺失的格子可以排成三种形状"),
      body:
        t("Switch the shape and look at where the grey cells are.", "切换形状，看灰色格子在哪里。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-grid w3-shape'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='uni'>${t("Univariate", "Univariate 单变量")}</button><button class='toggle-btn' data-k='mono'>${t("Monotone", "Monotone 单调")}</button><button class='toggle-btn' data-k='arb'>${t("Arbitrary", "Arbitrary 任意")}</button></div>`;
        const G = {
          uni: [[1,1,1,1],[1,1,1,1],[1,1,1,0],[1,1,1,0],[1,1,1,0]],
          mono: [[1,1,1,1],[1,1,1,0],[1,1,0,0],[1,1,0,0],[1,0,0,0]],
          arb: [[1,0,1,1],[1,1,0,1],[0,1,1,0],[1,1,1,0],[0,1,0,1]],
        };
        const D = {
          uni: t("<strong>Univariate:</strong> missing data occur on <strong>only one variable</strong>.", "<strong>单变量：</strong>缺失<strong>只出现在一个变量上</strong>。"),
          mono: t("<strong>Monotone:</strong> the observed cells can be arranged into a <strong>staircase</strong>. Moving through the data, the proportion of complete elements decreases in both rows and columns. Dropout in a longitudinal study is one example.", "<strong>单调：</strong>观测到的格子能排成<strong>阶梯</strong>。沿着数据集移动时，行和列中完整元素的比例都在下降。纵向研究中的退出就是一个例子。"),
          arb: t("<strong>Arbitrary:</strong> missing values are scattered throughout the data and <strong>cannot</strong> be arranged into a staircase.", "<strong>任意：</strong>缺失值散布在整个数据中，<strong>排不成</strong>阶梯。"),
        };
        const box = stageHost.querySelector('.w3-shape');
        const det = stageHost.querySelector('.w3-detail');
        const show = (k) => {
          box.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))';
          box.innerHTML = ['X1','X2','X3','Y'].map((n) => '<div class="h">' + n + '</div>').join('') + G[k].flat().map((v) => '<div class="c' + (v ? '"' : ' miss"') + '>' + (v ? '' : 'NA') + '</div>').join('');
          det.innerHTML = D[k];
        };
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); show(b.dataset.k); });
        show('uni');
      },
    },
    {
      badge: t("Step 6 · Nonresponse Rates", "第 6 步 · 未应答率"),
      badgeTone: "teal",
      title: t("How much is missing? It depends on what you count", "缺了多少？取决于你数的是什么"),
      body:
        t("One overall percentage cannot say how much usable data is left, because the denominator can change. There are five <strong>nonresponse rates</strong>. Tap one.", "一个总的百分比说不清还剩多少可用数据，因为分母可以不同。共有五种<strong>未应答率</strong>。点一个看看。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c2'><div class='w3-card btn'><b>Percent missing</b></div><div class='w3-card btn'><b>Attrition rate</b></div><div class='w3-card btn'><b>Complete cases</b></div><div class='w3-card btn'><b>Covariance coverage</b></div><div class='w3-card btn'><b>FMI</b></div></div>", "<div class='w3-cards c2'><div class='w3-card btn'><b>缺失百分比</b></div><div class='w3-card btn'><b>流失率</b></div><div class='w3-card btn'><b>完整个案</b></div><div class='w3-card btn'><b>协方差覆盖率</b></div><div class='w3-card btn'><b>FMI 缺失信息比例</b></div></div>")}<div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='formula-box' style='margin-top:8px;'>${t("The next steps compute the first four on small grids.", "接下来几步会在小格子上算出前四种。")}</div>`;
        const W = [
          t("The proportion of cells that contain missing data. A good early screening measure; compute it <strong>for each variable</strong>, not for the whole dataset.", "含有缺失数据的格子所占的比例。一个很好的早期筛查指标；要<strong>对每个变量分别</strong>计算，而不是对整个数据集计算。"),
          t("The proportion of participants that drop out of a study at each measurement occasion. Used in longitudinal studies with several waves.", "在每个测量时点退出研究的参与者所占的比例。用于有多个波次的纵向研究。"),
          t("The proportion of observations with no missing data. <strong>Often reported but nearly useless.</strong>", "没有任何缺失数据的观测所占的比例。<strong>经常被报告，但几乎没有用处。</strong>"),
          t("The proportion of cases available to estimate a given pairwise relationship, such as a covariance. Adequate coverage matters for the parameters you want to estimate.", "可用于估计某个两两关系（例如协方差）的个案所占的比例。对于你想估计的参数，有足够的覆盖率很重要。"),
          t("<strong>Fraction of missing information:</strong> the share of the sampling variability of a parameter estimate that comes from the missing data. It belongs to an <strong>estimated parameter</strong> (e.g. a mean), not to a variable, and can only be computed <strong>after</strong> treating the missing data. It is the most important missing-data diagnostic.", "<strong>缺失信息比例：</strong>某个参数估计的抽样变异中，由缺失数据造成的那一部分。它属于某个<strong>估计出的参数</strong>（例如均值），而不属于某个变量，而且只能在处理缺失数据<strong>之后</strong>计算。它是最重要的缺失数据诊断量。"),
        ];
        const cs = [...stageHost.querySelectorAll('.w3-card')];
        const det = stageHost.querySelector('.w3-detail');
        const pick = (i) => { cs.forEach((c, j) => c.classList.toggle('sel', i === j)); det.innerHTML = '<strong>' + cs[i].querySelector('b').textContent + ':</strong> ' + W[i]; };
        cs.forEach((c, i) => c.onclick = () => pick(i));
        pick(0);
      },
    },
    {
      badge: t("Step 7 · Percent Missing", "第 7 步 · 缺失百分比"),
      badgeTone: "teal",
      title: t("Percent missing is counted per variable", "缺失百分比要按每个变量来算"),
      body:
        t("This tiny dataset has 10 people and 3 variables. Tap a column header to count its missing cells.", "这个小数据集有 10 个人、3 个变量。点一个列名，数一数它的缺失格子。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-grid' style='grid-template-columns:repeat(3, minmax(0, 1fr))'><div class='h'>A</div><div class='h'>B</div><div class='h'>C</div><div class='c' data-r='0' data-c='0'>1</div><div class='c na' data-r='0' data-c='1'>NA</div><div class='c' data-r='0' data-c='2'>1</div><div class='c' data-r='1' data-c='0'>1</div><div class='c' data-r='1' data-c='1'>1</div><div class='c' data-r='1' data-c='2'>1</div><div class='c na' data-r='2' data-c='0'>NA</div><div class='c' data-r='2' data-c='1'>1</div><div class='c' data-r='2' data-c='2'>1</div><div class='c' data-r='3' data-c='0'>1</div><div class='c na' data-r='3' data-c='1'>NA</div><div class='c' data-r='3' data-c='2'>1</div><div class='c' data-r='4' data-c='0'>1</div><div class='c' data-r='4' data-c='1'>1</div><div class='c na' data-r='4' data-c='2'>NA</div><div class='c' data-r='5' data-c='0'>1</div><div class='c' data-r='5' data-c='1'>1</div><div class='c' data-r='5' data-c='2'>1</div><div class='c na' data-r='6' data-c='0'>NA</div><div class='c' data-r='6' data-c='1'>1</div><div class='c' data-r='6' data-c='2'>1</div><div class='c' data-r='7' data-c='0'>1</div><div class='c na' data-r='7' data-c='1'>NA</div><div class='c' data-r='7' data-c='2'>1</div><div class='c' data-r='8' data-c='0'>1</div><div class='c' data-r='8' data-c='1'>1</div><div class='c' data-r='8' data-c='2'>1</div><div class='c' data-r='9' data-c='0'>1</div><div class='c' data-r='9' data-c='1'>1</div><div class='c na' data-r='9' data-c='2'>NA</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(3, minmax(0, 1fr))'><div class='h'>A</div><div class='h'>B</div><div class='h'>C</div><div class='c' data-r='0' data-c='0'>1</div><div class='c na' data-r='0' data-c='1'>NA</div><div class='c' data-r='0' data-c='2'>1</div><div class='c' data-r='1' data-c='0'>1</div><div class='c' data-r='1' data-c='1'>1</div><div class='c' data-r='1' data-c='2'>1</div><div class='c na' data-r='2' data-c='0'>NA</div><div class='c' data-r='2' data-c='1'>1</div><div class='c' data-r='2' data-c='2'>1</div><div class='c' data-r='3' data-c='0'>1</div><div class='c na' data-r='3' data-c='1'>NA</div><div class='c' data-r='3' data-c='2'>1</div><div class='c' data-r='4' data-c='0'>1</div><div class='c' data-r='4' data-c='1'>1</div><div class='c na' data-r='4' data-c='2'>NA</div><div class='c' data-r='5' data-c='0'>1</div><div class='c' data-r='5' data-c='1'>1</div><div class='c' data-r='5' data-c='2'>1</div><div class='c na' data-r='6' data-c='0'>NA</div><div class='c' data-r='6' data-c='1'>1</div><div class='c' data-r='6' data-c='2'>1</div><div class='c' data-r='7' data-c='0'>1</div><div class='c na' data-r='7' data-c='1'>NA</div><div class='c' data-r='7' data-c='2'>1</div><div class='c' data-r='8' data-c='0'>1</div><div class='c' data-r='8' data-c='1'>1</div><div class='c' data-r='8' data-c='2'>1</div><div class='c' data-r='9' data-c='0'>1</div><div class='c' data-r='9' data-c='1'>1</div><div class='c na' data-r='9' data-c='2'>NA</div></div>")}<div class='w3-cap'></div>`;
        extraHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Lab data bfiOE, 564 rows</th><th>Calculation</th><th>Result</th></tr></thead><tbody><tr><td>O1 missing</td><td>22 / 564</td><td>0.039 → <strong>3.9%</strong></td></tr><tr><td>E1 observed</td><td>564 − 23 missing</td><td><strong>541</strong></td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>实验数据 bfiOE，564 行</th><th>计算</th><th>结果</th></tr></thead><tbody><tr><td>O1 缺失</td><td>22 / 564</td><td>0.039 → <strong>3.9%</strong></td></tr><tr><td>E1 观测到</td><td>564 − 23 个缺失</td><td><strong>541</strong></td></tr></tbody></table></div>")}<div class='formula-box' style='margin-top:8px;'>${t("In R: <code>colMeans(is.na(data)) * 100</code> gives the percent missing per variable, and <code>colSums(!is.na(data))</code> the number observed. R treats TRUE as 1, so the mean of <code>is.na()</code> is the proportion missing.", "在 R 中：<code>colMeans(is.na(data)) * 100</code> 给出每个变量的缺失百分比，<code>colSums(!is.na(data))</code> 给出观测值个数。R 把 TRUE 当作 1，所以 <code>is.na()</code> 的均值就是缺失比例。")}</div>`;
        const cells = [...stageHost.querySelectorAll('.w3-grid .c')];
        const heads = [...stageHost.querySelectorAll('.w3-grid .h')];
        const cap = stageHost.querySelector('.w3-cap');
        const col = (j) => {
          cells.forEach((c) => c.classList.toggle('dim', +c.dataset.c !== j));
          const cc = cells.filter((c) => +c.dataset.c === j);
          const m = cc.filter((c) => c.classList.contains('na')).length;
          cap.innerHTML = '<strong>' + heads[j].textContent + '</strong>: ' + m + ' / ' + cc.length + ' = ' + Math.round(100 * m / cc.length) + '% ' + t("missing", "缺失") + ', ' + (cc.length - m) + ' ' + t("observed", "个观测到");
        };
        heads.forEach((h, j) => { h.style.cursor = 'pointer'; h.onclick = () => col(j); });
        cells.forEach((c) => { c.classList.add('tap'); c.onclick = () => col(+c.dataset.c); });
        col(0);
      },
    },
    {
      badge: t("Step 8 · Attrition Rate", "第 8 步 · 流失率"),
      badgeTone: "teal",
      title: t("Attrition: who dropped out since the previous wave?", "流失：与上一波相比，谁退出了？"),
      body:
        t("Each bar is one wave of a study. The pale part shows who dropped out. Tap a wave.", "每根条代表研究的一个波次。浅色部分表示退出的人。点一个波次。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-waves'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("Attrition rate = dropped out since the previous wave ÷ participants still in the study at the <strong>previous</strong> wave. So wave 3 uses 85, not the original 100.", "流失率 = 与上一波相比退出的人数 ÷ <strong>上一</strong>波仍在研究中的人数。所以第 3 波用 85，而不是最初的 100。")}</div>`;
        const W = [100, 85, 70];
        const box = stageHost.querySelector('.w3-waves');
        const det = stageHost.querySelector('.w3-detail');
        const wave = t("Wave", "第");
        box.innerHTML = W.map((n, i) => '<div class="w3-wave" data-w="' + i + '" style="display:flex;align-items:center;gap:6px;margin:5px 0;cursor:pointer;"><span style="width:52px;font-size:11.5px;">' + (t("Wave ", "第 ")) + (i + 1) + (t("", " 波")) + '</span><span style="flex:1;height:18px;border-radius:6px;background:#F1F3F5;overflow:hidden;display:flex;"><span style="width:' + n + '%;background:#4C6EF5;"></span></span><strong style="width:30px;font-size:12px;text-align:right;">' + n + '</strong></div>').join('');
        const INFO = [
          t("<strong>Wave 1:</strong> 100 participants start. Nobody has dropped out yet.", "<strong>第 1 波：</strong>100 人开始参加。还没有人退出。"),
          t("<strong>Wave 2:</strong> 85 are left, so 100 − 85 = 15 dropped out. Attrition = 15 / 100 = <strong>15%</strong>.", "<strong>第 2 波：</strong>剩 85 人，所以 100 − 85 = 15 人退出。流失率 = 15 / 100 = <strong>15%</strong>。"),
          t("<strong>Wave 3:</strong> 70 are left, so 85 − 70 = 15 dropped out. Attrition = 15 / 85 ≈ <strong>17.6%</strong>.", "<strong>第 3 波：</strong>剩 70 人，所以 85 − 70 = 15 人退出。流失率 = 15 / 85 ≈ <strong>17.6%</strong>。"),
        ];
        const rows = [...box.querySelectorAll('.w3-wave')];
        const pick = (i) => { rows.forEach((r, j) => r.style.outline = i === j ? '2px solid #E8590C' : ''); det.innerHTML = INFO[i]; };
        rows.forEach((r, i) => r.onclick = () => pick(i));
        pick(2);
      },
    },
    {
      badge: t("Step 9 · Complete Cases", "第 9 步 · 完整个案"),
      badgeTone: "teal",
      title: t("Why the complete-case proportion is nearly useless", "为什么完整个案比例几乎没有用处"),
      body:
        t("In both views every column has one grey cell, so every variable is 10% missing. Switch views and look at the green rows: those are the complete cases.", "两种情况里，每一列都有一个灰格，所以每个变量都缺失 10%。切换一下，看绿色的行：那些就是完整个案。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-cc'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='spread'>${t("Missing spread out", "缺失分散")}</button><button class='toggle-btn' data-k='block'>${t("Same row missing", "同一行缺失")}</button></div><div class='recap-box' style='margin-top:8px;'>${t("The same per-variable missing rate gives very different complete-case proportions. And the complete-case proportion says nothing about the <strong>pairs</strong> of variables you actually use, so covariance coverage is more informative.", "相同的单变量缺失率，会给出差别很大的完整个案比例。而且完整个案比例不能说明你实际使用的变量<strong>对</strong>的情况，所以协方差覆盖率更有信息量。")}</div>`;
        const G = { spread: [[".","1","1","1","1"],["1","1","1","1","1"],["1",".","1","1","1"],["1","1","1","1","1"],["1","1",".","1","1"],["1","1","1","1","1"],["1","1","1",".","1"],["1","1","1","1","1"],["1","1","1","1","."],["1","1","1","1","1"]], block: [[".",".",".",".","."],["1","1","1","1","1"],["1","1","1","1","1"],["1","1","1","1","1"],["1","1","1","1","1"],["1","1","1","1","1"],["1","1","1","1","1"],["1","1","1","1","1"],["1","1","1","1","1"],["1","1","1","1","1"]] };
        const box = stageHost.querySelector('.w3-cc');
        const det = stageHost.querySelector('.w3-detail');
        const show = (k) => {
          const g = G[k]; let h = '<div class=w3-grid style=grid-template-columns:repeat(5,minmax(0,1fr))>';
          h += ['V1','V2','V3','V4','V5'].map((n) => '<div class=h>' + n + '</div>').join('');
          g.forEach((row) => { const ok = row.every((v) => v !== '.'); row.forEach((v) => { h += v === '.' ? '<div class=c miss></div>' : '<div class=c' + (ok ? ' hit' : '') + '></div>'; }); });
          box.innerHTML = h + '</div>';
          det.innerHTML = (k === 'spread'
            ? t("Missing cells are spread over different rows, so only <strong>5 of 10</strong> rows are complete. If 5 variables each have 10% missing and the gaps are independent, the chance a person is complete is 0.9<sup>5</sup> = <strong>0.59 ≈ 59%</strong>.", "缺失格子分散在不同的行，所以只有 <strong>10 行中的 5 行</strong>是完整的。如果 5 个变量各缺失 10%，且缺失相互独立，一个人完整的概率是 0.9<sup>5</sup> = <strong>0.59 ≈ 59%</strong>。")
            : t("The same row is missing on all 5 variables. Each variable is still 10% missing, but <strong>9 of 10</strong> rows are complete (90%).", "同一行在 5 个变量上都缺失。每个变量仍然缺失 10%，但 <strong>10 行中有 9 行</strong>是完整的（90%）。"));
        };
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); show(b.dataset.k); });
        show('spread');
      },
    },
    {
      badge: t("Step 10 · Covariance Coverage", "第 10 步 · 协方差覆盖率"),
      badgeTone: "teal",
      title: t("Covariance coverage: how often are two variables both observed?", "协方差覆盖率：两个变量同时有值的情况占几成？"),
      body:
        t("Tap two column headers to choose a pair. Rows where <strong>both</strong> are observed turn green.", "点两个列名，选一对变量。<strong>两个都</strong>观测到的行会变绿。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-grid' style='grid-template-columns:22px repeat(3, minmax(0, 1fr))'><div class='h'></div><div class='h'>X</div><div class='h'>Y</div><div class='h'>Z</div><div class='rl'>1</div><div class='c' data-r='0' data-c='0'>12</div><div class='c' data-r='0' data-c='1'>5</div><div class='c' data-r='0' data-c='2'>8</div><div class='rl'>2</div><div class='c' data-r='1' data-c='0'>15</div><div class='c' data-r='1' data-c='1'>7</div><div class='c na' data-r='1' data-c='2'>NA</div><div class='rl'>3</div><div class='c' data-r='2' data-c='0'>9</div><div class='c na' data-r='2' data-c='1'>NA</div><div class='c' data-r='2' data-c='2'>6</div><div class='rl'>4</div><div class='c na' data-r='3' data-c='0'>NA</div><div class='c' data-r='3' data-c='1'>4</div><div class='c' data-r='3' data-c='2'>11</div></div>", "<div class='w3-grid' style='grid-template-columns:22px repeat(3, minmax(0, 1fr))'><div class='h'></div><div class='h'>X</div><div class='h'>Y</div><div class='h'>Z</div><div class='rl'>1</div><div class='c' data-r='0' data-c='0'>12</div><div class='c' data-r='0' data-c='1'>5</div><div class='c' data-r='0' data-c='2'>8</div><div class='rl'>2</div><div class='c' data-r='1' data-c='0'>15</div><div class='c' data-r='1' data-c='1'>7</div><div class='c na' data-r='1' data-c='2'>NA</div><div class='rl'>3</div><div class='c' data-r='2' data-c='0'>9</div><div class='c na' data-r='2' data-c='1'>NA</div><div class='c' data-r='2' data-c='2'>6</div><div class='rl'>4</div><div class='c na' data-r='3' data-c='0'>NA</div><div class='c' data-r='3' data-c='1'>4</div><div class='c' data-r='3' data-c='2'>11</div></div>")}<div class='w3-cap'></div>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("Coverage(X, Z) = rows with both observed ÷ all rows. A missing value in another column, such as Y, does not matter.", "覆盖率(X, Z) = 两者都观测到的行数 ÷ 总行数。其他列（例如 Y）是否缺失并不影响。")}</div>`;
        const cells = [...stageHost.querySelectorAll('.w3-grid .c')];
        const heads = [...stageHost.querySelectorAll('.w3-grid .h')].slice(1);
        const cap = stageHost.querySelector('.w3-cap');
        let sel = [0, 2];
        const draw = () => {
          heads.forEach((h, j) => { h.style.color = sel.includes(j) ? '#E8590C' : ''; h.style.cursor = 'pointer'; });
          if (sel.length < 2) {
            cells.forEach((c) => { c.classList.remove('hit'); c.classList.toggle('dim', sel.length === 1 && +c.dataset.c !== sel[0]); });
            cap.innerHTML = sel.length === 1
              ? t("Picked " + heads[sel[0]].textContent + ". Tap one more column.", "已选 " + heads[sel[0]].textContent + "，再点一个列名。")
              : t("Tap two column names.", "点两个列名。");
            return;
          }
          const [a, b] = sel;
          let both = 0;
          for (let r = 0; r < 4; r++) {
            const ok = [a, b].every((j) => !cells.find((c) => +c.dataset.r === r && +c.dataset.c === j).classList.contains('na'));
            if (ok) both++;
            cells.filter((c) => +c.dataset.r === r).forEach((c) => { const inPair = +c.dataset.c === a || +c.dataset.c === b; c.classList.toggle('hit', ok && inPair); c.classList.toggle('dim', !inPair); });
          }
          const nm = heads[a].textContent + ', ' + heads[b].textContent;
          cap.innerHTML = t("Coverage", "覆盖率") + '(' + nm + ') = ' + both + ' / 4 = <strong>' + (both * 25) + '%</strong>';
        };
        heads.forEach((h, j) => h.onclick = () => {
          if (sel.includes(j)) sel = sel.filter((x) => x !== j);
          else sel = sel.length >= 2 ? [j] : sel.concat(j).sort((x, y) => x - y);
          draw();
        });
        draw();
      },
    },
    {
      badge: t("Step 11 · Coverage by Pattern", "第 11 步 · 按模式算覆盖率"),
      badgeTone: "teal",
      title: t("10 people in two patterns: coverage for each pair", "10 人分成两种模式：每一对的覆盖率"),
      body:
        t("5 people have the first pattern and 5 have the second. Choose a pair; the groups that have both variables are highlighted.", "5 人属于第一种模式，5 人属于第二种。选一对变量；两者都有的组会被标出。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-grid' style='grid-template-columns:repeat(5, minmax(0, 1fr))'><div class='h'>People</div><div class='h'>W</div><div class='h'>X</div><div class='h'>Y</div><div class='h'>Z</div><div class='c' data-r='0' data-c='0'>5</div><div class='c' data-r='0' data-c='1'>w</div><div class='c miss' data-r='0' data-c='2'>–</div><div class='c' data-r='0' data-c='3'>y</div><div class='c na' data-r='0' data-c='4'>NA</div><div class='c' data-r='1' data-c='0'>5</div><div class='c' data-r='1' data-c='1'>w</div><div class='c na' data-r='1' data-c='2'>NA</div><div class='c' data-r='1' data-c='3'>y</div><div class='c' data-r='1' data-c='4'>z</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(5, minmax(0, 1fr))'><div class='h'>人数</div><div class='h'>W</div><div class='h'>X</div><div class='h'>Y</div><div class='h'>Z</div><div class='c' data-r='0' data-c='0'>5</div><div class='c' data-r='0' data-c='1'>w</div><div class='c miss' data-r='0' data-c='2'>–</div><div class='c' data-r='0' data-c='3'>y</div><div class='c na' data-r='0' data-c='4'>NA</div><div class='c' data-r='1' data-c='0'>5</div><div class='c' data-r='1' data-c='1'>w</div><div class='c na' data-r='1' data-c='2'>NA</div><div class='c' data-r='1' data-c='3'>y</div><div class='c' data-r='1' data-c='4'>z</div></div>")}<div class='w3-cap'></div>`;
        extraHost.innerHTML = `${t("<div class='w3-chips'><span class='w3-chip'>cov(X, Y)</span><span class='w3-chip'>cov(W, Y)</span><span class='w3-chip'>cov(X, Z)</span></div>", "<div class='w3-chips'><span class='w3-chip'>cov(X, Y)</span><span class='w3-chip'>cov(W, Y)</span><span class='w3-chip'>cov(X, Z)</span></div>")}<div class='formula-box' style='margin-top:8px;'>${t("<code>md.pairs(data)$rr / nrow(data)</code> gives the coverage matrix. Its diagonal is each variable’s proportion observed. It is symmetric, so count each pair once, below (or above) the diagonal, and count <strong>pairs</strong> even if two pairs share a value.", "<code>md.pairs(data)$rr / nrow(data)</code> 给出覆盖率矩阵。对角线是每个变量的观测比例。矩阵对称，所以每一对只数一次，看对角线下方（或上方）；要数的是<strong>变量对</strong>，即使两对的值相同也分别计数。")}</div><div class='formula-box' style='margin-top:8px;'>${t("<code>$rr</code> counts cases where both are observed (r = response). The other matrices are <code>$rm</code>, <code>$mr</code> and <code>$mm</code> (m = missing).", "<code>$rr</code> 数的是两者都观测到的个案（r = response，应答）。另外的矩阵是 <code>$rm</code>、<code>$mr</code> 和 <code>$mm</code>（m = missing，缺失）。")}</div>`;
        const cells = [...stageHost.querySelectorAll('.w3-grid .c')];
        const cap = stageHost.querySelector('.w3-cap');
        const COL = { W: 1, X: 2, Y: 3, Z: 4 };
        const chs = [...extraHost.querySelectorAll('.w3-chip')];
        const show = (i) => {
          chs.forEach((c, j) => c.classList.toggle('info', i === j));
          const [a, b] = chs[i].textContent.replace('cov(', '').replace(')', '').split(', ').map((s) => COL[s.trim()]);
          let n = 0;
          for (let r = 0; r < 2; r++) {
            const ok = [a, b].every((j) => !cells.find((c) => +c.dataset.r === r && +c.dataset.c === j).classList.contains('na'));
            if (ok) n += 5;
            cells.filter((c) => +c.dataset.r === r).forEach((c) => { const inPair = +c.dataset.c === a || +c.dataset.c === b; c.classList.toggle('hit', ok && inPair); c.classList.toggle('dim', !inPair && +c.dataset.c !== 0); });
          }
          cap.innerHTML = chs[i].textContent + ' = ' + n + ' / 10 = <strong>' + (n * 10) + '%</strong>';
        };
        chs.forEach((c, i) => { c.style.cursor = 'pointer'; c.onclick = () => show(i); });
        show(0);
      },
    },
    {
      badge: t("Step 12 · FMI", "第 12 步 · FMI 缺失信息比例"),
      badgeTone: "teal",
      title: t("FMI: how much of an estimate’s uncertainty comes from missing data", "FMI：一个估计的不确定性中，有多少来自缺失数据"),
      body:
        t("The bar splits the uncertainty of <strong>one estimated parameter</strong>, such as a mean. Move the slider.", "这根条把<strong>某一个估计参数</strong>（例如均值）的不确定性分成两部分。拖动滑块。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div style='display:flex;height:26px;border-radius:8px;overflow:hidden;margin-top:6px;'><div class='w3-fmi' style='background:#E8590C;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center;'></div><div style='flex:1;background:#4C6EF5;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center;'>${t("from the observed data", "来自已观测数据")}</div></div><div class='w3-cap'></div>`;
        extraHost.innerHTML = `<div class='w3-line'><span>FMI</span><input type='range' min='0' max='100' step='5' value='25' class='w3-f'></div>${t("<div class='w3-cards c2'><div class='w3-card'><b>Belongs to a parameter</b><span>Not to an incomplete variable.</span></div><div class='w3-card'><b>Only after treatment</b><span>Computed after the missing data are treated.</span></div><div class='w3-card'><b>Most important diagnostic</b><span>Shows how much missing data and their treatment influenced the estimates.</span></div><div class='w3-card'><b>Chapter 4</b><span>Explained further with multiple imputation.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>属于某个参数</b><span>不属于某个不完整的变量。</span></div><div class='w3-card'><b>处理后才能算</b><span>在处理缺失数据之后才能计算。</span></div><div class='w3-card'><b>最重要的诊断量</b><span>显示缺失数据及其处理对估计的影响有多大。</span></div><div class='w3-card'><b>第 4 章</b><span>会结合多重插补进一步讲解。</span></div></div>")}`;
        const sl = extraHost.querySelector('.w3-f');
        const seg = stageHost.querySelector('.w3-fmi');
        const cap = stageHost.querySelector('.w3-cap');
        const draw = () => { const v = +sl.value; seg.style.width = v + '%'; seg.textContent = v >= 15 ? t("missing", "缺失") : ''; cap.innerHTML = 'FMI = <strong>' + (v / 100).toFixed(2) + '</strong>: ' + v + '% ' + t("of the sampling variability comes from the missing data.", "的抽样变异来自缺失数据。") + (v === 0 ? ' ' + t("A variable that is almost never missing can have an FMI close to 0.", "几乎不缺失的变量，其 FMI 可以接近 0。") : ''); };
        sl.oninput = draw; draw();
      },
    },
    {
      badge: t("Step 13 · Reading md.pattern()", "第 13 步 · 读懂 md.pattern()"),
      badgeTone: "teal",
      title: t("md.pattern(): each row is a pattern, not a person", "md.pattern()：每一行是一种模式，不是一个人"),
      body:
        t("For large datasets, R summarizes missing patterns with <code>md.pattern(data)</code>. Tap a part of the output to see what it means.", "对大数据集，R 用 <code>md.pattern(data)</code> 汇总缺失模式。点输出的某个部分，看它是什么意思。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='r-output'><div class='r-dim'>&gt; mice::md.pattern(data)</div><table><thead><tr><th class='mp' data-p='L'>${t("Count", "人数")}</th><th>A1</th><th>C1</th><th>N1</th><th>E1</th><th class='mp' data-p='R'>${t("# Missing", "缺几列")}</th></tr></thead><tbody><tr data-p='top'><td class='mp' data-p='L'>420</td><td>1</td><td>1</td><td>1</td><td>1</td><td class='mp' data-p='R'>0</td></tr><tr><td class='mp' data-p='L'>38</td><td>1</td><td>1</td><td>1</td><td>0</td><td class='mp' data-p='R'>1</td></tr><tr><td class='mp' data-p='L'>22</td><td>1</td><td>1</td><td>0</td><td>1</td><td class='mp' data-p='R'>1</td></tr><tr><td class='mp' data-p='L'>4</td><td>1</td><td>1</td><td>0</td><td>0</td><td class='mp' data-p='R'>2</td></tr></tbody></table></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `${t("<div class='w3-chips'><span class='w3-chip mp L'>Left column</span><span class='w3-chip mp M'>Middle 1 / 0</span><span class='w3-chip mp R'>Right column</span><span class='w3-chip mp top'>Top row</span></div>", "<div class='w3-chips'><span class='w3-chip mp L'>最左列</span><span class='w3-chip mp M'>中间 1 / 0</span><span class='w3-chip mp R'>最右列</span><span class='w3-chip mp top'>第一行</span></div>")}<div class='recap-box' style='margin-top:8px;'>${t("The left counts add up to the sample size: <strong>N = 420 + 38 + 22 + 4 = 484</strong>.", "最左列的人数加起来就是样本量：<strong>N = 420 + 38 + 22 + 4 = 484</strong>。")}</div>`;
        const det = stageHost.querySelector('.w3-detail');
        const D = {
          L: t("<strong>Left column:</strong> how many people have this pattern: 420, 38, 22, 4.", "<strong>最左列：</strong>有多少人属于这种模式：420、38、22、4。"),
          M: t("<strong>Middle:</strong> 1 = observed, 0 = missing. For example, the last row 1 1 0 0 means N1 and E1 are missing.", "<strong>中间：</strong>1 = 观测到，0 = 缺失。例如最后一行 1 1 0 0 表示 N1 和 E1 缺失。"),
          R: t("<strong>Right column:</strong> how many variables are missing in this pattern: 0, 1, 1, 2.", "<strong>最右列：</strong>这种模式缺失几个变量：0、1、1、2。"),
          top: t("<strong>Top row:</strong> all 1s, and the right column is 0, so these people are complete. The <strong>420</strong> on the left is the number of complete cases.", "<strong>第一行：</strong>全是 1，最右列为 0，所以这些人是完整的。左边的 <strong>420</strong> 就是完整个案数。"),
        };
        const show = (k) => {
          stageHost.querySelectorAll('td, th').forEach((c) => c.style.outline = '');
          const tds = [...stageHost.querySelectorAll('tbody tr')];
          tds.forEach((tr) => { const td = [...tr.children]; const mark = k === 'L' ? [td[0]] : k === 'R' ? [td[5]] : k === 'M' ? td.slice(1, 5) : (tr === tds[0] ? td : []); mark.forEach((c) => c.style.outline = '2px solid #E8590C'); });
          det.innerHTML = D[k];
        };
        const chs = [...extraHost.querySelectorAll('.w3-chip')];
        chs.forEach((c) => { c.style.cursor = 'pointer'; c.onclick = () => { chs.forEach((x) => x.classList.remove('info')); c.classList.add('info'); show(c.classList.contains('top') ? 'top' : c.classList.contains('M') ? 'M' : c.classList.contains('R') ? 'R' : 'L'); }; });
        chs[3].classList.add('info'); show('top');
      },
    },
    {
      badge: t("Step 14 · The Totals Row", "第 14 步 · 合计行"),
      badgeTone: "teal",
      title: t("15 people, 3 patterns, and a totals row at the bottom", "15 人、3 种模式，底部还有一行合计"),
      body:
        t("People 1–10 answered everything, 11–13 are missing only C, and 14–15 are missing A and C. The output adds a <strong>last row</strong>. Tap a chip.", "第 1–10 人全部作答，第 11–13 人只缺 C，第 14–15 人缺 A 和 C。输出在底部加了<strong>最后一行</strong>。点一个标签。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='r-output'><table><thead><tr><th>${t("Count (left)", "人数（左）")}</th><th>A</th><th>B</th><th>C</th><th>${t("# Missing", "缺几个")}</th></tr></thead><tbody><tr><td>10</td><td>1</td><td>1</td><td>1</td><td>0</td></tr><tr><td>3</td><td>1</td><td>1</td><td>0</td><td>1</td></tr><tr><td>2</td><td>0</td><td>1</td><td>0</td><td>2</td></tr><tr class='tot' style='border-top:1.5px solid #8B949E;'><td></td><td>2</td><td>0</td><td>5</td><td>7</td></tr></tbody></table></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `${t("<div class='w3-chips'><span class='w3-chip'>Last row</span><span class='w3-chip'>Distinct patterns</span><span class='w3-chip'>Patterns with one missing</span><span class='w3-chip'>People affected</span></div>", "<div class='w3-chips'><span class='w3-chip'>最后一行</span><span class='w3-chip'>不同模式数</span><span class='w3-chip'>只缺一个的模式</span><span class='w3-chip'>涉及的人数</span></div>")}`;
        const det = stageHost.querySelector('.w3-detail');
        const trs = [...stageHost.querySelectorAll('tbody tr')];
        const D = [
          t("<strong>The last row is a total, not a pattern.</strong> It counts missing values per variable: A: 2, B: 0, C: 3 + 2 = 5. The bottom-right 7 is the total number of missing cells: 2 + 0 + 5 = 7, also 10×0 + 3×1 + 2×2 = 7.", "<strong>最后一行是合计，不是一种模式。</strong>它数每个变量缺失的值：A：2，B：0，C：3 + 2 = 5。右下角的 7 是缺失格子的总数：2 + 0 + 5 = 7，也可以算 10×0 + 3×1 + 2×2 = 7。"),
          t("Because the last row is a total, the number of distinct patterns is the number of rows <strong>minus 1</strong>: 4 − 1 = 3.", "因为最后一行是合计，不同模式的个数 = 行数<strong>减 1</strong>：4 − 1 = 3。"),
          t("To count patterns with only one missing value, count the pattern rows whose right column equals 1. Here that is 1 pattern (3 people missing only C).", "要数只缺一个值的模式，就数最右列等于 1 的模式行。这里是 1 种模式（3 人只缺 C）。"),
          t("To count the observations affected by those patterns, add their <strong>left-column</strong> counts. Do not mix up patterns (rows) with people (left counts).", "要数这些模式涉及多少个观测，就把它们<strong>最左列</strong>的人数加起来。不要把模式（行）和人（左边的人数）混在一起。"),
        ];
        const chs = [...extraHost.querySelectorAll('.w3-chip')];
        const show = (i) => {
          chs.forEach((c, j) => c.classList.toggle('info', i === j));
          trs.forEach((tr, r) => { const on = i === 0 ? r === 3 : i === 1 ? r < 3 : r === 1; tr.style.outline = on ? '2px solid #E8590C' : ''; });
          det.innerHTML = D[i];
        };
        chs.forEach((c, i) => { c.style.cursor = 'pointer'; c.onclick = () => show(i); });
        show(0);
      },
    },
    {
      badge: t("Step 15 · Three Mechanisms", "第 15 步 · 三种机制"),
      badgeTone: "coral",
      title: t("Why are values missing? Ask what missingness depends on", "为什么会缺失？问问缺失取决于什么"),
      body:
        t("Switch the mechanism and see who gets <strong>NA</strong> in Income. The key question: <strong>what does the probability of missingness depend on?</strong>", "切换机制，看谁的收入变成 <strong>NA</strong>。关键问题：<strong>缺失的概率取决于什么？</strong>"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-mech'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='mcar'>${t("MCAR", "MCAR")}</button><button class='toggle-btn' data-k='mar'>${t("MAR", "MAR")}</button><button class='toggle-btn' data-k='mnar'>${t("MNAR", "MNAR")}</button></div><button class='btn btn-secondary btn-sm w3-peek' style='width:100%;margin-top:8px;'></button>`;
        const ROWS = [['S1', 21, 2200, 0, 0, 0], ['S2', 24, 2800, 1, 0, 0], ['S3', 35, 4500, 0, 0, 0], ['S4', 52, 5200, 0, 1, 0], ['S5', 58, 8900, 0, 1, 1], ['S6', 61, 9600, 1, 1, 1]];
        const IDX = { mcar: 3, mar: 4, mnar: 5 };
        const D = {
          mcar: t("<strong>MCAR</strong> (Missing Completely At Random): missingness is pure chance, e.g. coffee spilled on surveys. It depends on nothing: not age, not income.<br>P(R | Ymis, Yobs) = P(R)", "<strong>MCAR</strong>（完全随机缺失）：缺失纯属偶然，例如问卷被泼了咖啡。它与任何东西都无关：与年龄无关，与收入也无关。<br>P(R | Ymis, Yobs) = P(R)"),
          mar: t("<strong>MAR</strong> (Missing At Random): missingness depends on <strong>other observed variables</strong>. Here people over 50 skip more often, but within an age group high and low earners skip equally. Despite its name, MAR is not pure chance.<br>P(R | Ymis, Yobs) = P(R | Yobs)", "<strong>MAR</strong>（随机缺失）：缺失取决于<strong>已观测到的其他变量</strong>。这里 50 岁以上的人更常跳过，但同一年龄组里高收入和低收入的人跳过的比例相同。虽然名字里有 Random，MAR 并不是纯偶然。<br>P(R | Ymis, Yobs) = P(R | Yobs)"),
          mnar: t("<strong>MNAR</strong> (Missing Not At Random): missingness depends on the <strong>unobserved missing value itself</strong>, e.g. high earners refuse to report income.<br>P(R | Ymis, Yobs) ≠ P(R | Yobs)", "<strong>MNAR</strong>（非随机缺失）：缺失取决于<strong>未观测到的缺失值本身</strong>，例如收入高的人不愿报告收入。<br>P(R | Ymis, Yobs) ≠ P(R | Yobs)"),
        };
        let mech = 'mcar', peek = false;
        const box = stageHost.querySelector('.w3-mech');
        const det = stageHost.querySelector('.w3-detail');
        const pk = extraHost.querySelector('.w3-peek');
        const draw = () => {
          let h = '<table style=width:100%;border-collapse:collapse;font-size:13px;font-family:var(--font-mono)><thead><tr style=border-bottom:1px solid var(--border);color:var(--text-subtle)><th style=text-align:left;padding:5px>' + t("Person", "受访者") + '</th><th style=text-align:right;padding:5px>' + t("Age (observed)", "年龄（已观测）") + '</th><th style=text-align:right;padding:5px>' + t("Income (€)", "收入 (€)") + '</th></tr></thead><tbody>';
          ROWS.forEach((r) => { const na = r[IDX[mech]]; const cell = na ? (peek ? '<span style=color:#E03131>NA</span> <span style=color:var(--text-subtle)>(' + t("true ", "实为 ") + '€' + r[2] + ')</span>' : '<span style=color:#E03131;font-weight:700>NA</span>') : '€' + r[2]; h += '<tr><td style=padding:4px 5px>' + r[0] + '</td><td style=text-align:right;padding:4px 5px>' + r[1] + '</td><td style=text-align:right;padding:4px 5px>' + cell + '</td></tr>'; });
          box.innerHTML = h + '</tbody></table>';
          det.innerHTML = D[mech];
          pk.textContent = peek ? t("Hide true values again", "重新遮住真实值") : t("Peek at hidden true incomes", "偷看被藏起来的真实收入");
        };
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { mech = b.dataset.k; bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); draw(); });
        pk.onclick = () => { peek = !peek; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 16 · Reading the Formulas", "第 16 步 · 读懂公式"),
      badgeTone: "coral",
      title: t("The formulas say which part of the data R depends on", "公式说明 R 依赖于数据的哪一部分"),
      body:
        t("R is the pattern of observed and missing cells from Step 3. The bar “|” means “given”. Tap a card.", "R 就是第 3 步里记录观测与缺失的模式。“|”读作“在……条件下”。点一张卡片。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c1'><div class='w3-card btn'><b>MCAR</b><span>P(R | Ymis, Yobs) = P(R)</span></div><div class='w3-card btn'><b>MAR</b><span>P(R | Ymis, Yobs) = P(R | Yobs)</span></div><div class='w3-card btn'><b>MNAR</b><span>P(R | Ymis, Yobs) ≠ P(R | Yobs)</span></div></div>", "<div class='w3-cards c1'><div class='w3-card btn'><b>MCAR</b><span>P(R | Ymis, Yobs) = P(R)</span></div><div class='w3-card btn'><b>MAR</b><span>P(R | Ymis, Yobs) = P(R | Yobs)</span></div><div class='w3-card btn'><b>MNAR</b><span>P(R | Ymis, Yobs) ≠ P(R | Yobs)</span></div></div>")}<div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='formula-box' style='margin-top:8px;'>${t("You do not need to memorize the formulas if they do not help you, but you must remember what the three mechanisms mean. MCAR is a special case of MAR.", "如果这些公式对你没有帮助，不必背下来，但必须记住三种机制的含义。MCAR 是 MAR 的特例。")}</div>`;
        const W = [
          t("Nonresponse depends on neither the observed nor the missing data.", "未应答既不依赖于已观测数据，也不依赖于缺失数据。"),
          t("Nonresponse depends only on the observed part, so it can be predicted from other variables in the dataset.", "未应答只依赖于已观测部分，所以可以由数据集中的其他变量预测。"),
          t("Nothing on the left can be dropped: even after using the observed data, missingness still depends on the missing values.", "左边不能去掉任何部分：即使利用了已观测数据，缺失仍然依赖于缺失的值。"),
        ];
        const cs = [...stageHost.querySelectorAll('.w3-card')];
        const det = stageHost.querySelector('.w3-detail');
        const pick = (i) => { cs.forEach((c, j) => c.classList.toggle('sel', i === j)); det.innerHTML = '<strong>' + cs[i].querySelector('b').textContent + ':</strong> ' + W[i]; };
        cs.forEach((c, i) => c.onclick = () => pick(i));
        pick(1);
      },
    },
    {
      badge: t("Step 17 · Sort the Examples", "第 17 步 · 给例子分类"),
      badgeTone: "coral",
      title: t("MCAR, MAR or MNAR? Sort each example", "MCAR、MAR 还是 MNAR？给每个例子分类"),
      body:
        t("Tap an example, then tap the mechanism you think fits. Ask: does missingness depend on nothing, on another observed variable, or on the missing value itself?", "点一个例子，再点你认为合适的机制。问：缺失是与任何东西都无关、依赖于另一个已观测变量，还是依赖于缺失值本身？"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-sort'><div class='w3-ex' data-i='0' style='cursor:pointer;'>${t("The weighting scale ran out of batteries.", "体重秤的电池没电了。")}</div><div class='w3-ex' data-i='1' style='cursor:pointer;'>${t("Older people skip a question more often, and age is in the dataset.", "年纪大的人更常跳过某道题，而且数据中有年龄。")}</div><div class='w3-ex' data-i='2' style='cursor:pointer;'>${t("Older people skip a question more often, but age is not available or is ignored.", "年纪大的人更常跳过某道题，但年龄不在数据中或被忽略了。")}</div><div class='w3-ex' data-i='3' style='cursor:pointer;'>${t("People do not report their age because of the age itself.", "人们因为年龄本身而不填写年龄。")}</div><div class='w3-ex' data-i='4' style='cursor:pointer;'>${t("Companies in financial difficulty are less likely to report financial performance.", "遇到财务困难的公司不太愿意报告财务表现。")}</div><div class='w3-ex' data-i='5' style='cursor:pointer;'>${t("App users with satisfaction 9 or 10 skip the frequency question; satisfaction is recorded.", "满意度为 9 或 10 的应用用户跳过使用频率题；满意度有记录。")}</div></div><div class='w3-bins'><button data-k='mcar'>MCAR</button><button data-k='mar'>MAR</button><button data-k='mnar'>MNAR</button></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("The same age-related skipping is <strong>MAR</strong> when age is in the data, and <strong>MNAR</strong> when age is not available or is ignored. In the financial example missingness depends on the missing value itself (MNAR); in the app example it depends on another observed variable (MAR).", "同样是与年龄有关的跳过，年龄在数据中时是 <strong>MAR</strong>，年龄不可用或被忽略时是 <strong>MNAR</strong>。财务例子中，缺失依赖于缺失值本身（MNAR）；应用例子中，缺失依赖于另一个已观测变量（MAR）。")}</div>`;
        const KEY = ["mcar","mar","mnar","mnar","mnar","mar"];
        const WHY = [t("The battery failure has nothing to do with anyone’s weight or other variables.", "电池没电与任何人的体重或其他变量都无关。"), t("Missingness depends on age, and age is observed.", "缺失依赖于年龄，而年龄是观测到的。"), t("The variable that explains the missingness is not available, so the observed data cannot account for it.", "能解释缺失的变量不可用，所以已观测数据无法解释它。"), t("Missingness depends on the missing value itself.", "缺失依赖于缺失值本身。"), t("The missing financial performance is related to the performance itself.", "缺失的财务表现与表现水平本身有关。"), t("The reason is known, and satisfaction is available in the data.", "原因已知，而且满意度在数据中可用。")];
        const exs = [...stageHost.querySelectorAll('.w3-ex')];
        const bins = [...stageHost.querySelectorAll('.w3-bins button')];
        const det = stageHost.querySelector('.w3-detail');
        let cur = null;
        exs.forEach((e, i) => e.onclick = () => { cur = i; exs.forEach((x, j) => x.style.outline = i === j ? '2px solid #E8590C' : ''); det.innerHTML = t("Now tap MCAR, MAR or MNAR.", "现在点 MCAR、MAR 或 MNAR。"); });
        bins.forEach((b) => b.onclick = () => {
          if (cur === null) { det.innerHTML = t("Tap an example first.", "先点一个例子。"); return; }
          const e = exs[cur];
          if (b.dataset.k === KEY[cur]) { e.classList.remove('no'); e.classList.add('ok'); e.style.outline = ''; det.innerHTML = '<strong>' + KEY[cur].toUpperCase() + '</strong>: ' + WHY[cur]; cur = null; }
          else { e.classList.add('no'); det.innerHTML = t("Not quite. Does missingness depend on nothing, on another observed variable, or on the missing value (or a variable that is not available)?", "不太对。缺失是与任何东西都无关、依赖于另一个已观测变量，还是依赖于缺失值（或一个不可用的变量）？"); }
        });
        det.innerHTML = t("Tap an example to start.", "点一个例子开始。");
      },
    },
    {
      badge: t("Step 18 · Which Mechanism?", "第 18 步 · 是哪种机制？"),
      badgeTone: "coral",
      title: t("The data cannot tell us which mechanism we have", "数据无法告诉我们是哪种机制"),
      body:
        t("A common idea: use logistic regression to predict the nonresponse indicator (missing = 1, observed = 0) from observed variables. Both popular conclusions are wrong. Tap a result.", "一种常见想法：用逻辑回归，从已观测变量预测未应答指标（缺失 = 1，观测到 = 0）。两种流行的结论都是错的。点一个结果。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='sig'>${t("Some predictors significant", "有些预测变量显著")}</button><button class='toggle-btn' data-k='none'>${t("No predictor significant", "没有预测变量显著")}</button></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("MAR and MNAR differ in whether missingness depends on the <strong>unobserved</strong> values, which we do not have. So no test on observed data can settle it: patterns show <em>where</em> data are missing, not <em>why</em>. → <strong>Always use multiple imputation</strong> (it does not hurt under MCAR or MNAR). Adding a variable to the imputation model does not change the true mechanism; ignoring a relevant variable can make it MNAR.", "MAR 与 MNAR 的区别在于缺失是否依赖于<strong>未观测</strong>的值，而这些值我们没有。所以对已观测数据做任何检验都无法确定：模式只显示数据<strong>在哪里</strong>缺失，不显示<strong>为什么</strong>。→ <strong>总是使用多重插补</strong>（在 MCAR 或 MNAR 下也不会有害）。把变量放进插补模型不会改变真实机制；忽略相关变量可能使它变成 MNAR。")}</div>`;
        const det = stageHost.querySelector('.w3-detail');
        const D = {
          sig: t("Misconception: “the data are MAR.” This <strong>rules out MCAR</strong>, but does <strong>not confirm MAR</strong>, because you cannot be sure all relevant predictors of nonresponse were measured.", "误解：“数据是 MAR。”这<strong>排除了 MCAR</strong>，但<strong>不能证实 MAR</strong>，因为你无法确定所有与未应答有关的预测变量都已被测量。"),
          none: t("Misconception: “the data are MCAR.” This <strong>only rules out MAR</strong>, and leaves ambiguity between <strong>MCAR and MNAR</strong>.", "误解：“数据是 MCAR。”这<strong>只能排除 MAR</strong>，在 <strong>MCAR 与 MNAR</strong> 之间仍有歧义。"),
        };
        const bs = [...stageHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); det.innerHTML = D[b.dataset.k]; });
        det.innerHTML = D.sig;
      },
    },
    {
      badge: t("Step 19 · Quick Check", "第 19 步 · 过关小测"),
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
