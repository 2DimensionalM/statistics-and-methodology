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
      badge: t("Step 1 · Watch Mean Imputation Fail", "第 1 步 · 动画看翻车"),
      badgeTone: "coral",
      title: t("Never blindly fill NAs with Mean Imputation!", "千万别随手用「均值填补 (Mean Imputation)」！"),
      body:
        t("Toggle below to see what happens when 6 missing values are stuffed with the observed mean Ȳ_obs = (20+24+27+31+36+39+44+49)/8 = 33.75: <strong>variance collapses and the regression slope flattens out</strong>!", "点击切换按钮，亲眼看 6 个缺失点被硬塞进「8 个已观测点的均值 Ȳ_obs = (20+24+27+31+36+39+44+49)/8 = 33.75」后的灾难：<strong>方差被压扁、回归斜率被生生掰平</strong>！"),
      mount({ stageHost, extraHost, bodyEl }) {
        let mode = getStepState("w2_traps_s1_mode", "true");
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip" });
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bT = el("button", { className: "toggle-btn" + (mode === "true" ? " active" : ""), text: t("True complete data", "真实完整数据") });
        const bM = el("button", { className: "toggle-btn" + (mode === "mean" ? " active" : ""), text: t("Mean Imputation (broken)", "Mean Imputation (翻车)") });
        toggle.appendChild(bT);
        toggle.appendChild(bM);
        const obsTbl = el("div", { className: "calc-table-wrap" });
        let rHtml = "";
        OBS.forEach((p, i) => { rHtml += "<tr><td>#" + (i + 1) + "</td><td>" + p.x + "</td><td>" + p.y + "</td></tr>"; });
        obsTbl.innerHTML = "<table class='calc-table'><thead><tr><th>" + t("Observed", "已观测") + "</th><th>X</th><th>Y</th></tr></thead><tbody>" + rHtml + "<tr class='calc-total'><td colspan='2'>" + t("Mean Ȳ_obs = 270 / 8", "均值 Ȳ_obs = 270 / 8") + "</td><td>33.75</td></tr></tbody></table>";
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);
        extraHost.appendChild(obsTbl);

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
              ? t("Here is the <strong>true complete data</strong> (slope ≈ " + ols.b1.toFixed(2) + ", variance ≈ " + varY.toFixed(0) + "). The table below shows the 8 observed rows whose mean is <strong>Ȳ_obs = 33.75</strong>. Toggle to Mean Imputation to watch what happens when the 6 missing points are stuffed with 33.75!", "当前显示的是<strong>真实完整数据</strong>（斜率 ≈ " + ols.b1.toFixed(2) + "，方差 ≈ " + varY.toFixed(0) + "）。下表汇总了 8 个已观测点的均值 <strong>Ȳ_obs = 33.75</strong>。切到“均值填补”，看把 6 个缺失点硬塞成 33.75 后的灾难！")
              : t("<strong>Disaster under Mean Imputation!</strong> Stuffing all 6 missing points with Ȳ_obs = 33.75 collapses Y’s variance to <strong>" + varY.toFixed(0) + "</strong> and flattens the estimated slope all the way down to <strong>" + ols.b1.toFixed(2) + "</strong>!", "<strong>均值填补翻车现场！</strong>把 6 个缺失点全部硬塞成 Ȳ_obs = 33.75 后，Y 的方差骤降到 <strong>" + varY.toFixed(0) + "</strong>，估计斜率被生生掰平到 <strong>" + ols.b1.toFixed(2) + "</strong>！");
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
      badge: t("Step 2 · Three Ways to Fill a Gap", "第 2 步 · 填补空格的三种方式"),
      badgeTone: "teal",
      title: t("Mean, deterministic regression, and stochastic regression imputation on the same gap", "同一个空格：均值填补、确定性回归插补、随机回归插补"),
      body:
        t("Step 1 filled gaps with the mean. Regression imputation uses the relationship with another variable instead. This small teaching example has 4 rows. The first 3 rows are observed: (x, y) = (0, 0), (1, 2), (2, 1). Row 4 has x = 3, but y is missing. Switch the buttons to see how each method fills row 4.", "第 1 步用均值填补空格。回归插补则利用与另一个变量的关系。这个教学小例子有 4 行。前 3 行是观测到的：(x, y) = (0, 0)、(1, 2)、(2, 1)。第 4 行 x = 3，但 y 缺失。切换按钮，看每种方法怎样填第 4 行。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w2-imp'></div>`;
        const SVG = {"obs":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='none' stroke='#E03131' stroke-width='1.5' stroke-dasharray='3 2'/><text x='246.3529411764706' y='34.07692307692308' text-anchor='end' font-size='10' fill='#E03131' font-weight='700'>NA</text></svg>","mean":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><line x1='34' y1='91.53846153846155' x2='278.5882352941177' y2='91.53846153846155' stroke='#E8590C' stroke-width='1.5' stroke-dasharray='5 4'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='91.53846153846155' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='85.53846153846155' font-size='10' fill='#E03131' font-weight='700'>1</text></svg>","det":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='43.07692307692308' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='37.07692307692308' font-size='10' fill='#E03131' font-weight='700'>2</text></svg>","sto":"<svg class='svg-stage' viewBox='0 0 300 170' style='max-width:320px;display:block;margin:0 auto;'><line x1='34' y1='140' x2='286' y2='140' stroke='#BDB9AE'/><line x1='34' y1='14' x2='34' y2='140' stroke='#BDB9AE'/><text x='34' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>0</text><text x='108.11764705882354' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>1</text><text x='182.23529411764707' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>2</text><text x='256.3529411764706' y='154' text-anchor='middle' font-size='10' fill='#5F6660'>3</text><text x='28' y='143' text-anchor='end' font-size='10' fill='#5F6660'>0</text><text x='28' y='94.53846153846155' text-anchor='end' font-size='10' fill='#5F6660'>1</text><text x='28' y='46.07692307692308' text-anchor='end' font-size='10' fill='#5F6660'>2</text><text x='160' y='168' text-anchor='middle' font-size='10' fill='#5F6660'>x</text><text x='10' y='77' text-anchor='middle' font-size='10' fill='#5F6660'>y</text><line x1='34' y1='115.76923076923077' x2='278.5882352941177' y2='35.80769230769232' stroke='#3B5BDB' stroke-width='2'/><circle cx='34' cy='140' r='5' fill='#1F2421' stroke='#fff'/><circle cx='108.11764705882354' cy='43.07692307692308' r='5' fill='#1F2421' stroke='#fff'/><circle cx='182.23529411764707' cy='91.53846153846155' r='5' fill='#1F2421' stroke='#fff'/><circle cx='256.3529411764706' cy='67.3076923076923' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/><text x='265.3529411764706' y='61.30769230769231' font-size='10' fill='#E03131' font-weight='700'>1.5</text></svg>"};
        const INFO = {
          obs: t("<strong>Observed rows only.</strong> The mean of the observed y values is Ȳobs = (0 + 2 + 1) / 3 = <strong>1</strong>. The line fitted to the 3 observed rows is ŷ = 0.5 + 0.5x. At x = 3 it predicts 0.5 + 0.5 × 3 = <strong>2</strong>, written Ŷmis.", "<strong>只用观测到的行。</strong>已观测 y 的均值是 Ȳobs = (0 + 2 + 1) / 3 = <strong>1</strong>。用 3 个观测行拟合的直线是 ŷ = 0.5 + 0.5x。在 x = 3 处，它预测 0.5 + 0.5 × 3 = <strong>2</strong>，记作 Ŷmis。"),
          mean: t("<strong>(Unconditional) mean substitution:</strong> replace Ymis with Ȳobs = 1. The filled point lies on the horizontal line y = 1 and does not follow x. This <strong>negatively biases regression slopes and correlations</strong>: it <strong>attenuates</strong> (weakens) measures of linear association.", "<strong>（无条件）均值替代：</strong>用 Ȳobs = 1 替换 Ymis。填入的点落在水平线 y = 1 上，不随 x 变化。这会<strong>使回归斜率和相关系数产生负向偏差</strong>：它<strong>削弱 (attenuates)</strong>线性关联的度量。"),
          det: t("<strong>Deterministic regression imputation</strong> (conditional mean substitution): replace Ymis with Ŷmis = 2 from the regression equation. The filled point lies exactly on the line. This <strong>positively biases regression slopes and correlations</strong>: it <strong>inflates</strong> measures of linear association.", "<strong>确定性回归插补</strong>（条件均值替代）：用回归方程得到的 Ŷmis = 2 替换 Ymis。填入的点正好落在直线上。这会<strong>使回归斜率和相关系数产生正向偏差</strong>：它<strong>夸大 (inflates)</strong>线性关联的度量。"),
          sto: t("<strong>Stochastic regression imputation:</strong> fill Ymis with Ŷmis plus some random noise. Here the noise is the residual of row 1, −0.5, so the filled value is 2 + (−0.5) = <strong>1.5</strong>, which is off the line. A different residual would give a different value. This is the “okay” method (Step 4).", "<strong>随机回归插补：</strong>用 Ŷmis 加上一些随机噪声来填 Ymis。这里的噪声取第 1 行的残差 −0.5，所以填入值是 2 + (−0.5) = <strong>1.5</strong>，落在直线之外。换一个残差，填入值就不同。这是“尚可”的方法（见第 4 步）。"),
        };
        const host = stageHost.querySelector(".w2-imp");
        const tg = extraHost;
        tg.innerHTML = `<div class='toggle-group'><button class='toggle-btn active' data-k='obs'>${t("Observed only", "只用观测行")}</button><button class='toggle-btn' data-k='mean'>${t("Mean", "均值")}</button><button class='toggle-btn' data-k='det'>${t("Deterministic", "确定性回归")}</button><button class='toggle-btn' data-k='sto'>${t("Stochastic", "随机回归")}</button></div>
<div class='feedback-box ok w2-impinfo' style='margin-top:8px;'></div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>How row 4 is handled</th><th>Filled value</th><th>Slope of 4 rows</th><th>Correlation of 4 rows</th></tr></thead><tbody><tr><td>Not filled: use the 3 observed rows only</td><td>—</td><td>0.50</td><td>0.500</td></tr><tr><td>Mean substitution</td><td>1</td><td>0.20 (pulled down)</td><td>0.316</td></tr><tr><td>Deterministic regression imputation</td><td>2</td><td>0.50</td><td>0.674 (tighter)</td></tr><tr><td>Stochastic regression imputation</td><td>1.5</td><td>0.35</td><td>0.529</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>第 4 行怎样处理</th><th>填入值</th><th>4 行的斜率</th><th>4 行的相关系数</th></tr></thead><tbody><tr><td>不填：只用 3 个观测行</td><td>—</td><td>0.50</td><td>0.500</td></tr><tr><td>均值替代</td><td>1</td><td>0.20（被拉低）</td><td>0.316</td></tr><tr><td>确定性回归插补</td><td>2</td><td>0.50</td><td>0.674（更紧密）</td></tr><tr><td>随机回归插补</td><td>1.5</td><td>0.35</td><td>0.529</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("The table shows this one example only. The course conclusion is about the general tendency: mean substitution tends to pull slopes and correlations down, and deterministic regression imputation tends to push them up. One example cannot prove bias by itself. Also, a tighter correlation does not mean the slope became larger: with deterministic imputation the correlation rose from 0.500 to 0.674 while the slope stayed 0.50.", "这张表只显示这一个例子。课程的结论说的是一般趋势：均值替代倾向于把斜率和相关系数拉低，确定性回归插补倾向于把它们推高。一个例子本身不能证明偏差。另外，相关系数更紧密并不表示斜率变大了：确定性插补时，相关系数从 0.500 升到 0.674，而斜率仍是 0.50。")}</div>`;
        const bs = [...tg.querySelectorAll(".toggle-btn")];
        const show = (k) => { host.innerHTML = SVG[k]; tg.querySelector(".w2-impinfo").innerHTML = INFO[k]; bs.forEach((b) => b.classList.toggle("active", b.dataset.k === k)); };
        bs.forEach((b) => b.onclick = () => show(b.dataset.k));
        show("obs");
      },
    },
    {
      badge: t("Step 3 · Bad Methods", "第 3 步 · 不好的方法"),
      badgeTone: "coral",
      title: t("Bad methods: these almost never work", "不好的方法：这些几乎从来行不通"),
      body:
        t("The slides group missing-data treatments into <strong>bad</strong>, <strong>okay</strong>, and <strong>good</strong> methods. For each method, ask two separate questions: (1) is the <strong>estimate</strong> systematically off (biased)? (2) is the <strong>standard error (SE)</strong> right? The SE describes how much an estimate would vary across similar samples. <strong>Unbiased</strong> means that across repeated samples the estimates are right on average; it does not mean that one estimate equals the true value.", "课件把缺失数据处理方法分成<strong>不好 (bad)</strong>、<strong>尚可 (okay)</strong>和<strong>好 (good)</strong>三类。对每种方法，要分开问两个问题：(1) <strong>估计值</strong>是否系统性地偏离（有偏）？(2) <strong>标准误 (SE)</strong>是否正确？SE 描述一个估计在相似样本之间会变动多大。<strong>无偏</strong>指在重复抽样中，估计平均来说是正确的；它不表示某一次的估计等于真值。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Bad method</th><th>What it does</th><th>Consequences</th></tr></thead><tbody><tr><td><strong>Listwise deletion</strong> (complete case analysis)</td><td>Use only complete observations for the analysis.</td><td>Very wasteful (can throw out lots of useful data); loss of statistical power; biased estimates unless MCAR holds.</td></tr><tr><td><strong>Pairwise deletion</strong> (available case analysis)</td><td>Use only complete pairs of observations for the analysis.</td><td>Different sample sizes for different parameter estimates; can cause computational issues; biased estimates unless MCAR holds.</td></tr><tr><td><strong>(Unconditional) mean substitution</strong></td><td>Replace Ymis with Ȳobs, the mean of the observed values.</td><td>Negatively biases regression slopes and correlations; attenuates measures of linear association. It also shrinks the variance (Step 1).</td></tr><tr><td><strong>Deterministic regression imputation</strong> (conditional mean substitution)</td><td>Replace Ymis with Ŷmis from a regression equation.</td><td>Positively biases regression slopes and correlations; inflates measures of linear association.</td></tr><tr><td><strong>Averaging available items</strong> (person-mean imputation)</td><td>Compute aggregate scores using only the available values. Example: item scores 4, missing, 2 give (4 + 2) / 2 = 3.</td><td>The missing data must be MCAR; each item must contribute equally to the aggregate score.</td></tr><tr><td><strong>Last observation carried forward (LOCF)</strong></td><td>Replace post-dropout values with the most recent observed value. Example: values 3 and 5, then dropout, so the next value is filled with 5.</td><td>Assumes that dropouts would maintain their last known values; attenuates estimates of growth/development.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>不好的方法</th><th>做法</th><th>后果</th></tr></thead><tbody><tr><td><strong>整行删除 (Listwise deletion)</strong>（完整个案分析）</td><td>分析时只使用完整的观测。</td><td>非常浪费（可能丢掉大量有用数据）；损失统计功效；除非 MCAR 成立，否则估计有偏。</td></tr><tr><td><strong>成对删除 (Pairwise deletion)</strong>（可用个案分析）</td><td>分析时只使用成对完整的观测。</td><td>不同参数估计的样本量不同；可能引起计算问题；除非 MCAR 成立，否则估计有偏。</td></tr><tr><td><strong>（无条件）均值替代</strong></td><td>用已观测值的均值 Ȳobs 替换 Ymis。</td><td>使回归斜率和相关系数产生负向偏差；削弱线性关联的度量。它还会压缩方差（见第 1 步）。</td></tr><tr><td><strong>确定性回归插补</strong>（条件均值替代）</td><td>用回归方程得到的 Ŷmis 替换 Ymis。</td><td>使回归斜率和相关系数产生正向偏差；夸大线性关联的度量。</td></tr><tr><td><strong>对可用题项求平均</strong>（个人均值插补）</td><td>只用可用的值计算合成得分。例如题项得分 4、缺失、2，得到 (4 + 2) / 2 = 3。</td><td>缺失数据必须是 MCAR；每个题项对合成得分的贡献必须相同。</td></tr><tr><td><strong>末次观测值前移 (LOCF)</strong></td><td>用最近一次观测到的值替换退出之后的值。例如值为 3 和 5，然后退出，于是下一个值填成 5。</td><td>假定退出者会保持最后已知的值；削弱对成长／发展的估计。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Lecture question:</strong> “Listwise deletion will always bias the parameter estimates.” This is <strong>False</strong>, because listwise deletion is unbiased when MCAR holds. It can still waste data and reduce power. Quiz 2 asks whether listwise deletion is always a good way to deal with MAR data: <strong>False</strong>, because under MAR the complete cases can differ systematically from the incomplete ones.", "<strong>课堂提问：</strong>“整行删除总会使参数估计有偏。”这是<strong>错的 (False)</strong>，因为 MCAR 成立时整行删除是无偏的。它仍然可能浪费数据、降低功效。Quiz 2 问整行删除是否总是处理 MAR 数据的好方法：<strong>False</strong>，因为在 MAR 下，完整个案可能与不完整个案有系统性差异。")}</div>`;
      },
    },
    {
      badge: t("Step 4 · Okay & Good Methods", "第 4 步 · 尚可与好的方法"),
      badgeTone: "teal",
      title: t("Okay: stochastic regression imputation. Good: MI, Bayesian modeling, FIML", "尚可：随机回归插补。好：MI、贝叶斯建模、FIML"),
      body:
        t("The okay method works in some situations, and the good methods almost always work when their assumptions hold. The recap says the regression-based methods are explained in detail in the prediction lecture (Chapter 4). For now, remember <strong>which methods are good, okay, or bad, and what the consequences are</strong> under different missing-data mechanisms.", "尚可的方法在某些情况下有效；好的方法在其假设成立时几乎总是有效。复盘课说，基于回归的插补方法会在预测讲座（第 4 章）中详细讲解。现在要记住<strong>哪些方法是好、尚可或不好，以及在不同缺失机制下的后果</strong>。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Method</th><th>What it does</th><th>Estimates</th><th>Standard errors and cost</th></tr></thead><tbody><tr><td><strong>Okay: Stochastic regression imputation</strong></td><td>Fill Ymis with Ŷmis plus some random noise.</td><td>Unbiased parameter estimates and predictions if MAR or MCAR holds.</td><td>Computationally efficient, but it <strong>attenuates SEs</strong> (makes them too small), and hence leads to wrong inferences.</td></tr><tr><td><strong>Good: Multiple imputation (MI)</strong></td><td>Replace the missing values with M plausible estimates. Essentially, a repeated application of stochastic regression imputation (with a particular type of regression model): create M completed datasets, analyse each, and pool the results.</td><td>Unbiased parameter estimates and predictions if MAR or MCAR holds.</td><td>Produces <strong>accurate SEs</strong> (and hence inferences), but is computationally expensive.</td></tr><tr><td><strong>Good: Bayesian modeling</strong></td><td>A model-based treatment listed together with MI.</td><td>Also depends on the mechanism and the model.</td><td>Handles the uncertainty caused by missing data; details are beyond this week.</td></tr><tr><td><strong>Good: Full information maximum likelihood (FIML)</strong></td><td>A model-based treatment listed together with MI.</td><td>Also depends on the mechanism and the model.</td><td>Handles the uncertainty caused by missing data; details are beyond this week.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>方法</th><th>做法</th><th>估计值</th><th>标准误与成本</th></tr></thead><tbody><tr><td><strong>尚可：随机回归插补</strong></td><td>用 Ŷmis 加上一些随机噪声填 Ymis。</td><td>如果 MAR 或 MCAR 成立，参数估计和预测无偏。</td><td>计算效率高，但它会<strong>使 SE 偏小 (attenuates SEs)</strong>，从而导致错误的推断。</td></tr><tr><td><strong>好：多重插补 (MI)</strong></td><td>用 M 个合理的估计替换缺失值。本质上是重复应用随机回归插补（使用特定类型的回归模型）：生成 M 个完整数据集，分别分析，再合并结果。</td><td>如果 MAR 或 MCAR 成立，参数估计和预测无偏。</td><td>给出<strong>准确的 SE</strong>（从而给出正确推断），但计算成本高。</td></tr><tr><td><strong>好：贝叶斯建模</strong></td><td>与 MI 并列的基于模型的处理方法。</td><td>同样依赖于机制和模型。</td><td>处理缺失数据带来的不确定性；细节超出本周范围。</td></tr><tr><td><strong>好：完全信息极大似然 (FIML)</strong></td><td>与 MI 并列的基于模型的处理方法。</td><td>同样依赖于机制和模型。</td><td>处理缺失数据带来的不确定性；细节超出本周范围。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Why one stochastic imputation is not enough:</strong> after filling each gap once, the analysis treats the filled values as if they were real observations. It ignores that each gap could have been filled with other plausible values, so the SE is too small. MI repeats the stochastic imputation M times, and the differences between the M results add this uncertainty back into the SE.", "<strong>为什么一次随机插补不够：</strong>每个空格填一次之后，分析把填入的值当作真实观测。它忽略了每个空格本可以填成其他合理的值，所以 SE 太小。MI 把随机插补重复 M 次，M 次结果之间的差异把这部分不确定性重新加回 SE。")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Under MCAR, is listwise deletion as good as MI?</strong> Its estimates can be unbiased, but it throws away incomplete cases and usually loses precision. An unbiased estimate is not the same as an equally precise estimate.", "<strong>在 MCAR 下，整行删除和 MI 一样好吗？</strong>它的估计可以无偏，但它丢掉了不完整个案，通常会损失精度。估计无偏，不等于两种方法同样精确。")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Short recap:</strong> bad = listwise, pairwise, mean substitution, deterministic regression imputation, averaging available items, LOCF. Okay = stochastic regression imputation (unbiased under MAR/MCAR, SE too small). Good = MI, Bayesian modeling, FIML. The slides conclude: common, simple methods tend to lead to problems.", "<strong>小结：</strong>不好 = 整行删除、成对删除、均值替代、确定性回归插补、可用题项平均、LOCF。尚可 = 随机回归插补（MAR/MCAR 下无偏，但 SE 偏小）。好 = MI、贝叶斯建模、FIML。课件的结论：常见的简单方法往往会导致问题。")}</div>`;
      },
    },
    {
      badge: t("Step 5 · Type I Error", "第 5 步 · 认识假阳性"),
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
      badge: t("Step 6 · Quick Check", "第 6 步 · 过关小测"),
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
            badText: t("Check Step 5: mean imputation shrinks variance → underestimates SE → Type I error surges!", "回顾第 5 步链条：均值填补压扁方差 → 低估 SE → 假阳性（Type I error）飙升！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.3 & go to Error Clinic", "完成 2.3，进入 第 2 章 错题诊所"), onComplete });
}

