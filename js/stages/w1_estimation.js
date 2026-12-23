// Stage 1.2: OLS Estimation, Centering (Cars93), Variance Decomposition, R², MSE & RSE
import {t, el, svgEl, makePlot, computeOLS, ssResForLine, createStepPlayer, createQuizBlock, getStepState, setStepState } from "../engine.js";

// Consistent 5-student worked example from 1.1:
// X = 1..5 (X̄ = 3), Y = 48, 48, 58, 68, 68 (Ȳ = 58)
// OLS: ŷ = 40 + 6X → ŷ = 46, 52, 58, 64, 70
// SS_tot = 400, SS_res = 40, SS_reg = 360, R² = 0.90, MSE = 8, √MSE ≈ 2.83, RSE = √(40/3) ≈ 3.651
const PTS = [
  { x: 1, y: 48 },
  { x: 2, y: 48 },
  { x: 3, y: 58 },
  { x: 4, y: 68 },
  { x: 5, y: 68 },
];
const OLS = computeOLS(PTS);

// Cars93-inspired sample (Horsepower vs Price, R output example)
const CARS = [
  { x: 70, y: 9.2 }, { x: 92, y: 11.4 }, { x: 110, y: 14.8 }, { x: 130, y: 17.5 },
  { x: 140, y: 16.9 }, { x: 160, y: 20.8 }, { x: 170, y: 24.1 }, { x: 200, y: 28.4 },
  { x: 215, y: 31.2 }, { x: 255, y: 36.5 },
];
const CARS_OLS = computeOLS(CARS);

export function mountW1Estimation(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Measuring Total Error", "第 1 步 · 怎么量总误差"),
      title: t("To find the line that misses least, first measure total error", "想找「错得最少」的线，先把所有残差合起来量"),
      body:
        t("In the last section, we saw each point has a residual eᵢ. Now we want the line that <strong>misses the least overall</strong>—so how do we combine all 5 residuals into one total error? The most natural idea is to add them up (<span class='term-pill'>Σeᵢ</span>). Try the toggle below: positive residuals above the line and negative residuals below cancel out to <strong>0</strong>—even for a terrible flat line! To stop them from canceling, we <strong>square</strong> every residual first and then sum them: <span class='term-pill coral'>SS_res = Σ(yᵢ − ŷᵢ)²</span>.", "上一节我们看到，每个点离直线都有一段残差 eᵢ。现在我们要从无数条直线里挑出<strong>「错得最少」</strong>的那一条——那怎么把 5 位同学的残差合起来，量出「总共错了多少」？最自然的想法是直接把残差相加 <span class='term-pill'>Σeᵢ</span>。但点下面按钮看看：线上方的<strong>正残差</strong>和线下方的<strong>负残差</strong>会互相抵消，哪怕是一条很烂的水平均值线，直接加起来也等于 <strong>0</strong>！所以统计上把每个残差先<strong>平方</strong>再相加：<span class='term-pill coral'>SS_res = Σ(yᵢ − ŷᵢ)²</span>。"),
      mount({ stageHost, extraHost, bodyEl }) {
        let mode = getStepState("w1_est_s1_mode", "flat");
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: t("Study Hours (X)", "复习小时数 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const toggle = el("div", { className: "toggle-group", style: "margin-top:10px;" });
        const btnFlat = el("button", { className: "toggle-btn" + (mode === "flat" ? " active" : ""), text: t("Bad line (flat mean Ȳ=58)", "烂直线（水平均值线 Ȳ=58）") });
        const btnOls = el("button", { className: "toggle-btn" + (mode === "ols" ? " active" : ""), text: t("Best-fit line (ŷ=40+6X)", "最佳拟合线 (ŷ=40+6X)") });
        toggle.appendChild(btnFlat);
        toggle.appendChild(btnOls);
        const tblWrap = el("div", { className: "calc-table-wrap" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(tblWrap);
        extraHost.appendChild(strip);

        function draw() {
          layer.innerHTML = "";
          const b0 = mode === "flat" ? OLS.meanY : OLS.b0;
          const b1 = mode === "flat" ? 0 : OLS.b1;
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(b0), x2: sx(6), y2: sy(b0 + b1 * 6),
            stroke: mode === "flat" ? "#E8590C" : "#3B5BDB", "stroke-width": 2.4,
          }));
          let sumE = 0, ss = 0, rowsHtml = "";
          PTS.forEach((p, i) => {
            const yhat = b0 + b1 * p.x;
            const e = p.y - yhat;
            sumE += e;
            ss += e * e;
            const eStr = (e > 0 ? "+" : e < 0 ? "−" : "") + Math.abs(e).toFixed(0);
            rowsHtml += "<tr><td>#" + (i + 1) + "</td><td>" + p.y + "</td><td>" + yhat.toFixed(0) + "</td><td>" + eStr + "</td><td>" + (e * e).toFixed(0) + "</td></tr>";
            layer.appendChild(svgEl("line", {
              x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(yhat),
              stroke: e >= 0 ? "#0CA678" : "#E03131", "stroke-width": 2.6,
            }));
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: "#1F2421" }));
          });
          tblWrap.innerHTML = "<table class='calc-table'><thead><tr><th>" + t("Student", "学生") + "</th><th>yᵢ</th><th>ŷᵢ</th><th>eᵢ</th><th>eᵢ²</th></tr></thead><tbody>" + rowsHtml + "<tr class='calc-total'><td colspan='3'>" + t("Total", "合计") + "</td><td>0</td><td>" + ss.toFixed(0) + "</td></tr></tbody></table>";
          if (bodyEl) {
            bodyEl.innerHTML = mode === "flat"
              ? t("Try adding all 5 residuals directly (<span class='term-pill'>Σeᵢ</span>): even for this <strong>terrible flat line (Ȳ = 58)</strong>, positive and negative misses cancel to <strong>0</strong>! Squaring first gives <span class='term-pill coral'>Σeᵢ² = 400</span>—clearly exposing how bad this line is.", "试着把 5 位同学的残差直接相加 <span class='term-pill'>Σeᵢ</span>：哪怕是这条<strong>很烂的水平均值线 (Ȳ = 58)</strong>，正负残差也会互相抵消成 <strong>0</strong>！先平方再加得到 <span class='term-pill coral'>Σeᵢ² = 400</span>，一下子就暴露了它有多差。")
              : t("Now look at the <strong>best-fit OLS line (ŷ = 40 + 6X)</strong>: Σeᵢ is still <strong>0</strong> (so plain sums can’t separate good lines from bad!), while squaring first drops <span class='term-pill coral'>Σeᵢ²</span> from 400 all the way down to <strong>40</strong>!", "再看这条<strong>最佳拟合线 (ŷ = 40 + 6X)</strong>：直接相加 Σeᵢ 依然是 <strong>0</strong>（根本分不出好坏！），但先平方再加后，<span class='term-pill coral'>Σeᵢ²</span> 从 400 骤降到了 <strong>40</strong>！");
          }
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Sum of residuals Σeᵢ", "残差直接相加 Σeᵢ") }), el("span", { className: "v", text: Math.abs(sumE) < 1e-9 ? "0" : sumE.toFixed(1) })]));
          strip.appendChild(el("div", { className: `stat-pill ${mode === "ols" ? "good" : "warn"}` }, [el("span", { className: "k", text: t("Sum of squared residuals Σeᵢ²", "残差平方和 Σeᵢ²") }), el("span", { className: "v", text: ss.toFixed(0) })]));
        }

        btnFlat.onclick = () => { mode = setStepState("w1_est_s1_mode", "flat"); btnFlat.classList.add("active"); btnOls.classList.remove("active"); draw(); };
        btnOls.onclick = () => { mode = setStepState("w1_est_s1_mode", "ols"); btnOls.classList.add("active"); btnFlat.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 2 · Play with OLS", "第 2 步 · 动手玩 OLS"),
      badgeTone: "coral",
      title: t("Shrink the orange squares to the minimum — that is OLS!", "把这些橙色方块压到最小，就是 OLS！"),
      body:
        t("Since we measure total error by the sum of squared residuals, the best line is the one that makes it as small as possible. Each orange square has area equal to one student's <strong>squared residual eᵢ²</strong>. Drag the sliders to shrink the total area <span class='term-pill coral'>SS_res</span>, then tap <strong>“Snap to OLS”</strong> to watch <span class='term-pill'>Ordinary Least Squares</span> lock onto the unique best line (ŷ = 40 + 6X, SS_res = 40).", "既然我们用残差平方和来衡量总误差，那最优的直线就是让它最小的那一条。每个橙色正方形的面积，就是一位同学的<strong>残差平方 eᵢ²</strong>。先试着拖动滑块把总面积 <span class='term-pill coral'>SS_res</span> 压小，再点<strong>「交给 OLS 求解」</strong>，看最小二乘法 <span class='term-pill'>Ordinary Least Squares</span> 如何一步吸到唯一最优解（ŷ = 40 + 6X，SS_res = 40）。"),
      mount({ stageHost, extraHost }) {
        let b0 = 50;
        let b1 = 2.0;
        let animId = null;

        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: t("Study Hours (X)", "复习小时数 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const valB0 = el("span", { className: "slider-val" });
        const valB1 = el("span", { className: "slider-val" });
        const r0 = el("input", { type: "range", min: "30", max: "60", step: "0.2", value: String(b0) });
        const r1 = el("input", { type: "range", min: "0", max: "10", step: "0.1", value: String(b1) });
        const snapBtn = el("button", { className: "btn btn-teal btn-sm", text: t("Snap to OLS solution", "交给 OLS 求解（动画吸附）"), style: "width:100%;" });

        extraHost.appendChild(strip);
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Intercept b₀", "截距 b₀") }), valB0]), r0]),
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Slope b₁", "斜率 b₁") }), valB1]), r1]),
            snapBtn,
          ])
        );

        function draw() {
          layer.innerHTML = "";
          const ss = ssResForLine(PTS, b0, b1);
          const isOpt = Math.abs(ss - OLS.ssres) < 1.2;

          PTS.forEach((p) => {
            const yhat = b0 + b1 * p.x;
            const px = sx(p.x);
            const py = sy(p.y);
            const pyh = sy(yhat);
            const side = Math.abs(py - pyh);
            const top = Math.min(py, pyh);
            layer.appendChild(svgEl("rect", {
              x: px, y: top, width: side, height: side,
              fill: isOpt ? "rgba(12,166,120,0.22)" : "rgba(232,89,12,0.22)",
              stroke: isOpt ? "#0CA678" : "#E8590C",
              "stroke-width": 1.2,
            }));
          });

          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(b0), x2: sx(6), y2: sy(b0 + b1 * 6),
            stroke: isOpt ? "#0CA678" : "#3B5BDB", "stroke-width": 2.6,
          }));
          PTS.forEach((p) => {
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: "#1F2421" }));
          });

          valB0.textContent = b0.toFixed(1);
          valB1.textContent = b1.toFixed(1);
          r0.value = String(b0);
          r1.value = String(b1);

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${isOpt ? "good" : "warn"}` }, [
            el("span", { className: "k", text: t("Current SS_res", "当前残差平方和 SS_res") }),
            el("span", { className: "v", text: ss.toFixed(1) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [
            el("span", { className: "k", text: t("OLS minimum SS_res", "OLS 理论最小值") }),
            el("span", { className: "v", text: OLS.ssres.toFixed(0) }),
          ]));
        }

        r0.oninput = (e) => { if (animId) cancelAnimationFrame(animId); b0 = +e.target.value; draw(); };
        r1.oninput = (e) => { if (animId) cancelAnimationFrame(animId); b1 = +e.target.value; draw(); };
        snapBtn.onclick = () => {
          if (animId) cancelAnimationFrame(animId);
          const startB0 = b0, startB1 = b1;
          const t0 = performance.now();
          const dur = 520;
          function tick(now) {
            const u = Math.min(1, (now - t0) / dur);
            const ease = 1 - Math.pow(1 - u, 3);
            b0 = startB0 + (OLS.b0 - startB0) * ease;
            b1 = startB1 + (OLS.b1 - startB1) * ease;
            draw();
            if (u < 1) animId = requestAnimationFrame(tick);
          }
          animId = requestAnimationFrame(tick);
        };
        draw();
        return () => { if (animId) cancelAnimationFrame(animId); };
      },
    },
    {
      badge: t("Step 3 · Centering", "第 3 步 · 中心化"),
      badgeTone: "teal",
      title: t("Centering: move X = 0 to a meaningful spot", "中心化 (Centering)：把 0 移到有意义的位置"),
      body:
        t("OLS gives us the best line, but remember our Cars93 problem from 1.1? Horsepower = 0 is meaningless. Subtracting the mean from every X (<span class='term-pill teal'>X_c = X − X̄</span>) shifts the vertical axis to the average! (For our 5 students, X̄ = 3, so the centered intercept is the mean score 58.) Toggle the Cars93 R sample below: <strong>the intercept becomes meaningful (predicted price at average HP), while the slope stays identical!</strong>", "OLS 帮我们算出了最佳直线，但还记得上一节 Cars93 的烦恼吗？马力 = 0 没意义。只要把每个 X 减去均值 <span class='term-pill teal'>X_c = X − X̄</span>，坐标纵轴就平移到了平均位置！（在 5 位同学里 X̄ = 3，中心化后的截距就是平均分 58。）下面用 R 的 Cars93 样本点按钮切换，注意看：<strong>截距变得有意义（平均马力车的预测价），而斜率纹丝不动！</strong>"),
      mount({ stageHost, extraHost }) {
        let centered = getStepState("w1_est_s3_cen", false);
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bRaw = el("button", { className: "toggle-btn" + (!centered ? " active" : ""), text: t("Raw Horsepower", "原始 Horsepower") });
        const bCen = el("button", { className: "toggle-btn" + (centered ? " active" : ""), text: t("Centered X − X̄", "中心化 X − X̄") });
        toggle.appendChild(bRaw);
        toggle.appendChild(bCen);
        const strip = el("div", { className: "stat-strip" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);

        function draw() {
          const pts = centered ? CARS.map((p) => ({ x: p.x - CARS_OLS.meanX, y: p.y })) : CARS;
          const o = computeOLS(pts);
          const xDom = centered ? [-110, 120] : [0, 270];
          const { sx, sy, layer } = makePlot(svg, {
            xDomain: xDom,
            yDomain: [-5, 42],
            xLabel: centered ? t("Centered HP (HP − Mean HP)", "中心化马力 (HP − 平均 HP)") : t("Raw Horsepower", "原始马力 (Horsepower)"),
            yLabel: t("Price ($1,000s)", "车价 (Price, 千美元)"),
          });
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(-5), x2: sx(0), y2: sy(42),
            stroke: "#E8590C", "stroke-width": 1.6, "stroke-dasharray": "4 3",
          }));
          layer.appendChild(svgEl("line", {
            x1: sx(xDom[0]), y1: sy(o.b0 + o.b1 * xDom[0]), x2: sx(xDom[1]), y2: sy(o.b0 + o.b1 * xDom[1]),
            stroke: "#3B5BDB", "stroke-width": 2.4,
          }));
          pts.forEach((p) => {
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.5, fill: "#1F2421" }));
          });
          layer.appendChild(svgEl("circle", { cx: sx(0), cy: sy(o.b0), r: 6, fill: "#E8590C", stroke: "#fff", "stroke-width": 2 }));

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${centered ? "good" : "warn"}` }, [
            el("span", { className: "k", text: t("Intercept b₀", "截距 b₀") }),
            el("span", { className: "v", text: o.b0.toFixed(2) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [
            el("span", { className: "k", text: t("Slope b₁ (unchanged)", "斜率 b₁（不变）") }),
            el("span", { className: "v", text: o.b1.toFixed(3) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: t("Intercept SE(b₀)", "截距 SE(b₀)") }),
            el("span", { className: "v", text: o.seB0.toFixed(2) }),
          ]));
        }

        bRaw.onclick = () => { centered = setStepState("w1_est_s3_cen", false); bRaw.classList.add("active"); bCen.classList.remove("active"); draw(); };
        bCen.onclick = () => { centered = setStepState("w1_est_s3_cen", true); bCen.classList.add("active"); bRaw.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 4 · Total Variation (SS_tot)", "第 4 步 · 总波动 SS_tot"),
      title: t("To judge how good our line is, first check guessing the mean", "评价这条线好不好，先看「全猜平均分」会错多少"),
      body:
        t("We have a fitted line, so the next natural question is: <strong>how well does it actually fit?</strong> To judge it, we compare against the simplest baseline—ignoring study hours and guessing the mean <span class='term-pill'>Ȳ = 58</span> for everyone. Step through the 5 students below: squaring each gap from 58 and adding them gives the total variation <span class='term-pill'>SS_tot = Σ(yᵢ − Ȳ)² = 400</span>.", "直线算出来了，下一个自然的问题是：<strong>这条线到底拟合得好不好？</strong>评价它，得跟最笨的基准对比——不看复习时间，所有人全猜平均分 <span class='term-pill'>Ȳ = 58</span>。点下面按钮一行行算：每位同学离平均分的差距先平方、再加总，就是数据的总波动 <span class='term-pill'>SS_tot = Σ(yᵢ − Ȳ)² = 400</span>。"),
      mount({ stageHost, extraHost }) {
        let shown = 1;
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: t("Study Hours (X)", "复习小时数 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });
        stageHost.appendChild(svg);

        const ctrlRow = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const btnNext = el("button", { className: "toggle-btn active", text: t("Next student (1/5)", "算下一位同学 (1/5)") });
        const btnAll = el("button", { className: "toggle-btn", text: t("Show all", "全部展开") });
        ctrlRow.appendChild(btnNext);
        ctrlRow.appendChild(btnAll);

        const tblBox = el("div", { className: "r-output", style: "margin-top:8px; font-size:12px;" });
        const note = el("p", { style: "margin:8px 0 0; font-size:13px; color:#5F6660; line-height:1.55;" });
        extraHost.appendChild(ctrlRow);
        extraHost.appendChild(tblBox);
        extraHost.appendChild(note);

        function render() {
          layer.innerHTML = "";
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(58), x2: sx(6), y2: sy(58),
            stroke: "#8C928C", "stroke-width": 1.8, "stroke-dasharray": "5 4",
          }));
          const lbl = svgEl("text", { x: sx(0.2), y: sy(58) - 6, fill: "#5F6660", "font-size": 10.5, "font-weight": 600 });
          lbl.textContent = t("Baseline Ȳ = 58", "基准线 Ȳ = 58");
          layer.appendChild(lbl);

          PTS.forEach((p, i) => {
            const active = i < shown;
            if (active) {
              layer.appendChild(svgEl("line", {
                x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(58),
                stroke: i === shown - 1 ? "#E8590C" : "#ADB5BD",
                "stroke-width": i === shown - 1 ? 3 : 1.8,
              }));
            }
            layer.appendChild(svgEl("circle", {
              cx: sx(p.x), cy: sy(p.y), r: i === shown - 1 ? 6 : 4.5,
              fill: active ? "#1F2421" : "#CED4DA",
            }));
          });

          let sum = 0;
          const rows = PTS.slice(0, shown).map((p) => {
            const d = p.y - 58;
            const sq = d * d;
            sum += sq;
            return `<tr><td>${p.x}h</td><td>${p.y}</td><td>${d > 0 ? "+" + d : d}</td><td><strong>${sq}</strong></td></tr>`;
          }).join("");

          tblBox.innerHTML = `
            <table>
              ${t("<thead><tr><th>Hours X</th><th>Score Y</th><th>Gap y−58</th><th>(y−58)²</th></tr></thead>", "<thead><tr><th>复习 X</th><th>真实 Y</th><th>离均值 y−58</th><th>平方 (y−58)²</th></tr></thead>")}
              <tbody>${rows}</tbody>
            </table>
            <div style="margin-top:6px;">${t("Running total:", "当前累计：")} <strong>${sum}</strong>${shown === 5 ? t(" → That is total variation <strong>SS_tot = 400</strong>!", " → 这就是总波动 <strong>SS_tot = 400</strong>！") : ""}</div>
          `;

          btnNext.textContent = shown < 5 ? t(`Next student (${shown}/5)`, `算下一位同学 (${shown}/5)`) : t("All 5 shown", "已算完 5 位");
          note.textContent = shown < 5
            ? t("Tap “Next student” to watch each squared gap build up the total variation.", "继续点「算下一位同学」，看看每个人的平方如何一步步凑出总波动。")
            : t("So if we ignore study hours and guess 58 for everyone, total squared error is 400—our baseline to beat.", "所以如果不看复习时间、只猜平均分 58，总误差平方和是 400——这就是我们要打败的基准。");
        }

        btnNext.onclick = () => { if (shown < 5) { shown++; render(); } };
        btnAll.onclick = () => { shown = 5; render(); };
        render();
      },
    },
    {
      badge: t("Step 5 · Explained vs Leftover", "第 5 步 · 解释掉与剩下来"),
      badgeTone: "teal",
      title: t("With our regression line, how much of that 400 disappears?", "换上回归线后，400 的总波动被消掉了多少？"),
      body:
        t("Guessing the mean left <strong>SS_tot = 400</strong>. Now switch to our OLS line <strong>ŷ = 40 + 6X</strong> and step through the 5 students: their squared residuals sum to just <span class='term-pill coral'>SS_res = 40</span>. That means the line explained <strong>400 − 40 = 360</strong> of the total variation—called <span class='term-pill teal'>SS_reg = 360</span>.", "刚才全猜平均分，总波动 <strong>SS_tot = 400</strong>。现在换上我们的 OLS 直线 <strong>ŷ = 40 + 6X</strong>，一行行看 5 位同学的残差缩小了多少：五个残差平方加起来只剩下 <span class='term-pill coral'>SS_res = 40</span>。那么被回归线一口气解释掉的波动就是 <strong>400 − 40 = 360</strong>，叫做 <span class='term-pill teal'>SS_reg = 360</span>。"),
      formula: "SS_tot (400) = SS_reg (360) + SS_res (40)",
      mount({ stageHost, extraHost }) {
        let shown = 1;
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [35, 80],
          xLabel: t("Study Hours (X)", "复习小时数 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });
        stageHost.appendChild(svg);

        const ctrlRow = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const btnNext = el("button", { className: "toggle-btn active", text: t("Next residual (1/5)", "算下一位残差 (1/5)") });
        const btnAll = el("button", { className: "toggle-btn", text: t("Show all", "全部展开") });
        ctrlRow.appendChild(btnNext);
        ctrlRow.appendChild(btnAll);

        const tblBox = el("div", { className: "r-output", style: "margin-top:8px; font-size:12px;" });
        const note = el("p", { style: "margin:8px 0 0; font-size:13px; color:#5F6660; line-height:1.55;" });
        extraHost.appendChild(ctrlRow);
        extraHost.appendChild(tblBox);
        extraHost.appendChild(note);

        function render() {
          layer.innerHTML = "";
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(58), x2: sx(6), y2: sy(58),
            stroke: "#ADB5BD", "stroke-width": 1.4, "stroke-dasharray": "5 4",
          }));
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(40), x2: sx(6), y2: sy(76),
            stroke: "#3B5BDB", "stroke-width": 2.4,
          }));

          PTS.forEach((p, i) => {
            const yhat = 40 + 6 * p.x;
            const active = i < shown;
            if (active) {
              layer.appendChild(svgEl("line", {
                x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(yhat),
                stroke: "#E03131", "stroke-width": i === shown - 1 ? 3 : 2,
              }));
            }
            layer.appendChild(svgEl("circle", {
              cx: sx(p.x), cy: sy(p.y), r: i === shown - 1 ? 6 : 4.5,
              fill: active ? "#1F2421" : "#CED4DA",
            }));
          });

          let sumRes = 0;
          const rows = PTS.slice(0, shown).map((p) => {
            const yhat = 40 + 6 * p.x;
            const e = p.y - yhat;
            const sq = e * e;
            sumRes += sq;
            return `<tr><td>${p.x}h</td><td>${p.y}</td><td>${yhat}</td><td>${e > 0 ? "+" + e : e}</td><td><strong>${sq}</strong></td></tr>`;
          }).join("");

          tblBox.innerHTML = `
            <table>
              ${t("<thead><tr><th>X</th><th>Actual y</th><th>Pred ŷ</th><th>e</th><th>e²</th></tr></thead>", "<thead><tr><th>X</th><th>真实 y</th><th>预测 ŷ</th><th>残差 e</th><th>e²</th></tr></thead>")}
              <tbody>${rows}</tbody>
            </table>
            <div style="margin-top:6px;">${t("Leftover squared residuals:", "剩余残差平方和：")} <strong>${sumRes}</strong>${shown === 5 ? t(" → SS_res = <strong>40</strong>, so SS_reg = 400 − 40 = <strong>360</strong>!", " → SS_res = <strong>40</strong>，所以 SS_reg = 400 − 40 = <strong>360</strong>！") : ""}</div>
          `;

          btnNext.textContent = shown < 5 ? t(`Next residual (${shown}/5)`, `算下一位残差 (${shown}/5)`) : t("All 5 shown", "已算完 5 位");
          note.textContent = shown < 5
            ? t("Tap “Next residual” to watch the squared residuals shrink to 40.", "点「算下一位残差」，亲眼看残差平方和怎么缩水成 40。")
            : t("So the total 400 splits cleanly into two pieces: 360 explained by the line (SS_reg) + 40 leftover (SS_res).", "所以总波动 400 被一刀拆成两块：回归线解释掉的 360 (SS_reg) + 剩下来的 40 (SS_res)。");
        }

        btnNext.onclick = () => { if (shown < 5) { shown++; render(); } };
        btnAll.onclick = () => { shown = 5; render(); };
        render();
      },
    },
    {
      badge: t("Step 6 · R² (Goodness of Fit)", "第 6 步 · R² 拟合优度"),
      title: t("R²: what share of total variation did the line explain?", "R²：解释掉的波动，占总波动的几成？"),
      body:
        t("<span class='r2-lead'>The line explained 360 out of 400</span>, so it is natural to express that as a percentage: <strong>the share of total variation explained by the line</strong>. That ratio is <span class='term-pill'>R² = SS_reg / SS_tot = 1 − SS_res / SS_tot</span>. <span class='r2-live'>For our 5 students, <strong>R² = 360 / 400 = 0.90 (90%)</strong>.</span> Toggle below to compare tight vs noisy data.", "<span class='r2-lead'>总波动 400 里被直线解释掉了 360</span>，很自然就想换算成一个比例：<strong>「解释掉的占总波动的百分之多少」</strong>。这就是决定系数 <span class='term-pill'>R² = SS_reg / SS_tot = 1 − SS_res / SS_tot</span>。<span class='r2-live'>在我们 5 位同学里，<strong>R² = 360 / 400 = 0.90（90%）</strong>。</span>点下面按钮对比紧贴与松散的散点，感受高低 R² 的差别。"),
      formula: "R² = SS_reg / SS_tot = 360 / 400 = 0.90 (90%)",
      mount({ stageHost, extraHost }) {
        let noisy = getStepState("w1_est_s6_noisy", false);
        const cleanPts = PTS;
        const noisyPts = [
          { x: 1, y: 56 }, { x: 2, y: 40 }, { x: 3, y: 66 }, { x: 4, y: 52 }, { x: 5, y: 76 },
        ];

        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bHi = el("button", { className: "toggle-btn" + (!noisy ? " active" : ""), text: t("Our 5 students (R² = 90%)", "我们的 5 位同学（R² = 90%）") });
        const bLo = el("button", { className: "toggle-btn" + (noisy ? " active" : ""), text: t("Noisy scatter (low R²)", "噪声很大（低 R²）") });
        toggle.appendChild(bHi);
        toggle.appendChild(bLo);
        const strip = el("div", { className: "stat-strip" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);

        function draw() {
          const pts = noisy ? noisyPts : cleanPts;
          const o = computeOLS(pts);
          const { sx, sy, layer } = makePlot(svg, {
            xDomain: [0, 6],
            yDomain: [35, 82],
            xLabel: "X",
            yLabel: "Y",
          });
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(o.meanY), x2: sx(6), y2: sy(o.meanY),
            stroke: "#8C928C", "stroke-width": 1.6, "stroke-dasharray": "5 4",
          }));
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(o.b0), x2: sx(6), y2: sy(o.b0 + o.b1 * 6),
            stroke: "#3B5BDB", "stroke-width": 2.4,
          }));
          pts.forEach((p) => {
            const yhat = o.b0 + o.b1 * p.x;
            layer.appendChild(svgEl("line", {
              x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(yhat),
              stroke: "#E8590C", "stroke-width": 2, opacity: 0.85,
            }));
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.5, fill: "#1F2421" }));
          });
          const lbl = svgEl("text", { x: sx(0.2), y: sy(o.meanY) - 5, fill: "#5F6660", "font-size": 10 });
          lbl.textContent = t(`Baseline Ȳ = ${o.meanY.toFixed(0)}`, `基准线 Ȳ = ${o.meanY.toFixed(0)}`);
          layer.appendChild(lbl);

          const tot = o.sstot.toFixed(0), res = o.ssres.toFixed(0), reg = (o.sstot - o.ssres).toFixed(0);
          const r2s = o.r2.toFixed(2), pct = (o.r2 * 100).toFixed(0);
          const card = extraHost.parentElement || document;
          const lead = card.querySelector(".r2-lead");
          if (lead) lead.textContent = t(`The line explained ${reg} out of ${tot}`, `总波动 ${tot} 里被直线解释掉了 ${reg}`);
          const liveEl = card.querySelector(".r2-live");
          if (liveEl) liveEl.innerHTML = noisy
            ? t(`For this noisy scatter, <strong>R² = ${reg} / ${tot} = ${r2s} (${pct}%)</strong>.`, `在这组松散的散点里，<strong>R² = ${reg} / ${tot} = ${r2s}（${pct}%）</strong>。`)
            : t(`For our 5 students, <strong>R² = ${reg} / ${tot} = ${r2s} (${pct}%)</strong>.`, `在我们 5 位同学里，<strong>R² = ${reg} / ${tot} = ${r2s}（${pct}%）</strong>。`);
          const fb = card.querySelector(".formula-box");
          if (fb) fb.textContent = `R² = SS_reg / SS_tot = ${reg} / ${tot} = ${r2s} (${pct}%)`;

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Total SS_tot", "总波动 SS_tot") }), el("span", { className: "v", text: o.sstot.toFixed(0) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Leftover SS_res", "剩余 SS_res") }), el("span", { className: "v", text: o.ssres.toFixed(0) })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("R² (explained)", "R² (解释比例)") }), el("span", { className: "v", text: (o.r2 * 100).toFixed(1) + "%" })]));
        }

        bHi.onclick = () => { noisy = setStepState("w1_est_s6_noisy", false); bHi.classList.add("active"); bLo.classList.remove("active"); draw(); };
        bLo.onclick = () => { noisy = setStepState("w1_est_s6_noisy", true); bLo.classList.add("active"); bHi.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 7 · Typical Error (MSE)", "第 7 步 · 平均差几分 (MSE)"),
      badgeTone: "coral",
      title: t("R² = 90% sounds great, but how many points off are we?", "R² = 90% 听起来不错，但它没告诉你「平均差几分」"),
      body:
        t("R² is a unit-free percentage—hearing 90% still does not tell you how many exam points a prediction misses by. Going back to <strong>SS_res = 40</strong>: averaging across the 5 students gives the <strong>Mean Squared Error</strong> <span class='term-pill'>MSE = SS_res / n = 40 / 5 = 8 (points²)</span>. Because “points²” is hard to picture, we take the square root: <span class='term-pill teal'>√MSE = √8 ≈ 2.83 points</span>—right back in Y's original units!", "R² 只是个没有单位的百分比——光听 90%，你还是不知道预测成绩大概会差几分。回到刚才算出的 <strong>SS_res = 40</strong>：把 5 位同学的残差平方取个平均，就得到<strong>均方误差</strong> <span class='term-pill'>MSE = SS_res / n = 40 / 5 = 8（分²）</span>。因为「分²」不好直觉想象，给它开个根号：<span class='term-pill teal'>√MSE = √8 ≈ 2.83 分</span>，单位立刻回到和成绩一样的「分」！"),
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 155" });
        const boxes = [
          { x: 14, w: 96, title: t("Squared Residuals", "残差平方和"), val: "SS_res = 40", sub: t("Unit: pts²", "单位：分²"), col: "#E8590C" },
          { x: 132, w: 96, title: t("Divide by n=5", "除以人数 n=5"), val: "MSE = 8", sub: t("Unit: pts²", "单位：分²"), col: "#3B5BDB" },
          { x: 250, w: 96, title: t("Square Root", "开根号回原单位"), val: "√MSE ≈ 2.83", sub: t("Unit: pts", "单位：分"), col: "#0CA678" },
        ];
        boxes.forEach((b, idx) => {
          svg.appendChild(svgEl("rect", {
            x: b.x, y: 26, width: b.w, height: 96, rx: 10,
            fill: "#FAF9F5", stroke: b.col, "stroke-width": 2,
          }));
          const t1 = svgEl("text", { x: b.x + b.w / 2, y: 50, "text-anchor": "middle", fill: "#5F6660", "font-size": 10.5, "font-weight": 600 });
          t1.textContent = b.title;
          const t2 = svgEl("text", { x: b.x + b.w / 2, y: 78, "text-anchor": "middle", fill: b.col, "font-size": 13, "font-weight": 700, "font-family": "ui-monospace, monospace" });
          t2.textContent = b.val;
          const t3 = svgEl("text", { x: b.x + b.w / 2, y: 104, "text-anchor": "middle", fill: "#5F6660", "font-size": 10.5 });
          t3.textContent = b.sub;
          svg.appendChild(t1); svg.appendChild(t2); svg.appendChild(t3);
          if (idx < 2) {
            const ar = svgEl("text", { x: b.x + b.w + 11, y: 78, "text-anchor": "middle", fill: "#8C928C", "font-size": 16, "font-weight": 700 });
            ar.textContent = "→";
            svg.appendChild(ar);
          }
        });
        stageHost.appendChild(svg);
        extraHost.innerHTML = `<p style="margin:6px 0 0;font-size:13px;color:#5F6660;line-height:1.6;">${t("So <strong>MSE</strong> is the average squared residual (handy for comparing models), while its square root <strong>2.83 points</strong> tells you the typical prediction miss in score units.", "所以 <strong>MSE</strong> 是平均残差平方（用来比模型很方便），而开根号后的 <strong>2.83 分</strong> 才直接告诉你「预测大概偏了几分」。")}</p>`;
      },
    },
    {
      badge: t("Step 8 · √MSE Is Too Optimistic", "第 8 步 · √MSE 有点太乐观"),
      badgeTone: "teal",
      title: t("2.83 points looks good, but it flatters the line", "2.83 分看着不错，但它在“自夸”"),
      body:
        t("Remember where the line came from: OLS picked it <strong>specifically to make these 5 residuals as small as possible</strong>. Judging a line on the same data it was tailored to is a bit like grading your own homework—the score comes out too kind. A new student will usually miss the line by more. To see this clearly, take it to the extreme and switch to <strong>“2 points”</strong> below: a straight line can always pass exactly through any two points, so every residual is 0 and √MSE = 0. Does that mean the line predicts perfectly? Obviously not—it just had no chance to be wrong. <strong>So the fewer points we have, the more √MSE pretends to be accurate.</strong>", "回想一下这条线是怎么来的：OLS 就是<strong>专门挑了一条让这 5 个残差尽量小的线</strong>。用“为这批数据量身定做的线”回头在同一批数据上算误差，就像自己给自己的作业打分——分数会偏高。将来来一个新同学，误差通常比这更大。把情况推到最极端就看清楚了，点下面切到<strong>「2 个点」</strong>：一条直线永远能正好穿过任意两个点，残差全是 0，√MSE = 0。难道这条线就能完美预测吗？显然不能——它只是根本没有机会出错。<strong>所以，点越少，√MSE 越会“假装”很准。</strong>"),
      mount({ stageHost, extraHost }) {
        let mode = getStepState("w1_est_s8_mode", 2);
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const btns = {};
        [[2, t("2 points", "2 个点")], [3, t("3 points", "3 个点")], [5, t("5 students", "5 位同学")]].forEach(([k, label]) => {
          const b = el("button", { className: "toggle-btn" + (k === mode ? " active" : ""), text: label });
          b.onclick = () => { mode = setStepState("w1_est_s8_mode", k); Object.values(btns).forEach((x) => x.classList.remove("active")); b.classList.add("active"); draw(); };
          btns[k] = b;
          toggle.appendChild(b);
        });
        const note = el("div", { className: "r-output", style: "margin-top:8px; font-size:12.5px;" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(note);
        function draw() {
          const pts = mode === 2 ? [PTS[0], PTS[4]] : mode === 3 ? [PTS[0], PTS[1], PTS[4]] : PTS;
          const o = computeOLS(pts);
          const { sx, sy, layer } = makePlot(svg, {
            xDomain: [0, 6], yDomain: [35, 80],
            xLabel: t("Study Hours (X)", "复习小时数 (X)"), yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
          });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(o.b0), x2: sx(6), y2: sy(o.b0 + o.b1 * 6), stroke: "#3B5BDB", "stroke-width": 2.4 }));
          pts.forEach((p) => {
            const yhat = o.b0 + o.b1 * p.x;
            layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(yhat), stroke: "#E03131", "stroke-width": 2.4 }));
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" }));
          });
          const n = pts.length, ss = o.ssres, rm = Math.sqrt(ss / n);
          const line1 = "n = " + n + " · SS_res = " + ss.toFixed(1) + " · √MSE = √(" + ss.toFixed(1) + " / " + n + ") ≈ " + rm.toFixed(2) + t(" pts", " 分");
          const line2 = mode === 2
            ? t("Residuals are all 0 — not because the line is perfect, but because 2 points always pin a line down exactly.", "残差全是 0——不是因为这条线完美，而是 2 个点总能把一条线“钉死”。")
            : mode === 3
              ? t("With a 3rd point, the line can finally miss — only now do we start to see real error.", "多了第 3 个点，线终于“有机会”偏离了——从这里才开始看到真实的误差。")
              : t("With 5 points there is more room to miss, but √MSE still divides by all 5, so it is still a bit too kind.", "5 个点时偏离的机会更多了，但 √MSE 还是除以全部 5 个人，所以仍然偏乐观一点。");
          note.innerHTML = "<div>" + line1 + "</div><div class='r-dim' style='margin-top:4px;'>" + line2 + "</div>";
        }
        draw();
      },
    },
    {
      badge: t("Step 9 · The Fix: RSE", "第 9 步 · 修正版：RSE"),
      badgeTone: "coral",
      title: t("RSE: the honest “typical miss”, using n − 2", "RSE：更诚实的“平均差几分”，分母用 n − 2"),
      body:
        t("We still want the same thing as √MSE—<strong>how many points a prediction typically misses by</strong>—just without the self-flattery. That corrected version is called the <strong>Residual Standard Error (RSE)</strong>. The fix comes straight from the last step: drawing a line means fixing 2 numbers, the intercept b₀ and the slope b₁. The first 2 points get “used up” pinning the line down, so they cannot reveal any error. Only the remaining points can actually show how far data falls from the line. That count of points that are still free to miss is called the <strong>degrees of freedom</strong> <span class='term-pill'>df = n − 2</span>. For our 5 students, df = 5 − 2 = 3. So instead of dividing by 5, we divide by 3: <span class='term-pill coral'>RSE = √(SS_res / (n − 2)) = √(40 / 3) ≈ 3.65 points</span>. It is a bit larger than 2.83, which is exactly the correction for being too optimistic.", "我们想要的还是和 √MSE 一样的东西——<strong>一个预测通常会偏差几分</strong>，只是不要那份“自夸”。这个修正后的版本就叫<strong>残差标准误 RSE（Residual Standard Error）</strong>。怎么修正，答案就在上一步：画一条直线要定 2 个数，截距 b₀ 和斜率 b₁。前 2 个点的信息全被用来把线“钉住”了，它们没法告诉我们误差有多大。只有剩下的点，才真正能显示数据离直线有多远。这些“还有机会出错”的点的个数，就叫<strong>自由度</strong> <span class='term-pill'>df = n − 2</span>。5 位同学：df = 5 − 2 = 3。所以分母不再用 5，而是用 3：<span class='term-pill coral'>RSE = √(SS_res / (n − 2)) = √(40 / 3) ≈ 3.65 分</span>。它比 2.83 分稍大一点，正好把“太乐观”修正回来。"),
      formula: "RSE = √(SS_res / (n − 2)) = √(40 / 3) ≈ 3.65",
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 150" });
        const rows = [
          { y: 30, label: t("√MSE  (÷ n = 5)", "√MSE（÷ n = 5）"), v: Math.sqrt(40 / 5), col: "#8C928C" },
          { y: 86, label: t("RSE  (÷ n − 2 = 3)", "RSE（÷ n − 2 = 3）"), v: Math.sqrt(40 / 3), col: "#E8590C" },
        ];
        rows.forEach((r) => {
          const lt = svgEl("text", { x: 12, y: r.y + 4, fill: "#5F6660", "font-size": 11, "font-weight": 600 });
          lt.textContent = r.label;
          svg.appendChild(lt);
          svg.appendChild(svgEl("rect", { x: 12, y: r.y + 12, width: r.v * 68, height: 22, rx: 6, fill: r.col, opacity: 0.85 }));
          const vt = svgEl("text", { x: 20 + r.v * 68, y: r.y + 28, fill: r.col, "font-size": 13, "font-weight": 700, "font-family": "ui-monospace, monospace" });
          vt.textContent = r.v.toFixed(2) + t(" pts", " 分");
          svg.appendChild(vt);
        });
        stageHost.appendChild(svg);
        const r = el("div", { className: "r-output", style: "margin-top:8px; font-size:12px;" });
        r.innerHTML = "<div class='r-dim'>" + t("# In R, summary(lm) on our 5 students prints:", "# 在 R 里，对这 5 位同学跑 summary(lm) 会输出：") + "</div>" +
          "<div>Residual standard error: <strong>3.651</strong> on <strong>3</strong> degrees of freedom</div>";
        extraHost.appendChild(r);
        extraHost.appendChild(el("p", { style: "margin:6px 0 0;font-size:13px;color:#5F6660;line-height:1.6;", html: t("So when you see this line in R output: <strong>3.651</strong> is the RSE (a prediction typically misses by about 3.65 points), and <strong>3 degrees of freedom</strong> is df = n − 2.", "所以以后在 R 输出里看到这一行：<strong>3.651</strong> 就是 RSE（预测通常偏差约 3.65 分），<strong>3 degrees of freedom</strong> 就是 df = n − 2。") }));
      },
    },
    {
      badge: t("Step 10 · R² Trap #1", "第 10 步 · R² 陷阱一"),
      badgeTone: "coral",
      title: t("If R² = 0.85, does that mean X causes Y?", "R² 高达 0.85，能说明 X 导致了 Y 吗？"),
      body:
        t("Now that you know R² and RSE, watch out for two classic traps. Trap #1: suppose predicting drownings from ice cream sales gives <strong>R² = 0.85</strong>. Does eating ice cream cause drowning? Of course not! A hidden <strong>confounder</strong>—<strong>hot summer weather</strong>—drives both ice cream sales and swimming at the same time. So remember: <strong>high R² shows tight fit, never causation</strong>.", "学会看 R² 和 RSE 后，还要防住两个最常见的误解。第一个陷阱：某研究用「冰淇淋销量」预测「溺水人数」，算出来 <strong>R² = 0.85</strong>，难道吃冰淇淋会导致溺水吗？当然不会！背后藏着<strong>混淆变量 (Confounder)</strong>——<strong>夏天高温</strong>，它同时推高了冰淇淋销量和下水游泳人数。所以记住：<strong>高 R² 只说明直线贴合，绝不代表因果关系</strong>。"),
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 170" });
        // Confounder box at top
        svg.appendChild(svgEl("rect", { x: 110, y: 12, width: 140, height: 38, rx: 8, fill: "#FFF4E6", stroke: "#E8590C", "stroke-width": 2 }));
        const topT = svgEl("text", { x: 180, y: 36, "text-anchor": "middle", fill: "#D9480F", "font-size": 12.5, "font-weight": 700 });
        topT.textContent = t("Hot Weather (Confounder)", "夏天高温 (混淆变量)");
        svg.appendChild(topT);

        // Arrows down
        svg.appendChild(svgEl("line", { x1: 145, y1: 50, x2: 85, y2: 102, stroke: "#E8590C", "stroke-width": 2.2 }));
        svg.appendChild(svgEl("line", { x1: 215, y1: 50, x2: 275, y2: 102, stroke: "#E8590C", "stroke-width": 2.2 }));

        // Left & Right boxes
        svg.appendChild(svgEl("rect", { x: 20, y: 104, width: 120, height: 42, rx: 8, fill: "#EDF2FF", stroke: "#3B5BDB", "stroke-width": 1.8 }));
        const lT = svgEl("text", { x: 80, y: 129, "text-anchor": "middle", fill: "#364FC7", "font-size": 12, "font-weight": 700 });
        lT.textContent = t("Ice Cream Sales (X)", "冰淇淋销量 (X)");
        svg.appendChild(lT);

        svg.appendChild(svgEl("rect", { x: 220, y: 104, width: 120, height: 42, rx: 8, fill: "#EDF2FF", stroke: "#3B5BDB", "stroke-width": 1.8 }));
        const rT = svgEl("text", { x: 280, y: 129, "text-anchor": "middle", fill: "#364FC7", "font-size": 12, "font-weight": 700 });
        rT.textContent = t("Drownings (Y)", "溺水人数 (Y)");
        svg.appendChild(rT);

        // Dashed non-causal line
        svg.appendChild(svgEl("line", { x1: 144, y1: 125, x2: 216, y2: 125, stroke: "#E03131", "stroke-width": 2, "stroke-dasharray": "4 3" }));
        const mT = svgEl("text", { x: 180, y: 118, "text-anchor": "middle", fill: "#E03131", "font-size": 11, "font-weight": 700 });
        mT.textContent = t("✕ Not causal", "✕ 非因果");
        const bT = svgEl("text", { x: 180, y: 144, "text-anchor": "middle", fill: "#5F6660", "font-size": 10.5 });
        bT.textContent = t("R² = 0.85 is just co-movement", "R² = 0.85 只是同步变化");
        svg.appendChild(mT);
        svg.appendChild(bT);
        stageHost.appendChild(svg);
      },
    },
    {
      badge: t("Step 11 · R² Trap #2", "第 11 步 · R² 陷阱二"),
      badgeTone: "coral",
      title: t("If R² is high, must the relationship be linear?", "R² 很高，就能保证关系一定是直线吗？"),
      body:
        t("Trap #2: many people think “R² is above 0.90, so X and Y must be a straight line—no need to plot!” Look at the clearly curved data below: forcing a straight line still gives <strong>R² = 0.93</strong>! Yet the residuals show a clear curved pattern (+ at both ends, − in the middle). So remember: <strong>high R² never proves linearity—always inspect scatter and residual plots</strong>.", "第二个陷阱：很多人以为「R² 都超过 0.90 了，那 X 和 Y 肯定是一条直线，不用画图检查了」。看下面这组明显向上弯曲的数据：强行套一条直线，算出来的 <strong>R² 依然高达 0.93</strong>！但残差却呈现明显的「两头正、中间负」的弯曲规律。所以记住：<strong>高 R² 不能证明线性假设成立，永远要看散点图和残差图</strong>。"),
      mount({ stageHost }) {
        const curvePts = [
          { x: 1, y: 12 }, { x: 2, y: 15 }, { x: 3, y: 21 },
          { x: 4, y: 31 }, { x: 5, y: 46 }, { x: 6, y: 66 },
        ];
        const co = computeOLS(curvePts);
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 7],
          yDomain: [0, 75],
          xLabel: "X",
          yLabel: t("Y (truly curved)", "Y (真实是曲线)"),
        });
        layer.appendChild(svgEl("line", {
          x1: sx(0.5), y1: sy(co.b0 + co.b1 * 0.5), x2: sx(6.5), y2: sy(co.b0 + co.b1 * 6.5),
          stroke: "#3B5BDB", "stroke-width": 2.2, "stroke-dasharray": "5 3",
        }));
        curvePts.forEach((p) => {
          const yhat = co.b0 + co.b1 * p.x;
          const e = p.y - yhat;
          layer.appendChild(svgEl("line", {
            x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(yhat),
            stroke: e >= 0 ? "#0CA678" : "#E03131", "stroke-width": 2.4,
          }));
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: "#1F2421" }));
        });
        const tag = svgEl("text", { x: sx(0.4), y: sy(66), fill: "#E03131", "font-size": 11, "font-weight": 700 });
        tag.textContent = t(`A straight line still gets R² = ${co.r2.toFixed(2)}, yet residuals curve!`, `硬套直线也有 R² = ${co.r2.toFixed(2)}，但残差明显弯曲！`);
        layer.appendChild(tag);
        stageHost.appendChild(svg);
      },
    },
    {
      badge: t("Step 12 · Quick Check", "第 12 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Two classic R² traps", "R² 的两大经典必坑点"),
      body:
        t("A simple linear regression predicting drowning incidents (Y) from ice cream sales (X) gives <strong>R² = 0.85</strong>. Which conclusion is <strong>correct</strong>?", "某研究发现「冰淇淋销量 X」预测「溺水人数 Y」的简单线性回归得到 <strong>R² = 0.85</strong>。以下哪项判断是<strong>正确</strong>的？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = t(`<div class="formula-box" style="margin:0;">SLR: R² = 0.85 (85% of variance in Y explained by the line)</div>`, `<div class="formula-box" style="margin:0;">简单线性回归：R² = 0.85（85% 的 Y 方差被该直线解释）</div>`);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Because R² = 0.85 is high, eating ice cream causes 85% of drownings.", "A. R² = 0.85 很高，说明吃冰淇淋直接导致了 85% 的溺水事故。"),
              t("B. R² = 0.85 proves X and Y follow a strict straight line, so no scatter plot is needed.", "B. R² = 0.85 就能 100% 证明 X 和 Y 之间一定是严格直线关系，不用看散点图。"),
              t("C. R² = 0.85 only means the line explains 85% of sample variance in Y; it proves <strong>neither causation nor linearity</strong>.", "C. R² = 0.85 只说明这条直线解释了样本中 Y 总方差的 85%；它既<strong>不能证明因果</strong>，也<strong>不能保证关系真的是线性的</strong>。"),
            ],
            correctIndex: 2,
            okText: t("<strong>Spot on!</strong> Always remember both R² traps: (1) high R² ≠ causation (watch for confounders like hot weather); (2) high R² ≠ linearity (curves can still have high R², so always check plots).", "<strong>精准避雷！</strong> 牢记 R² 的两个陷阱：① 高 R² ≠ 因果关系（可能有季节/气温混淆变量）；② 高 R² ≠ 线性假设成立（弯曲线也可能有很高的 R²，必须看散点/残差图）。"),
            badText: (i) =>
              i === 0
                ? t("Caught by the trap! <strong>R² ≠ causation</strong>—hot summer weather drives both ice cream sales and swimming.", "中招了！<strong>R² ≠ 因果</strong>，夏天高温同时推高了冰淇淋销量和下水游泳人数。")
                : t("Caught by the trap! Even a clearly curved trend can yield a high R² when fit with a line, so R² never replaces scatter or residual plots.", "中招了！哪怕真实关系是一条弯曲的弧线，强行套直线也可能算出很高的 R²，所以 R² 不能替代散点图/残差图检查。"),
            onPass: unlock,
          })
        );
      },
    },
  ];

  return createStepPlayer({
    container,
    steps,
    finishLabel: t("Finish 1.2 & go to inference", "完成 1.2，进入统计推断"),
    onComplete,
  });
}
