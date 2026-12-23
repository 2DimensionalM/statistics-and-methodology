// Stage 1.1: Simple Linear Regression (SLR) — Smooth Causal Narrative + 5-Student Worked Dataset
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
      title: "不用公式，先看 5 位同学的数据",
      body:
        "横轴是<strong>考前复习小时数 (X)</strong>，纵轴是<strong>统计考试成绩 (Y)</strong>。你能一眼看出：复习越久，分数大致越高——但复习 1 小时和 2 小时都考了 48 分，4 小时和 5 小时都考了 68 分，它们并不死板地排在一条线上。<strong>所以</strong>，我们要做的，是用一条直线抓住这个<strong>平均趋势</strong>。",
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
        DATA.forEach((p) => {
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 6, fill: "#1F2421" }));
          const lb = svgEl("text", { x: sx(p.x) + 8, y: sy(p.y) - 6, fill: "#5F6660", "font-size": 10.5 });
          lb.textContent = "(" + p.x + ", " + p.y + ")";
          layer.appendChild(lb);
        });
        stageHost.appendChild(svg);
      },
    },
    {
      badge: "第 2 步 · 动手调直线",
      title: "一条直线只靠两个数决定：截距与斜率",
      body:
        "既然要画一条直线来抓趋势，一条直线在数学上怎么唯一确定？拖动下面两个滑块亲自试试：<strong>截距 (Intercept)</strong> 定下直线在 <code>X = 0</code> 处的起点，<strong>斜率 (Slope)</strong> 定下 X 每多 1 小时预测分<strong>平均</strong>涨几分。<strong>所以</strong>，找回归线本质上就是在找最合适的 <code>b₀</code> 和 <code>b₁</code>。",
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
          v0.textContent = b0.toFixed(0); v1.textContent = b1.toFixed(1);
          eq.innerHTML = "ŷ = <strong>" + b0.toFixed(0) + "</strong> + <strong>" + b1.toFixed(1) + "</strong> · X";
        }
        r0.oninput = (e) => { b0 = +e.target.value; draw(); };
        r1.oninput = (e) => { b1 = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 3 步 · 认识残差",
      title: "点一下任意散点，看它离直线还差多少",
      body:
        "直线画好了（对这 5 位同学，最佳直线是 <code>ŷ = 40 + 6X</code>），但它不可能穿过每一个点——怎么衡量直线在某位同学身上「猜偏了多少」？点一下任意散点：实际值 <span class='term-pill'>yᵢ</span> 减去直线预测值 <span class='term-pill'>ŷᵢ</span>，这条竖直差距就叫 <span class='term-pill coral'>残差 eᵢ = yᵢ − ŷᵢ</span>。",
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
        "刚才我们用这 5 位同学算出了截距 40、斜率 6 和残差 <code>eᵢ</code>——但他们只是全年级里抽出来的 5 个人，绝不等于全年级的真实规律！<strong>所以</strong>，统计学严格用两套符号：未知的总体真实参数不带帽子 <span class='term-pill'>β₀, β₁, εᵢ (Error)</span>，样本算出来的估计值全带帽子 <span class='term-pill teal'>β̂₀, β̂₁, eᵢ (Residual)</span>。",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill"><span class="k">总体真实模型 (未知)</span><span class="v">Y = β₀ + β₁X + ε</span></div><div class="stat-pill highlight"><span class="k">样本拟合直线 (可算)</span><span class="v">ŷ = 40 + 6X, e = y−ŷ</span></div></div>';
      },
    },
    {
      badge: "第 5 步 · 两大解读铁律",
      badgeTone: "coral",
      title: "拿到回归线后，解读斜率和截距千万避开这两个坑",
      body:
        "现在你已经会写样本回归线了，但怎么用一句话准确解读它？看下方 <strong>R 软件在真实 Cars93 数据上算出的回归线</strong>（马力全在 55~300 之间）：把直线硬往左延到 <code>Horsepower = 0</code> 得到 <code>−1.40 千美元</code>，现实毫无意义！<strong>所以</strong>：① 斜率只说「平均关联」不谈因果；② 超出样本范围的 <code>X = 0</code> 截距属于外推 (Extrapolation)。",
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
      title: "把两条解读铁律放到考场题里试一试",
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
            okText: "<strong>完全正确！</strong> 下一节我们就来看看计算机到底是怎么算出 <code>ŷ = 40 + 6X</code> 这条最佳直线的。",
            badText: "回顾第 5 步：斜率只说「平均预测变化」非因果，且马力 = 0 超出样本范围属于外推！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 1.1，进入 OLS 与 R²", onComplete });
}