// Stage 2.3: Ad-hoc Missing Data Traps (Mean Imputation Destruction Animation + Unbiasedness + Type I Error)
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
      badge: t("Step 2 · Comparing Methods", "第 2 步 · 对比速查"),
      badgeTone: "teal",
      title: t("Common missing-data methods: who is unbiased under MCAR / MAR?", "常见缺失处理方法：谁在 MCAR / MAR 下无偏？"),
      body:
        t("We just saw mean imputation flatten the slope. So when are listwise deletion, pairwise deletion, mean imputation, and multiple imputation unbiased? <strong>Listwise deletion</strong> is unbiased only under <strong>MCAR</strong> (biased under MAR); <strong>Mean Imputation</strong> shrinks variance even under MCAR; only <strong>Multiple Imputation (MI)</strong> is unbiased under both MCAR and MAR (covered in Chapter 4).", "刚才亲眼看到均值填补把直线掰平了——那删行、成对删、均值填补和多重插补到底谁在什么时候无偏？先看这张对比表：<strong>Listwise 删行</strong>只有在 <strong>MCAR</strong> 下无偏（MAR 下会偏！）；<strong>Mean Imputation</strong> 连 MCAR 下都会压扁方差；只有 <strong>多重插补 (MI)</strong> 在 MCAR 与 MAR 下都无偏（第 4 章 深入学）。"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
            <thead><tr style="border-bottom:1.5px solid var(--border);color:var(--text-subtle);">
              ${t(`<th style="text-align:left;padding:6px;">Method</th><th style="text-align:left;padding:6px;">When unbiased & main drawback</th>`, `<th style="text-align:left;padding:6px;">方法</th><th style="text-align:left;padding:6px;">无偏前提与主要问题</th>`)}
            </tr></thead>
            <tbody>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;font-weight:700;">${t("Listwise Deletion</td><td style='padding:6px;'>Unbiased only under MCAR; biased under MAR and wastes sample size", "Listwise 删行</td><td style='padding:6px;'>仅 MCAR 无偏；MAR 下有偏，且浪费样本量")}</td></tr>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;font-weight:700;">${t("Pairwise Deletion</td><td style='padding:6px;'>Unbiased only under MCAR; different N per pair can break covariance matrices", "Pairwise 成对删</td><td style='padding:6px;'>仅 MCAR 无偏；每对样本量不同，可能算出非法矩阵")}</td></tr>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;font-weight:700;color:#E03131;">Mean Imputation</td><td style="padding:6px;">${t("Shrinks variance, flattens slopes, severely underestimates SE", "压扁方差、扭曲斜率、严重低估 SE")}</td></tr>
              <tr><td style="padding:6px;font-weight:700;color:#0CA678;">${t("Multiple Imputation (Ch. 4)</td><td style='padding:6px;'>Unbiased under MCAR & MAR; preserves imputation uncertainty", "多重插补 MI (第 4 章)</td><td style='padding:6px;'>MCAR / MAR 均无偏，如实保留插补不确定性")}</td></tr>
            </tbody>
          </table>
        `;
      },
    },
    {
      badge: t("Step 3 · Type I Error", "第 3 步 · 认识假阳性"),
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
      badge: t("Step 4 · Quick Check", "第 4 步 · 过关小测"),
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
            badText: t("Check Step 3: mean imputation shrinks variance → underestimates SE → Type I error surges!", "回顾第 3 步链条：均值填补压扁方差 → 低估 SE → 假阳性（Type I error）飙升！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.3 & go to Error Clinic", "完成 2.3，进入 第 2 章 错题诊所"), onComplete });
}
