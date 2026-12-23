// Stage 2.1: Data Science Cycle, Research Design & Confounding, Anscombe/EDA, EDA vs CDA
import { el, svgEl, makePlot, createStepPlayer, createQuizBlock } from "../engine.js";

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
      badge: "第 1 步 · 数据科学周期",
      title: "Data Science Cycle：哪一步永远必须做，哪几步可选？",
      body:
        "数据科学周期是<strong>迭代循环</strong>的（并非一条直线走到底）。考试常考哪些步骤是<strong>每次分析都必须包含</strong>的：<br/>• <strong>Define problem（明确问题）</strong>：<strong>永远必须！</strong>（没有研究问题和设计，分析就无从谈起）。<br/>• <strong>Collect data（采集新数据）</strong>：<strong>不是必须</strong>（常常直接用现成的二手数据）。<br/>• <strong>Formulate hypotheses（提出假设）</strong>：<strong>不是必须</strong>（纯探索或预测任务不一定先设假设）。",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
            <div style="background:#E6FCF5;border:1.5px solid #0CA678;border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:#087F5B;font-size:12.5px;">Define Problem</div>
              <div style="font-size:11px;color:#087F5B;margin-top:4px;font-weight:700;">永远必须 ✓</div>
            </div>
            <div style="background:#F3F1EC;border:1px solid var(--border);border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:var(--text);font-size:12.5px;">Collect Data</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">可选（可用二手数据）</div>
            </div>
            <div style="background:#F3F1EC;border:1px solid var(--border);border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:var(--text);font-size:12.5px;">Hypotheses</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">可选（探索/预测可无）</div>
            </div>
          </div>
          <div class="formula-box" style="margin-top:10px;font-size:12px;">
            无论是不是做实验，<strong>Research Design（研究设计）</strong>在数据科学里永远至关重要！
          </div>
        `;
      },
    },
    {
      badge: "第 2 步 · 实验 vs 观察",
      title: "能不能下因果结论，看研究设计有没有随机分组！",
      body:
        "切换下面两种设计：<strong>观察性研究 (Observational Study)</strong> 中可能藏着<strong>混淆变量 (Confounder)</strong>，所以只能下「关联」结论；只有<strong>随机实验 (Experiment)</strong> 通过随机分组切断混淆，才能推导因果！",
      mount({ stageHost, extraHost }) {
        let mode = "obs";
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 165" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bObs = el("button", { className: "toggle-btn active", text: "观察性研究（有混淆）" });
        const bExp = el("button", { className: "toggle-btn", text: "随机实验（可推因果）" });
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
            svg.appendChild(box(120, 12, 120, 36, "混淆 Z (如气温)", "#FFF4E6", "#E8590C", "#9C3608"));
            svg.appendChild(box(24, 106, 112, 38, "X (冰淇淋销量)", "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(box(224, 106, 112, 38, "Y (溺水人数)", "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(svgEl("line", { x1: 155, y1: 48, x2: 88, y2: 106, stroke: "#E8590C", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 205, y1: 48, x2: 272, y2: 106, stroke: "#E8590C", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 136, y1: 125, x2: 224, y2: 125, stroke: "#8C928C", "stroke-width": 2, "stroke-dasharray": "5 3" }));
            const lbl = svgEl("text", { x: 180, y: 118, "text-anchor": "middle", fill: "#E03131", "font-size": 10.5, "font-weight": 700 });
            lbl.textContent = "虚假相关 ≠ 因果";
            svg.appendChild(lbl);
          } else {
            svg.appendChild(box(106, 12, 148, 36, "随机分组 (Randomization)", "#E6FCF5", "#0CA678", "#087F5B"));
            svg.appendChild(box(24, 106, 112, 38, "X (主动干预)", "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(box(224, 106, 112, 38, "Y (结果指标)", "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(svgEl("line", { x1: 155, y1: 48, x2: 88, y2: 106, stroke: "#0CA678", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 136, y1: 125, x2: 224, y2: 125, stroke: "#0CA678", "stroke-width": 2.2 }));
            const lbl = svgEl("text", { x: 180, y: 118, "text-anchor": "middle", fill: "#0CA678", "font-size": 10.5, "font-weight": 700 });
            lbl.textContent = "切断混淆 → 可推因果";
            svg.appendChild(lbl);
          }
        }
        bObs.onclick = () => { mode = "obs"; bObs.classList.add("active"); bExp.classList.remove("active"); draw(); };
        bExp.onclick = () => { mode = "exp"; bExp.classList.add("active"); bObs.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: "第 3 步 · 为什么必须做 EDA",
      badgeTone: "teal",
      title: "Anscombe 四重奏：相同的回归摘要，完全不同的数据！",
      body:
        "切换下面 3 组数据：它们的<strong>均值、斜率 (0.50)、截距 (3.00)、R² (0.67) 几乎完全一模一样</strong>！如果只看数字不画图做 <span class='term-pill teal'>EDA (探索性数据分析)</span>，就会漏掉隐藏的弧线和异常点。",
      mount({ stageHost, extraHost }) {
        let key = "linear";
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn active", text: "正常直线" });
        const b2 = el("button", { className: "toggle-btn", text: "隐藏弧线" });
        const b3 = el("button", { className: "toggle-btn", text: "单个异常点" });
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
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "截距 b₀" }), el("span", { className: "v", text: "3.00" })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "斜率 b₁" }), el("span", { className: "v", text: "0.50" })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "R²" }), el("span", { className: "v", text: "0.67" })]));
        }
        const btns = [b1, b2, b3], keys = ["linear", "curve", "outlier"];
        btns.forEach((b, i) => b.onclick = () => { key = keys[i]; btns.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        draw();
      },
    },
    {
      badge: "第 4 步 · EDA 与 CDA 分工",
      badgeTone: "coral",
      title: "先探索 (EDA)，绝不拿同一份数据做验证 (CDA)！",
      body:
        "分清两件事：<br/>• <span class='term-pill teal'>EDA (Exploratory)</span>：画图找规律、发现异常、<strong>产生新假设</strong>（比如原本猜直线，画图发现其实是弯的 → 应该修改模型想法）。<br/>• <span class='term-pill'>CDA (Confirmatory)</span>：用<strong>独立的新数据</strong>严格检验预先提出的假设。<br/>如果在同一份数据里「看图挑出显著规律，再拿它自己算 p 值宣称验证成功」，就会导致假阳性膨胀（HARKing / p-hacking）！",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            <div class="stat-pill good"><span class="k">EDA（探索阶段）</span><span class="v">看图找线索、提假设</span></div>
            <div class="stat-pill highlight"><span class="k">CDA（验证阶段）</span><span class="v">用新数据验预设假设</span></div>
          </div>
        `;
      },
    },
    {
      badge: "第 5 步 · 过关小测",
      badgeTone: "amber",
      title: "考场真题风：Data Science Cycle 与 EDA/CDA",
      body:
        "你在做 <strong>EDA</strong> 时意外发现「喝咖啡杯数」和「周三成绩」相关性很高，于是立刻用<strong>同一份数据</strong>跑了 p 值检验并宣称「严格验证了新假设」。同时有人说「每次分析都必须亲自重新收集新数据」。哪项判断正确？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">EDA（产生假设） ≠ CDA（独立验证） &nbsp;|&nbsp; Define Problem 永远必须</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 只要 p < 0.05 就算严格验证了假设；且每次分析都必须自己重新 Collect data。",
              "B. 两者都错了：① 不能在同一批数据里先探索再验证（混淆了 <strong>EDA 与 CDA</strong>，应另用独立数据做 CDA）；② Data Science Cycle 中 <strong>Define problem</strong> 必须做，但 Collect data 可用二手数据替代。",
              "C. 应该多试 50 个变量，挑 p 值最小的那个直接发表。",
            ],
            correctIndex: 1,
            okText: "<strong>全部答对！</strong> 既防住了 EDA/CDA 混淆，也记牢了 Data Science Cycle 的必选与可选步骤！",
            badText: "回顾第 1 步和第 4 步：不能在同一份数据上既探索又验证，且 Collect data 不是每次都必须（可用现成数据）！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 2.1，认识缺失值与描述指标", onComplete });
}
