// Stage 4.3: Multiple Imputation (MICE) — Split 1 Concept Per Frame (P/PN/PNE → 3-Phase/Pool Late → Rubin & FMI → Trace Plot → Quiz)
import {t, el, svgEl, createStepPlayer, createQuizBlock, getStepState, setStepState } from "../engine.js";

export function mountW4Mi(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Three Layers of Uncertainty (PNE)", "第 1 步 · 三层不确定性 PNE"),
      title: t("Why single imputation fails — and why Multiple Imputation works", "为什么单次插补不够，必须做多重插补 (MI)？"),
      body:
        t("Van Buuren separates imputation uncertainty into three layers:<br/>• <strong>Deterministic regression (P)</strong>: fills only predicted values → loses residual spread, shrinking variance.<br/>• <strong>Stochastic regression (PN)</strong>: adds random noise, but still uses one fixed line → ignores parameter uncertainty.<br/>• <strong>Multiple Imputation (PNE)</strong>: creates <strong>m</strong> completed datasets, re-drawing regression parameters each time to capture <strong>Prediction + Noise + Estimation</strong>!", "Van Buuren 把插补保留的不确定性分成三级：<br/>• <strong>确定性回归 (P)</strong>：只填回归线预测值 → 丢失残差波动，方差缩水。<br/>• <strong>随机回归 (PN)</strong>：加上随机残差噪声，但只用<strong>同一条回归线</strong> → 仍忽略「回归系数本身的不确定性」。<br/>• <strong>多重插补 MI (PNE)</strong>：生成 <strong>m 份</strong>完整数据，每份连回归参数都重新抽样，完整保留 <strong>Prediction + Noise + Estimation</strong>！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
            <div style="background:#FFF5F5;border:1px solid #FFC9C9;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#C92A2A;font-size:13px;">${t("P only", "P 级")}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${t("Predictions only<br/>Variance shrinks", "只填预测值<br/>方差严重缩水")}</div>
            </div>
            <div style="background:#FFF4E6;border:1px solid #FFD8A8;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#E8590C;font-size:13px;">${t("PN", "PN 级")}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${t("Adds noise<br/>Misses param SE", "加了噪声<br/>缺参数不确定性")}</div>
            </div>
            <div style="background:#E6FCF5;border:1.5px solid #0CA678;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#087F5B;font-size:13px;">${t("PNE (MI)", "PNE 级 (MI)")}</div>
              <div style="font-size:11px;color:#087F5B;margin-top:3px;font-weight:700;">${t("All 3 layers<br/>Unbiased SE ✓", "保留全部三层<br/>SE 与推断无偏 ✓")}</div>
            </div>
          </div>
        `;
      },
    },
    {
      badge: t("Step 2 · Pool Late", "第 2 步 · 三阶段与合并要晚"),
      badgeTone: "teal",
      title: t("Impute → Analyze → Pool: never average the m datasets into one!", "Impute → Analyze → Pool：绝不把 m 份原始表平均成 1 张！"),
      body:
        t("With <strong>m = 15</strong> imputed datasets, you must fit <strong>15 separate regression models</strong>—never average the 15 tables cell-by-cell into one dataset first, because averaging wipes out between-imputation variation and collapses back to single imputation! Same for prediction and CV: <strong>analyze separately, then Pool Late</strong>!", "既然单次插补会丢掉不确定性，多重插补会生成 m 份完整表——那接下来该怎么建模？如果用 <strong>m = 15</strong> 份多重插补，我们就要在 15 份数据上<strong>分别拟合 15 个回归模型</strong>（绝不能先把 15 张表按格求平均合成 1 张表再建模——那样就丢失了各份之间的差异，退化成单次插补！）。预测和交叉验证也是同样道理：<strong>分别算完，最后才合并 (Pool Late)</strong>！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
            <div style="background:#EDF2FF;border:1px solid #C5D0FA;border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:#3B5BDB;font-size:13px;">① Impute</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${t("Create <strong>m</strong> complete datasets", "生成 <strong>m 份</strong>完整数据集")}</div>
            </div>
            <div style="background:#FFF4E6;border:1px solid #FFD8A8;border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:#E8590C;font-size:13px;">② Analyze</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${t("Fit m <strong>separate</strong> lm() models", "<strong>分别</strong>拟合 m 个 lm()")}</div>
            </div>
            <div style="background:#E6FCF5;border:1px solid #96F2D7;border-radius:12px;padding:10px 6px;">
              <div style="font-weight:700;color:#0CA678;font-size:13px;">${t("③ Pool (Late)", "③ Pool (最后)")}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${t("Combine m estimates & variances", "合并 m 套系数与方差")}</div>
            </div>
          </div>
        `;
      },
    },
    {
      badge: t("Step 3 · Rubin's Rules & FMI", "第 3 步 · Rubin 合并与 FMI"),
      title: t("How Rubin's Rules pool estimates — and when to report FMI", "Rubin's Rules 怎么合？以及什么时候报告 FMI？"),
      body:
        t("How do you combine those m fitted models into one final table? <strong>Rubin's Rules</strong>:<br/>• <strong>Pooled estimate Q̄</strong> = average of the m estimates.<br/>• <strong>Total variance T</strong> = <strong>Ū (average within-imputation variance)</strong> + (1 + 1/m)·<strong>B (between-imputation variance)</strong>. Smaller <strong>B</strong> is better (less extra uncertainty from missingness).<br/>• <strong>FMI (Fraction of Missing Information)</strong> measures the share of variance caused by missing data—always reported <strong>after imputing and fitting the model</strong>!", "15 个模型各自算出了 15 组系数和方差后，怎么把它们合回一张最终结果表？最后一步遵循 <strong>Rubin's Rules</strong>：<br/>• <strong>合并系数 Q̄</strong> = m 个斜率的平均值。<br/>• <strong>总方差 T</strong> = <strong>Ū (组内平均方差)</strong> + (1 + 1/m)·<strong>B (组间方差，即 m 份结果彼此差多少)</strong>。组间方差 <strong>B 越小越好</strong>（说明缺失带来的额外不确定性小）。<br/>• <strong>FMI (缺失信息比例)</strong>：衡量缺失造成的方差占比——考试必记：<strong>总是在处理完缺失数据并拟合模型之后报告 FMI！</strong>"),
      formula: "T = Ū + (1 + 1/m) · B  =  1 + (1 + 1/2) × 2  =  4.0",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>${t("Dataset", "插补份")}</th><th>Q̂</th><th>U (within)</th></tr></thead><tbody><tr><td>#1</td><td>4.0</td><td>1.0</td></tr><tr><td>#2</td><td>6.0</td><td>1.0</td></tr><tr class="calc-total"><td>${t("Pooled (m=2)", "合并 (m=2)")}</td><td>Q̄ = 5.0</td><td>Ū = 1.0, B = 2.0</td></tr></tbody></table></div>
          <div class="stat-strip cols-2">
            ${t(`<div class="stat-pill good"><span class="k">Between-var B</span><span class="v">Smaller is better</span></div>`, `<div class="stat-pill good"><span class="k">组间方差 B</span><span class="v">越小越好（更稳定）</span></div>`)}
            ${t(`<div class="stat-pill highlight"><span class="k">When to report FMI?</span><span class="v">After MI & model fit</span></div>`, `<div class="stat-pill highlight"><span class="k">何时报告 FMI？</span><span class="v">插补并拟合模型之后</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 4 · Reading Trace Plots", "第 4 步 · 读懂 Trace Plot"),
      badgeTone: "coral",
      title: t("MICE convergence: if chains fail to mix, raise maxit (not m!)", "看懂 MICE 收敛图：不收敛调 maxit，不是调 m！"),
      body:
        t("In <code>mice(data, m = 5, maxit = 20)</code>, <strong>m is the number of imputed datasets</strong> and <strong>maxit is the number of iterations</strong>. Toggle below: <strong>converged</strong> chains mix freely with no trend; drifting or separated chains mean <strong>non-convergence</strong>—fix it by increasing <strong>maxit</strong>!", "<code>mice(data, m = 5, maxit = 20)</code> 里，<strong>m 是插补份数，maxit 是迭代步数</strong>。切换下面对比：<strong>健康收敛</strong>的链条应该无趋势、互相自由交织；如果出现明显上升/下降趋势或各链分离，说明<strong>没收敛</strong>，必须调大 <strong>maxit</strong>！"),
      mount({ stageHost, extraHost, bodyEl }) {
        let healthy = getStepState("w4_mi_s4_ok", true);
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 155" });
        stageHost.appendChild(svg);
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn" + (healthy ? " active" : ""), text: t("Converged (mixed well)", "健康收敛（自由交织）") });
        const b2 = el("button", { className: "toggle-btn" + (!healthy ? " active" : ""), text: t("Not converged (drifting)", "未收敛（趋势/分离）") });
        toggle.appendChild(b1); toggle.appendChild(b2);
        extraHost.appendChild(toggle);

        const COLORS = ["#3B5BDB", "#0CA678", "#E8590C"];
        function draw() {
          svg.innerHTML = "";
          const W = 360, H = 155, pL = 34, pR = 16, pT = 16, pB = 26;
          svg.appendChild(svgEl("line", { x1: pL, y1: H - pB, x2: W - pR, y2: H - pB, stroke: "#BDB9AE" }));
          svg.appendChild(svgEl("line", { x1: pL, y1: pT, x2: pL, y2: H - pB, stroke: "#BDB9AE" }));
          for (let c = 0; c < 3; c++) {
            let d = "";
            for (let it = 0; it <= 20; it++) {
              const x = pL + (it / 20) * (W - pL - pR);
              const yVal = healthy
                ? 0.5 + 0.18 * Math.sin(it * 1.4 + c * 2.1) + 0.11 * Math.cos(it * 2.7 + c)
                : (0.18 + c * 0.16) + (it / 20) * 0.48 + 0.04 * Math.sin(it * 1.8 + c);
              const y = H - pB - Math.max(0.05, Math.min(0.95, yVal)) * (H - pT - pB);
              d += (it === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
            }
            svg.appendChild(svgEl("path", { d, fill: "none", stroke: COLORS[c], "stroke-width": 2 }));
          }
          const xl = svgEl("text", { x: W / 2, y: H - 6, "text-anchor": "middle", fill: "#5F6660", "font-size": 10.5 });
          xl.textContent = "Iteration (maxit: 1 → 20)";
          svg.appendChild(xl);
          if (bodyEl) {
            bodyEl.innerHTML = healthy
              ? t("<strong>Healthy convergence:</strong> all 3 chains bounce around the same level and mix freely with no drift—your <code>maxit</code> is large enough!", "<strong>健康收敛：</strong>三条链条在同一水平上下波动、自由交织且没有趋势——说明迭代次数 <code>maxit</code> 已经足够！")
              : t("<strong>Not converged!</strong> The chains are drifting upward and separated—fix this by increasing <strong>maxit</strong> (iterations), NOT <strong>m</strong> (number of datasets)!", "<strong>尚未收敛！</strong>链条仍在持续上升且彼此分离——正确修法是调大迭代步数 <strong>maxit</strong>，而不是调大份数 <strong>m</strong>！");
          }
        }
        b1.onclick = () => { healthy = setStepState("w4_mi_s4_ok", true); b1.classList.add("active"); b2.classList.remove("active"); draw(); };
        b2.onclick = () => { healthy = setStepState("w4_mi_s4_ok", false); b2.classList.add("active"); b1.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 5 · Quick Check", "第 5 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: m, maxit & Pool Late", "过关小测：m、maxit 与「合并要晚」"),
      body: t("When running regression or cross-validation on multiply imputed data, which workflow is <strong>correct</strong>?", "在多重插补数据上做回归或交叉验证时，以下哪种做法是<strong>正确</strong>的？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("Rule: Impute → Analyze (m times) → Pool Late", "铁律：Impute → Analyze (m 次) → Pool Late")}</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Average all m imputed tables into one dataset first, then fit lm().", "A. 先把 m 份填补数据集按格求平均合并成 1 张完整表，再跑 lm()。"),
              t("B. <strong>Pool Late:</strong> fit models or compute predictions/CV MSE separately on all m datasets, then pool with Rubin's Rules (or average MSEs); if trace plots don't converge, increase <strong>maxit</strong>.", "B. <strong>合并要晚：</strong>在 m 份数据上分别建模/算预测或 CV MSE，最后再用 Rubin's Rules 合并参数或取 m 组 MSE 的平均；若 trace plot 未收敛应调大 <strong>maxit</strong>。"),
              t("C. Changing m from 5 to 50 fixes non-converging trace plots.", "C. 只要把 m 从 5 改成 50 就能解决 trace plot 不收敛。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> Never average raw imputed tables; <code>maxit</code> controls convergence, <code>m</code> controls the number of datasets!", "<strong>全部答对！</strong> 绝不合并原始表；<code>maxit</code> 管收敛，<code>m</code> 管份数！"),
            badText: t("Check Steps 2 and 4: averaging raw tables wipes out between-imputation variance B, and non-convergence needs larger <code>maxit</code>!", "回顾第 2 步和第 4 步：合并原始表会丢失组间方差 B，且不收敛要调大 <code>maxit</code>！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 4.3 & go to Error Clinic", "完成 4.3，进入 第 4 章 错题诊所"), onComplete });
}
