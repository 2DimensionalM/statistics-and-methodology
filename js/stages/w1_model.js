// Stage 1.1: Simple Linear Regression (SLR) Model, Residuals vs Errors, Intercept & Slope Traps
import { el, svgEl, makePlot, computeOLS, createStepPlayer, createQuizBlock } from "../engine.js";

const DATA = [
  { id: 1, x: 1, y: 48 },
  { id: 2, x: 2, y: 48 },
  { id: 3, x: 3, y: 58 },
  { id: 4, x: 4, y: 68 },
  { id: 5, x: 5, y: 68 },
];
const OLS = computeOLS(DATA); // Exact: b0 = 40, b1 = 6, meanX = 3, meanY = 58

export function mountW1Model(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · 先看现象",
      title: "不用公式，先认识贯穿本章的 5 位同学数据",
      body:
        "横轴是<strong>考前复习小时数 (X)</strong>，纵轴是<strong>统计考试成绩 (Y)</strong>。先看清这 5 位同学的原始分数表——接下来的 1.1 和 1.2，我们全程用<strong>这同一组 5 位同学</strong>一步步算出每个数字！",
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
        DATA.forEach((p) => {
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 6, fill: "#1F2421" }));
          const lb = svgEl("text", { x: sx(p.x) + 8, y: sy(p.y) - 6, fill: "#5F6660", "font-size": 10.5 });
          lb.textContent = "(" + p.x + ", " + p.y + ")";
          layer.appendChild(lb);
        });
        stageHost.appendChild(svg);
        extraHost.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:6px;"><thead><tr style="border-bottom:1.5px solid var(--border);color:var(--text-subtle);"><th style="padding:4px;text-align:center;">同学</th><th style="padding:4px;text-align:center;">复习 X (小时)</th><th style="padding:4px;text-align:center;">成绩 Y (分)</th></tr></thead><tbody>' +
          DATA.map((p) => '<tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:4px;text-align:center;">#' + p.id + '</td><td style="padding:4px;text-align:center;">' + p.x + '</td><td style="padding:4px;text-align:center;font-weight:700;">' + p.y + '</td></tr>').join("") +
          '</tbody></table>';
      },
    },
    {
      badge: "第 2 步 · 动手调直线",
      title: "一条直线只靠两个数决定：截距与斜率",
      body:
        "拖动滑块，把直线调到最贴近这 5 个点。<strong>截距 (Intercept)</strong> 是直线在 <code>X = 0</code> 处的起点高度；<strong>斜率 (Slope)</strong> 是 X 每多 1 小时，预测分数<strong>平均</strong>增加几分。",
      mount({ stageHost, extraHost }) {
        let b0 = 46, b1 = 3.0;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const eq = el("div", { className: "formula-box" });
        const v0 = el("span", { className: "slider-val" });
        const v1 = el("span", { className: "slider-val" });
        const r0 = el("input", { type: "range", min: "25", max: "55", step: "1", value: String(b0) });
        const r1 = el("input", { type: "range", min: "0", max: "10", step: "0.5", value: String(b1) });
        extraHost.appendChild(eq);
        extraHost.appendChild(el("div", { className: "controls-box" }, [
          el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "截距 b₀ (X=0 时起点)" }), v0]), r0]),
          el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "斜率 b₁ (每多 1 小时涨分)" }), v1]), r1]),
        ]));
        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(b0), x2: sx(6), y2: sy(b0 + b1 * 6), stroke: "#3B5BDB", "stroke-width": 2.6 }));
          layer.appendChild(svgEl("circle", { cx: sx(0), cy: sy(b0), r: 5, fill: "#E8590C" }));
          DATA.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" })));
          v0.textContent = b0.toFixed(0);
          v1.textContent = b1.toFixed(1);
          eq.innerHTML = "ŷ = <strong>" + b0.toFixed(0) + "</strong> + <strong>" + b1.toFixed(1) + "</strong> · X";
        }
        r0.oninput = (e) => { b0 = +e.target.value; draw(); };
        r1.oninput = (e) => { b1 = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 3 步 · 认识残差",
      title: "点一下任意散点，看它离最优直线 ŷ = 40 + 6X 差多少",
      body:
        "对这 5 位同学，最优直线是 <code>ŷ = 40 + 6X</code>。点击任意点查看它的预测值 <span class='term-pill'>ŷᵢ</span>、实际值 <span class='term-pill'>yᵢ</span>，以及竖直差距 <span class='term-pill coral'>Residual: eᵢ = yᵢ − ŷᵢ</span>。",
      mount({ stageHost, extraHost }) {
        let sel = 1;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const strip = el("div", { className: "stat-strip" });
        extraHost.appendChild(strip);
        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(OLS.b0), x2: sx(6), y2: sy(OLS.b0 + OLS.b1 * 6), stroke: "#3B5BDB", "stroke-width": 2.4 }));
          DATA.forEach((p, idx) => {
            const yhat = OLS.b0 + OLS.b1 * p.x, e = p.y - yhat, isSel = idx === sel;
            layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(yhat), x2: sx(p.x), y2: sy(p.y), stroke: e >= 0 ? "#0CA678" : "#E03131", "stroke-width": isSel ? 3.5 : 1.6, opacity: isSel ? 1 : 0.65 }));
            const c = svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: isSel ? 7.5 : 5.5, fill: isSel ? (e >= 0 ? "#0CA678" : "#E03131") : "#1F2421", stroke: "#fff", "stroke-width": 1.6, style: "cursor:pointer" });
            c.addEventListener("click", () => { sel = idx; draw(); });
            layer.appendChild(c);
          });
          const p = DATA[sel], yhat = OLS.b0 + OLS.b1 * p.x, e = p.y - yhat;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: "实际值 yᵢ" }), el("span", { className: "v", text: String(p.y) })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "预测值 ŷᵢ" }), el("span", { className: "v", text: String(Math.round(yhat)) })]));
          strip.appendChild(el("div", { className: "stat-pill " + (e >= 0 ? "good" : "warn") }, [el("span", { className: "k", text: "残差 eᵢ = yᵢ − ŷᵢ" }), el("span", { className: "v", text: (e >= 0 ? "+" : "") + Math.round(e) })]));
        }
        draw();
      },
    },
    {
      badge: "第 4 步 · 总体 vs 样本",
      title: "分清总体 (Population) 与样本 (Sample)",
      body:
        "统计考试必考符号区分：<strong>总体真实参数</strong>永远未知，用不带帽子的希腊字母 <span class='term-pill'>β₀, β₁, εᵢ (Error)</span>；我们用 5 位同学<strong>样本估算出的值</strong>，用带帽子的 <span class='term-pill teal'>β̂₀, β̂₁, eᵢ (Residual)</span>。",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill"><span class="k">总体真实模型 (未知)</span><span class="v">Y = β₀ + β₁X + ε</span></div><div class="stat-pill highlight"><span class="k">样本拟合直线 (可算)</span><span class="v">ŷ = 40 + 6X, e = y−ŷ</span></div></div>';
      },
    },
    {
      badge: "第 5 步 · 两大解读铁律",
      badgeTone: "coral",
      title: "解读斜率和截距前，先避开这两个坑",
      body:
        "① <strong>斜率只说「平均关联」</strong>：X 每加 1，预测的 Y <strong>平均</strong>变化 b₁——不是因果！<br/>② <strong>X = 0 外推陷阱 (Extrapolation)</strong>：下方是 <strong>R 软件在真实 Cars93 汽车数据上算出的回归线</strong>（马力全在 55~300 之间），强行延长到马力 = 0 得到 <code>−1.40 千美元</code>，现实中毫无意义！",
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 310], yDomain: [-8, 48], xLabel: "Horsepower (样本范围 55~300)", yLabel: "Price (千美元)" });
        layer.appendChild(svgEl("rect", { x: sx(0), y: sy(48), width: sx(55) - sx(0), height: sy(-8) - sy(48), fill: "rgba(224,49,49,0.09)" }));
        layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(-1.4), x2: sx(55), y2: sy(-1.4 + 0.15 * 55), stroke: "#E03131", "stroke-width": 2.2, "stroke-dasharray": "5 4" }));
        layer.appendChild(svgEl("line", { x1: sx(55), y1: sy(-1.4 + 0.15 * 55), x2: sx(300), y2: sy(-1.4 + 0.15 * 300), stroke: "#3B5BDB", "stroke-width": 2.8 }));
        layer.appendChild(svgEl("circle", { cx: sx(0), cy: sy(-1.4), r: 5.5, fill: "#E03131" }));
        const t = svgEl("text", { x: sx(8), y: sy(22), fill: "#E03131", "font-size": 10.5, "font-weight": 700 });
        t.textContent = "外推区 (无真实车)";
        layer.appendChild(t);
        stageHost.appendChild(svg);
      },
    },
    {
      badge: "第 6 步 · 过关小测",
      badgeTone: "amber",
      title: "考场实战：怎么解释这条 Cars93 回归线？",
      body:
        "R 在真实 Cars93 数据（样本最小马力 55）上拟合出 <code>ŷ = −1.40 + 0.15 · Horsepower</code>（单位：千美元）。以下哪句解释完全正确？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = '<div class="formula-box" style="margin:0;">R 软件输出 (Cars93): ŷ(Price) = −1.40 + 0.15 · Horsepower （马力范围 55 ~ 300）</div>';
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 只要把一辆车的马力调高 1 单位，就能因果导致它一定涨价 150 美元。",
              "B. 马力每增加 1 单位，汽车的<strong>平均预测价格</strong>增加 0.15 千美元（150 美元）；截距 −1.40 是马力 = 0 处的数学外推，没有现实含义。",
              "C. 截距 −1.40 说明 0 马力的车经销商会倒贴买家 1400 美元。",
            ],
            correctIndex: 1,
            okText: "<strong>完全正确！</strong> 斜率只表达「平均关联」，而超出样本范围的 X = 0 截距是外推！",
            badText: "回顾第 5 步：斜率只说「平均预测变化」非因果，且马力 = 0 超出样本范围属于外推！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 1.1，进入 OLS 与 R²", onComplete });
}