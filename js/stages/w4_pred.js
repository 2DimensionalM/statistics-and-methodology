// Stage 4.1: Prediction vs Inference, CI vs PI, R² vs MSE, Overfitting & Centering Substitution
import {t, el, svgEl, createStepPlayer, createQuizBlock, getStepState, setStepState } from "../engine.js";

export function mountW4Pred(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · CI vs PI", "第 1 步 · CI vs PI"),
      title: t("Prediction and inference ask two different questions", "预测 (Prediction) 和解释 (Inference) 问的是两件事"),
      body:
        t("When predicting blood pressure for a new patient, separate two intervals: a <span class='term-pill'>CI (Confidence Interval)</span> estimates the <strong>average</strong> BP of everyone with that X; a <span class='term-pill coral'>PI (Prediction Interval)</span> estimates <strong>one specific new patient's</strong> BP. Because individual noise ε is added on top, <strong>PI is always much wider than CI!</strong>", "给一个新病人预测血压时，分清两种区间：<span class='term-pill'>CI (Confidence Interval)</span> 估的是「同条件人群的<strong>平均</strong>血压」；<span class='term-pill coral'>PI (Prediction Interval)</span> 估的是「<strong>这一个具体新病人</strong>的血压」。因为多了个体随机误差 ε，<strong>PI 永远比 CI 宽得多！</strong>"),
      mount({ stageHost, extraHost }) {
        let kind = getStepState("w4_pred_s1_kind", "both");
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 155" });
        stageHost.appendChild(svg);
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn" + (kind === "both" ? " active" : ""), text: t("Compare CI & PI", "同时对比 CI 与 PI") });
        const b2 = el("button", { className: "toggle-btn" + (kind === "ci" ? " active" : ""), text: t("CI only (mean)", "只看 CI (均值)") });
        const b3 = el("button", { className: "toggle-btn" + (kind === "pi" ? " active" : ""), text: t("PI only (new individual)", "只看 PI (新个体)") });
        toggle.appendChild(b1); toggle.appendChild(b2); toggle.appendChild(b3);
        extraHost.appendChild(toggle);

        function draw() {
          svg.innerHTML = "";
          const W = 360, padL = 30, padR = 20;
          const sx = (x) => padL + (x / 10) * (W - padL - padR);
          const sy = (y) => 132 - ((y - 90) / 70) * 112;
          function bandPath(halfFn) {
            let top = "", bot = "";
            for (let i = 0; i <= 20; i++) {
              const x = (i / 20) * 10, yh = 105 + 4 * x, h = halfFn(x);
              top += (i === 0 ? "M" : "L") + sx(x).toFixed(1) + " " + sy(yh + h).toFixed(1) + " ";
              bot = "L" + sx(x).toFixed(1) + " " + sy(yh - h).toFixed(1) + " " + bot;
            }
            return top + bot + "Z";
          }
          if (kind !== "ci") svg.appendChild(svgEl("path", { d: bandPath((x) => 13 + 0.16 * (x - 5) * (x - 5)), fill: "rgba(232,89,12,0.18)", stroke: "#E8590C", "stroke-width": 1.2, "stroke-dasharray": "4 3" }));
          if (kind !== "pi") svg.appendChild(svgEl("path", { d: bandPath((x) => 3.5 + 0.25 * (x - 5) * (x - 5)), fill: "rgba(59,91,219,0.24)", stroke: "#3B5BDB", "stroke-width": 1.2 }));
          svg.appendChild(svgEl("line", { x1: sx(0), y1: sy(105), x2: sx(10), y2: sy(145), stroke: "#1F2421", "stroke-width": 2.2 }));
          const t1 = svgEl("text", { x: 36, y: 24, fill: "#E8590C", "font-size": 11, "font-weight": 700 }); t1.textContent = t("Outer orange = 95% PI (single new case, always wider)", "外层橙色 = 95% PI（单个新个体，永远更宽）");
          const t2 = svgEl("text", { x: 36, y: 40, fill: "#3B5BDB", "font-size": 11, "font-weight": 700 }); t2.textContent = t("Inner blue = 95% CI (group mean, narrower)", "内层蓝色 = 95% CI（群体平均值，较窄）");
          svg.appendChild(t1); svg.appendChild(t2);
        }
        const bs = [b1, b2, b3], ks = ["both", "ci", "pi"];
        bs.forEach((b, i) => b.onclick = () => { kind = ks[i]; bs.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        draw();
      },
    },
    {
      badge: t("Step 2 · Watch Overfitting", "第 2 步 · 过拟合动画"),
      badgeTone: "coral",
      title: t("Drag model complexity to see Overfitting in action", "拖动模型复杂度：亲眼看「过拟合 (Overfitting)」"),
      body:
        t("Drag the polynomial degree slider: as complexity grows, <strong>Training MSE drops continuously</strong>, while <strong>Test MSE follows a U-shape</strong>! An overly flexible curve memorizes training noise and performs worse on new data.", "拖动多项式阶数滑块：随着模型越来越复杂，<strong>训练误差 (Training MSE) 一路往下掉</strong>，但<strong>测试误差 (Test MSE) 先降后升呈 U 型</strong>！弯过头把训练集的随机噪声也背下来了，到了新数据上反而翻车。"),
      mount({ stageHost, extraHost }) {
        let deg = 2;
        const TRAIN = [18.5, 9.2, 6.4, 5.1, 4.1, 3.2, 2.3, 1.5, 0.9];
        const TEST  = [19.4, 10.1, 7.6, 7.9, 9.4, 12.1, 16.0, 21.5, 29.0];
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 185" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip" });
        const vDeg = el("span", { className: "slider-val" });
        const rng = el("input", { type: "range", min: "1", max: "9", step: "1", value: String(deg) });
        extraHost.appendChild(strip);
        extraHost.appendChild(el("div", { className: "controls-box" }, [el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Model complexity (polynomial degree)", "模型复杂度（多项式阶数）") }), vDeg]), rng])]));

        function draw() {
          svg.innerHTML = "";
          const W = 360, H = 185, pL = 38, pR = 16, pT = 18, pB = 30;
          const sx = (d) => pL + ((d - 1) / 8) * (W - pL - pR);
          const sy = (m) => H - pB - (m / 32) * (H - pT - pB);
          svg.appendChild(svgEl("line", { x1: pL, y1: H - pB, x2: W - pR, y2: H - pB, stroke: "#BDB9AE" }));
          svg.appendChild(svgEl("line", { x1: pL, y1: pT, x2: pL, y2: H - pB, stroke: "#BDB9AE" }));
          svg.appendChild(svgEl("path", { d: TRAIN.map((v, i) => (i === 0 ? "M" : "L") + sx(i + 1).toFixed(1) + " " + sy(v).toFixed(1)).join(" "), fill: "none", stroke: "#3B5BDB", "stroke-width": 2.3 }));
          svg.appendChild(svgEl("path", { d: TEST.map((v, i) => (i === 0 ? "M" : "L") + sx(i + 1).toFixed(1) + " " + sy(v).toFixed(1)).join(" "), fill: "none", stroke: "#E8590C", "stroke-width": 2.5 }));
          svg.appendChild(svgEl("line", { x1: sx(deg), y1: pT, x2: sx(deg), y2: H - pB, stroke: "#1F2421", "stroke-width": 1.3, "stroke-dasharray": "4 3" }));
          svg.appendChild(svgEl("circle", { cx: sx(deg), cy: sy(TRAIN[deg - 1]), r: 5, fill: "#3B5BDB" }));
          svg.appendChild(svgEl("circle", { cx: sx(deg), cy: sy(TEST[deg - 1]), r: 5.5, fill: "#E8590C" }));
          const l1 = svgEl("text", { x: 46, y: 26, fill: "#E8590C", "font-size": 10.5, "font-weight": 700 }); l1.textContent = t("━━ Test MSE (U-shape: degree 3 best)", "━━ Test MSE（U型：3阶最优）");
          const l2 = svgEl("text", { x: 46, y: 40, fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 }); l2.textContent = t("━━ Train MSE (keeps dropping)", "━━ Train MSE（只降不升）");
          svg.appendChild(l1); svg.appendChild(l2);
          vDeg.textContent = t(`Deg ${deg} · ${deg <= 2 ? "Underfit" : deg === 3 ? "Sweet spot ✓" : "Overfit"}`, `${deg} 阶 · ${deg <= 2 ? "欠拟合" : deg === 3 ? "最佳平衡 ✓" : "过拟合"}`);
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "Train MSE" }), el("span", { className: "v", text: TRAIN[deg - 1].toFixed(1) })]));
          strip.appendChild(el("div", { className: `stat-pill ${deg === 3 ? "good" : "warn"}` }, [el("span", { className: "k", text: "Test MSE" }), el("span", { className: "v", text: TEST[deg - 1].toFixed(1) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Status", "状态") }), el("span", { className: "v", text: deg === 3 ? t("Optimal", "最优") : deg < 3 ? t("Underfit", "欠拟合") : t("Overfit", "过拟合") })]));
        }
        rng.oninput = (e) => { deg = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 3 · R² vs MSE", "第 3 步 · R² vs MSE"),
      badgeTone: "teal",
      title: t("Key contrast: R² vs MSE", "高频对比：R² 和 MSE 的本质区别"),
      body:
        t("Both R² and MSE use squared residuals, but they serve different goals:<br/>• <strong>R²</strong>: unit-free proportion (0 to 1) measuring how much in-sample variance in Y is explained (best for explanation).<br/>• <strong>MSE</strong>: in Y² units, measuring average squared prediction error—and directly computable on a <strong>new test set as Test MSE</strong> (best for prediction).", "虽然 R² 和 MSE 都用到了残差平方和，但考试专门考它们的分工：<br/>• <strong>R²</strong>：无单位的比例（0~1），量化模型在样本内<strong>解释了多少百分比的 Y 方差</strong>（偏重解释）。<br/>• <strong>MSE</strong>：带 Y² 单位，直接衡量<strong>预测值与真实值的平均平方误差</strong>，且可以在<strong>新测试集上直接算 Test MSE</strong>（偏重预测评估）。"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            ${t(`<div class="stat-pill highlight"><span class="k">R² (unit-free 0–1)</span><span class="v">In-sample variance explained</span></div>`, `<div class="stat-pill highlight"><span class="k">R²（无单位 0~1）</span><span class="v">量化样本内解释力</span></div>`)}
            ${t(`<div class="stat-pill good"><span class="k">Test MSE (in Y²)</span><span class="v">Out-of-sample prediction error</span></div>`, `<div class="stat-pill good"><span class="k">Test MSE（有单位）</span><span class="v">量化新数据预测误差</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 4 · Centered Prediction Trap", "第 4 步 · 中心化代入坑"),
      badgeTone: "coral",
      title: t("Predicting with a centered model: subtract the training mean first!", "拿中心化模型预测新样本：千万别直接代原始值！"),
      body:
        t("Watch out for a classic practical mistake: suppose a model fit on training data (mean <code>Agē = 50</code>) is <code>ŷ = 120 + 0.8·Age_c</code>. For a new <strong>60-year-old</strong> patient, you must first convert to <strong>Age_c = 60 − 50 = 10</strong> before plugging in—plugging in raw 60 gives a wildly wrong answer!", "知道用 Test MSE 评判新样本预测后，实操里还有个经典坑：假设 R 在训练集（均值 <code>Agē = 50</code>）上拟合出 <code>ŷ = 120 + 0.8·Age_c</code>，现在来了位 <strong>60 岁</strong>的新病人，必须先把他转换成 <strong>Age_c = 60 − 50 = 10</strong> 再代入！直接把 60 代进去会错得离谱！"),
      formula: t("New patient Age = 60 → Age_c = 60 − 50 = 10 → ŷ = 120 + 0.8 × 10 = 128", "新病人 Age = 60 → Age_c = 60 − 50 = 10 → ŷ = 120 + 0.8 × 10 = 128"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            ${t(`<div class="stat-pill warn"><span class="k">Wrong: raw 60</span><span class="v">120 + 0.8×60 = 168 ✗</span></div>`, `<div class="stat-pill warn"><span class="k">错代原始 60</span><span class="v">120 + 0.8×60 = 168 ✗</span></div>`)}
            ${t(`<div class="stat-pill good"><span class="k">Subtract mean (60−50=10)</span><span class="v">120 + 0.8×10 = 128 ✓</span></div>`, `<div class="stat-pill good"><span class="k">先减均值 (60−50=10)</span><span class="v">120 + 0.8×10 = 128 ✓</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 5 · Quick Check", "第 5 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Centered prediction & interval choice", "过关小测：中心化预测与区间选择"),
      body:
        t("A model fit with centered age <code>Age_c = Age − 50</code> is <code>ŷ = 120 + 0.8·Age_c</code>. For a new <strong>60-year-old</strong> patient, how do you plug in Age and which 95% interval should you report for their individual BP?", "模型用中心化年龄 <code>Age_c = Age − 50</code> 拟合得到 <code>ŷ = 120 + 0.8·Age_c</code>。来了一位 <strong>60 岁</strong>新病人，想报「他个人血压的 95% 区间」，应该怎么代值、报哪种区间？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("Age = 60, training mean Agē = 50 → Age_c = ?", "Age = 60, 训练集均值 Agē = 50 → Age_c = ?")}</div>`;
        extraHost.appendChild(el("div", { className: "recap-box", html: t("<strong>Quick recap from 1.2:</strong> Mean-centering defines <code>X_c = X − X̄</code> so 0 sits at the training mean.", "<strong>1.2 速记回顾：</strong>中心化定义 <code>X_c = X − X̄</code>，把 0 点平移到训练集均值处。") }));
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Plug raw 60 into Age_c to get 168, and report a 95% CI.", "A. 直接把 60 代进 Age_c 算出 168，报 95% CI。"),
              t("B. Subtract the training mean first: <strong>Age_c = 60 − 50 = 10</strong> (ŷ = 128), and report the wider <strong>95% PI (Prediction Interval)</strong>.", "B. 先减去训练集均值算出 <strong>Age_c = 60 − 50 = 10</strong>（预测 ŷ = 128），并报更宽的 <strong>95% PI (Prediction Interval)</strong>。"),
              t("C. Plug in Age_c = 10 and report a 95% CI because it is narrower.", "C. 代入 Age_c = 10，报 95% CI（因为区间更窄显得更精准）。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Nailed both!</strong> Always subtract the training mean for centered predictors, and use the wider PI for a single new individual.", "<strong>双坑全避！</strong> 中心化变量先减均值再代入；预测单个新个体永远用更宽的 PI！"),
            badText: t("Check Steps 1 and 4: compute <code>Age_c = 60 − 50 = 10</code> first, and use a <strong>PI</strong> for one new individual!", "回顾第 1 步和第 4 步：新病人要先变成 <code>Age_c = 60 − 50 = 10</code>，且预测「单个新个体」必须用 <strong>PI</strong>！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 4.1 & go to Cross-Validation", "完成 4.1，看交叉验证 CV"), onComplete });
}
