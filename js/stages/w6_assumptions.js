// Stage 6.1: Regression Assumptions (LINE) — 1 Concept Per Frame (Residuals vs Fitted → Normality → Independence → HC/Sandwich → VIF → Quiz)
import {t, el, svgEl, makePlot, createStepPlayer, createQuizBlock, getStepState, setStepState } from "../engine.js";

export function mountW6Assumptions(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Post-Fit Residual Plots", "第 1 步 · 拟合后查残差"),
      badgeTone: "teal",
      title: t("Diagnostics always happen AFTER fitting — start with Residuals vs Fitted", "诊断永远在「拟合模型之后」做！先看 Residuals vs Fitted"),
      body:
        t("Regression assumptions are about the <strong>errors ε</strong> (not raw X or Y), so you must <strong>fit the model first to get residuals eᵢ</strong>, then inspect diagnostic plots. Toggle the 3 plots below to spot <strong>Healthy / Non-linearity (U-shape) / Heteroscedasticity (fan shape)</strong>:", "回归假设针对的是<strong>误差 ε</strong>（不是 X 或 Y 本身！），所以必须<strong>先拟合模型拿到残差 eᵢ</strong>，再画残差图检查！切换下面 3 张图，辨认<strong>健康 / 违背线性(U型) / 异方差(喇叭口)</strong>："),
      mount({ stageHost, extraHost }) {
        let mode = getStepState("w6_assump_s1_mode", "ok");
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bOk = el("button", { className: "toggle-btn" + (mode === "ok" ? " active" : ""), text: t("Healthy residuals", "健康残差") });
        const bNl = el("button", { className: "toggle-btn" + (mode === "nl" ? " active" : ""), text: t("Non-linear (U-shape)", "违背线性 (U型)") });
        const bHet = el("button", { className: "toggle-btn" + (mode === "het" ? " active" : ""), text: t("Heteroscedastic (fan)", "异方差 (喇叭口)") });
        toggle.appendChild(bOk); toggle.appendChild(bNl); toggle.appendChild(bHet);
        const note = el("div", { className: "feedback-box ok", style: "margin-top:8px;" });
        extraHost.appendChild(el("div", { className: "recap-box", html: t("<strong>Quick recap from 1.1:</strong> Error εᵢ is the unseen population noise; residual eᵢ = yᵢ − ŷᵢ is our observable sample version after fitting.", "<strong>1.1 速记回顾：</strong>误差 εᵢ 是看不见的总体噪声，残差 eᵢ = yᵢ − ŷᵢ 是拟合模型后在样本里算出的替身。") }));
        extraHost.appendChild(toggle);
        extraHost.appendChild(note);

        const xs = Array.from({ length: 28 }, (_, i) => 1 + i * 0.32);
        const pseudo = (i) => Math.sin(i * 12.9898) * 0.7 + Math.cos(i * 78.233) * 0.5;

        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 10.5], yDomain: [-6, 6], xLabel: "Fitted Values (ŷ)", yLabel: "Residuals (e)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(0), x2: sx(10.5), y2: sy(0), stroke: "#8C928C", "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
          xs.forEach((x, i) => {
            const n = pseudo(i);
            let e = n * 1.4;
            if (mode === "nl") e = 0.28 * (x - 5.2) * (x - 5.2) - 2.6 + n * 0.7;
            if (mode === "het") e = n * (0.35 + 0.42 * x);
            layer.appendChild(svgEl("circle", { cx: sx(x), cy: sy(Math.max(-5.6, Math.min(5.6, e))), r: 4, fill: mode === "ok" ? "#0CA678" : "#E8590C", opacity: 0.85 }));
          });
          if (mode === "ok") {
            note.className = "feedback-box ok";
            note.innerHTML = t("<strong>Healthy:</strong> Points scatter evenly around 0 with no curve and no widening fan.", "<strong>健康：</strong>点在 0 线上下随机均匀散开，没有弯曲，也没有越往右越宽的喇叭口。");
          } else if (mode === "nl") {
            note.className = "feedback-box bad";
            note.innerHTML = t("<strong>Non-linearity:</strong> Residuals form a clear U-shape! The model missed curvature, which <strong>biases both slope estimates and inference</strong> → add X² or missing predictors.", "<strong>违背线性 (Non-linearity)：</strong>残差呈明显 U 型！说明模型遗漏了弯曲结构，会<strong>同时扭曲斜率估计与统计推断</strong> → 需加入 X² 或新变量。");
          } else {
            note.className = "feedback-box bad";
            note.innerHTML = t("<strong>Heteroscedasticity:</strong> Error spread fans out as ŷ grows! OLS slopes remain unbiased, but ordinary SEs become biased!", "<strong>违背等方差 (Heteroscedasticity)：</strong>误差方差随 X / ŷ 增大呈<strong>喇叭口扩散</strong>！OLS 斜率仍无偏，但普通 SE 有偏！");
          }
        }
        const bs = [bOk, bNl, bHet], ks = ["ok", "nl", "het"];
        bs.forEach((b, i) => b.onclick = () => { mode = ks[i]; bs.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        draw();
      },
    },
    {
      badge: t("Step 2 · Normality (Q-Q Plot)", "第 2 步 · 正态性 (Q-Q 图)"),
      badgeTone: "coral",
      title: t("A Normal Q-Q plot checks residual normality — NOT X or Y normality!", "Normal Q-Q 图查的是「残差正态」，不是 X 或 Y 正态！"),
      body:
        t("Next in LINE is Normality: it requires the <strong>errors ε (checked via residuals eᵢ)</strong> to be roughly normal—<strong>never that raw X or Y must be bell-shaped</strong>!<br/>On a Normal Q-Q plot, points hugging the 45° line look normal; ends peeling sharply off the line (red dots) signal skew or heavy tails.<br/><strong>Other plots you may see:</strong> a <strong>detrended Q-Q plot</strong> shows the <em>deviation</em> of each point from the straight line, drawn against a horizontal zero line; points far from zero at the ends mean non-normal residuals. A <strong>histogram (or density plot) of the residuals</strong> with a normal curve on top also checks normality: the shape should be close to the curve. The <strong>scale-location plot</strong> puts √|standardized residual| on the vertical axis against the fitted values; if the variance is constant, its smooth reference line is flat and horizontal, and a rising or falling line signals unequal variance (heteroscedasticity).", "查完线性和等方差之后，顺着 LINE 往下看第三条：正态性假设 (Normality) 要求的是<strong>误差 ε（用残差 eᵢ 检验）服从正态分布</strong>，<strong>绝不要求自变量 X 或因变量 Y 本身是钟形正态</strong>！<br/>看 Normal Q-Q 图：点基本贴在 45° 虚线上 = 正常；两头严重翘离虚线（红点）= 残差偏态/重尾。<br/><strong>你可能还会看到的其他图：</strong><strong>去趋势 Q-Q 图 (detrended Q-Q plot)</strong> 画出每个点偏离直线的<em>偏差</em>，并以一条水平零线为参照；两端的点离零线很远，说明残差不正态。<strong>残差的直方图（或密度图）</strong>加上一条正态曲线，也能检查正态性：直方图的形状应该接近这条曲线。<strong>尺度-位置图 (scale-location plot)</strong> 的纵轴是 √|标准化残差|，横轴是拟合值；如果方差恒定，它的平滑参考线是平的、水平的，参考线上升或下降说明方差不相等（异方差）。"),
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [-2.5, 2.5], yDomain: [-3, 3.5], xLabel: "Theoretical Quantiles", yLabel: "Std. Residuals (Q-Q)" });
        layer.appendChild(svgEl("line", { x1: sx(-2.5), y1: sy(-2.5), x2: sx(2.5), y2: sy(2.5), stroke: "#8C928C", "stroke-width": 1.6, "stroke-dasharray": "4 3" }));
        for (let i = 0; i < 20; i++) {
          const q = -2.1 + (i / 19) * 4.2, r = q + 0.28 * q * q - 0.3;
          layer.appendChild(svgEl("circle", { cx: sx(q), cy: sy(Math.max(-2.8, Math.min(3.3, r))), r: 4, fill: Math.abs(q) > 1.3 ? "#E03131" : "#3B5BDB" }));
        }
        stageHost.appendChild(svg);
      },
    },
    {
      badge: t("Step 3 · Independence (Study Design)", "第 3 步 · 独立性 (研究设计)"),
      badgeTone: "coral",
      title: t("Judge Independence from study design! Violating it biases SE (OLS stays unbiased)", "独立性靠「研究设计」判断！违背时 OLS 仍无偏，但 SE 有偏"),
      body:
        t("You usually cannot tell Independence from a standard residual plot—you must look at <strong>how the data were collected</strong> (e.g., repeated measures on the same people, or clustered classrooms → non-independent).<br/><em>Key consequence:</em> violating independence leaves OLS point estimates <strong>unbiased</strong>, but <strong>severely biases SEs</strong> (breaking p-values and CIs)!", "看完了残差图和 Q-Q 图，那第四条「独立性」能从图上看出来吗？普通残差图通常看不出是否违背独立性 (Independence)，必须看<strong>数据采集方式</strong>（如同一批学生重复测 5 次、同班同学聚集 → 观测不独立）。<br/><em>真题必考后果：</em>违背独立性时，OLS 回归线（斜率点估计）<strong>依然无偏</strong>，但<strong>标准误 SE 会严重有偏</strong>（导致 p 值和 CI 不可信）！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            ${t(`<div class="stat-pill good"><span class="k">OLS point slopes</span><span class="v">Still unbiased</span></div>`, `<div class="stat-pill good"><span class="k">OLS 斜率点估计</span><span class="v">依然无偏</span></div>`)}
            ${t(`<div class="stat-pill warn"><span class="k">Ordinary SE / p / CI</span><span class="v">Severely biased!</span></div>`, `<div class="stat-pill warn"><span class="k">普通 SE / p / CI</span><span class="v">严重有偏！</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 4 · HC / Sandwich Robust SE", "第 4 步 · HC / Sandwich 稳健 SE"),
      badgeTone: "teal",
      title: t("Using HC / Sandwich robust SEs for heteroscedasticity: which 3 columns change?", "异方差开了 HC / Sandwich 稳健标准误：R 表里哪 3 列会变？"),
      body:
        t("When you apply <strong>HC / Sandwich robust standard errors</strong> to fix heteroscedasticity, which columns of the R regression table change?<br/><strong>Remember: <code>Estimate</code> (the OLS slope) stays completely unchanged; only the last 3 columns—<code>Std. Error</code>, <code>t value</code>, and <code>Pr(&gt;|t|)</code>—change!</strong>", "常见高频考点：对异方差模型改用 <strong>HC / Sandwich 稳健协方差矩阵</strong>后，R 回归表里的 4 列哪些会变？<br/><strong>死记结论：<code>Estimate</code>（OLS 斜率）纹丝不动；只有后面 3 列 <code>Std. Error</code>、<code>t value</code>、<code>Pr(&gt;|t|)</code> 会变！</strong>"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="r-output">
            <table>
              <thead><tr><th>Estimate</th><th>Std. Error</th><th>t value</th><th>Pr(&gt;|t|)</th></tr></thead>
              <tbody>
                <tr>
                  <td style="color:#8B949E;">${t("Unchanged", "完全不变")}</td>
                  <td style="color:#63E6BE;font-weight:700;">${t("✓ Changes", "✓ 改变")}</td>
                  <td style="color:#63E6BE;font-weight:700;">${t("✓ Changes", "✓ 改变")}</td>
                  <td style="color:#63E6BE;font-weight:700;">${t("✓ Changes", "✓ 改变")}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `;
      },
    },
    {
      badge: t("Step 5 · Multicollinearity & VIF", "第 5 步 · 共线性 VIF"),
      badgeTone: "coral",
      title: t("Multicollinearity and the VIF slider", "多重共线性 (Multicollinearity) 与 VIF 滑块"),
      body:
        t("When predictors are highly correlated, regression struggles to tell who deserves the credit, causing slope <strong>SEs to inflate dramatically</strong> (unstable estimates, larger p-values). We measure this with <span class='term-pill coral'>VIF = 1 / (1 − R²ⱼ)</span>: <strong>SE is multiplied by √VIF</strong> (e.g., VIF = 9 → SE triples; rule-of-thumb flags VIF &gt; 5 or 10).", "当两个预测变量高度相关时，回归分不清功劳该算谁的，导致斜率的<strong>标准误 SE 剧烈膨胀</strong>（系数不稳、p 值变大）。衡量指标是 <span class='term-pill coral'>VIF = 1 / (1 − R²ⱼ)</span>：<strong>SE 会被放大 √VIF 倍</strong>（例如 VIF = 9 → SE 放大 3 倍；经验警戒线 VIF &gt; 5 或 10）。"),
      mount({ stageHost, extraHost }) {
        let r2j = 0.75;
        const strip = el("div", { className: "stat-strip" });
        stageHost.appendChild(strip);
        const vR = el("span", { className: "slider-val" });
        const rng = el("input", { type: "range", min: "0", max: "0.96", step: "0.02", value: String(r2j) });
        extraHost.appendChild(el("div", { className: "controls-box" }, [el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Share of X₁ explained by other Xs (R²ⱼ)", "X₁ 被其他 X 解释的比例 (R²ⱼ)") }), vR]), rng])]));
        function draw() {
          const vif = 1 / (1 - r2j), seMult = Math.sqrt(vif);
          vR.textContent = `R²ⱼ = ${r2j.toFixed(2)}`;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${vif >= 5 ? "warn" : "good"}` }, [el("span", { className: "k", text: "VIF = 1/(1−R²ⱼ)" }), el("span", { className: "v", text: vif.toFixed(2) })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("SE multiplier (√VIF)", "SE 放大倍数 (√VIF)") }), el("span", { className: "v", text: seMult.toFixed(2) + "×" })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Status", "诊断") }), el("span", { className: "v", text: vif >= 10 ? t("Severe", "严重共线") : vif >= 5 ? t("Caution", "需警惕") : t("OK", "正常") })]));
        }
        rng.oninput = (e) => { r2j = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 6 · Quick Check", "第 6 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: What changes under HC / Sandwich robust SE?", "过关小测：异方差改用 HC / Sandwich 稳健 SE 后什么会变？"),
      body: t("After detecting heteroscedasticity, you switch to <strong>HC / Sandwich robust standard errors</strong>. Which of the 4 columns in the R table change?", "诊断出异方差后改用 <strong>HC / Sandwich 稳健标准误</strong>，R 回归输出表的 4 列中哪些数值会改变？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">Columns: Estimate | Std. Error | t value | Pr(&gt;|t|)</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. All 4 columns change, including a newly computed Estimate.", "A. 4 列全部都会改变，包括重新算出的回归斜率 Estimate。"),
              t("B. <strong>Estimate stays identical</strong>; only <strong>Std. Error, t value, and Pr(&gt;|t|)</strong> change.", "B. <strong>Estimate 保持完全不变</strong>，只有 <strong>Std. Error、t value 和 Pr(&gt;|t|)</strong> 这 3 列会改变。"),
              t("C. HC robust SEs automatically fix a U-shaped linearity violation.", "C. HC 稳健法能直接修好违背线性假设的 U 型弯曲。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> HC adjusts only the 3 inference columns; Estimate never moves.", "<strong>满分！</strong> 核心结论：HC 只修正后 3 列推断指标，Estimate 纹丝不动！"),
            badText: t("Check Step 4: OLS <code>Estimate</code> is still unbiased and unchanged under heteroscedasticity; HC updates only the last 3 columns!", "回顾第 4 步：OLS 点估计 <code>Estimate</code> 在异方差下依然无偏、完全不变，HC 只修正后 3 列！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 6.1 & explore Leverage & Cook's D", "完成 6.1，玩转杠杆与 Cook's D"), onComplete });
}
