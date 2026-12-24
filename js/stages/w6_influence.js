// Stage 6.2: Outliers, Leverage (h_i), Externally Studentized Residual & Cook's Distance
import { t, el, svgEl, makePlot, computeOLS, createStepPlayer, createQuizBlock  } from "../engine.js";

const BASE = [
  { x: 1, y: 21 }, { x: 2, y: 24 }, { x: 2.5, y: 26 }, { x: 3, y: 27 },
  { x: 4, y: 31 }, { x: 4.5, y: 32 }, { x: 5, y: 34 }, { x: 6, y: 37 },
];
const BASE_OLS = computeOLS(BASE);

export function mountW6Influence(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Interactive Lab", "第 1 步 · 互动实验室"),
      badgeTone: "coral",
      title: t("Drag the red point: why high leverage ≠ high influence!", "亲自拖红点：为什么「高杠杆」不一定等于「强影响」？"),
      body:
        t("Try dragging the red point to the far right (<strong>X = 11, high Leverage</strong>):<br/>• When it sits right on the dashed trend line, <strong>Leverage is high</strong>, yet <strong>Cook's D is near 0</strong> (the line barely moves)!<br/>• Pull it down in Y, and <strong>high leverage × large residual = huge Cook's D</strong>, bending the blue line right away!", "下面有一个额外的红色点。试着把它的 <strong>X 拖到最右端 (X = 11，高杠杆 Leverage)</strong>：<br/>• 当它刚好落在灰虚线延长线上时，虽然 <strong>Leverage 很高</strong>，但 <strong>Cook's D 几乎是 0</strong>（没拉歪直线）！<br/>• 一旦把它在 Y 方向往下一拉，<strong>高杠杆 × 大残差 = 巨大 Cook's D</strong>，蓝色回归线当场被掰歪！"),
      mount({ stageHost, extraHost }) {
        let px = 11, py = 52;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip" });
        const vX = el("span", { className: "slider-val" });
        const vY = el("span", { className: "slider-val" });
        const rX = el("input", { type: "range", min: "1", max: "12", step: "0.5", value: String(px) });
        const rY = el("input", { type: "range", min: "10", max: "65", step: "1", value: String(py) });
        extraHost.appendChild(strip);
        extraHost.appendChild(el("div", { className: "controls-box" }, [
          el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Red point X (controls Leverage hᵢ)", "红点位置 X（控制 Leverage hᵢ）") }), vX]), rX]),
          el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Red point Y (controls residual size)", "红点高度 Y（控制残差大小）") }), vY]), rY]),
        ]));

        function draw() {
          const all = [...BASE, { x: px, y: py }];
          const o = computeOLS(all);
          const h = 1 / o.n + Math.pow(px - o.meanX, 2) / o.sxx;
          const e = py - (o.b0 + o.b1 * px);
          const mse = o.ssres / o.df;
          const cooksD = mse > 0 ? (e * e / (2 * mse)) * (h / Math.pow(1 - h, 2)) : 0;

          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 13], yDomain: [5, 70], xLabel: "X", yLabel: "Y" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(BASE_OLS.b0), x2: sx(13), y2: sy(BASE_OLS.b0 + BASE_OLS.b1 * 13), stroke: "#8C928C", "stroke-width": 1.6, "stroke-dasharray": "5 4" }));
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(o.b0), x2: sx(13), y2: sy(o.b0 + o.b1 * 13), stroke: cooksD > 0.5 ? "#E03131" : "#3B5BDB", "stroke-width": 2.6 }));
          BASE.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.5, fill: "#1F2421" })));
          layer.appendChild(svgEl("circle", { cx: sx(px), cy: sy(py), r: 7, fill: "#E03131", stroke: "#fff", "stroke-width": 2 }));

          vX.textContent = px.toFixed(1);
          vY.textContent = py.toFixed(0);
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${h > 0.45 ? "warn" : ""}` }, [el("span", { className: "k", text: "Leverage hᵢ" }), el("span", { className: "v", text: h.toFixed(2) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Current slope b₁", "当前斜率 b₁") }), el("span", { className: "v", text: o.b1.toFixed(2) })]));
          strip.appendChild(el("div", { className: `stat-pill ${cooksD > 0.5 ? "warn" : "good"}` }, [el("span", { className: "k", text: "Cook's D" }), el("span", { className: "v", text: cooksD.toFixed(2) })]));
        }
        rX.oninput = (e) => { px = +e.target.value; draw(); };
        rY.oninput = (e) => { py = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 2 · The Third Diagnostic", "第 2 步 · 补齐第三个指标"),
      badgeTone: "teal",
      title: t("Beyond Leverage and Cook's D: measuring Y-outliers accurately", "除了 Leverage 和 Cook's D，怎么精准量「Y 方向离群」？"),
      body:
        t("You just explored <strong>Leverage (extreme X)</strong> and <strong>Cook's D (overall influence)</strong>. To measure how extreme a point is in Y alone, ordinary residuals can hide an outlier because it pulls the line toward itself. Instead, use the <span class='term-pill coral'>Externally Studentized Residual</span>: <strong>refit the line without point i, then measure its standardized residual</strong>!<br/><strong>Rule of thumb:</strong> if the absolute value of a studentized residual is larger than about <strong>3</strong> (|r| &gt; 3), the observation is a likely <strong>outlier</strong> in Y.", "刚才你已经玩过 <strong>Leverage (看 X)</strong> 和 <strong>Cook's D (综合影响力)</strong>。要单独量 Y 方向的离群程度，不能用普通残差（因为强影响点会把直线拉向自己“藏起来”），要用 <span class='term-pill coral'>Externally Studentized Residual</span>：<strong>先删掉第 i 点重新拟合直线，再算它的标准化残差</strong>！<br/><strong>经验法则：</strong>如果学生化残差的绝对值大于约 <strong>3</strong>（|r| &gt; 3），这个观测很可能是 Y 方向的<strong>异常值 (outlier)</strong>。"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
            <thead><tr style="border-bottom:1.5px solid var(--border);color:var(--text-subtle);">
              ${t(`<th style="text-align:left;padding:6px;">Metric</th><th style="text-align:left;padding:6px;">What it measures</th>`, `<th style="text-align:left;padding:6px;">指标</th><th style="text-align:left;padding:6px;">衡量什么？</th>`)}
            </tr></thead>
            <tbody>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;font-weight:700;">Leverage hᵢ</td><td style="padding:6px;">${t("How extreme X is", "X 位置的极端程度")}</td></tr>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;font-weight:700;color:#E8590C;">Externally Studentized Res</td><td style="padding:6px;">${t("How extreme Y is after refitting without point i", "删掉该点后 Y 方向的离群程度")}</td></tr>
              <tr><td style="padding:6px;font-weight:700;color:#0CA678;">Cook's Distance</td><td style="padding:6px;">${t("Combined impact on all fitted values ŷ if removed", "两者相乘：删掉它对所有预测值 ŷ 的拉扯")}</td></tr>
            </tbody>
          </table>
        `;
      },
    },
    {
      badge: t("Step 3 · Quick Check", "第 3 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Matching the 3 influence diagnostics", "过关小测：三个诊断指标各回答什么问题？"),
      body: t("Which pairing of <strong>Leverage</strong>, <strong>Externally Studentized Residual</strong>, and <strong>Cook's D</strong> is completely right?", "以下关于 <strong>Leverage</strong>、<strong>Externally Studentized Residual</strong> 和 <strong>Cook's D</strong> 的配对，哪项完全正确？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">Influence (Cook's D) ≈ Discrepancy (Studentized Res) × Leverage (X)</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Leverage measures Y-outliers; Cook's D looks only at extreme X.", "A. Leverage 衡量 Y 方向的离群程度；Cook's D 只看 X 是否极端。"),
              t("B. <strong>Leverage</strong> measures extreme X; <strong>Externally Studentized Residual</strong> measures leave-one-out Y-deviation; <strong>Cook's D</strong> combines both to measure total shift in fitted values ŷ.", "B. <strong>Leverage</strong> 衡量 X 位置的极端程度；<strong>Externally Studentized Residual</strong> 衡量删掉该点后 Y 方向的偏离；<strong>Cook's D</strong> 综合两者，衡量删掉该点后所有预测值 ŷ 会改变多少。"),
              t("C. Any point with high Leverage automatically has high Cook's D and must be deleted.", "C. 只要一个点 Leverage 很高，它的 Cook's D 就一定很大，必须立刻删除。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> A high-leverage point on the trend line actually shrinks SE—never delete a point for leverage alone.", "<strong>一字不差！</strong> 高杠杆点只要落在趋势线上，反而缩小 SE，绝不能单凭高杠杆就删点！"),
            badText: t("Check Step 2: Leverage = X; Externally Studentized Residual = Y; Cook's D = combined influence!", "回顾第 2 步表格：Leverage 看 X；Externally Studentized Residual 看 Y；Cook's D 综合两者！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 6.2 & go to Sensitivity Analysis", "完成 6.2，看敏感性分析"), onComplete });
}
