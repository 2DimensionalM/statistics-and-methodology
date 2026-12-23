// Stage 1.3: Statistical Inference — 1 Concept Per Frame (Sampling Variability → t → p → 95% CI → R Table)
import { el, svgEl, makePlot, computeOLS, createStepPlayer, createQuizBlock } from "../engine.js";

function erf(x) {
  const sign = x >= 0 ? 1 : -1;
  x = Math.abs(x);
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const t = 1 / (1 + p * x);
  const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return sign * y;
}
function twoTailedP(tVal) {
  return Math.max(0.0001, 1 - erf(Math.abs(tVal) / Math.SQRT2));
}

export function mountW1Inference(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · 抽样波动与 SE",
      title: "就算总体根本没关系，抽一批样本也会歪出斜率",
      body:
        "上一节我们用样本算出了斜率，但如果换一批同学抽样，斜率还会一模一样吗？假设真实世界里，X 和 Y <strong>完全没有线性关系</strong>（零假设 <span class='term-pill'>H₀: β₁ = 0</span>，灰色虚线是平的）。点下面按钮「换一批样本」，你会发现每次算出的样本斜率都不完全是 0！这些随机斜率的波动幅度，就叫<strong>标准误</strong> <span class='term-pill teal'>Standard Error (SE)</span>。",
      mount({ stageHost, extraHost }) {
        const xs = [1, 2, 3, 4, 5, 6, 7, 8];
        const slopes = [];
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 9], yDomain: [30, 90], xLabel: "X", yLabel: "Y (真实总体 β₁ = 0)",
        });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const btnSample = el("button", { className: "btn btn-primary btn-sm", text: "换一批学生重新抽样 (H₀ 为真)", style: "width:100%; margin-top:10px;" });
        extraHost.appendChild(btnSample);
        extraHost.appendChild(strip);

        function drawSample() {
          const pts = xs.map((x) => {
            const u1 = Math.max(1e-6, Math.random()), u2 = Math.random();
            const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
            return { x, y: Math.max(33, Math.min(87, 60 + z * 9)) };
          });
          const o = computeOLS(pts);
          slopes.push(o.b1);
          if (slopes.length > 18) slopes.shift();

          layer.innerHTML = "";
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(60), x2: sx(9), y2: sy(60), stroke: "#8C928C", "stroke-width": 1.8, "stroke-dasharray": "5 4" }));
          slopes.slice(0, -1).forEach((sl) => {
            const b0g = 60 - sl * 4.5;
            layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(b0g), x2: sx(9), y2: sy(b0g + sl * 9), stroke: "#3B5BDB", "stroke-width": 1, opacity: 0.2 }));
          });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(o.b0), x2: sx(9), y2: sy(o.b0 + o.b1 * 9), stroke: "#3B5BDB", "stroke-width": 2.6 }));
          pts.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.5, fill: "#1F2421", opacity: 0.8 })));

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "本次抽样斜率 β̂₁" }), el("span", { className: "v", text: (o.b1 >= 0 ? "+" : "") + o.b1.toFixed(2) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: "已抽样次数（看浅蓝扇面）" }), el("span", { className: "v", text: String(slopes.length) })]));
        }
        btnSample.onclick = drawSample;
        drawSample();
      },
    },
    {
      badge: "第 2 步 · 认识 t 值",
      badgeTone: "coral",
      title: "信噪比 t 值：样本斜率离假设值有「几个 SE」？",
      body:
        "刚才知道了抽样波动幅度叫 SE——那怎么把「斜率有多大」和「波动 SE 有多大」合并成一把标准尺子？光看斜率不够（比如斜率 = 4，但如果 SE = 5，那 4 根本不算远）。所以我们先减再除：<span class='term-pill'>t = (β̂₁ − β₁,₀) / SE</span>。平时检验无关系时 β₁,₀ = 0，但考试也可能让你检验非零值（如检验 H₀: β₁ = −1，样本斜率 −3、SE = 0.5 → t = (−3 − (−1))/0.5 = <strong>−4</strong>）！",
      formula: "t = (β̂₁ − β₁,₀) / SE(β̂₁) &nbsp;（常用 β₁,₀ = 0 时即 Estimate / Std. Error）",
      mount({ stageHost, extraHost }) {
        let est = 2.4, se = 1.0;
        const strip = el("div", { className: "stat-strip" });
        const bar = el("div", { style: "padding:10px 4px;" });
        stageHost.appendChild(bar);
        stageHost.appendChild(strip);

        const vEst = el("span", { className: "slider-val" });
        const vSe = el("span", { className: "slider-val" });
        const rEst = el("input", { type: "range", min: "-4.5", max: "4.5", step: "0.1", value: String(est) });
        const rSe = el("input", { type: "range", min: "0.4", max: "2.5", step: "0.1", value: String(se) });
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "信号：样本斜率 Estimate (β̂₁)" }), vEst]), rEst]),
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "噪声：标准误 Std. Error (SE)" }), vSe]), rSe]),
          ])
        );
        function draw() {
          const tVal = est / se;
          const pct = Math.min(100, (Math.abs(tVal) / 4.5) * 100);
          vEst.textContent = est.toFixed(1);
          vSe.textContent = se.toFixed(1);
          bar.innerHTML = `
            <div style="font-size:12.5px;margin-bottom:4px;display:flex;justify-content:space-between;">
              <span>|t| 越大，说明信号越盖过噪声</span>
              <strong style="font-family:var(--font-mono);color:${Math.abs(tVal)>=2?"#0CA678":"#E8590C"};">t = ${tVal.toFixed(2)} 个 SE</strong>
            </div>
            <div style="height:14px;background:#F3F1EC;border-radius:999px;overflow:hidden;">
              <div style="height:100%;width:${pct}%;background:${Math.abs(tVal)>=2?"#0CA678":"#E8590C"};transition:width 0.15s;"></div>
            </div>
          `;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: "Estimate" }), el("span", { className: "v", text: est.toFixed(1) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: "Std. Error" }), el("span", { className: "v", text: se.toFixed(1) })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "t 值 (df=n−2)" }), el("span", { className: "v", text: tVal.toFixed(2) })]));
        }
        rEst.oninput = (e) => { est = +e.target.value; draw(); };
        rSe.oninput = (e) => { se = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 3 步 · 认识双侧 p 值",
      badgeTone: "coral",
      title: "p 值到底是什么？绝不是「H₀ 为真的概率」！",
      body:
        "拖动滑块改变 |t|，观察曲线两头涂色面积——这就是<strong>双侧 p 值</strong> <span class='term-pill coral'>p-value</span>：<strong>「假设 H₀ 为真（总体真没关系），纯靠运气抽到至少这么大 |t| 的概率」</strong>。面积 &lt; 0.05 就说明太难靠运气碰巧了 → 拒绝 H₀！<br/><strong>死记陷阱：</strong>p 值绝不是「H₀ 为真的概率」！",
      mount({ stageHost, extraHost }) {
        let tVal = 2.4;
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 185" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const vT = el("span", { className: "slider-val" });
        const rT = el("input", { type: "range", min: "-4.2", max: "4.2", step: "0.1", value: String(tVal) });
        extraHost.appendChild(strip);
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "拖动观测到的 t 值" }), vT]), rT]),
          ])
        );

        function draw() {
          const absT = Math.abs(tVal);
          const pVal = twoTailedP(tVal);
          const sig = pVal < 0.05;

          svg.innerHTML = "";
          const W = 360, base = 152, padL = 24, padR = 24;
          const xMin = -4.5, xMax = 4.5;
          const sx = (z) => padL + ((z - xMin) / (xMax - xMin)) * (W - padL - padR);
          const pdf = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
          const sy = (d) => base - d * 290;

          svg.appendChild(svgEl("line", { x1: padL, y1: base, x2: W - padR, y2: base, stroke: "#BDB9AE", "stroke-width": 1.3 }));
          [-4, -2, 0, 2, 4].forEach((z) => {
            const px = sx(z);
            svg.appendChild(svgEl("line", { x1: px, y1: base, x2: px, y2: base + 5, stroke: "#BDB9AE" }));
            const tx = svgEl("text", { x: px, y: base + 17, "text-anchor": "middle", fill: "#8C928C", "font-size": 10, "font-family": "ui-monospace, monospace" });
            tx.textContent = String(z);
            svg.appendChild(tx);
          });

          let dCurve = "";
          for (let i = 0; i <= 100; i++) {
            const z = xMin + (i / 100) * (xMax - xMin);
            dCurve += (i === 0 ? "M" : "L") + sx(z).toFixed(1) + " " + sy(pdf(z)).toFixed(1) + " ";
          }
          const clampT = Math.min(4.45, absT);
          function tailPath(from, to) {
            let d = `M ${sx(from).toFixed(1)} ${base} `;
            for (let i = 0; i <= 35; i++) {
              const z = from + (i / 35) * (to - from);
              d += `L ${sx(z).toFixed(1)} ${sy(pdf(z)).toFixed(1)} `;
            }
            return d + `L ${sx(to).toFixed(1)} ${base} Z`;
          }
          const tailColor = sig ? "rgba(12,166,120,0.34)" : "rgba(232,89,12,0.30)";
          svg.appendChild(svgEl("path", { d: tailPath(xMin, -clampT), fill: tailColor }));
          svg.appendChild(svgEl("path", { d: tailPath(clampT, xMax), fill: tailColor }));
          svg.appendChild(svgEl("path", { d: dCurve, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.2 }));

          svg.appendChild(svgEl("line", { x1: sx(tVal), y1: 22, x2: sx(tVal), y2: base, stroke: sig ? "#0CA678" : "#E8590C", "stroke-width": 2, "stroke-dasharray": "4 3" }));
          const tag = svgEl("text", { x: Math.max(55, Math.min(W - 55, sx(tVal))), y: 16, "text-anchor": "middle", fill: sig ? "#0CA678" : "#E8590C", "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" });
          tag.textContent = `t = ${tVal.toFixed(1)}`;
          svg.appendChild(tag);

          vT.textContent = tVal.toFixed(1);
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${sig ? "good" : "warn"}` }, [el("span", { className: "k", text: "双侧 p-value（两尾涂色面积）" }), el("span", { className: "v", text: pVal < 0.001 ? "< 0.001" : pVal.toFixed(3) })]));
          strip.appendChild(el("div", { className: `stat-pill ${sig ? "good" : "warn"}` }, [el("span", { className: "k", text: "α = 0.05 结论" }), el("span", { className: "v", text: sig ? "拒绝 H₀ (显著)" : "不拒绝 H₀" })]));
        }
        rT.oninput = (e) => { tVal = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 4 步 · 95% 置信区间",
      badgeTone: "teal",
      title: "95% CI 与 p 值的考场黄金等价关系",
      body:
        "双侧 p 值只回答「能不能拒绝 0」，却没告诉我们真实斜率大概落在哪一段。<strong>所以</strong>，我们用 <span class='term-pill teal'>95% CI = β̂₁ ± t* · SE(β̂₁)</span> 报告斜率的估计范围（置信度越高如 99% CI，区间就<strong>越宽</strong>）。拖动滑块看红虚线 <strong>0</strong>：<strong>0 落在 95% CI 之外 ⇔ 双侧检验 p &lt; 0.05（拒绝 H₀）</strong>！<br/>注：95% 指的是<strong>重复抽样构造区间的方法长期覆盖率</strong>，不是当前这一个固定区间包含真值的概率。",
      mount({ stageHost, extraHost }) {
        let est = 1.6, se = 0.65;
        const tStar = 1.99;
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 135" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const vEst = el("span", { className: "slider-val" });
        const vSe = el("span", { className: "slider-val" });
        const rEst = el("input", { type: "range", min: "-2.5", max: "3.5", step: "0.1", value: String(est) });
        const rSe = el("input", { type: "range", min: "0.25", max: "1.4", step: "0.05", value: String(se) });
        extraHost.appendChild(strip);
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "样本斜率 Estimate (β̂₁)" }), vEst]), rEst]),
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "标准误 SE（越大区间越宽）" }), vSe]), rSe]),
          ])
        );

        function draw() {
          const lo = est - tStar * se;
          const hi = est + tStar * se;
          const excludesZero = lo > 0 || hi < 0;

          svg.innerHTML = "";
          const W = 360, padL = 24, padR = 24, yMid = 66;
          const xMin = -4.5, xMax = 5.5;
          const sx = (v) => padL + ((v - xMin) / (xMax - xMin)) * (W - padL - padR);

          svg.appendChild(svgEl("line", { x1: padL, y1: 102, x2: W - padR, y2: 102, stroke: "#BDB9AE", "stroke-width": 1.3 }));
          [-4, -2, 0, 2, 4].forEach((v) => {
            const px = sx(v);
            svg.appendChild(svgEl("line", { x1: px, y1: 102, x2: px, y2: 107, stroke: "#BDB9AE" }));
            const tx = svgEl("text", { x: px, y: 120, "text-anchor": "middle", fill: v === 0 ? "#E03131" : "#8C928C", "font-size": 10.5, "font-weight": v === 0 ? 700 : 400, "font-family": "ui-monospace, monospace" });
            tx.textContent = String(v);
            svg.appendChild(tx);
          });
          svg.appendChild(svgEl("line", { x1: sx(0), y1: 18, x2: sx(0), y2: 102, stroke: "#E03131", "stroke-width": 1.8, "stroke-dasharray": "4 3" }));
          const zLbl = svgEl("text", { x: sx(0), y: 13, "text-anchor": "middle", fill: "#E03131", "font-size": 10.5, "font-weight": 700 });
          zLbl.textContent = "H₀: β₁ = 0";
          svg.appendChild(zLbl);

          const col = excludesZero ? "#0CA678" : "#E8590C";
          const x1 = sx(Math.max(xMin, lo)), x2 = sx(Math.min(xMax, hi));
          svg.appendChild(svgEl("line", { x1, y1: yMid, x2, y2: yMid, stroke: col, "stroke-width": 5, "stroke-linecap": "round" }));
          svg.appendChild(svgEl("line", { x1, y1: yMid - 9, x2: x1, y2: yMid + 9, stroke: col, "stroke-width": 2.4 }));
          svg.appendChild(svgEl("line", { x1: x2, y1: yMid - 9, x2: x2, y2: yMid + 9, stroke: col, "stroke-width": 2.4 }));
          svg.appendChild(svgEl("circle", { cx: sx(est), cy: yMid, r: 6, fill: "#3B5BDB", stroke: "#fff", "stroke-width": 2 }));

          const ciTxt = svgEl("text", { x: W / 2, y: 40, "text-anchor": "middle", fill: col, "font-size": 11.5, "font-weight": 700, "font-family": "ui-monospace, monospace" });
          ciTxt.textContent = `95% CI = [${lo.toFixed(2)}, ${hi.toFixed(2)}]`;
          svg.appendChild(ciTxt);

          vEst.textContent = est.toFixed(2);
          vSe.textContent = se.toFixed(2);
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${excludesZero ? "good" : "warn"}` }, [el("span", { className: "k", text: "0 是否落在区间内？" }), el("span", { className: "v", text: excludesZero ? "不在区间内" : "包含 0" })]));
          strip.appendChild(el("div", { className: `stat-pill ${excludesZero ? "good" : "warn"}` }, [el("span", { className: "k", text: "等价的假设检验结论" }), el("span", { className: "v", text: excludesZero ? "p < 0.05 (显著)" : "p ≥ 0.05 (不显著)" })]));
        }
        rEst.oninput = (e) => { est = +e.target.value; draw(); };
        rSe.oninput = (e) => { se = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 5 步 · 读懂 R 回归表",
      badgeTone: "amber",
      title: "把刚才学的拼在一起：逐格点亮真实 R 输出",
      body:
        "以下是 <strong>R 软件在真实 Cars93（93 辆车）数据上替你算出的</strong> <span class='term-pill'>summary(lm(...))</span> 表格（不用手算）。<strong>点击下面深色表格里任意带框的数字</strong>，把刚学过的概念一一对号入座！",
      mount({ stageHost, extraHost }) {
        const INFO = {
          int_est: { title: "(Intercept) Estimate = −1.399", desc: "截距估计值 β̂₀：当 Horsepower = 0 时预测车价为 −1.399（现实无意义，仅用于套公式）。" },
          hp_est: { title: "Horsepower Estimate = 0.145", desc: "斜率估计值 β̂₁：马力每增加 1 单位，汽车的平均预测价格增加 0.145 千美元。" },
          hp_se: { title: "Horsepower Std. Error = 0.013", desc: "斜率标准误 SE(β̂₁)：衡量换一批车抽样时斜率估计的波动幅度。越小估计越准。" },
          hp_t: { title: "Horsepower t value = 11.49", desc: "检验统计量 t = Estimate / Std. Error ≈ 0.145 / 0.013 = 11.49（高出 0 足足 11.49 个 SE）。" },
          hp_p: { title: "Horsepower Pr(>|t|) = <2e-16 ***", desc: "双侧 p 值（2×10⁻¹⁶ 远小于 0.05）→ 拒绝 H₀，关系高度显著。注意看斜率显著性只看这一行，不看截距行！" },
          rse: { title: "Residual standard error: 6.18 on 91 df", desc: "我们在 1.2 学过的 RSE = 6.18 千美元（典型预测误差）。自由度 df = n − 2 = 91，所以样本量 n = 93！" },
          r2: { title: "Multiple R-squared: 0.592", desc: "1.2 学过的 R² = 0.592：Horsepower 直线解释了车价总波动的 59.2%。" },
          fstat: { title: "F-statistic: 132.1 on 1 and 91 DF, p < 2.2e-16", desc: "整体模型 F 检验（Week 3 会展开讲）。在简单线性回归里只有一个 X，所以 F = t²（11.49² ≈ 132.1），p 值和斜率 p 值完全一致。" },
        };

        let activeKey = "hp_est";
        const rBox = el("div", { className: "r-output" });
        const detail = el("div", { className: "feedback-box ok", style: "margin-top:0;" });
        stageHost.appendChild(rBox);
        extraHost.appendChild(detail);

        function btn(key, label) {
          return `<button class="r-cell-btn ${activeKey === key ? "active" : ""}" data-k="${key}">${label}</button>`;
        }

        function renderTable() {
          rBox.innerHTML = `
            <div class="r-dim">Call: lm(formula = Price ~ Horsepower, data = Cars93)</div>
            <table>
              <thead><tr><th></th><th>Estimate</th><th>Std. Error</th><th>t value</th><th>Pr(&gt;|t|)</th></tr></thead>
              <tbody>
                <tr><td>(Intercept)</td><td>${btn("int_est", "-1.399")}</td><td>1.946</td><td>-0.72</td><td>0.474</td></tr>
                <tr><td>Horsepower</td><td>${btn("hp_est", "0.145")}</td><td>${btn("hp_se", "0.013")}</td><td>${btn("hp_t", "11.49")}</td><td>${btn("hp_p", "&lt;2e-16 ***")}</td></tr>
              </tbody>
            </table>
            <div style="margin-top:6px;">
              Residual standard error: ${btn("rse", "6.18 on 91 df")}<br/>
              Multiple R-squared: ${btn("r2", "0.592")}, Adjusted R-squared: 0.588<br/>
              F-statistic: ${btn("fstat", "132.1 on 1 and 91 DF, p &lt; 2.2e-16")}
            </div>
          `;
          rBox.querySelectorAll("[data-k]").forEach((b) => {
            b.addEventListener("click", () => { activeKey = b.getAttribute("data-k"); renderTable(); });
          });
          const cur = INFO[activeKey];
          detail.innerHTML = `<strong>${cur.title}</strong><br/>${cur.desc}`;
        }
        renderTable();
      },
    },
    {
      badge: "第 6 步 · CI 宽度与 SE",
      badgeTone: "teal",
      title: "置信区间宽度看什么？为什么 CI 比单看 p 值信息更强？",
      body:
        "① <strong>CI 宽度直接反映估计精度 (Precision / SE)</strong>：SE 越小，区间越窄、估计越精准。<br/>② <strong>为什么 CI 比单独 p 值更有用？</strong>p 值只回答「有没有关系（显不显著）」，而 95% CI 既能看出显不显著（看包不包含 0），还能同时告诉你<strong>方向、大小和精度</strong>！<br/>③ <strong>连锁反应：</strong>如果 SE 算错了，由它算出来的 <strong>t 值、p 值和 CI 都会跟着错</strong>（但斜率点估计本身不受影响）。",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            <div class="stat-pill good"><span class="k">SE 准确 & 较小</span><span class="v">CI 更窄（精度高）</span></div>
            <div class="stat-pill warn"><span class="k">SE 有偏/算错</span><span class="v">t、p、CI 全错</span></div>
          </div>
          <div class="formula-box" style="margin-top:10px;font-size:12.5px;">
            p 值 = 只判显著 &nbsp;|&nbsp; 95% CI = 显著性 + 方向 + 大小 + 精度
          </div>
        `;
      },
    },
    {
      badge: "第 7 步 · 过关小测",
      badgeTone: "amber",
      title: "考场真题风：SE 算错与置信区间宽度",
      body: "如果某个回归模型的<strong>标准误 (Standard Errors) 不准确</strong>，且我们观察到另一个模型的 95% CI 非常窄。以下哪项说法完全正确？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">t = Estimate / SE &nbsp;|&nbsp; 95% CI = Estimate ± t* · SE</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 标准误不准确会导致 <strong>p 值和 CI 不准确</strong>；95% CI 越窄说明估计的<strong>精度越高（SE 越小）</strong>，且 CI 能比单独 p 值提供更强的信息。",
              "B. 标准误不准确只会影响截距，不会影响 p 值。",
              "C. 95% CI 越宽，说明斜率估计越精准、越可靠。",
            ],
            correctIndex: 0,
            okText: "<strong>全部拿捏！</strong> 这三点都是课程原版 Quiz 1 与模拟卷的高频原题考点。",
            badText: "看一眼公式：t 值和 CI 都直接用到了 SE，所以 SE 错 → p 值和 CI 全错；而且 SE 越小区间越窄，代表精度越高！",
            onPass: unlock,
          })
        );
      },
    },
  ];

  return createStepPlayer({ container, steps, finishLabel: "完成 1.3，进入急诊室", onComplete });
}
