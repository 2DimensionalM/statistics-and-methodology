// Stage 1.1: Simple Linear Regression (SLR) Model, Residuals vs Errors, Intercept Trap
import { t, el, svgEl, makePlot, computeOLS, createStepPlayer, createQuizBlock  } from "../engine.js";

// Consistent 5-student worked example: X̄ = 3, Ȳ = 58, OLS: ŷ = 40 + 6X
const DATA = [
  { id: 1, x: 1, y: 48 },
  { id: 2, x: 2, y: 48 },
  { id: 3, x: 3, y: 58 },
  { id: 4, x: 4, y: 68 },
  { id: 5, x: 5, y: 68 },
];
const OLS = computeOLS(DATA);

export function mountW1Model(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · See the Pattern", "第 1 步 · 先看现象"),
      title: t("Skip the formulas — start with 5 students", "不用公式，先看 5 位同学的数据"),
      body:
        t("The horizontal axis is <strong>study hours (X)</strong> and the vertical axis is <strong>exam score (Y)</strong>. Here are 5 students who studied 1 to 5 hours and scored <strong>48, 48, 58, 68, and 68</strong>. You can see right away that more study hours tend to mean higher scores—though every extra hour does not raise the score by the exact same amount. Our goal is to capture this <strong>average trend</strong> with one straight line.", "横轴是<strong>考前复习小时数 (X)</strong>，纵轴是<strong>统计考试成绩 (Y)</strong>。这里有 5 位同学：复习 1 到 5 小时，分别考了 <strong>48、48、58、68、68 分</strong>。你能一眼看出：复习越久，分数大致越高——但同样多复习 1 小时，分数并不一定刚好涨同一个数。我们要做的，是用一条直线抓住这个<strong>平均趋势</strong>。"),
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: t("Study Hours (X)", "复习小时数 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });
        DATA.forEach((p, i) => {
          const c = svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 0, fill: "#3B5BDB", opacity: 0.92 });
          layer.appendChild(c);
          const lbl = svgEl("text", {
            x: sx(p.x),
            y: sy(p.y) - 9,
            "text-anchor": "middle",
            fill: "#5F6660",
            "font-size": 10,
            "font-family": "ui-monospace, monospace",
          });
          lbl.textContent = `(${p.x}, ${p.y})`;
          layer.appendChild(lbl);
          setTimeout(() => {
            c.setAttribute("r", "5.5");
            c.style.transition = "r 0.25s ease";
          }, 80 * i);
        });
        stageHost.appendChild(svg);
      },
    },
    {
      badge: t("Step 2 · Move the Line", "第 2 步 · 动手调直线"),
      title: t("Two numbers define any line: intercept and slope", "一条直线只靠两个数决定：截距与斜率"),
      body:
        t("If we want to draw a line through these 5 students, how do we pin down its exact position? It takes only two numbers. Drag the sliders below to fit the points: the <strong>Intercept</strong> sets the line's starting height at X = 0, and the <strong>Slope</strong> sets how many points the predicted score rises on average for each extra hour of study.", "既然要画一条直线来抓住这 5 位同学的平均趋势，怎么确定一条直线的位置？其实只靠两个数。拖动下面的滑块，亲自把直线调到最贴近散点的位置：<strong>截距 (Intercept)</strong> 决定直线在 X = 0 处的起点高度；<strong>斜率 (Slope)</strong> 决定 X 每多 1 小时，预测分数平均增加几分。"),
      mount({ stageHost, extraHost }) {
        let b0 = 48;
        let b1 = 3.0;
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: t("Study Hours (X)", "复习小时数 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });

        const line = svgEl("line", { stroke: "#3B5BDB", "stroke-width": 2.6, "stroke-linecap": "round" });
        const interceptDot = svgEl("circle", { r: 5, fill: "#E8590C", stroke: "#fff", "stroke-width": 1.8 });
        const interceptLbl = svgEl("text", { fill: "#E8590C", "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" });

        layer.appendChild(line);
        DATA.forEach((p) => {
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: "#1F2421", opacity: 0.82 }));
        });
        layer.appendChild(interceptDot);
        layer.appendChild(interceptLbl);
        stageHost.appendChild(svg);

        const eqBox = el("div", { className: "formula-box" });
        const valB0 = el("span", { className: "slider-val" });
        const valB1 = el("span", { className: "slider-val" });

        function update() {
          const y0 = b0;
          const y6 = b0 + b1 * 6;
          line.setAttribute("x1", sx(0));
          line.setAttribute("y1", sy(y0));
          line.setAttribute("x2", sx(6));
          line.setAttribute("y2", sy(y6));
          interceptDot.setAttribute("cx", sx(0));
          interceptDot.setAttribute("cy", sy(Math.max(35, Math.min(80, y0))));
          interceptLbl.setAttribute("x", sx(0) + 8);
          interceptLbl.setAttribute("y", sy(Math.max(39, Math.min(76, y0))) - 6);
          interceptLbl.textContent = `b₀=${b0.toFixed(1)}`;
          valB0.textContent = b0.toFixed(1);
          valB1.textContent = b1.toFixed(1);
          eqBox.innerHTML = `ŷ = <strong>${b0.toFixed(1)}</strong> + <strong>${b1.toFixed(1)}</strong> · X`;
        }

        const r0 = el("input", { type: "range", min: "35", max: "58", step: "0.5", value: String(b0), onInput: (e) => { b0 = +e.target.value; update(); } });
        const r1 = el("input", { type: "range", min: "0", max: "10", step: "0.2", value: String(b1), onInput: (e) => { b1 = +e.target.value; update(); } });

        extraHost.appendChild(eqBox);
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [
              el("div", { className: "slider-label" }, [el("span", { text: t("Intercept (b₀ / β̂₀)", "截距 Intercept (b₀ / β̂₀)") }), valB0]),
              r0,
            ]),
            el("div", { className: "slider-row" }, [
              el("div", { className: "slider-label" }, [el("span", { text: t("Slope (b₁ / β̂₁)", "斜率 Slope (b₁ / β̂₁)") }), valB1]),
              r1,
            ]),
          ])
        );
        update();
      },
    },
    {
      badge: t("Step 3 · Meet Residuals", "第 3 步 · 认识残差"),
      badgeTone: "coral",
      title: t("Tap any point to see how far it misses the line", "点一下任意散点，看它离直线差多少"),
      body:
        t("Even with the best-fitting line (<strong>ŷ = 40 + 6X</strong> for our 5 students), the points do not sit right on it. The line gives the predicted value <span class='term-pill'>ŷᵢ</span>, while the real score is <span class='term-pill'>yᵢ</span>. The vertical gap between them is the <strong>residual</strong> <span class='term-pill coral'>eᵢ = yᵢ − ŷᵢ</span>. Always remember the order: <strong>actual − predicted</strong> (positive above the line, negative below).", "直线画好后（这 5 位同学的最佳拟合线是 <strong>ŷ = 40 + 6X</strong>），散点并不会刚好全落在直线上。直线给出的是预测值 <span class='term-pill'>ŷᵢ</span>，而真实分数是 <span class='term-pill'>yᵢ</span>。两者竖直相减得到的差，叫做<strong>残差</strong> <span class='term-pill coral'>Residual: eᵢ = yᵢ − ŷᵢ</span>。记住方向：<strong>真实值 − 预测值</strong>（点在线上为正，在线下为负）。"),
      mount({ stageHost, extraHost }) {
        let selected = 1; // x=2, y=48, yhat=52, e=-4
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: t("Study Hours (X)", "复习小时数 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });

        layer.appendChild(svgEl("line", {
          x1: sx(0), y1: sy(OLS.b0), x2: sx(6), y2: sy(OLS.b0 + OLS.b1 * 6),
          stroke: "#3B5BDB", "stroke-width": 2.4,
        }));

        const resGroup = svgEl("g");
        layer.appendChild(resGroup);
        const ptsGroup = svgEl("g");
        layer.appendChild(ptsGroup);
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip" });
        extraHost.appendChild(strip);

        function renderSelection() {
          resGroup.innerHTML = "";
          ptsGroup.innerHTML = "";
          DATA.forEach((p, idx) => {
            const yhat = OLS.b0 + OLS.b1 * p.x;
            const e = p.y - yhat;
            const isSel = idx === selected;
            resGroup.appendChild(svgEl("line", {
              x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(yhat),
              stroke: e >= 0 ? "#0CA678" : "#E03131",
              "stroke-width": isSel ? 3.2 : 1.6,
              "stroke-dasharray": isSel ? "" : "3 2",
              opacity: isSel ? 1 : 0.65,
            }));
            if (isSel) {
              resGroup.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(yhat), r: 4, fill: "#3B5BDB" }));
            }
            const dot = svgEl("circle", {
              cx: sx(p.x), cy: sy(p.y), r: isSel ? 7 : 5.5,
              fill: isSel ? (e >= 0 ? "#0CA678" : "#E03131") : "#1F2421",
              stroke: "#fff", "stroke-width": isSel ? 2 : 1,
              style: "cursor:pointer",
            });
            dot.addEventListener("click", () => { selected = idx; renderSelection(); });
            ptsGroup.appendChild(dot);
          });

          const p = DATA[selected];
          const yhat = OLS.b0 + OLS.b1 * p.x;
          const e = p.y - yhat;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t(`Actual y (X=${p.x})`, `真实值 y (X=${p.x})`) }), el("span", { className: "v", text: p.y.toFixed(0) })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("Predicted ŷ = 40+6X", "预测值 ŷ = 40+6X") }), el("span", { className: "v", text: yhat.toFixed(0) })]));
          strip.appendChild(el("div", { className: `stat-pill ${e >= 0 ? "good" : "warn"}` }, [el("span", { className: "k", text: t("Residual e = y − ŷ", "残差 e = y − ŷ") }), el("span", { className: "v", text: (e > 0 ? "+" : "") + e.toFixed(0) })]));
        }
        renderSelection();
      },
    },
    {
      badge: t("Step 4 · Population vs Sample", "第 4 步 · 总体与样本"),
      badgeTone: "teal",
      title: t("Separate the Population from the Sample", "分清总体 (Population) 与样本 (Sample)"),
      body:
        t("We just computed ŷ = 40 + 6X and residuals eᵢ from 5 students, but what we really care about is the pattern across all students. Statistics uses two sets of symbols for this: the unseen <strong>true population line</strong> uses Greek letters <span class='term-pill'>β₀, β₁, εᵢ (Error)</span>, while our <strong>sample estimate</strong> wears hats or uses Roman letters <span class='term-pill teal'>β̂₀, β̂₁, eᵢ (Residual)</span>. So sample residuals eᵢ are only estimates of the true errors εᵢ.", "刚才我们用这 5 位同学算出了直线 ŷ = 40 + 6X 和残差 eᵢ。但我们真正关心的，其实是所有学生背后的规律。这里要分清两套符号：<strong>总体真实线</strong>我们永远看不见，用希腊字母 <span class='term-pill'>β₀, β₁, εᵢ (Error)</span>；我们手头这批数据算出的<strong>样本估计线</strong>戴帽子或用英文字母 <span class='term-pill teal'>β̂₀, β̂₁, eᵢ (Residual)</span>。所以样本残差 eᵢ 只是总体误差 εᵢ 的估计。"),
      formula: t("Population: Yᵢ = β₀ + β₁Xᵢ + εᵢ &nbsp;|&nbsp; Sample: ŷᵢ = β̂₀ + β̂₁Xᵢ , eᵢ = yᵢ − ŷᵢ", "总体：Yᵢ = β₀ + β₁Xᵢ + εᵢ &nbsp;|&nbsp; 样本：ŷᵢ = β̂₀ + β̂₁Xᵢ , eᵢ = yᵢ − ŷᵢ"),
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: "X",
          yLabel: "Y",
        });
        // True unseen population line (dashed)
        layer.appendChild(svgEl("line", {
          x1: sx(0), y1: sy(42), x2: sx(6), y2: sy(42 + 5.2 * 6),
          stroke: "#8C928C", "stroke-width": 2, "stroke-dasharray": "6 4",
        }));
        // Sample estimated line (solid)
        layer.appendChild(svgEl("line", {
          x1: sx(0), y1: sy(OLS.b0), x2: sx(6), y2: sy(OLS.b0 + OLS.b1 * 6),
          stroke: "#3B5BDB", "stroke-width": 2.6,
        }));
        DATA.forEach((p) => {
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.5, fill: "#1F2421", opacity: 0.78 }));
        });
        const l1 = svgEl("text", { x: sx(0.25), y: sy(76), fill: "#5F6660", "font-size": 10.5, "font-weight": 600 });
        l1.textContent = t("--- True population line (β₀, β₁, error εᵢ, unseen)", "--- 总体真实线 (β₀, β₁, 误差 εᵢ，不可见)");
        const l2 = svgEl("text", { x: sx(0.25), y: sy(71), fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 });
        l2.textContent = t("━━ Sample fitted line (β̂₀, β̂₁, residual eᵢ, observed)", "━━ 样本估计线 (β̂₀, β̂₁, 残差 eᵢ，可算)");
        layer.appendChild(l1);
        layer.appendChild(l2);
        stageHost.appendChild(svg);
      },
    },
    {
      badge: t("Step 5 · Reading Coefficients", "第 5 步 · 正确解读系数"),
      badgeTone: "coral",
      title: t("Two rules for reading slope & intercept: no causation, no extrapolation", "解读斜率与截距的两个铁律：不谈因果，不乱外推"),
      body:
        t("Once you have a regression equation, how should you explain it in plain words? Take the R output on the real <strong>Cars93</strong> dataset (horsepower 55 to 300): <strong>ŷ = −1.40 + 0.15 × Horsepower</strong>. Follow two rules: first, the slope describes an <strong>average predicted difference</strong>, never automatic causation; second, no car has 0 horsepower—X = 0 lies far outside the data (<strong>extrapolation</strong>), so the intercept −1.40 has no practical meaning.", "拿到回归方程后，该怎么用人话解释这两个数？以 R 软件在真实 <strong>Cars93</strong> 汽车数据上跑出的结果为例（样本马力在 55 到 300 之间）：<strong>ŷ = −1.40 + 0.15 × 马力</strong>。这里有两条铁律：第一，斜率说的是<strong>平均预测变化 (on average)</strong>，绝不自动代表因果；第二，现实中没有 0 马力的车，X = 0 远在样本范围之外，这叫<strong>外推 (Extrapolation)</strong>，所以截距 −1.40 没有现实含义。"),
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 310],
          yDomain: [-5, 46],
          xLabel: t("Horsepower (X)", "马力 Horsepower (X)"),
          yLabel: t("Price ($1,000s)", "车价 Price (千美元)"),
        });
        // Extrapolation shaded zone [0, 55]
        layer.appendChild(svgEl("rect", {
          x: sx(0), y: sy(46), width: sx(55) - sx(0), height: sy(-5) - sy(46),
          fill: "rgba(232,89,12,0.10)",
        }));
        // Extrapolated dashed segment
        layer.appendChild(svgEl("line", {
          x1: sx(0), y1: sy(-1.4), x2: sx(55), y2: sy(-1.4 + 0.15 * 55),
          stroke: "#E8590C", "stroke-width": 2.2, "stroke-dasharray": "5 4",
        }));
        // In-sample solid segment
        layer.appendChild(svgEl("line", {
          x1: sx(55), y1: sy(-1.4 + 0.15 * 55), x2: sx(300), y2: sy(-1.4 + 0.15 * 300),
          stroke: "#3B5BDB", "stroke-width": 2.8,
        }));
        // Intercept dot
        layer.appendChild(svgEl("circle", { cx: sx(0), cy: sy(-1.4), r: 5.5, fill: "#E8590C", stroke: "#fff", "stroke-width": 1.8 }));
        const t1 = svgEl("text", { x: sx(8), y: sy(39), fill: "#E8590C", "font-size": 10, "font-weight": 700 });
        t1.textContent = t("Extrapolation (no data)", "外推区 (无样本)");
        const t2 = svgEl("text", { x: sx(105), y: sy(39), fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 });
        t2.textContent = t("Sample range (55–300 HP, slope +0.15)", "样本区间 (55 ~ 300 马力，斜率 +0.15)");
        const t3 = svgEl("text", { x: sx(8), y: sy(2.2), fill: "#E8590C", "font-size": 10, "font-family": "ui-monospace, monospace" });
        t3.textContent = "X=0 → −1.40";
        layer.appendChild(t1);
        layer.appendChild(t2);
        layer.appendChild(t3);
        stageHost.appendChild(svg);
      },
    },
    {
      badge: t("Step 6 · Quick Check", "第 6 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Classic trap: how do you interpret slope and intercept?", "经典陷阱：怎么解释斜率和截距？"),
      body:
        t("Using R output on the real <strong>Cars93</strong> dataset, we predict car <span class='term-pill'>Price (Y, $1,000s)</span> from <span class='term-pill'>Horsepower (X)</span> (minimum HP = 55): <strong>ŷ = −1.40 + 0.15 · Horsepower</strong>. Which interpretation is completely correct?", "根据 R 软件在真实 <strong>Cars93</strong> 数据上跑出的结果：用汽车马力 <span class='term-pill'>Horsepower (X)</span> 预测价格 <span class='term-pill'>Price (Y, 千美元)</span>，样本最小马力是 55，回归方程为 <strong>ŷ = −1.40 + 0.15 · Horsepower</strong>。以下哪句解释完全正确？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = t(`<div class="formula-box" style="margin:0;">ŷ(Price) = −1.40 + 0.15 × Horsepower &nbsp;(R output, sample X: 55–300)</div>`, `<div class="formula-box" style="margin:0;">ŷ(Price) = −1.40 + 0.15 × Horsepower &nbsp;(R 输出，样本 X 范围: 55 ~ 300)</div>`);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. A car with 0 horsepower costs −$1,400, meaning the automaker pays you to take it.", "A. 马力为 0 的汽车售价是 −1.40 千美元，这说明车厂倒贴钱。"),
              t("B. Each extra unit of horsepower is associated with a 0.15 ($150) increase in <strong>average predicted price</strong>; the intercept −1.40 has no practical meaning because X = 0 is far outside the data.", "B. 马力每增加 1 单位，汽车的<strong>平均预测价格</strong>增加 0.15 千美元；截距 −1.40 在现实中无意义（X = 0 远超样本范围）。"),
              t("C. Raising a car's horsepower by 1 unit will <strong>guaranteedly cause</strong> its price to rise by $150.", "C. 只要把一辆车的马力调高 1 单位，它卖价就<strong>必然</strong>因果性地上涨 0.15 千美元。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> Keep both rules in mind: (1) the slope is an <strong>average predicted change</strong>, not a guarantee or causal proof; (2) when X = 0 is outside the data range, the intercept is just extrapolation with no real-world meaning (in the next section, <strong>centering</strong> fixes this).", "<strong>完全正确！</strong> 记住两个铁律：① 斜率说的是<strong>平均预测变化 (on average)</strong>，不等于单个样本必然如此，也不自动代表因果；② 当 X = 0 不在合理范围时，截距只是数学外推 (extrapolation)，没有现实含义（下一节我们用<strong>中心化</strong>解决它）。"),
            badText: (i) =>
              i === 0
                ? t("That's the <strong>X = 0 extrapolation trap</strong>! No car has 0 horsepower, so X = 0 is far outside the sample (55–300) and the intercept has no practical meaning.", "踩到 <strong>X = 0 外推陷阱</strong>啦！现实中没有 0 马力的汽车，X = 0 远在样本范围 (55~300) 之外，此时截距没有现实意义。")
                : t("Too strong! Simple linear regression describes an <strong>average association</strong>—it cannot guarantee an individual outcome or prove causation.", "太绝对啦！简单线性回归描述的是<strong>平均关联趋势</strong>，不能说“必然”或自动下因果结论。"),
            onPass: unlock,
          })
        );
      },
    },
  ];

  return createStepPlayer({
    container,
    steps,
    finishLabel: t("Finish 1.1 & continue", "完成 1.1，进入下一步"),
    onComplete,
  });
}
