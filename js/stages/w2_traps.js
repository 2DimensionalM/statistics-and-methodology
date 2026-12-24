// Stage 2.3: Missing Data Treatments: Bad, Okay and Good Methods (Mean, Deterministic & Stochastic Regression Imputation, MI) + Type I Error
import {t, el, svgEl, makePlot, computeOLS, createStepPlayer, createQuizBlock, getStepState, setStepState } from "../engine.js";

const TRUE_PTS = [
  { x: 1, y: 20, miss: false }, { x: 1.5, y: 24, miss: false }, { x: 2, y: 27, miss: false },
  { x: 2.5, y: 31, miss: false }, { x: 3, y: 36, miss: false }, { x: 3.5, y: 39, miss: false },
  { x: 4, y: 44, miss: false }, { x: 4.5, y: 49, miss: false },
  { x: 5.5, y: 58, miss: true }, { x: 6, y: 63, miss: true }, { x: 6.5, y: 67, miss: true },
  { x: 7, y: 71, miss: true }, { x: 7.5, y: 76, miss: true }, { x: 8, y: 81, miss: true },
];
const OBS = TRUE_PTS.filter((p) => !p.miss);
const MEAN_Y_OBS = OBS.reduce((s, p) => s + p.y, 0) / OBS.length;
const MEAN_IMP_PTS = TRUE_PTS.map((p) => (p.miss ? { ...p, y: MEAN_Y_OBS } : p));

export function mountW2Traps(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Mean Imputation", "第 1 步 · 均值填补"),
      badgeTone: "coral",
      title: t("Filling gaps with the mean flattens the slope", "用均值填空格，会把斜率压平"),
      body:
        t("Six points are missing. <strong>Mean imputation</strong> fills every missing value with the mean of the observed values. Switch below to see what that does to the slope.", "有六个点缺失。<strong>均值填补</strong>把每个缺失值都填成已观测值的均值。切换下面的按钮，看这对斜率有什么影响。"),
      mount({ stageHost, extraHost, bodyEl }) {
        let mode = getStepState("w2_traps_s1_mode", "true");
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip" });
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bT = el("button", { className: "toggle-btn" + (mode === "true" ? " active" : ""), text: t("True complete data", "真实完整数据") });
        const bM = el("button", { className: "toggle-btn" + (mode === "mean" ? " active" : ""), text: t("Mean imputation", "均值填补") });
        toggle.appendChild(bT);
        toggle.appendChild(bM);

        function draw() {
          const pts = mode === "true" ? TRUE_PTS : MEAN_IMP_PTS;
          const ols = computeOLS(pts);
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 9], yDomain: [10, 90], xLabel: t("Years of Experience (X)", "工作年限 X"), yLabel: t("Income (Y)", "收入 Y") });

          const trueOls = computeOLS(TRUE_PTS);
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(trueOls.b0), x2: sx(9), y2: sy(trueOls.b0 + trueOls.b1 * 9), stroke: "#8C928C", "stroke-width": 1.6, "stroke-dasharray": "5 4" }));
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(ols.b0), x2: sx(9), y2: sy(ols.b0 + ols.b1 * 9), stroke: mode === "true" ? "#3B5BDB" : "#E03131", "stroke-width": 2.6 }));

          pts.forEach((p) => {
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: p.miss ? 6 : 4.5, fill: p.miss ? (mode === "true" ? "#0CA678" : "#E03131") : "#1F2421", stroke: "#fff", "stroke-width": 1.5 }));
          });

          const varY = pts.reduce((s, p) => s + Math.pow(p.y - ols.meanY, 2), 0) / (pts.length - 1);
          if (bodyEl) {
            bodyEl.innerHTML = mode === "true"
              ? t("This is the <strong>true complete data</strong>: slope ≈ " + ols.b1.toFixed(2) + ", variance of Y ≈ " + varY.toFixed(0) + ". The 6 green points are missing in our data. Switch to mean imputation to fill them with the observed mean <strong>Ȳ_obs = 33.75</strong>.", "这是<strong>真实完整数据</strong>：斜率 ≈ " + ols.b1.toFixed(2) + "，Y 的方差 ≈ " + varY.toFixed(0) + "。6 个绿色点在我们的数据中是缺失的。切到均值填补，用已观测均值 <strong>Ȳ_obs = 33.75</strong> 填上它们。")
              : t("<strong>After mean imputation:</strong> all 6 missing points sit on Ȳ_obs = 33.75. The variance of Y drops to <strong>" + varY.toFixed(0) + "</strong>, and the slope flattens to <strong>" + ols.b1.toFixed(2) + "</strong>.", "<strong>均值填补之后：</strong>6 个缺失点都落在 Ȳ_obs = 33.75 上。Y 的方差降到 <strong>" + varY.toFixed(0) + "</strong>，斜率被压平到 <strong>" + ols.b1.toFixed(2) + "</strong>。");
          }
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${mode === "true" ? "good" : "warn"}` }, [el("span", { className: "k", text: t("Estimated slope β̂₁", "估计斜率 β̂₁") }), el("span", { className: "v", text: ols.b1.toFixed(2) })]));
          strip.appendChild(el("div", { className: `stat-pill ${mode === "true" ? "" : "warn"}` }, [el("span", { className: "k", text: t("Variance of Y", "Y 的方差") }), el("span", { className: "v", text: varY.toFixed(0) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Verdict", "结论") }), el("span", { className: "v", text: mode === "true" ? t("Unbiased", "真实无偏") : t("Severely distorted!", "严重扭曲！") })]));
        }
        bT.onclick = () => { mode = setStepState("w2_traps_s1_mode", "true"); bT.classList.add("active"); bM.classList.remove("active"); draw(); };
        bM.onclick = () => { mode = setStepState("w2_traps_s1_mode", "mean"); bM.classList.add("active"); bT.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 2 · Observed Rows", "第 2 步 · 只用观测行"),
      badgeTone: "teal",
      title: t("Start from the rows we did observe", "先从我们观测到的行出发"),
      body:
        t("Step 1 filled gaps with the mean. Regression imputation uses the relationship with another variable instead. Here rows 1–3 are observed: (0, 0), (1, 2), (2, 1). Row 4 has x = 3, but y is missing.", "第 1 步用均值填补空格。回归插补则利用与另一个变量的关系。这里第 1–3 行是观测到的：(0, 0)、(1, 2)、(2, 1)。第 4 行 x = 3，但 y 缺失。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w2-imp'></div><div class='stat-strip w3-stats'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='obs'>${t("Observed only", "只用观测行")}</button></div><div class='formula-box' style='margin-top:8px;'>${t("The next two steps fill row 4 in different ways and compare the slope.", "接下来两步用不同方式填第 4 行，并比较斜率。")}</div>`;
        const SVG = {"obs":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='none' stroke='#E03131' stroke-width='1.5' stroke-dasharray='3 2'/><text x='246.3529411764706' y='34.07692307692308' text-anchor='end' font-size='10' fill='#E03131' font-weight='700'>NA</text></svg>","mean":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><line x1='34' y1='91.53846153846155' x2='278.5882352941177' y2='91.53846153846155' stroke='#E8590C' stroke-width='1.5' stroke-dasharray='5 4'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='91.53846153846155' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='85.53846153846155' font-size='10' fill='#E03131' font-weight='700'>1</text></svg>","det":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='37.07692307692308' font-size='10' fill='#E03131' font-weight='700'>2</text></svg>","sto":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='67.3076923076923' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='61.30769230769231' font-size='10' fill='#E03131' font-weight='700'>1.5</text></svg>"};
        const INFO = { obs: t("<strong>Observed rows only.</strong> The mean of the observed y values is Ȳobs = (0 + 2 + 1) / 3 = <strong>1</strong>. The line fitted to them is ŷ = 0.5 + 0.5x. At x = 3 it predicts 0.5 + 0.5 × 3 = <strong>2</strong>, written Ŷmis.", "<strong>只用观测到的行。</strong>已观测 y 的均值是 Ȳobs = (0 + 2 + 1) / 3 = <strong>1</strong>。拟合它们的直线是 ŷ = 0.5 + 0.5x。在 x = 3 处预测 0.5 + 0.5 × 3 = <strong>2</strong>，记作 Ŷmis。") };
        const STAT = {"obs":["—","0.50","0.500",""]};
        const host = stageHost.querySelector('.w2-imp');
        const strip = stageHost.querySelector('.w3-stats');
        const det = stageHost.querySelector('.w3-detail');
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        const pill = (k, v, cls) => `<div class=stat-pill ${cls}><span class=k>${k}</span><span class=v>${v}</span></div>`;
        const show = (k) => { host.innerHTML = SVG[k]; det.innerHTML = INFO[k]; const st = STAT[k]; strip.innerHTML = pill(t("Filled value", "填入值"), st[0], '') + pill(t("Slope", "斜率"), st[1], st[3]) + pill(t("Correlation", "相关系数"), st[2], st[3]); bs.forEach((b) => b.classList.toggle('active', b.dataset.k === k)); };
        bs.forEach((b) => b.onclick = () => show(b.dataset.k));
        show("obs");
      },
    },
    {
      badge: t("Step 3 · Mean vs Deterministic", "第 3 步 · 均值 vs 确定性回归"),
      badgeTone: "teal",
      title: t("Where the filled point lands changes the slope", "填入的点落在哪里，会改变斜率"),
      body:
        t("Switch between the two ways of filling row 4, and watch the filled point and the slope.", "在两种填第 4 行的方式之间切换，观察填入的点和斜率。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w2-imp'></div><div class='stat-strip w3-stats'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='mean'>${t("Mean", "均值")}</button><button class='toggle-btn' data-k='det'>${t("Deterministic", "确定性回归")}</button></div><div class='formula-box' style='margin-top:8px;'>${t("These numbers are one example. In general, mean substitution <strong>tends to</strong> pull slopes and correlations down, and deterministic imputation <strong>tends to</strong> push them up. A tighter correlation does not mean a larger slope: here the correlation rises to 0.674 while the slope stays 0.50.", "这些数字只是一个例子。一般来说，均值替代<strong>倾向于</strong>把斜率和相关系数拉低，确定性插补<strong>倾向于</strong>把它们推高。相关系数更紧密并不表示斜率更大：这里相关系数升到 0.674，而斜率仍是 0.50。")}</div>`;
        const SVG = {"obs":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='none' stroke='#E03131' stroke-width='1.5' stroke-dasharray='3 2'/><text x='246.3529411764706' y='34.07692307692308' text-anchor='end' font-size='10' fill='#E03131' font-weight='700'>NA</text></svg>","mean":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><line x1='34' y1='91.53846153846155' x2='278.5882352941177' y2='91.53846153846155' stroke='#E8590C' stroke-width='1.5' stroke-dasharray='5 4'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='91.53846153846155' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='85.53846153846155' font-size='10' fill='#E03131' font-weight='700'>1</text></svg>","det":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='37.07692307692308' font-size='10' fill='#E03131' font-weight='700'>2</text></svg>","sto":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='67.3076923076923' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='61.30769230769231' font-size='10' fill='#E03131' font-weight='700'>1.5</text></svg>"};
        const INFO = { mean: t("<strong>(Unconditional) mean substitution:</strong> replace Ymis with Ȳobs = 1. The point lies on the horizontal line y = 1 and ignores x. This <strong>negatively biases</strong> slopes and correlations: it <strong>attenuates</strong> (weakens) linear association.", "<strong>（无条件）均值替代：</strong>用 Ȳobs = 1 替换 Ymis。这个点落在水平线 y = 1 上，不考虑 x。这会使斜率和相关系数<strong>产生负向偏差</strong>：<strong>削弱</strong> (attenuates)线性关联。"), det: t("<strong>Deterministic regression imputation</strong> (conditional mean substitution): replace Ymis with Ŷmis = 2 from the regression line. The point lies exactly on the line. This <strong>positively biases</strong> slopes and correlations: it <strong>inflates</strong> linear association.", "<strong>确定性回归插补</strong>（条件均值替代）：用回归直线得到的 Ŷmis = 2 替换 Ymis。这个点正好落在直线上。这会使斜率和相关系数<strong>产生正向偏差</strong>：<strong>夸大</strong> (inflates)线性关联。") };
        const STAT = {"mean":["1","0.20","0.316","warn"],"det":["2","0.50","0.674","warn"]};
        const host = stageHost.querySelector('.w2-imp');
        const strip = stageHost.querySelector('.w3-stats');
        const det = stageHost.querySelector('.w3-detail');
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        const pill = (k, v, cls) => `<div class=stat-pill ${cls}><span class=k>${k}</span><span class=v>${v}</span></div>`;
        const show = (k) => { host.innerHTML = SVG[k]; det.innerHTML = INFO[k]; const st = STAT[k]; strip.innerHTML = pill(t("Filled value", "填入值"), st[0], '') + pill(t("Slope", "斜率"), st[1], st[3]) + pill(t("Correlation", "相关系数"), st[2], st[3]); bs.forEach((b) => b.classList.toggle('active', b.dataset.k === k)); };
        bs.forEach((b) => b.onclick = () => show(b.dataset.k));
        show("mean");
      },
    },
    {
      badge: t("Step 4 · Stochastic Imputation", "第 4 步 · 随机回归插补"),
      badgeTone: "teal",
      title: t("Add random noise so the point is not glued to the line", "加上随机噪声，让点不粘在直线上"),
      body:
        t("<strong>Stochastic regression imputation</strong> fills Ymis with Ŷmis plus some random noise.", "<strong>随机回归插补</strong>用 Ŷmis 加上一些随机噪声来填 Ymis。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w2-imp'></div><div class='stat-strip w3-stats'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='det'>${t("Deterministic", "确定性回归")}</button><button class='toggle-btn' data-k='sto'>${t("Stochastic", "随机回归")}</button></div><div class='formula-box' style='margin-top:8px;'>${t("Stochastic regression imputation is the “okay” method; a later step explains why it is not yet “good”.", "随机回归插补是“尚可”的方法；后面一步会解释它为什么还不算“好”。")}</div>`;
        const SVG = {"obs":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='none' stroke='#E03131' stroke-width='1.5' stroke-dasharray='3 2'/><text x='246.3529411764706' y='34.07692307692308' text-anchor='end' font-size='10' fill='#E03131' font-weight='700'>NA</text></svg>","mean":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><line x1='34' y1='91.53846153846155' x2='278.5882352941177' y2='91.53846153846155' stroke='#E8590C' stroke-width='1.5' stroke-dasharray='5 4'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='91.53846153846155' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='85.53846153846155' font-size='10' fill='#E03131' font-weight='700'>1</text></svg>","det":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='37.07692307692308' font-size='10' fill='#E03131' font-weight='700'>2</text></svg>","sto":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='67.3076923076923' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='61.30769230769231' font-size='10' fill='#E03131' font-weight='700'>1.5</text></svg>"};
        const INFO = { det: t("<strong>Deterministic:</strong> the filled point is exactly Ŷmis = 2, on the line.", "<strong>确定性：</strong>填入的点正好是 Ŷmis = 2，在直线上。"), sto: t("<strong>Stochastic:</strong> here the noise is the residual of row 1, −0.5, so the filled value is 2 + (−0.5) = <strong>1.5</strong>, off the line. A different residual would give a different value. This keeps the spread that deterministic imputation removes.", "<strong>随机：</strong>这里的噪声取第 1 行的残差 −0.5，所以填入值是 2 + (−0.5) = <strong>1.5</strong>，不在直线上。换一个残差，填入值就不同。这样保留了确定性插补去掉的离散程度。") };
        const STAT = {"det":["2","0.50","0.674","warn"],"sto":["1.5","0.35","0.529",""]};
        const host = stageHost.querySelector('.w2-imp');
        const strip = stageHost.querySelector('.w3-stats');
        const det = stageHost.querySelector('.w3-detail');
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        const pill = (k, v, cls) => `<div class=stat-pill ${cls}><span class=k>${k}</span><span class=v>${v}</span></div>`;
        const show = (k) => { host.innerHTML = SVG[k]; det.innerHTML = INFO[k]; const st = STAT[k]; strip.innerHTML = pill(t("Filled value", "填入值"), st[0], '') + pill(t("Slope", "斜率"), st[1], st[3]) + pill(t("Correlation", "相关系数"), st[2], st[3]); bs.forEach((b) => b.classList.toggle('active', b.dataset.k === k)); };
        bs.forEach((b) => b.onclick = () => show(b.dataset.k));
        show("det");
      },
    },
    {
      badge: t("Step 5 · Deletion Methods", "第 5 步 · 删除法"),
      badgeTone: "coral",
      title: t("Listwise and pairwise deletion: which rows are used?", "整行删除与成对删除：用哪些行？"),
      body:
        t("Eight people, four variables. Switch the method. Faded rows or cells are not used. For pairwise deletion, the analysis uses X and Y.", "八个人、四个变量。切换方法。变淡的行或格子不会被使用。成对删除时，分析使用 X 和 Y。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-grid' style='grid-template-columns:22px repeat(4, minmax(0, 1fr))'><div class='h'></div><div class='h'>X</div><div class='h'>Y</div><div class='h'>Z</div><div class='h'>W</div><div class='rl'>1</div><div class='c' data-r='0' data-c='0'>1</div><div class='c' data-r='0' data-c='1'>5</div><div class='c' data-r='0' data-c='2'>2</div><div class='c' data-r='0' data-c='3'>7</div><div class='rl'>2</div><div class='c na' data-r='1' data-c='0'>NA</div><div class='c' data-r='1' data-c='1'>3</div><div class='c' data-r='1' data-c='2'>4</div><div class='c' data-r='1' data-c='3'>6</div><div class='rl'>3</div><div class='c' data-r='2' data-c='0'>2</div><div class='c' data-r='2' data-c='1'>6</div><div class='c na' data-r='2' data-c='2'>NA</div><div class='c' data-r='2' data-c='3'>5</div><div class='rl'>4</div><div class='c' data-r='3' data-c='0'>3</div><div class='c na' data-r='3' data-c='1'>NA</div><div class='c' data-r='3' data-c='2'>5</div><div class='c' data-r='3' data-c='3'>8</div><div class='rl'>5</div><div class='c' data-r='4' data-c='0'>4</div><div class='c' data-r='4' data-c='1'>7</div><div class='c' data-r='4' data-c='2'>6</div><div class='c na' data-r='4' data-c='3'>NA</div><div class='rl'>6</div><div class='c na' data-r='5' data-c='0'>NA</div><div class='c' data-r='5' data-c='1'>2</div><div class='c' data-r='5' data-c='2'>3</div><div class='c' data-r='5' data-c='3'>4</div><div class='rl'>7</div><div class='c' data-r='6' data-c='0'>5</div><div class='c' data-r='6' data-c='1'>8</div><div class='c' data-r='6' data-c='2'>7</div><div class='c' data-r='6' data-c='3'>9</div><div class='rl'>8</div><div class='c' data-r='7' data-c='0'>6</div><div class='c' data-r='7' data-c='1'>4</div><div class='c na' data-r='7' data-c='2'>NA</div><div class='c' data-r='7' data-c='3'>3</div></div>", "<div class='w3-grid' style='grid-template-columns:22px repeat(4, minmax(0, 1fr))'><div class='h'></div><div class='h'>X</div><div class='h'>Y</div><div class='h'>Z</div><div class='h'>W</div><div class='rl'>1</div><div class='c' data-r='0' data-c='0'>1</div><div class='c' data-r='0' data-c='1'>5</div><div class='c' data-r='0' data-c='2'>2</div><div class='c' data-r='0' data-c='3'>7</div><div class='rl'>2</div><div class='c na' data-r='1' data-c='0'>NA</div><div class='c' data-r='1' data-c='1'>3</div><div class='c' data-r='1' data-c='2'>4</div><div class='c' data-r='1' data-c='3'>6</div><div class='rl'>3</div><div class='c' data-r='2' data-c='0'>2</div><div class='c' data-r='2' data-c='1'>6</div><div class='c na' data-r='2' data-c='2'>NA</div><div class='c' data-r='2' data-c='3'>5</div><div class='rl'>4</div><div class='c' data-r='3' data-c='0'>3</div><div class='c na' data-r='3' data-c='1'>NA</div><div class='c' data-r='3' data-c='2'>5</div><div class='c' data-r='3' data-c='3'>8</div><div class='rl'>5</div><div class='c' data-r='4' data-c='0'>4</div><div class='c' data-r='4' data-c='1'>7</div><div class='c' data-r='4' data-c='2'>6</div><div class='c na' data-r='4' data-c='3'>NA</div><div class='rl'>6</div><div class='c na' data-r='5' data-c='0'>NA</div><div class='c' data-r='5' data-c='1'>2</div><div class='c' data-r='5' data-c='2'>3</div><div class='c' data-r='5' data-c='3'>4</div><div class='rl'>7</div><div class='c' data-r='6' data-c='0'>5</div><div class='c' data-r='6' data-c='1'>8</div><div class='c' data-r='6' data-c='2'>7</div><div class='c' data-r='6' data-c='3'>9</div><div class='rl'>8</div><div class='c' data-r='7' data-c='0'>6</div><div class='c' data-r='7' data-c='1'>4</div><div class='c na' data-r='7' data-c='2'>NA</div><div class='c' data-r='7' data-c='3'>3</div></div>")}<div class='w3-cap'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='lw'>${t("Listwise deletion", "整行删除")}</button><button class='toggle-btn' data-k='pw'>${t("Pairwise deletion", "成对删除")}</button></div>${t("<div class='w3-cards c2'><div class='w3-card bad'><b>Listwise (complete case)</b><span>Use only complete observations.</span></div><div class='w3-card bad'><b>Pairwise (available case)</b><span>Use only complete pairs of observations.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card bad'><b>整行删除（完整个案）</b><span>只使用完整的观测。</span></div><div class='w3-card bad'><b>成对删除（可用个案）</b><span>只使用成对完整的观测。</span></div></div>")}`;
        const cells = [...stageHost.querySelectorAll('.w3-grid .c')];
        const rls = [...stageHost.querySelectorAll('.w3-grid .rl')];
        const cap = stageHost.querySelector('.w3-cap');
        const G = [["1","5","2","7"],[".","3","4","6"],["2","6",".","5"],["3",".","5","8"],["4","7","6","."],[".","2","3","4"],["5","8","7","9"],["6","4",".","3"]];
        const show = (k) => {
          cells.forEach((c) => c.classList.remove('dim', 'hit')); rls.forEach((r) => r.style.opacity = '');
          let used = 0;
          G.forEach((row, r) => {
            const ok = k === 'lw' ? !row.includes('.') : row[0] !== '.' && row[1] !== '.';
            if (ok) used++;
            cells.filter((c) => +c.dataset.r === r).forEach((c) => {
              if (k === 'lw') { if (!ok) c.classList.add('dim'); else c.classList.add('hit'); }
              else { const pair = +c.dataset.c < 2; if (!pair || !ok) c.classList.add('dim'); else c.classList.add('hit'); }
            });
            if (!ok && rls[r]) rls[r].style.opacity = '0.35';
          });
          cap.innerHTML = k === 'lw'
            ? used + ' / 8 ' + t("rows are complete and used. It is <strong>very wasteful</strong> and loses statistical power; estimates are biased unless MCAR holds.", "行是完整的，会被使用。它<strong>非常浪费</strong>，会损失统计功效；除非 MCAR 成立，否则估计有偏。")
            : used + ' / 8 ' + t("rows have both X and Y and are used for this pair. Other pairs can use different rows, so parameter estimates can have <strong>different sample sizes</strong>, which can cause computational issues. Biased unless MCAR holds.", "行的 X 和 Y 都有，会用于这一对。其他变量对可能使用不同的行，所以各参数估计的<strong>样本量可能不同</strong>，可能引起计算问题。除非 MCAR 成立，否则有偏。");
        };
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); show(b.dataset.k); });
        show('lw');
      },
    },
    {
      badge: t("Step 6 · Is Listwise Always Bad?", "第 6 步 · 整行删除总是不好吗？"),
      badgeTone: "coral",
      title: t("Listwise deletion is not always biased, but still not a good fix", "整行删除并不总是有偏，但仍然不是好办法"),
      body:
        t("Two statements about listwise deletion, and why each is false.", "关于整行删除的两种说法，以及为什么它们都不对。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c1'><div class='w3-card bad'><b>“Listwise deletion will always bias the parameter estimates.”</b><span>False. It is unbiased when MCAR holds. It can still waste data and reduce power.</span></div><div class='w3-card bad'><b>“Listwise deletion is always a good way to deal with MAR data.”</b><span>False. Under MAR the complete cases can differ systematically from the incomplete ones.</span></div><div class='w3-card warn'><b>Under MCAR, is it as good as MI?</b><span>Its estimates can be unbiased, but it throws away incomplete cases and usually loses precision. Unbiased is not the same as equally precise.</span></div></div>", "<div class='w3-cards c1'><div class='w3-card bad'><b>“整行删除总会使参数估计有偏。”</b><span>错。MCAR 成立时它是无偏的。但它仍可能浪费数据、降低功效。</span></div><div class='w3-card bad'><b>“整行删除总是处理 MAR 数据的好方法。”</b><span>错。在 MAR 下，完整个案可能与不完整个案有系统性差异。</span></div><div class='w3-card warn'><b>在 MCAR 下，它和 MI 一样好吗？</b><span>它的估计可以无偏，但它丢掉了不完整个案，通常会损失精度。无偏不等于同样精确。</span></div></div>")}`;
      },
    },
    {
      badge: t("Step 7 · Averaging & LOCF", "第 7 步 · 题项平均与 LOCF"),
      badgeTone: "coral",
      title: t("Two more simple fixes, each with a hidden assumption", "另外两种简单做法，各有一个隐藏假设"),
      body:
        t("Both fill a gap without a model. Look at the small examples.", "两者都不用模型来填空格。看看小例子。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-cap' style='margin-top:0'><strong>${t("Averaging available items (person-mean imputation)", "对可用题项求平均（个人均值插补）")}</strong></div>${t("<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>Item 1</div><div class='h'>Item 2</div><div class='h'>Item 3</div><div class='h'>Score</div><div class='c' data-r='0' data-c='0'>4</div><div class='c na' data-r='0' data-c='1'>NA</div><div class='c' data-r='0' data-c='2'>2</div><div class='c hit' data-r='0' data-c='3'>3</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>题项 1</div><div class='h'>题项 2</div><div class='h'>题项 3</div><div class='h'>得分</div><div class='c' data-r='0' data-c='0'>4</div><div class='c na' data-r='0' data-c='1'>NA</div><div class='c' data-r='0' data-c='2'>2</div><div class='c hit' data-r='0' data-c='3'>3</div></div>")}<div class='w3-cap'>(4 + 2) / 2 = <strong>3</strong></div><div class='w3-cap'><strong>${t("Last observation carried forward (LOCF)", "末次观测值前移 (LOCF)")}</strong></div>${t("<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>Time 1</div><div class='h'>Time 2</div><div class='h'>Time 3</div><div class='h'>Time 4</div><div class='c' data-r='0' data-c='0'>3</div><div class='c' data-r='0' data-c='1'>5</div><div class='c hit' data-r='0' data-c='2'>5</div><div class='c hit' data-r='0' data-c='3'>5</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>时间 1</div><div class='h'>时间 2</div><div class='h'>时间 3</div><div class='h'>时间 4</div><div class='c' data-r='0' data-c='0'>3</div><div class='c' data-r='0' data-c='1'>5</div><div class='c hit' data-r='0' data-c='2'>5</div><div class='c hit' data-r='0' data-c='3'>5</div></div>")}<div class='w3-cap'>${t("After time 2 the person drops out, so 5 is carried forward.", "时间 2 之后此人退出，于是把 5 往后移。")}</div>`;
        extraHost.innerHTML = `${t("<div class='w3-cards c2'><div class='w3-card bad'><b>Averaging needs</b><span>The missing data must be MCAR, and each item must contribute equally to the aggregate score.</span></div><div class='w3-card bad'><b>LOCF assumes</b><span>Dropouts would maintain their last known value. It attenuates estimates of growth or development.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card bad'><b>题项平均的要求</b><span>缺失数据必须是 MCAR，且每个题项对合成得分的贡献必须相同。</span></div><div class='w3-card bad'><b>LOCF 的假设</b><span>退出者会保持最后已知的值。它会削弱对成长或发展的估计。</span></div></div>")}`;
      },
    },
    {
      badge: t("Step 8 · Okay vs Good", "第 8 步 · 尚可 vs 好"),
      badgeTone: "teal",
      title: t("Why one stochastic imputation is okay, and MI is good", "为什么一次随机插补只是尚可，而 MI 是好的"),
      body:
        t("For each method ask two things separately: is the estimate biased, and is the standard error (SE) right? Unbiased means right <em>on average</em> across repeated samples.", "对每种方法分开问两件事：估计是否有偏？标准误 (SE) 是否正确？无偏指在重复抽样中<em>平均来说</em>正确。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-mi'></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='one'>${t("One stochastic imputation", "一次随机插补")}</button><button class='toggle-btn' data-k='mi'>${t("Multiple imputation", "多重插补")}</button></div>${t("<div class='w3-cards c2'><div class='w3-card warn'><b>Okay: stochastic</b><span>Unbiased if MAR or MCAR holds; efficient, but SEs too small.</span></div><div class='w3-card good'><b>Good: MI</b><span>Unbiased if MAR or MCAR holds, and accurate SEs; computationally expensive.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card warn'><b>尚可：随机插补</b><span>MAR 或 MCAR 成立时无偏；计算高效，但 SE 偏小。</span></div><div class='w3-card good'><b>好：多重插补</b><span>MAR 或 MCAR 成立时无偏，且 SE 准确；计算成本高。</span></div></div>")}`;
        const box = stageHost.querySelector('.w3-mi');
        const det = stageHost.querySelector('.w3-detail');
        const vals = [[1.5, 2.3, 1.8], [2.1, 1.6, 2.4], [1.2, 1.9, 2.0]];
        const show = (k) => {
          const rows = k === 'one' ? 1 : 3;
          let h = '';
          for (let m = 0; m < rows; m++) {
            h += '<div style=display:flex;gap:6px;align-items:center;margin:5px 0><span style=width:92px;font-size:11.5px>' + t("Dataset", "数据集") + ' ' + (m + 1) + '</span>' + vals[m].map((v) => '<span class=w3-chip style=background:#FFF4E6;border-color:#FFD8A8>' + v.toFixed(1) + '</span>').join('') + '<span class=w3-arrow>→</span><span style=font-size:11.5px>' + t("analyse", "分析") + '</span></div>';
          }
          if (k === 'mi') h += '<div class=w3-cap>↓ ' + t("pool the 3 results", "合并 3 次结果") + '</div>';
          box.innerHTML = h;
          det.innerHTML = k === 'one'
            ? t("<strong>One stochastic imputation:</strong> after filling each gap once, the analysis treats the filled values as real observations. It ignores that each gap could have been filled with other plausible values, so the <strong>SE is too small</strong> and inferences can be wrong.", "<strong>一次随机插补：</strong>每个空格填一次之后，分析把填入的值当作真实观测。它忽略了每个空格本可以填成其他合理的值，所以 <strong>SE 太小</strong>，推断可能出错。")
            : t("<strong>MI:</strong> replace missing values with M plausible estimates. It is essentially stochastic regression imputation repeated: create <strong>M</strong> completed datasets, analyse each, and pool the results. The differences between the M results add the uncertainty back, so the SE is accurate.", "<strong>MI：</strong>用 M 个合理的估计替换缺失值。它本质上是重复随机回归插补：生成 <strong>M</strong> 个完整数据集，分别分析，再合并结果。M 次结果之间的差异把不确定性加回来，所以 SE 是准确的。");
        };
        const bs = [...extraHost.querySelectorAll('.toggle-btn')];
        bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.classList.remove('active')); b.classList.add('active'); show(b.dataset.k); });
        show('one');
      },
    },
    {
      badge: t("Step 9 · Bad, Okay, Good", "第 9 步 · 不好、尚可、好"),
      badgeTone: "teal",
      title: t("The treatments grouped: bad, okay, and good", "处理方法分组：不好、尚可、好"),
      body:
        t("The okay method works in some situations; the good methods almost always work when their assumptions hold. Tap a group.", "尚可的方法在某些情况下有效；好的方法在其假设成立时几乎总是有效。点一个组。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-cards c3'><div class='w3-card bad btn' data-k='bad'><b>${t("Bad", "不好")}</b></div><div class='w3-card warn btn' data-k='okay'><b>${t("Okay", "尚可")}</b></div><div class='w3-card good btn' data-k='good'><b>${t("Good", "好")}</b></div></div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("Common, simple methods tend to lead to problems. Regression-based imputation is explained in detail in the prediction lecture (Chapter 4).", "常见的简单方法往往会导致问题。基于回归的插补方法会在预测讲座（第 4 章）中详细讲解。")}</div>`;
        const D = {
          bad: t("<strong>Bad:</strong> listwise deletion, pairwise deletion, mean substitution, deterministic regression imputation, averaging available items, LOCF.", "<strong>不好：</strong>整行删除、成对删除、均值替代、确定性回归插补、可用题项平均、LOCF。"),
          okay: t("<strong>Okay:</strong> stochastic regression imputation. Unbiased under MAR/MCAR, but the SE is too small.", "<strong>尚可：</strong>随机回归插补。在 MAR/MCAR 下无偏，但 SE 偏小。"),
          good: t("<strong>Good:</strong> multiple imputation (MI), Bayesian modeling, and full information maximum likelihood (FIML). Bayesian modeling and FIML are model-based treatments listed with MI; they also depend on the mechanism and the model, and handle the uncertainty from missing data. Their details are beyond this week.", "<strong>好：</strong>多重插补 (MI)、贝叶斯建模、完全信息极大似然 (FIML)。贝叶斯建模和 FIML 是与 MI 并列的基于模型的方法；它们同样依赖于机制和模型，并处理缺失数据带来的不确定性。细节超出本周范围。"),
        };
        const cs = [...stageHost.querySelectorAll('.w3-card')];
        const det = stageHost.querySelector('.w3-detail');
        cs.forEach((c) => c.onclick = () => { cs.forEach((x) => x.classList.remove('sel')); c.classList.add('sel'); det.innerHTML = D[c.dataset.k]; });
        cs[0].classList.add('sel'); det.innerHTML = D.bad;
      },
    },
    {
      badge: t("Step 10 · Type I Error", "第 10 步 · 认识假阳性"),
      badgeTone: "coral",
      title: t("What is Type I Error — and why does mean imputation inflate it?", "什么是 Type I Error（假阳性）？为什么均值填补会让它飙升？"),
      body:
        t("Why is shrinking variance so dangerous for hypothesis testing? Meet <span class='term-pill coral'>Type I Error (False Positive)</span>: <strong>claiming a relationship is significant (p &lt; 0.05) when the true effect is actually zero (H₀ is true)</strong>!<br/>Mean imputation treats filled-in guesses as real data, artificially shrinking variance → <strong>SE too small → t too large → p too small → Type I error surges!</strong>", "既然均值填补会压扁方差，它在假设检验里到底会闯什么祸？先认识一个核心词：<span class='term-pill coral'>Type I Error（假阳性 / 第一类错误）</span> = <strong>本来总体里根本没关系（H₀ 为真），你却误判成「显著」（p &lt; 0.05）</strong>！<br/>Mean Imputation 把填出来的假数字当成真实观测，人为压扁方差 → <strong>低估标准误 SE → t 值虚高 → p 值虚小 → 假阳性暴涨！</strong>"),
      formula: t("Mean Imp → Variance↓ → SE too small → t inflated → Type I error surges!", "Mean Imp → 方差↓ → SE 被低估 → t 虚高 → 假阳性 (Type I error) 飙升！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            ${t(`<div class="stat-pill warn"><span class="k">Type I Error</span><span class="v">False significance</span></div>`, `<div class="stat-pill warn"><span class="k">Type I Error (假阳性)</span><span class="v">没关系却判显著</span></div>`)}
            ${t(`<div class="stat-pill highlight"><span class="k">Root Cause</span><span class="v">SE underestimated</span></div>`, `<div class="stat-pill highlight"><span class="k">罪魁祸首</span><span class="v">SE 被人为低估</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 11 · Quick Check", "第 11 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Why does Mean Imputation inflate Type I error?", "为什么 Mean Imputation 会让假阳性（Type I error）飙升？"),
      body: t("What happens if you fill every NA with the column mean and run ordinary regression?", "如果强行用列的平均值填补所有 NA，再直接跑普通回归，会发生什么？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("Treating imputed guesses as real observations → pretending there is zero uncertainty", "把填出来的假数字当成真观测 → 假装数据毫无不确定性")}</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Sample size grows, so SE becomes more accurate with no downside.", "A. 样本量变大，所以标准误变准确，完全没副作用。"),
              t("B. It shrinks variance and <strong>severely underestimates SE</strong>, inflating t, shrinking p, and causing false positives (Type I errors).", "B. 人为压扁变量方差并<strong>严重低估标准误 SE</strong>，导致 t 值虚高、p 值虚小，产生大量假显著（Type I error）。"),
              t("C. It automatically turns MNAR into MCAR.", "C. 会自动把 MNAR 转成 MCAR。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Nailed it!</strong> That is exactly why Chapter 4 introduces Multiple Imputation (MI).", "<strong>完全掌握！</strong> 这正是 第 4 章 要学多重插补（Multiple Imputation）的核心原因！"),
            badText: t("Check Step 10: mean imputation shrinks variance → underestimates SE → Type I error surges!", "回顾第 10 步链条：均值填补压扁方差 → 低估 SE → 假阳性（Type I error）飙升！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.3 & go to Error Clinic", "完成 2.3，进入 第 2 章 错题诊所"), onComplete });
}
