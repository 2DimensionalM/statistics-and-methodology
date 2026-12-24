// Stage 2.2: Missing Data Patterns, Covariance Coverage, md.pattern() & MCAR/MAR/MNAR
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
      badge: t("Step 1 · Missingness Patterns", "第 1 步 · 缺失形状"),
      title: t("First look at the shape of the missing cells", "先看整张表上「空格」排成什么形状"),
      body:
        t("Don't rush to delete NA rows! First check the <strong>Missingness Pattern</strong>: <span class='term-pill'>Univariate</span> has gaps in only one column; <span class='term-pill teal'>Monotone</span> forms a staircase (like longitudinal dropout); <span class='term-pill coral'>Arbitrary</span> has gaps scattered everywhere.", "遇到 NA 别急着删行！先分辨三种<strong>缺失模式 (Missingness Pattern)</strong>：<span class='term-pill'>Univariate (单变量)</span> 只有一列缺；<span class='term-pill teal'>Monotone (单调)</span> 像追踪退组一样能排成阶梯；<span class='term-pill coral'>Arbitrary (任意)</span> 东缺一块西缺一块，排不成阶梯。"),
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
      },
    },
    {
      badge: t("Step 2 · Covariance Coverage", "第 2 步 · 核心计算"),
      badgeTone: "teal",
      title: t("Covariance Coverage: how often are two variables both observed?", "协方差覆盖率 (Covariance Coverage)：这一对变量同时有值占几成？"),
      body:
        t("<strong>Covariance Coverage</strong> asks: for a given pair of variables (say <strong>X and Z</strong>), what percentage of rows have <strong>both columns observed</strong>? In the 4-row table below, only rows 1 and 3 have both X and Z present → <strong>2 / 4 = 50%</strong>!", "期末综合测验有原题让你算百分比！<strong>Covariance Coverage</strong> 问的是：对于任意一对变量（比如 <strong>X 和 Z</strong>），<strong>两列同时都不缺</strong>的行数占总行数的百分之几？看下表共 4 人，只有第 1、3 行 X 和 Z 同时有值 → <strong>2 / 4 = 50%</strong>！"),
      mount({ stageHost }) {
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
      },
    },
    {
      badge: t("Step 3 · Reading md.pattern()", "第 3 步 · 读懂 md.pattern()"),
      badgeTone: "teal",
      title: t("Reading R's mice::md.pattern(): which number is complete cases?", "看懂 R 的 mice::md.pattern() 矩阵：哪个数是完整样本数？"),
      body:
        t("For large datasets, R summarizes missing patterns with <code>md.pattern(data)</code>. Below is an <strong>R output example</strong>. It is a <strong>summary table</strong>: each row is one <strong>missing pattern</strong>, not one person. Inside the matrix, <strong>1 = observed, 0 = missing</strong>; the <strong>left column</strong> counts how many people have that pattern, so adding the whole left column gives the total: <strong>N = 420+38+22+4 = 484</strong>; the <strong>right column</strong> counts missing columns. So the left count on the <strong>all-1s top row</strong> is the number of <strong>Complete Cases</strong>!", "刚才用手算了 4 人的两两覆盖率；真实数据动辄几百上千人，R 会用 <code>md.pattern(data)</code> 帮我们汇总。下面是一份 <strong>R 软件输出示例</strong>。它是一张<strong>汇总表</strong>：每一行不是一个人，而是一种<strong>缺失模式</strong>。中间的 <strong>1 = 有值、0 = 缺失</strong>；<strong>最左列</strong>是有多少人属于这种模式，所以把最左列全部加起来就是总人数：<strong>N = 420+38+22+4 = 484 人</strong>；<strong>最右列</strong>是该组合缺了几列。所以<strong>第一行全是 1（最右为 0）</strong>对应的最左数字，就是<strong>完整样本数 (Complete Cases)</strong>！"),
      mount({ stageHost }) {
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
      },
    },
    {
      badge: t("Step 4 · Three Mechanisms", "第 4 步 · 核心三大机制"),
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
      },
    },
    {
      badge: t("Step 5 · Quick Check", "第 5 步 · 过关小测"),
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
