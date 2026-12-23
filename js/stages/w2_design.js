// Stage 2.1: Data Science Cycle, Research Design & Confounding, Anscombe/EDA, EDA vs CDA
import { t, el, svgEl, makePlot, createStepPlayer, createQuizBlock  } from "../engine.js";

const ANSCOMBE = {
  linear: [
    { x: 4, y: 4.26 }, { x: 5, y: 5.68 }, { x: 6, y: 7.24 }, { x: 7, y: 4.82 }, { x: 8, y: 6.95 },
    { x: 9, y: 8.81 }, { x: 10, y: 8.04 }, { x: 11, y: 8.33 }, { x: 12, y: 10.84 }, { x: 13, y: 7.58 }, { x: 14, y: 9.96 },
  ],
  curve: [
    { x: 4, y: 3.10 }, { x: 5, y: 4.74 }, { x: 6, y: 6.13 }, { x: 7, y: 7.26 }, { x: 8, y: 8.14 },
    { x: 9, y: 8.77 }, { x: 10, y: 9.14 }, { x: 11, y: 9.26 }, { x: 12, y: 9.13 }, { x: 13, y: 8.74 }, { x: 14, y: 8.10 },
  ],
  outlier: [
    { x: 4, y: 5.39 }, { x: 5, y: 5.73 }, { x: 6, y: 6.08 }, { x: 7, y: 6.42 }, { x: 8, y: 6.77 },
    { x: 9, y: 7.11 }, { x: 10, y: 7.46 }, { x: 11, y: 7.81 }, { x: 12, y: 8.15 }, { x: 13, y: 12.74 }, { x: 14, y: 8.84 },
  ],
};

export function mountW2Design(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Data Science Cycle", "第 1 步 · 数据科学周期"),
      title: t("Data Science Cycle: what is always required vs optional?", "Data Science Cycle：哪一步永远必须做，哪几步可选？"),
      body:
        t("The Data Science Cycle is <strong>iterative</strong>, not a one-way checklist. Notice which steps are always required:<br/>• <strong>Define problem</strong>: <strong>Always required!</strong> Without a clear question and design, analysis has no direction.<br/>• <strong>Collect new data</strong>: <strong>Optional</strong> (you often analyze existing secondary data).<br/>• <strong>Formulate hypotheses</strong>: <strong>Optional</strong> (pure exploration or prediction does not require formal hypotheses up front).", "数据科学周期是<strong>迭代循环</strong>的（并非一条直线走到底）。考试常考哪些步骤是<strong>每次分析都必须包含</strong>的：<br/>• <strong>Define problem（明确问题）</strong>：<strong>永远必须！</strong>（没有研究问题和设计，分析就无从谈起）。<br/>• <strong>Collect data（采集新数据）</strong>：<strong>不是必须</strong>（常常直接用现成的二手数据）。<br/>• <strong>Formulate hypotheses（提出假设）</strong>：<strong>不是必须</strong>（纯探索或预测任务不一定先设假设）。"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
            <div style="background:#E6FCF5;border:1.5px solid #0CA678;border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:#087F5B;font-size:12.5px;">Define Problem</div>
              <div style="font-size:11px;color:#087F5B;margin-top:4px;font-weight:700;">${t("Always required ✓", "永远必须 ✓")}</div>
            </div>
            <div style="background:#F3F1EC;border:1px solid var(--border);border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:var(--text);font-size:12.5px;">Collect Data</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${t("Optional (can use existing data)", "可选（可用二手数据）")}</div>
            </div>
            <div style="background:#F3F1EC;border:1px solid var(--border);border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:var(--text);font-size:12.5px;">Hypotheses</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${t("Optional (not needed for EDA/pred)", "可选（探索/预测可无）")}</div>
            </div>
          </div>
          <div class="formula-box" style="margin-top:10px;font-size:12px;">
            ${t("Experiment or not, <strong>Research Design</strong> is always essential in data science!", "无论是不是做实验，<strong>Research Design（研究设计）</strong>在数据科学里永远至关重要！")}
          </div>
        `;
      },
    },
    {
      badge: t("Step 2 · Experiment vs Observational", "第 2 步 · 实验 vs 观察"),
      title: t("Causation depends on randomization, not the formula", "能不能下因果结论，看研究设计有没有随机分组！"),
      body:
        t("In Chapter 1 we fit lines to clean data. In the real world, <strong>Research Design</strong> decides whether you can claim causation: only a <strong>randomized experiment</strong> breaks <strong>confounders</strong> through random assignment, while an <strong>observational study</strong> shows association only!", "第 1 章我们直接拿着干净数据画直线。但真实世界里，<strong>研究设计 (Research Design)</strong> 决定你能不能下因果结论：只有<strong>随机对照实验 (Experiment)</strong> 才能通过随机分组排除<strong>混淆变量 (Confounder)</strong>；<strong>观察性研究 (Observational Study)</strong> 只能看关联！"),
      mount({ stageHost, extraHost }) {
        let mode = "obs";
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 165" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bObs = el("button", { className: "toggle-btn active", text: t("Observational (confounded)", "观察性研究（有混淆）") });
        const bExp = el("button", { className: "toggle-btn", text: t("Randomized Experiment (causal)", "随机实验（可推因果）") });
        toggle.appendChild(bObs); toggle.appendChild(bExp);
        extraHost.appendChild(toggle);

        function box(x, y, w, h, label, fill, stroke, tc = "#1F2421") {
          const g = svgEl("g");
          g.appendChild(svgEl("rect", { x, y, width: w, height: h, rx: 10, fill, stroke, "stroke-width": 1.6 }));
          const t = svgEl("text", { x: x + w / 2, y: y + h / 2 + 4, "text-anchor": "middle", fill: tc, "font-size": 12, "font-weight": 700 });
          t.textContent = label;
          g.appendChild(t);
          return g;
        }
        function draw() {
          svg.innerHTML = "";
          if (mode === "obs") {
            svg.appendChild(box(120, 12, 120, 36, t("Confounder Z (e.g., Heat)", "混淆 Z (如气温)"), "#FFF4E6", "#E8590C", "#9C3608"));
            svg.appendChild(box(24, 106, 112, 38, t("X (Ice Cream)", "X (冰淇淋销量)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(box(224, 106, 112, 38, t("Y (Drownings)", "Y (溺水人数)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(svgEl("line", { x1: 155, y1: 48, x2: 88, y2: 106, stroke: "#E8590C", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 205, y1: 48, x2: 272, y2: 106, stroke: "#E8590C", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 136, y1: 125, x2: 224, y2: 125, stroke: "#8C928C", "stroke-width": 2, "stroke-dasharray": "5 3" }));
            const lbl = svgEl("text", { x: 180, y: 118, "text-anchor": "middle", fill: "#E03131", "font-size": 10.5, "font-weight": 700 });
            lbl.textContent = t("Spurious link ≠ causation", "虚假相关 ≠ 因果");
            svg.appendChild(lbl);
          } else {
            svg.appendChild(box(106, 12, 148, 36, t("Randomization", "随机分组 (Randomization)"), "#E6FCF5", "#0CA678", "#087F5B"));
            svg.appendChild(box(24, 106, 112, 38, t("X (Treatment)", "X (主动干预)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(box(224, 106, 112, 38, t("Y (Outcome)", "Y (结果指标)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(svgEl("line", { x1: 155, y1: 48, x2: 88, y2: 106, stroke: "#0CA678", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 136, y1: 125, x2: 224, y2: 125, stroke: "#0CA678", "stroke-width": 2.2 }));
            const lbl = svgEl("text", { x: 180, y: 118, "text-anchor": "middle", fill: "#0CA678", "font-size": 10.5, "font-weight": 700 });
            lbl.textContent = t("Confounders broken → causal", "切断混淆 → 可推因果");
            svg.appendChild(lbl);
          }
        }
        bObs.onclick = () => { mode = "obs"; bObs.classList.add("active"); bExp.classList.remove("active"); draw(); };
        bExp.onclick = () => { mode = "exp"; bExp.classList.add("active"); bObs.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 3 · Why Plot First (EDA)", "第 3 步 · 为什么必须做 EDA"),
      badgeTone: "teal",
      title: t("Anscombe's Quartet: identical summary numbers, totally different data", "Anscombe 四重奏：相同的回归摘要，完全不同的数据！"),
      body:
        t("Meet <strong>Anscombe's Quartet</strong>. Switch between the 3 datasets below: their <strong>means, slope (0.50), intercept (3.00), and R² (0.67) are practically identical</strong>! If you only read numbers without plotting (<span class='term-pill teal'>EDA</span>), curves and outliers will fool you.", "这就是著名的 <strong>Anscombe's Quartet</strong>。切换下面 3 组数据：它们的<strong>均值、斜率 (0.50)、截距 (3.00)、R² (0.67) 几乎完全一模一样</strong>！如果只看回归表不画图做 <span class='term-pill teal'>EDA (探索性数据分析)</span>，就会被曲线和异常点骗惨。"),
      mount({ stageHost, extraHost }) {
        let key = "linear";
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn active", text: t("Clean linear", "正常直线") });
        const b2 = el("button", { className: "toggle-btn", text: t("Hidden curve", "隐藏弧线") });
        const b3 = el("button", { className: "toggle-btn", text: t("Single outlier", "单个异常点") });
        toggle.appendChild(b1); toggle.appendChild(b2); toggle.appendChild(b3);
        const strip = el("div", { className: "stat-strip" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);

        function draw() {
          const pts = ANSCOMBE[key];
          const { sx, sy, layer } = makePlot(svg, { xDomain: [2, 16], yDomain: [2, 14], xLabel: "X", yLabel: "Y" });
          layer.appendChild(svgEl("line", { x1: sx(2), y1: sy(3 + 0.5 * 2), x2: sx(16), y2: sy(3 + 0.5 * 16), stroke: "#3B5BDB", "stroke-width": 2.3 }));
          pts.forEach((p) => {
            const isOut = key === "outlier" && p.y > 12;
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: isOut ? 6.5 : 4.8, fill: isOut ? "#E03131" : "#1F2421", stroke: "#fff", "stroke-width": 1.2 }));
          });
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("Intercept b₀", "截距 b₀") }), el("span", { className: "v", text: "3.00" })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("Slope b₁", "斜率 b₁") }), el("span", { className: "v", text: "0.50" })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "R²" }), el("span", { className: "v", text: "0.67" })]));
        }
        const btns = [b1, b2, b3], keys = ["linear", "curve", "outlier"];
        btns.forEach((b, i) => b.onclick = () => { key = keys[i]; btns.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        draw();
      },
    },
    {
      badge: t("Step 4 · EDA vs CDA", "第 4 步 · EDA 与 CDA 分工"),
      badgeTone: "coral",
      title: t("Explore first (EDA), never confirm (CDA) on the same data!", "先探索 (EDA)，绝不拿同一份数据做验证 (CDA)！"),
      body:
        t("Keep two phases separate:<br/>• <span class='term-pill teal'>EDA (Exploratory)</span>: plot the data, spot patterns and anomalies, and <strong>generate hypotheses</strong>.<br/>• <span class='term-pill'>CDA (Confirmatory)</span>: formally test pre-specified hypotheses on <strong>independent new data</strong>.<br/>Fishing for a pattern in EDA and then running a p-value on that exact same data inflates false positives (HARKing / p-hacking)!", "分清两件事：<br/>• <span class='term-pill teal'>EDA (Exploratory)</span>：画图找规律、发现异常、<strong>产生新假设</strong>（比如原本猜直线，画图发现其实是弯的 → 应该修改模型想法）。<br/>• <span class='term-pill'>CDA (Confirmatory)</span>：用<strong>独立的新数据</strong>严格检验预先提出的假设。<br/>如果在同一份数据里「看图挑出显著规律，再拿它自己算 p 值宣称验证成功」，就会导致假阳性膨胀（HARKing / p-hacking）！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            ${t(`<div class="stat-pill good"><span class="k">EDA (Explore)</span><span class="v">Plot & generate ideas</span></div>`, `<div class="stat-pill good"><span class="k">EDA（探索阶段）</span><span class="v">看图找线索、提假设</span></div>`)}
            ${t(`<div class="stat-pill highlight"><span class="k">CDA (Confirm)</span><span class="v">Test on new data</span></div>`, `<div class="stat-pill highlight"><span class="k">CDA（验证阶段）</span><span class="v">用新数据验预设假设</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 5 · Quick Check", "第 5 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Data Science Cycle & EDA/CDA", "过关小测：Data Science Cycle 与 EDA/CDA"),
      body:
        t("During <strong>EDA</strong>, you notice coffee cups correlate with Wednesday grades, so you immediately run a p-value on the <strong>same dataset</strong> and claim you confirmed a new hypothesis. Meanwhile someone says every analysis must collect brand-new data. Which is right?", "你在做 <strong>EDA</strong> 时意外发现「喝咖啡杯数」和「周三成绩」相关性很高，于是立刻用<strong>同一份数据</strong>跑了 p 值检验并宣称「严格验证了新假设」。同时有人说「每次分析都必须亲自重新收集新数据」。哪项判断正确？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("EDA (generate) ≠ CDA (confirm independently) &nbsp;|&nbsp; Define Problem always required", "EDA（产生假设） ≠ CDA（独立验证） &nbsp;|&nbsp; Define Problem 永远必须")}</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. As long as p < 0.05, the hypothesis is confirmed; and you must always collect new data.", "A. 只要 p < 0.05 就算严格验证了假设；且每次分析都必须自己重新 Collect data。"),
              t("B. Both claims are wrong: (1) you cannot explore and confirm on the same data (mixing <strong>EDA and CDA</strong>—confirm on independent data); (2) <strong>Define problem</strong> is always required, whereas Collect data is optional when secondary data exist.", "B. 两者都错了：① 不能在同一批数据里先探索再验证（混淆了 <strong>EDA 与 CDA</strong>，应另用独立数据做 CDA）；② Data Science Cycle 中 <strong>Define problem</strong> 必须做，但 Collect data 可用二手数据替代。"),
              t("C. Test 50 more variables and publish whichever has the smallest p-value.", "C. 应该多试 50 个变量，挑 p 值最小的那个直接发表。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> You kept EDA and CDA separate and nailed what is required vs optional in the Data Science Cycle.", "<strong>全部答对！</strong> 既防住了 EDA/CDA 混淆，也记牢了 Data Science Cycle 的必选与可选步骤！"),
            badText: t("Check Steps 1 and 4: never explore and confirm on the same data, and Collect data is not required when existing data work!", "回顾第 1 步和第 4 步：不能在同一份数据上既探索又验证，且 Collect data 不是每次都必须（可用现成数据）！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.1 & explore missing data", "完成 2.1，认识缺失值与描述指标"), onComplete });
}
