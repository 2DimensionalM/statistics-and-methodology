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
          cap.innerHTML = j === null ? t("Red NA cells are empty.", "红色的 NA 格子是空的。") : '<strong>' + heads[j].textContent + '</strong>: ' + m + ' / ' + cc.length + ' ' + t("cells empty", "个格子是空的");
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
        t("But not every empty cell is missing. Sometimes a cell is empty because <strong>no value exists</strong> or the question does not apply. Nothing is missing there.", "但并不是每个空格都是缺失。有时空格是因为<strong>根本不存在这个值</strong>，或者这个问题不适用。那里没有缺失。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c1'><div class='w3-card info'><b>Firm profit after bankruptcy</b><span>The firm no longer exists, so there is no profit.</span></div><div class='w3-card info'><b>Work satisfaction if unemployed</b><span>No job, so no satisfaction with work.</span></div><div class='w3-card info'><b>After a gateway question</b><span>“Do you smoke?” = No, so the smoking follow-ups are skipped by design.</span></div></div>", "<div class='w3-cards c1'><div class='w3-card info'><b>公司破产后的利润</b><span>公司已不存在，所以没有利润。</span></div><div class='w3-card info'><b>失业者的工作满意度</b><span>没有工作，就没有对工作的满意度。</span></div><div class='w3-card info'><b>门槛题之后</b><span>“你吸烟吗？”= 否，后面的吸烟问题按设计跳过。</span></div></div>")}`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("Missing = a value <strong>should</strong> be there but was not observed. Empty because no value exists = <strong>not</strong> missing.", "缺失 = 那里<strong>应该</strong>有值，但没有观测到。因为不存在值而空着 = <strong>不</strong>算缺失。")}</div>`;
      },
    },
    {
      badge: t("Step 3 · The Data Table Y", "第 3 步 · 数据表 Y"),
      badgeTone: "teal",
      title: t("Some cells are missing, so we need a way to record where", "有些格子缺失了，所以需要一种办法记录缺失在哪里"),
      body:
        t("Now that we know which empty cells are missing, we need to <strong>record where they are</strong>. Start with the data itself: the whole table is called <strong>Y</strong>. Tap a row.", "知道哪些空格算缺失之后，就需要<strong>记录它们在哪里</strong>。先看数据本身：整张表叫作 <strong>Y</strong>。点一行。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-cap' style='margin:0 0 2px;'><strong>Y</strong>: ${t("N = 4 people × P = 2 variables", "N = 4 人 × P = 2 个变量")}</div><div class='w3-grid' style='grid-template-columns:auto repeat(2, minmax(0, 1fr))'><div class='h'></div><div class='h'>${t("Age", "年龄")}</div><div class='h'>${t("Income", "收入")}</div><div class='rl' data-r='0'>Ana</div><div class='c' data-r='0'>34</div><div class='c na' data-r='0'>NA</div><div class='rl' data-r='1'>Ben</div><div class='c' data-r='1'>41</div><div class='c' data-r='1'>3100</div><div class='rl' data-r='2'>Chen</div><div class='c na' data-r='2'>NA</div><div class='c' data-r='2'>2400</div><div class='rl' data-r='3'>Dina</div><div class='c' data-r='3'>52</div><div class='c na' data-r='3'>NA</div></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `${t("<div class='w3-cards c1'><div class='w3-card'><b>Y = the whole data table</b><span>N rows (people) × P columns (variables). Here N = 4 and P = 2. Y includes every variable, not only the outcome.</span></div></div>", "<div class='w3-cards c1'><div class='w3-card'><b>Y = 整张数据表</b><span>N 行（人）× P 列（变量）。这里 N = 4，P = 2。Y 包含所有变量，不只是结果变量。</span></div></div>")}<div class='recap-box' style='margin-top:8px;'>${t("Careful: here <strong>Y</strong> is the name of the whole table. It is not the outcome variable from a regression.", "注意：这里的 <strong>Y</strong> 是整张表的名字，不是回归里的结果变量。")}</div>`;
        const cells = [...stageHost.querySelectorAll('.w3-grid .c, .w3-grid .rl')];
        const det = stageHost.querySelector('.w3-detail');
        const INFO = [
          t("Ana: Age 34 is observed, Income is NA. Income exists, but we did not see it.", "Ana：年龄 34 观测到了，收入是 NA。收入存在，只是我们没看到。"),
          t("Ben: Age 41 and Income 3100 are both observed. Nothing is missing.", "Ben：年龄 41 和收入 3100 都观测到了，没有缺失。"),
          t("Chen: Age is NA, Income 2400 is observed.", "Chen：年龄是 NA，收入 2400 观测到了。"),
          t("Dina: Age 52 is observed, Income is NA.", "Dina：年龄 52 观测到了，收入是 NA。"),
        ];
        const pick = (i) => { cells.forEach((c) => c.classList.toggle('sel', +c.dataset.r === i)); det.innerHTML = INFO[i]; };
        cells.forEach((c) => { c.classList.add('tap'); c.onclick = () => pick(+c.dataset.r); });
        pick(0);
      },
    },
    {
      badge: t("Step 4 · Building R", "第 4 步 · 一步步写出 R"),
      badgeTone: "teal",
      title: t("R copies the table, but keeps only “seen” or “not seen”", "R 照着数据表抄一遍，但只记“看到了”或“没看到”"),
      body:
        t("<strong>R</strong> is a second table with the same size as Y (N × P). For every cell of Y: <strong>value present → write 1</strong>, <strong>NA → write 0</strong>. Press <strong>Next cell</strong> to fill R one cell at a time.", "<strong>R</strong> 是和 Y 一样大（N × P）的第二张表。对 Y 的每个格子：<strong>有值 → 写 1</strong>，<strong>NA → 写 0</strong>。点<strong>下一格</strong>，一格一格地填 R。"),
      mount({ stageHost, extraHost, unlock }) {
        const Y = [["34", "NA"], ["41", "3100"], ["NA", "2400"], ["52", "NA"]];
        const names = ["Ana", "Ben", "Chen", "Dina"];
        const grid = (side) => {
          let h = "<div class='w3-grid' style='grid-template-columns:auto repeat(2, minmax(0, 1fr))'><div class='h'></div><div class='h'>" + t("Age", "年龄") + "</div><div class='h'>" + t("Income", "收入") + "</div>";
          for (let r = 0; r < 4; r++) {
            h += "<div class='rl' data-r='" + r + "'>" + names[r] + "</div>";
            for (let c = 0; c < 2; c++) {
              const k = r * 2 + c;
              if (side === "Y") h += "<div class='c" + (Y[r][c] === "NA" ? " na" : "") + "' data-k='" + k + "'>" + Y[r][c] + "</div>";
              else h += "<div class='c" + (Y[r][c] === "NA" ? " miss" : "") + "' data-k='" + k + "' style='visibility:hidden'>" + (Y[r][c] === "NA" ? "0" : "1") + "</div>";
            }
          }
          return h + "</div>";
        };
        stageHost.innerHTML = "<div style='display:grid;grid-template-columns:1fr 1fr;gap:10px;'><div><div class='w3-cap' style='margin:0 0 2px;'><strong>Y</strong> · " + t("the data", "数据") + "</div>" + grid("Y") + "</div><div><div class='w3-cap' style='margin:0 0 2px;'><strong>R</strong> · " + t("1 = seen, 0 = NA", "1 = 看到，0 = NA") + "</div>" + grid("R") + "</div></div><div class='feedback-box ok w3-detail'></div>";
        extraHost.innerHTML = "<div class='w3-player'><button class='btn btn-secondary w3-prev'>" + t("◀ Back one cell", "◀ 上一格") + "</button><button class='btn btn-primary w3-next'>" + t("Next cell ▶", "下一格 ▶") + "</button></div><div class='w3-cap w3-count'></div><div class='recap-box' style='margin-top:8px;'>" + t("<strong>R</strong> = the <strong>pattern matrix</strong>: same shape as Y, but it stores only where values are observed (1) or missing (0).", "<strong>R</strong> = <strong>模式矩阵 (pattern matrix)</strong>：形状和 Y 一样，但只记录哪里观测到（1）、哪里缺失（0）。") + "</div>";
        const yc = [...stageHost.querySelectorAll('.w3-grid')][0].querySelectorAll('.c');
        const rc = [...stageHost.querySelectorAll('.w3-grid')][1].querySelectorAll('.c');
        const det = stageHost.querySelector('.w3-detail');
        const cnt = extraHost.querySelector('.w3-count');
        let k = 0;
        const show = () => {
          rc.forEach((c, j) => { c.style.visibility = j < k ? "visible" : "hidden"; c.classList.toggle('sel', j === k - 1); });
          yc.forEach((c, j) => c.classList.toggle('sel', j === k - 1));
          cnt.textContent = k + " / 8";
          if (k === 0) { det.innerHTML = t("R is empty. Start with Ana’s Age.", "R 还是空的。从 Ana 的年龄开始。"); return; }
          const j = k - 1, r = Math.floor(j / 2), c = j % 2;
          const v = Y[r][c], miss = v === "NA";
          const col = c === 0 ? t("Age", "年龄") : t("Income", "收入");
          det.innerHTML = names[r] + " · " + col + ": " + (miss
            ? t("Y shows <strong>NA</strong>, so we write <strong>0</strong> in R.", "Y 里是 <strong>NA</strong>，所以在 R 里写 <strong>0</strong>。")
            : t("Y shows <strong>" + v + "</strong>, a value, so we write <strong>1</strong> in R.", "Y 里是 <strong>" + v + "</strong>，有值，所以在 R 里写 <strong>1</strong>。"))
            + (k === 8 ? " " + t("<strong>R is complete.</strong> It is a map of where Y is missing.", "<strong>R 填好了。</strong>它就是一张标出 Y 哪里缺失的地图。") : "");
        };
        extraHost.querySelector('.w3-prev').onclick = () => { k = Math.max(0, k - 1); show(); };
        extraHost.querySelector('.w3-next').onclick = () => { k = Math.min(8, k + 1); show(); };
        show();
      },
    },
    {
      badge: t("Step 5 · Yobs and Ymis", "第 5 步 · Yobs 与 Ymis"),
      badgeTone: "teal",
      title: t("R splits Y into the part we saw and the part we did not", "R 把 Y 分成我们看到的部分和没看到的部分"),
      body:
        t("Where R has a <strong>1</strong>, the value is in <strong>Yobs</strong> (observed). Where R has a <strong>0</strong>, the true value exists but is in <strong>Ymis</strong> (missing). Switch between the two.", "R 为 <strong>1</strong> 的地方，值属于 <strong>Yobs</strong>（已观测）；R 为 <strong>0</strong> 的地方，真实值存在，但属于 <strong>Ymis</strong>（缺失）。切换看看这两部分。"),
      mount({ stageHost, extraHost, unlock }) {
        const Y = [["34", "NA"], ["41", "3100"], ["NA", "2400"], ["52", "NA"]];
        const names = ["Ana", "Ben", "Chen", "Dina"];
        let h = "<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='obs'>Yobs</button><button class='toggle-btn' data-k='mis'>Ymis</button></div><div class='w3-grid' style='grid-template-columns:auto repeat(2, minmax(0, 1fr));margin-top:8px;'><div class='h'></div><div class='h'>" + t("Age", "年龄") + "</div><div class='h'>" + t("Income", "收入") + "</div>";
        for (let r = 0; r < 4; r++) {
          h += "<div class='rl'>" + names[r] + "</div>";
          for (let c = 0; c < 2; c++) h += "<div class='c' data-miss='" + (Y[r][c] === "NA" ? 1 : 0) + "' data-v='" + Y[r][c] + "'>" + Y[r][c] + "</div>";
        }
        h += "</div><div class='w3-cap'></div>";
        stageHost.innerHTML = h;
        extraHost.innerHTML = t("<div class='w3-cards c3'><div class='w3-card'><b>Y</b><span>The whole N × P table.</span></div><div class='w3-card'><b>Yobs</b><span>The part of Y we did observe.</span></div><div class='w3-card'><b>Ymis</b><span>The part that exists but was not observed.</span></div></div>", "<div class='w3-cards c3'><div class='w3-card'><b>Y</b><span>整张 N × P 表。</span></div><div class='w3-card'><b>Yobs</b><span>Y 中我们观测到的部分。</span></div><div class='w3-card'><b>Ymis</b><span>存在但没有被观测到的部分。</span></div></div>") + "<div class='recap-box' style='margin-top:8px;'>" + t("<strong>Yobs + Ymis = Y.</strong> R tells us which part each cell belongs to.", "<strong>Yobs + Ymis = Y。</strong>R 告诉我们每个格子属于哪一部分。") + "</div>";
        const cells = [...stageHost.querySelectorAll('.w3-grid .c')];
        const cap = stageHost.querySelector('.w3-cap');
        const bs = [...stageHost.querySelectorAll('.toggle-btn')];
        const show = (m) => {
          bs.forEach((b) => b.classList.toggle('active', b.dataset.k === m));
          cells.forEach((c) => {
            const miss = c.dataset.miss === "1";
            const inn = m === "obs" ? !miss : miss;
            c.classList.toggle('dim', !inn);
            c.classList.toggle('na', m === "obs" && miss);
            c.classList.toggle('miss', m === "mis" && miss);
            c.classList.toggle('hit', inn);
            c.textContent = m === "mis" && miss ? "?" : c.dataset.v;
          });
          cap.innerHTML = m === "obs"
            ? t("<strong>Yobs</strong>: the 5 values we saw (R = 1). The NA cells are not in Yobs.", "<strong>Yobs</strong>：我们看到的 5 个值（R = 1）。NA 格子不属于 Yobs。")
            : t("<strong>Ymis</strong>: the 3 true values behind the NAs (R = 0). They exist, but we do not know them, shown as “?”.", "<strong>Ymis</strong>：NA 背后的 3 个真实值（R = 0）。它们存在，但我们不知道，用“?”表示。");
        };
        bs.forEach((b) => b.onclick = () => show(b.dataset.k));
        show("obs");
      },
    },
    {
      badge: t("Step 6 · Missing Data Patterns", "第 6 步 · 缺失数据模式"),
      badgeTone: "teal",
      title: t("A pattern is one combination of observed and missing", "一种模式就是观测与缺失的一种组合"),
      body:
        t("Each row of R is one combination of 1s and 0s, called a <strong>pattern</strong>. Move the slider to add variables and watch how many patterns are possible.", "R 的每一行是 1 和 0 的一种组合，叫作一种<strong>模式 (pattern)</strong>。拖动滑块增加变量，看可能有多少种模式。"),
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
      badge: t("Step 7 · Pattern Shapes", "第 7 步 · 模式的形状"),
      badgeTone: "teal",
      title: t("Missing cells can form three shapes", "缺失的格子可以排成三种形状"),
      body:
        t("Depending on where the NAs sit, they form different shapes. Switch the shape and look at the dashed NA cells.", "NA 所在的位置不同，会形成不同的形状。切换形状，看虚线框的 NA 格子。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-grid w3-shape'></div><div class='w3-legend'><span><i class='obs'></i>${t('observed', '观测到')}</span><span><i class='miss'></i>${t('missing (NA)', '缺失 (NA')}</span></div><div class='feedback-box ok w3-detail'></div>`;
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
          box.innerHTML = ['X1','X2','X3','Y'].map((n) => '<div class="h">' + n + '</div>').join('') + G[k].flat().map((v) => '<div class="c' + (v ? ' obs"' : ' miss"') + '>' + (v ? '\u2713' : 'NA') + '</div>').join('');
          det.innerHTML = D[k];
        };
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); show(b.dataset.k); });
        show('uni');
      },
    },
    {
      badge: t("Step 8 · Nonresponse Rates", "第 8 步 · 未应答率"),
      badgeTone: "teal",
      title: t("How much is missing? It depends on what you count", "缺了多少？取决于你数的是什么"),
      body:
        t("Knowing the shapes, the next question is <strong>how much</strong> is missing. One overall percentage cannot say how much usable data is left, because the denominator can change. There are five <strong>nonresponse rates</strong>. Tap one.", "知道了形状，下一个问题是缺了<strong>多少</strong>。一个总的百分比说不清还剩多少可用数据，因为分母可以不同。共有五种<strong>未应答率</strong>。点一个看看。"),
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
      badge: t("Step 9 · Percent Missing", "第 9 步 · 缺失百分比"),
      badgeTone: "teal",
      title: t("Percent missing is counted per variable", "缺失百分比要按每个变量来算"),
      body:
        t("Start with the simplest rate. This tiny dataset has 10 people and 3 variables. Tap a column header to count its missing cells.", "先看最简单的一种比率。这个小数据集有 10 个人、3 个变量。点一个列名，数一数它的缺失格子。"),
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
      badge: t("Step 10 · Attrition Rate", "第 10 步 · 流失率"),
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
      badge: t("Step 11 · Complete Cases", "第 11 步 · 完整个案"),
      badgeTone: "teal",
      title: t("Why the complete-case proportion is nearly useless", "为什么完整个案比例几乎没有用处"),
      body:
        t("If people drop out or skip items, how many fully observed rows are left? In both views every column has one NA cell, so every variable is 10% missing. Switch views and look at the green rows: those are the complete cases.", "有人退出或跳过题目时，还剩多少行是完整观测的？两种情况里，每一列都有一个 NA 格，所以每个变量都缺失 10%。切换一下，看绿色的行：那些就是完整个案。"),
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
      badge: t("Step 12 · Covariance Coverage", "第 12 步 · 协方差覆盖率"),
      badgeTone: "teal",
      title: t("Covariance coverage: how often are two variables both observed?", "协方差覆盖率：两个变量同时有值的情况占几成？"),
      body:
        t("A row is complete only if <em>every</em> variable is observed, so complete cases can be rare. Many analyses only need <strong>two</strong> variables at a time. Tap two column headers to choose a pair; rows where <strong>both</strong> are observed turn green.", "一行要<strong>每个</strong>变量都有值才算完整，所以完整个案可能很少。很多分析一次只需要<strong>两个</strong>变量。点两个列名，选一对变量；<strong>两个都</strong>观测到的行会变绿。"),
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
      badge: t("Step 13 · Coverage by Pattern", "第 13 步 · 按模式算覆盖率"),
      badgeTone: "teal",
      title: t("10 people in two patterns: coverage for each pair", "10 人分成两种模式：每一对的覆盖率"),
      body:
        t("Coverage can also be computed from the patterns instead of the raw rows. 5 people have the first pattern and 5 have the second. Choose a pair; the groups that have both variables are highlighted.", "覆盖率也可以不看原始行，而从模式来算。5 人属于第一种模式，5 人属于第二种。选一对变量；两者都有的组会被标出。"),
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
      badge: t("Step 14 · FMI", "第 14 步 · FMI 缺失信息比例"),
      badgeTone: "teal",
      title: t("FMI: how much of an estimate’s uncertainty comes from missing data", "FMI：一个估计的不确定性中，有多少来自缺失数据"),
      body:
        t("Beyond counting gaps, we can ask how much uncertainty the missing data add. The bar splits the uncertainty of <strong>one estimated parameter</strong>, such as a mean. Move the slider.", "除了数缺失，还可以问缺失数据增加了多少不确定性。这根条把某一个估计参数（例如均值）的不确定性分成两部分。拖动滑块。"),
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
      badge: t("Step 15 · Reading md.pattern()", "第 15 步 · 读懂 md.pattern()"),
      badgeTone: "teal",
      title: t("md.pattern(): each row is a pattern, not a person", "md.pattern()：每一行是一种模式，不是一个人"),
      body:
        t("For real datasets, the software R summarizes missing patterns with <code>md.pattern(data)</code>. Tap a part of the output to see what it means.", "对真实数据集，统计软件 R 用 md.pattern(data) 汇总缺失模式。点输出的某个部分，看它是什么意思。"),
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
      badge: t("Step 16 · The Totals Row", "第 16 步 · 合计行"),
      badgeTone: "teal",
      title: t("15 people, 3 patterns, and a totals row at the bottom", "15 人、3 种模式，底部还有一行合计"),
      body:
        t("The same output has one more row to read. People 1–10 answered everything, 11–13 are missing only C, and 14–15 are missing A and C. The output adds a <strong>last row</strong>. Tap a chip.", "同一个输出还有一行要读。第 1–10 人全部作答，第 11–13 人只缺 C，第 14–15 人缺 A 和 C。输出在底部加了<strong>最后一行</strong>。点一个标签。"),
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
      badge: t("Step 17 · Three Mechanisms", "第 17 步 · 三种机制"),
      badgeTone: "coral",
      title: t("Why is Income missing? The same 6 people, three different causes", "收入为什么缺失？同样 6 个人，三种不同的原因"),
      body:
        t("We know <em>where</em> values are missing (R). Now ask <em>why</em>: <strong>what does the chance of missingness depend on?</strong> Switch the mechanism. Orange marks what drives the missingness; red marks the NA.", "我们知道值<strong>在哪里</strong>缺失（R）。现在问<strong>为什么</strong>：<strong>缺失的概率取决于什么？</strong>切换机制。橙色标出导致缺失的原因，红色标出 NA。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-mech'></div><div class='w3-dep'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='mcar'>MCAR</button><button class='toggle-btn' data-k='mar'>MAR</button><button class='toggle-btn' data-k='mnar'>MNAR</button></div><button class='btn btn-secondary btn-sm w3-peek' style='width:100%;margin-top:8px;'></button>`;
        const ROWS = [['S1', 21, 2200, 0, 0, 0], ['S2', 24, 2800, 1, 0, 0], ['S3', 35, 4500, 0, 0, 0], ['S4', 52, 5200, 0, 1, 0], ['S5', 58, 8900, 0, 1, 1], ['S6', 61, 9600, 1, 1, 1]];
        const IDX = { mcar: 3, mar: 4, mnar: 5 };
        const ORANGE = 'background:rgba(232,89,12,0.16);';
        const D = {
          mcar: t("<strong>MCAR · depends on nothing.</strong> The NAs are pure chance (S2 and S6), like coffee spilled on two surveys. Age and income play no role.<br><span style='font-family:var(--font-mono)'>P(R | Ymis, Yobs) = P(R)</span>", "<strong>MCAR · 与任何东西都无关。</strong>NA 纯属偶然（S2 和 S6），就像两份问卷被泼了咖啡。年龄和收入都不起作用。<br><span style='font-family:var(--font-mono)'>P(R | Ymis, Yobs) = P(R)</span>"),
          mar: t("<strong>MAR · depends on an observed variable.</strong> Everyone over 50 (S4, S5, S6) has Income missing. Age is observed for all, so the cause is visible. Within an age group, high and low earners skip equally. Despite its name, MAR is not pure chance.<br><span style='font-family:var(--font-mono)'>P(R | Ymis, Yobs) = P(R | Yobs)</span>", "<strong>MAR · 取决于已观测到的变量。</strong>50 岁以上的人（S4、S5、S6）收入都缺失。年龄每个人都观测到了，所以原因看得见。同一年龄组里，高收入和低收入的人跳过的比例相同。虽然名字里有 Random，MAR 并不是纯偶然。<br><span style='font-family:var(--font-mono)'>P(R | Ymis, Yobs) = P(R | Yobs)</span>"),
          mnar: t("<strong>MNAR · depends on the missing value itself.</strong> Only the two highest earners (S5, S6) refuse to report income. Their income is exactly what is missing, so the cause is hidden. Press “Peek” to see it.<br><span style='font-family:var(--font-mono)'>P(R | Ymis, Yobs) ≠ P(R | Yobs)</span>", "<strong>MNAR · 取决于缺失值本身。</strong>只有收入最高的两人（S5、S6）拒绝报告收入。他们的收入恰恰就是缺失的东西，所以原因被藏起来了。点“偷看”就能看到。<br><span style='font-family:var(--font-mono)'>P(R | Ymis, Yobs) ≠ P(R | Yobs)</span>"),
        };
        const DEP = {
          mcar: t("<span style='opacity:.55'>nothing</span> &nbsp;✗&nbsp;→&nbsp; <strong style='color:#E03131'>Income missing?</strong>", "<span style='opacity:.55'>没有任何东西</span> &nbsp;✗&nbsp;→&nbsp; <strong style='color:#E03131'>收入缺失？</strong>"),
          mar: t("<strong style='color:#D9480F'>Age (observed)</strong> &nbsp;→&nbsp; <strong style='color:#E03131'>Income missing?</strong>", "<strong style='color:#D9480F'>年龄（已观测）</strong> &nbsp;→&nbsp; <strong style='color:#E03131'>收入缺失？</strong>"),
          mnar: t("<strong style='color:#D9480F'>Income itself (the missing value)</strong> &nbsp;→&nbsp; <strong style='color:#E03131'>Income missing?</strong>", "<strong style='color:#D9480F'>收入本身（缺失的那个值）</strong> &nbsp;→&nbsp; <strong style='color:#E03131'>收入缺失？</strong>"),
        };
        let mech = 'mcar', peek = false;
        const box = stageHost.querySelector('.w3-mech');
        const dep = stageHost.querySelector('.w3-dep');
        const det = stageHost.querySelector('.w3-detail');
        const pk = extraHost.querySelector('.w3-peek');
        const draw = () => {
          const td = 'padding:4px 6px;text-align:right;';
          let h = '<table style="width:100%;border-collapse:collapse;font-size:13px;font-family:var(--font-mono)"><thead><tr style="border-bottom:1px solid var(--border);color:var(--text-subtle)"><th style="text-align:left;padding:5px">' + t("Person", "受访者") + '</th><th style="' + td + (mech === 'mar' ? ORANGE : '') + '">' + t("Age (observed)", "年龄（已观测）") + '</th><th style="' + td + '">' + t("Income (€)", "收入 (€)") + '</th><th style="' + td + '">R</th></tr></thead><tbody>';
          ROWS.forEach((r) => {
            const na = r[IDX[mech]];
            const ageHot = mech === 'mar' && r[1] > 50;
            const incHot = mech === 'mnar' && na;
            let cell;
            if (!na) cell = '€' + r[2];
            else if (mech === 'mnar') cell = peek ? '<span style="color:#E03131">NA</span> <span style="color:#D9480F;font-weight:700">(' + t("true ", "实为 ") + '€' + r[2] + ')</span>' : '<span style="color:#E03131;font-weight:700">NA</span> <span style="color:var(--text-subtle)">(?</span><span style="color:var(--text-subtle)">)</span>';
            else cell = peek ? '<span style="color:#E03131">NA</span> <span style="color:var(--text-subtle)">(' + t("true ", "实为 ") + '€' + r[2] + ')</span>' : '<span style="color:#E03131;font-weight:700">NA</span>';
            h += '<tr style="border-bottom:1px solid var(--border)"><td style="padding:4px 6px">' + r[0] + '</td><td style="' + td + (ageHot ? ORANGE + 'font-weight:700;color:#D9480F;' : '') + '">' + r[1] + '</td><td style="' + td + (incHot ? ORANGE : '') + (na && !peek && mech === 'mnar' ? '' : '') + '">' + cell + '</td><td style="' + td + (na ? 'color:#E03131;font-weight:700' : '') + '">' + (na ? 0 : 1) + '</td></tr>';
          });
          box.innerHTML = h + '</tbody></table>';
          dep.innerHTML = '<div class="w3-cap" style="margin-top:8px;font-size:13px;">' + DEP[mech] + '</div>';
          det.innerHTML = D[mech];
          pk.textContent = peek ? t("Hide true values again", "重新遮住真实值") : t("Peek at hidden true incomes", "偷看被藏起来的真实收入");
        };
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { mech = b.dataset.k; peek = false; bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); draw(); });
        pk.onclick = () => { peek = !peek; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 18 · Comparing the Three", "第 18 步 · 对比三种机制"),
      badgeTone: "coral",
      title: t("Same people, same question: what decides whether Income is missing?", "同样的人，同一个问题：什么决定收入是否缺失？"),
      body:
        t("Put the three mechanisms side by side. The difference is only <strong>where the cause sits</strong>: nowhere, in an observed column, or in the missing value itself.", "把三种机制并排比较。区别只在于<strong>原因在哪里</strong>：哪里都没有、在已观测的列里，还是在缺失值本身。"),
      mount({ stageHost, extraHost, unlock }) {
        const ROWS = [['S1', 21, 0, 0, 0], ['S2', 24, 1, 0, 0], ['S3', 35, 0, 0, 0], ['S4', 52, 0, 1, 0], ['S5', 58, 0, 1, 1], ['S6', 61, 1, 1, 1]];
        const IDX = { mcar: 2, mar: 3, mnar: 4 };
        const mini = (m) => {
          let h = '<div style="flex:1 1 0;min-width:0;border:1px solid var(--border);border-radius:10px;padding:6px 4px;text-align:center"><div style="font-weight:700;font-size:12.5px">' + m.toUpperCase() + '</div><table style="width:100%;border-collapse:collapse;font-size:11px;font-family:var(--font-mono);margin-top:4px"><tr style="color:var(--text-subtle)"><th>' + t("Age", "年龄") + '</th><th>' + t("Inc.", "收入") + '</th></tr>';
          ROWS.forEach((r) => {
            const na = r[IDX[m]];
            const ageHot = m === 'mar' && r[1] > 50;
            h += '<tr><td style="padding:2px;' + (ageHot ? 'background:rgba(232,89,12,0.16);color:#D9480F;font-weight:700;' : '') + '">' + r[1] + '</td><td style="padding:2px;' + (na ? 'color:#E03131;font-weight:700;' : '') + (m === 'mnar' && na ? 'background:rgba(232,89,12,0.16);' : '') + '">' + (na ? 'NA' : '✓') + '</td></tr>';
          });
          const foot = { mcar: t("no cause", "没有原因"), mar: t("← age", "← 年龄"), mnar: t("← income", "← 收入本身") }[m];
          return h + '</table><div style="font-size:11px;margin-top:4px;color:var(--text-muted)">' + foot + '</div></div>';
        };
        stageHost.innerHTML = '<div style="display:flex;gap:6px;">' + mini('mcar') + mini('mar') + mini('mnar') + '</div>' + `<table class='w2-tbl' style='margin-top:8px;'><thead><tr><th></th><th>MCAR</th><th>MAR</th><th>MNAR</th></tr></thead><tbody><tr><td>` + t("Depends on", "取决于") + `</td><td>` + t("nothing", "无关") + `</td><td>Yobs</td><td>Ymis</td></tr><tr><td>` + t("Cause visible?", "原因看得见？") + `</td><td>—</td><td>` + t("yes", "是") + `</td><td>` + t("no, hidden", "否，被隐藏") + `</td></tr><tr><td>` + t("Formula", "公式") + `</td><td style='font-family:var(--font-mono);font-size:10.5px;'>P(R) </td><td style='font-family:var(--font-mono);font-size:10.5px;'>P(R | Yobs)</td><td style='font-family:var(--font-mono);font-size:10.5px;'>P(R | Ymis, Yobs)</td></tr></tbody></table>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>` + t("<strong>Read the formula as:</strong> “the chance of the missingness pattern R, given …” MCAR: given nothing changes it. MAR: only the observed part matters, so the missing values can be dropped. MNAR: even knowing Yobs, the missing values still matter. MCAR is a special case of MAR. Remember what the three mean; the formulas are optional.", "<strong>公式这样读：</strong>“在……条件下，缺失模式 R 出现的概率”。MCAR：不给任何条件也不变。MAR：只有已观测部分有影响，所以缺失值可以去掉。MNAR：即使知道 Yobs，缺失值仍然有影响。MCAR 是 MAR 的特例。三种机制的含义必须记住；公式可以不背。") + `</div>`;
      },
    },
    {
      badge: t("Step 19 · Sort the Examples", "第 19 步 · 给例子分类"),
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
      badge: t("Step 20 · Which Mechanism?", "第 20 步 · 是哪种机制？"),
      badgeTone: "coral",
      title: t("The data cannot tell us which mechanism we have", "数据无法告诉我们是哪种机制"),
      body:
        t("We can now tell the mechanisms apart, but can the data tell us which one we actually have? A common idea: use logistic regression to predict the nonresponse indicator (missing = 1, observed = 0) from observed variables. Both popular conclusions are wrong. Tap a result.", "我们现在能区分三种机制了，但数据能告诉我们实际是哪一种吗？一种常见想法：用逻辑回归，从已观测变量预测未应答指标（缺失 = 1，观测到 = 0）。两种流行的结论都是错的。点一个结果。"),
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
      badge: t("Step 21 · Quick Check", "第 21 步 · 过关小测"),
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
