// Stage 3.2: Multiple R² vs Adjusted R², Omnibus F-test & Nested anova(m1, m2) (1 concept per frame)
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW3Variance(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · The Flaw in Plain R²", "第 1 步 · R² 的漏洞"),
      badgeTone: "coral",
      title: t("Adding pure noise variables still makes R² go up?!", "狂加毫无用处的垃圾变量，R² 居然还会涨？！"),
      body:
        t("Drag the slider to pile pure random noise predictors into the model. Watch <strong>Multiple R²</strong> vs <strong>Adjusted R²</strong>: plain R² <strong>never decreases</strong>, whereas <span class='term-pill teal'>Adjusted R²</span> penalizes extra parameters and drops as junk predictors pile up!", "拖动下面滑块，往模型里塞进越来越多「纯随机噪声变量」。观察 <strong>Multiple R²</strong> 和 <strong>Adjusted R²</strong>：普通 R² <strong>永远只升不降</strong>；而 <span class='term-pill teal'>Adjusted R²</span> 会惩罚多余参数，垃圾变量一多它就往下掉！"),
      formula: "Adjusted R² = 1 − (1 − R²) · (n − 1) / (n − p − 1)",
      mount({ stageHost, extraHost }) {
        let kNoise = 0;
        const n = 30;
        const strip = el("div", { className: "stat-strip" });
        const barWrap = el("div", { style: "padding:10px 4px;" });
        stageHost.appendChild(barWrap);
        stageHost.appendChild(strip);

        const vK = el("span", { className: "slider-val" });
        const rng = el("input", { type: "range", min: "0", max: "15", step: "1", value: "0" });
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Number of random noise predictors added", "加入纯随机噪声变量个数") }), vK]), rng]),
          ])
        );

        function draw() {
          const p = 2 + kNoise;
          const r2 = Math.min(0.95, 0.62 + kNoise * 0.0135);
          const adjR2 = 1 - (1 - r2) * ((n - 1) / (n - p - 1));
          vK.textContent = t(`+${kNoise} noise (total p = ${p})`, `+${kNoise} 个噪声 (总 p = ${p})`);
          barWrap.innerHTML = `
            <div style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;"><span>${t("Multiple R² (never drops)", "Multiple R²（只升不降）")}</span><strong style="font-family:var(--font-mono);color:#E8590C;">${(r2*100).toFixed(1)}%</strong></div>
              <div style="height:12px;background:#F3F1EC;border-radius:999px;overflow:hidden;"><div style="height:100%;width:${r2*100}%;background:#E8590C;transition:width 0.2s;"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;"><span>${t("Adjusted R² (penalizes extras)", "Adjusted R²（惩罚多余变量）")}</span><strong style="font-family:var(--font-mono);color:#0CA678;">${(adjR2*100).toFixed(1)}%</strong></div>
              <div style="height:12px;background:#F3F1EC;border-radius:999px;overflow:hidden;"><div style="height:100%;width:${Math.max(0,adjR2)*100}%;background:#0CA678;transition:width 0.2s;"></div></div>
            </div>
          `;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill warn" }, [el("span", { className: "k", text: "Multiple R²" }), el("span", { className: "v", text: r2.toFixed(3) })]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [el("span", { className: "k", text: "Adjusted R²" }), el("span", { className: "v", text: adjR2.toFixed(3) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Residual df = n−p−1", "残差 df = n−p−1") }), el("span", { className: "v", text: String(n - p - 1) })]));
        }
        rng.oninput = (e) => { kNoise = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 2 · Omnibus F-Test", "第 2 步 · 整体 F 检验"),
      title: t("Omnibus F-test: is the model useful as a whole?", "Omnibus F-test：整个模型到底有没有用？"),
      body:
        t("The <code>F-statistic</code> at the bottom of R output is the <strong>Omnibus F-test</strong>. It compares your full model against the intercept-only null model (guessing Ȳ for everyone), testing <span class='term-pill'>H₀: β₁ = β₂ = ... = βₚ = 0</span> (equivalently, whether Multiple R² is significantly above 0).", "在 R 输出最底部的 <code>F-statistic</code> 叫做<strong>整体 F 检验 (Omnibus F)</strong>。它把你的完整模型拿去和「只有截距的空模型（全猜平均分 Ȳ）」比，检验的是：<span class='term-pill'>H₀: β₁ = β₂ = ... = βₚ = 0</span>（等价于检验 Multiple R² 是否显著大于 0）。"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            ${t(`<div class="stat-pill"><span class="k">Null baseline</span><span class="v">ŷ = Ȳ (intercept only)</span></div>`, `<div class="stat-pill"><span class="k">对比基准（空模型）</span><span class="v">ŷ = Ȳ (仅截距)</span></div>`)}
            ${t(`<div class="stat-pill highlight"><span class="k">Omnibus F-test</span><span class="v">Are all slopes = 0?</span></div>`, `<div class="stat-pill highlight"><span class="k">Omnibus F 检验</span><span class="v">所有斜率是否全为 0</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 3 · Nested Model ΔF Test", "第 3 步 · 嵌套模型比较 ΔF"),
      badgeTone: "teal",
      title: t("Incremental ΔF via anova(m1, m2): is adding a block of predictors worth it?", "增量 ΔF 检验 anova(m1, m2)：新加的一组变量值不值？"),
      body:
        t("How do we formally test whether adding a new block of predictors improves a smaller model? Use <strong>R's <code>anova(m1, m2)</code></strong> (here <code>m1</code> has Age; <code>m2</code> adds BMI + Chol): ΔRSS = 14200 − 11800 = 2400, Δdf = 2, so <code>F = (2400/2) ÷ (11800/96) = 9.76</code>.<br/><strong>Two strict rules:</strong> (1) <code>m1</code> must be <strong>strictly nested</strong> inside <code>m2</code> and fit on the <strong>exact same rows</strong>; (2) ΔF tests whether the added predictors <strong>jointly</strong> reduce RSS (raise R²) significantly.", "既然 Adjusted R² 只能看趋势、整体 F 只检整个模型，那「往小模型里新加一组变量到底值不值」该用什么精确检验？看下面 <strong>R 软件输出的 <code>anova(m1, m2)</code> 表</strong>（<code>m1</code> 仅含 Age，<code>m2</code> 新增 BMI+Chol）：ΔRSS = 14200−11800 = 2400，Δdf = 2，所以 <code>F = (2400/2) ÷ (11800/96) = 9.76</code>！<br/><strong>两条铁律：</strong>① <code>m1</code> 必须<strong>严格嵌套 (Nested)</strong> 在 <code>m2</code> 里（小模型的变量是大小模型的真子集），且用<strong>完全相同的样本行</strong>；② ΔF 检验的是「新加的整组变量<strong>联合起来</strong>是否显著降低残差 RSS（提高 R²）」。"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="r-output">
            <div class="r-dim"># anova(m1_age, m2_age_bmi_chol)</div>
            <table>
              <thead><tr><th>Model</th><th>Res.Df</th><th>RSS</th><th>Df</th><th>Sum of Sq</th><th>F</th><th>Pr(&gt;F)</th></tr></thead>
              <tbody>
                <tr><td>1 (Age)</td><td>98</td><td>14200</td><td></td><td></td><td></td><td></td></tr>
                <tr><td>2 (+BMI+Chol)</td><td>96</td><td>11800</td><td>2</td><td>2400</td><td>9.76</td><td><strong style="color:#63E6BE;">0.00014 ***</strong></td></tr>
              </tbody>
            </table>
          </div>
        `;
      },
    },
    {
      badge: t("Step 4 · Quick Check", "第 4 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Reading anova(m1, m2)", "过关小测：解读 anova(m1, m2) 模型比较表"),
      body: t("Based on <code>anova(m1_age, m2_age_bmi_chol)</code> above (F = 9.76, p = 0.00014), which conclusion is right?", "基于上一步的 <code>anova(m1_age, m2_age_bmi_chol)</code> 输出（F = 9.76, p = 0.00014），以下哪项结论正确？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">Model 1: Y ~ Age &nbsp;→&nbsp; Model 2: Y ~ Age + BMI + Chol &nbsp;(F = 9.76, p = 0.00014)</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. You can use anova() to compare any two unrelated non-nested models (like Y ~ X1 vs Y ~ X2).", "A. 可以用 anova() 比较任意两个完全不相干的非嵌套模型（比如 Y ~ X1 和 Y ~ X2）。"),
              t("B. p = 0.00014 means that on top of Age, <strong>adding BMI and Chol together significantly reduces RSS (increases R²)</strong>.", "B. p = 0.00014 说明：在已有 Age 的模型基础上，<strong>同时加入 BMI 和 Chol 显著降低了残差平方和 (显著提高了 R²)</strong>。"),
              t("C. F = 9.76 guarantees that both BMI and Chol individually have t-test p < 0.001.", "C. F = 9.76 保证了 BMI 和 Chol 各自的单独 t 检验 p 值都一定小于 0.001。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> Nested models + same sample + joint ΔR² test!", "<strong>精准拿捏！</strong> 嵌套模型 + 同一样本 + 检验新加变量的联合 ΔR² 贡献！"),
            badText: t("Check Step 3: <code>anova(m1, m2)</code> requires <strong>nested models</strong> and tests the <strong>joint</strong> contribution of the added block.", "回顾第 3 步：<code>anova(m1, m2)</code> 只能用于<strong>嵌套模型</strong>，且检验的是新加变量的<strong>联合贡献</strong>（不保证每个单独都显著）。"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 3.2 & learn Dummy Coding", "完成 3.2，攻克分类变量 Dummy"), onComplete });
}
