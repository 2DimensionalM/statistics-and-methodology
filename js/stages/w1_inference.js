// Stage 1.3: Statistical Inference (Sampling Variability, SE, t, p-value, 95% CI, R summary(lm), Precision & SE Cascade)
import { t, el, svgEl, makePlot, computeOLS, createStepPlayer, createQuizBlock  } from "../engine.js";

// Approximate two-tailed p-value for normal/large-df t (accurate enough for visual intuition)
function erf(x) {
  const sign = x >= 0 ? 1 : -1;
  x = Math.abs(x);
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const t = 1 / (1 + p * x);
  const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return sign * y;
}
function twoTailedP(tVal) {
  const z = Math.abs(tVal);
  return Math.max(0.0001, 1 - erf(z / Math.SQRT2));
}

export function mountW1Inference(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Why Test at All?", "第 1 步 · 为什么还要检验"),
      title: t("Even with zero true relationship, a sample slope still tilts", "就算总体根本没关系，抽一批样本也会歪出斜率"),
      body:
        t("We found a sample slope β̂₁, but how do we know it is not just sampling luck? Suppose X and Y have <strong>no linear relationship at all</strong> in the population (null hypothesis <span class='term-pill'>H₀: β₁ = 0</span>, the flat gray line). Tap “Draw new sample” below: every sample still produces a slightly tilted slope! How much those random slopes wobble around is the <strong>Standard Error</strong> <span class='term-pill teal'>SE</span>.", "前面我们算出了样本斜率 β̂₁，但怎么确定这不是纯属抽样碰巧？假设真实世界里，X 和 Y <strong>完全没有线性关系</strong>（零假设 <span class='term-pill'>H₀: β₁ = 0</span>，灰色虚线是平的）。点下面按钮「换一批样本」，你会发现每次算出的样本斜率都不完全是 0！这些随机斜率的波动幅度，就叫<strong>标准误</strong> <span class='term-pill teal'>Standard Error (SE)</span>。"),
      mount({ stageHost, extraHost }) {
        const xs = [1, 2, 3, 4, 5, 6, 7, 8];
        const slopes = [];
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 9],
          yDomain: [30, 90],
          xLabel: "X",
          yLabel: t("Y (true β₁ = 0)", "Y (真实总体 β₁ = 0)"),
        });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const btnSample = el("button", { className: "btn btn-primary btn-sm", text: t("Draw a new sample (H₀ true)", "换一批学生重新抽样 (H₀ 为真)"), style: "width:100%; margin-top:10px;" });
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
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(60), x2: sx(9), y2: sy(60),
            stroke: "#8C928C", "stroke-width": 1.8, "stroke-dasharray": "5 4",
          }));
          slopes.slice(0, -1).forEach((sl) => {
            const b0g = 60 - sl * 4.5;
            layer.appendChild(svgEl("line", {
              x1: sx(0), y1: sy(b0g), x2: sx(9), y2: sy(b0g + sl * 9),
              stroke: "#3B5BDB", "stroke-width": 1, opacity: 0.2,
            }));
          });
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(o.b0), x2: sx(9), y2: sy(o.b0 + o.b1 * 9),
            stroke: "#3B5BDB", "stroke-width": 2.6,
          }));
          pts.forEach((p) => {
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.5, fill: "#1F2421", opacity: 0.8 }));
          });

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [
            el("span", { className: "k", text: t("Sample slope β̂₁", "本次抽样斜率 β̂₁") }),
            el("span", { className: "v", text: (o.b1 >= 0 ? "+" : "") + o.b1.toFixed(2) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: t("Samples drawn (see fan)", "已抽样次数（看浅蓝扇面）") }),
            el("span", { className: "v", text: String(slopes.length) }),
          ]));
        }

        btnSample.onclick = drawSample;
        drawSample();
      },
    },
    {
      badge: t("Step 2 · Meet the t-Statistic", "第 2 步 · 认识 t 值"),
      badgeTone: "coral",
      title: t("Signal-to-noise t: how many SEs away from the null?", "信噪比 t 值：样本斜率离假设值有「几个 SE」？"),
      body:
        t("Since random samples always wobble a bit, how do we tell if our slope is far enough from the null value? Subtract the null value and divide by SE: <span class='term-pill'>t = (β̂₁ − β₁,₀) / SE(β̂₁)</span> (for testing no effect, β₁,₀ = 0, though the same formula tests any non-zero value). Drag the sliders: a larger slope or smaller SE makes <strong>|t| larger</strong>—meaning the signal rises well above random noise.", "既然随机抽样总会歪出一点斜率，那怎么判断手头算出来的斜率，到底算不算「离假设值足够远」？用它减去假设值、再除以标准误：<span class='term-pill'>t = (β̂₁ − β₁,₀) / SE(β̂₁)</span>（检验无关系时 β₁,₀ = 0，一般形式也能检验非零值）。拖动下面滑块感受：斜率越大、或 SE 越小，<strong>|t| 就越大</strong>，说明信号远盖过随机噪声。"),
      mount({ stageHost, extraHost }) {
        let est = 2.4;
        let se = 1.0;

        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 185" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const vEst = el("span", { className: "slider-val" });
        const vSe = el("span", { className: "slider-val" });
        const rEst = el("input", { type: "range", min: "-4.5", max: "4.5", step: "0.1", value: String(est) });
        const rSe = el("input", { type: "range", min: "0.4", max: "2.5", step: "0.1", value: String(se) });

        extraHost.appendChild(strip);
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Sample slope Estimate (β̂₁)", "样本斜率 Estimate (β̂₁)") }), vEst]), rEst]),
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Standard Error (SE)", "标准误 Std. Error (SE)") }), vSe]), rSe]),
          ])
        );

        function draw() {
          const tVal = est / se;
          svg.innerHTML = "";
          const W = 360, base = 150, padL = 24, padR = 24;
          const xMin = -4.5, xMax = 4.5;
          const sx = (z) => padL + ((z - xMin) / (xMax - xMin)) * (W - padL - padR);
          const pdf = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
          const sy = (d) => base - d * 285;

          svg.appendChild(svgEl("line", { x1: padL, y1: base, x2: W - padR, y2: base, stroke: "#BDB9AE", "stroke-width": 1.3 }));
          [-4, -2, 0, 2, 4].forEach((z) => {
            const px = sx(z);
            svg.appendChild(svgEl("line", { x1: px, y1: base, x2: px, y2: base + 5, stroke: "#BDB9AE" }));
            const tx = svgEl("text", { x: px, y: base + 17, "text-anchor": "middle", fill: "#8C928C", "font-size": 10, "font-family": "ui-monospace, monospace" });
            tx.textContent = String(z);
            svg.appendChild(tx);
          });

          let dCurve = "";
          for (let i = 0; i <= 120; i++) {
            const z = xMin + (i / 120) * (xMax - xMin);
            dCurve += (i === 0 ? "M" : "L") + sx(z).toFixed(1) + " " + sy(pdf(z)).toFixed(1) + " ";
          }
          svg.appendChild(svgEl("path", { d: dCurve, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.2 }));

          const tClamped = Math.max(xMin, Math.min(xMax, tVal));
          svg.appendChild(svgEl("line", {
            x1: sx(tClamped), y1: 24, x2: sx(tClamped), y2: base,
            stroke: "#E8590C", "stroke-width": 2.4, "stroke-dasharray": "4 3",
          }));
          const tag = svgEl("text", {
            x: Math.max(64, Math.min(W - 64, sx(tClamped))), y: 17,
            "text-anchor": "middle", fill: "#E8590C",
            "font-size": 11.5, "font-weight": 700, "font-family": "ui-monospace, monospace",
          });
          tag.textContent = `t = ${tVal.toFixed(2)}`;
          svg.appendChild(tag);

          vEst.textContent = est.toFixed(1);
          vSe.textContent = se.toFixed(1);

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "t = β̂₁ / SE" }), el("span", { className: "v", text: tVal.toFixed(2) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: t("Meaning", "含义") }), el("span", { className: "v", text: t(`${Math.abs(tVal).toFixed(1)} SEs from 0`, `离 0 有 ${Math.abs(tVal).toFixed(1)} 个 SE`) })]));
        }

        rEst.oninput = (e) => { est = +e.target.value; draw(); };
        rSe.oninput = (e) => { se = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 3 · Two-Tailed p-Value", "第 3 步 · 认识双侧 p 值"),
      badgeTone: "coral",
      title: t("What a two-tailed p-value really means (never P(H₀ is true))", "双侧 p 值的真实含义（绝不是「H₀ 为真的概率」）"),
      body:
        t("Once we have t, we can find the probability of seeing a result at least this extreme by pure chance if H₀ is true—shown as the shaded two-tail area <span class='term-pill coral'>p-value</span>. Drag the sliders to watch the tails shrink or grow.<br/><strong>Golden rule:</strong> p is <strong>the probability of data at least this extreme assuming H₀ is true</strong>, NEVER the probability that H₀ is true! Usually we reject H₀ when p &lt; 0.05.", "有了信噪比 t 值，接下来就能算出「如果 H₀ 为真，单凭随机抽样出现至少这么极端结果的概率」——也就是图上两侧涂色的面积 <span class='term-pill coral'>p-value</span>。拖动滑块看涂色面积如何随 t 变化。<br/><strong>核心铁律：</strong>p 值是<strong>「假设 H₀ 为真，出现至少这么极端结果的概率」</strong>，绝不是「H₀ 为真的概率」！通常 p &lt; 0.05 时拒绝 H₀。"),
      mount({ stageHost, extraHost }) {
        let est = 2.4;
        let se = 1.0;

        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 190" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip" });
        const vEst = el("span", { className: "slider-val" });
        const vSe = el("span", { className: "slider-val" });
        const rEst = el("input", { type: "range", min: "-4.5", max: "4.5", step: "0.1", value: String(est) });
        const rSe = el("input", { type: "range", min: "0.4", max: "2.5", step: "0.1", value: String(se) });

        extraHost.appendChild(strip);
        extraHost.appendChild(
          el("div", { className: "controls-box" }, [
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Sample slope Estimate (β̂₁)", "样本斜率 Estimate (β̂₁)") }), vEst]), rEst]),
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Standard Error (SE)", "标准误 Std. Error (SE)") }), vSe]), rSe]),
          ])
        );

        function draw() {
          const tVal = est / se;
          const absT = Math.abs(tVal);
          const pVal = twoTailedP(tVal);
          const sig = pVal < 0.05;

          svg.innerHTML = "";
          const W = 360, base = 155, padL = 24, padR = 24;
          const xMin = -4.5, xMax = 4.5;
          const sx = (z) => padL + ((z - xMin) / (xMax - xMin)) * (W - padL - padR);
          const pdf = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
          const sy = (d) => base - d * 295;

          svg.appendChild(svgEl("line", { x1: padL, y1: base, x2: W - padR, y2: base, stroke: "#BDB9AE", "stroke-width": 1.3 }));
          [-4, -2, 0, 2, 4].forEach((z) => {
            const px = sx(z);
            svg.appendChild(svgEl("line", { x1: px, y1: base, x2: px, y2: base + 5, stroke: "#BDB9AE" }));
            const tx = svgEl("text", { x: px, y: base + 17, "text-anchor": "middle", fill: "#8C928C", "font-size": 10, "font-family": "ui-monospace, monospace" });
            tx.textContent = String(z);
            svg.appendChild(tx);
          });

          let dCurve = "";
          for (let i = 0; i <= 120; i++) {
            const z = xMin + (i / 120) * (xMax - xMin);
            dCurve += (i === 0 ? "M" : "L") + sx(z).toFixed(1) + " " + sy(pdf(z)).toFixed(1) + " ";
          }

          const clampT = Math.min(4.45, absT);
          function tailPath(from, to) {
            let d = `M ${sx(from).toFixed(1)} ${base} `;
            for (let i = 0; i <= 40; i++) {
              const z = from + (i / 40) * (to - from);
              d += `L ${sx(z).toFixed(1)} ${sy(pdf(z)).toFixed(1)} `;
            }
            d += `L ${sx(to).toFixed(1)} ${base} Z`;
            return d;
          }
          const tailColor = sig ? "rgba(12,166,120,0.34)" : "rgba(232,89,12,0.30)";
          svg.appendChild(svgEl("path", { d: tailPath(xMin, -clampT), fill: tailColor }));
          svg.appendChild(svgEl("path", { d: tailPath(clampT, xMax), fill: tailColor }));
          svg.appendChild(svgEl("path", { d: dCurve, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.2 }));

          const tClamped = Math.max(xMin, Math.min(xMax, tVal));
          svg.appendChild(svgEl("line", {
            x1: sx(tClamped), y1: 22, x2: sx(tClamped), y2: base,
            stroke: sig ? "#0CA678" : "#E8590C", "stroke-width": 2, "stroke-dasharray": "4 3",
          }));
          const tag = svgEl("text", {
            x: Math.max(60, Math.min(W - 60, sx(tClamped))), y: 16,
            "text-anchor": "middle", fill: sig ? "#0CA678" : "#E8590C",
            "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace",
          });
          tag.textContent = `t = ${tVal.toFixed(2)}`;
          svg.appendChild(tag);

          vEst.textContent = est.toFixed(1);
          vSe.textContent = se.toFixed(1);

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "t = β̂₁ / SE" }), el("span", { className: "v", text: tVal.toFixed(2) })]));
          strip.appendChild(el("div", { className: `stat-pill ${sig ? "good" : "warn"}` }, [el("span", { className: "k", text: t("Two-tailed p-value", "双侧 p-value") }), el("span", { className: "v", text: pVal < 0.001 ? "< 0.001" : pVal.toFixed(3) })]));
          strip.appendChild(el("div", { className: `stat-pill ${sig ? "good" : "warn"}` }, [el("span", { className: "k", text: t("Decision (α = 0.05)", "α = 0.05 结论") }), el("span", { className: "v", text: sig ? t("Reject H₀", "拒绝 H₀") : t("Fail to reject H₀", "不拒绝 H₀") })]));
        }

        rEst.oninput = (e) => { est = +e.target.value; draw(); };
        rSe.oninput = (e) => { se = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 4 · 95% Confidence Interval", "第 4 步 · 95% 置信区间"),
      badgeTone: "teal",
      title: t("The golden link between a 95% CI and p-value", "95% CI 与 p 值的黄金等价关系"),
      body:
        t("Beyond asking whether the slope is 0, we want a plausible range for it: <span class='term-pill teal'>95% CI = β̂₁ ± t* · SE(β̂₁)</span> (with t* ≈ 1.99 in large samples). Drag the sliders and watch the dashed red line at <strong>0</strong>: whenever <strong>0 lies outside the 95% CI</strong>, that is equivalent to two-tailed <strong>p &lt; 0.05 (reject H₀)</strong>!<br/>Note: 95% is the <strong>long-run coverage rate</strong> of the method across repeated samples.", "除了用 p 值问「斜率是不是 0」，我们更想知道它大概落在多大范围内：<span class='term-pill teal'>95% CI = β̂₁ ± t* · SE(β̂₁)</span>（大样本时 t* ≈ 1.99）。拖动滑块观察红色虚线 <strong>0</strong>：只要 <strong>0 落在 95% CI 之外</strong>，就等价于双侧检验 <strong>p &lt; 0.05（拒绝 H₀）</strong>！<br/>注：95% 指的是<strong>重复抽样构造区间的方法长期覆盖率</strong>。"),
      mount({ stageHost, extraHost }) {
        let est = 1.6;
        let se = 0.65;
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
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("Sample slope Estimate (β̂₁)", "样本斜率 Estimate (β̂₁)") }), vEst]), rEst]),
            el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: t("SE (larger SE → wider CI)", "标准误 SE（越大区间越宽）") }), vSe]), rSe]),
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
          strip.appendChild(el("div", { className: `stat-pill ${excludesZero ? "good" : "warn"}` }, [
            el("span", { className: "k", text: t("Does CI include 0?", "0 是否落在区间内？") }),
            el("span", { className: "v", text: excludesZero ? t("Excludes 0", "不在区间内") : t("Includes 0", "包含 0") }),
          ]));
          strip.appendChild(el("div", { className: `stat-pill ${excludesZero ? "good" : "warn"}` }, [
            el("span", { className: "k", text: t("Equivalent test decision", "等价的假设检验结论") }),
            el("span", { className: "v", text: excludesZero ? t("p < 0.05 (significant)", "p < 0.05 (显著)") : t("p ≥ 0.05 (not sig.)", "p ≥ 0.05 (不显著)") }),
          ]));
        }

        rEst.oninput = (e) => { est = +e.target.value; draw(); };
        rSe.oninput = (e) => { se = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 5 · Reading R Output", "第 5 步 · 读懂 R 回归表"),
      badgeTone: "amber",
      title: t("Put it all together: tap every key number in R summary(lm)", "把刚才学的拼在一起：逐格点亮真实 R 输出"),
      body:
        t("In practice, R puts all these pieces into one <span class='term-pill'>summary(lm(...))</span> table. Below is real R output on <strong>Cars93</strong>—<strong>tap any highlighted number</strong> to see what it means and how it relates to its neighbors.", "实际分析里，软件会把上面这些数汇总成一张 <span class='term-pill'>summary(lm(...))</span> 表格。下面是 R 在真实 <strong>Cars93</strong> 数据上的输出——<strong>点击深色表格里任意带框的数字</strong>，看清它代表什么、由旁边哪两个数算出来。"),
      mount({ stageHost, extraHost }) {
        const INFO = {
          int_est: {
            title: "(Intercept) Estimate = −1.399",
            desc: t("Intercept β̂₀: predicted price at Horsepower = 0 is −$1,399 (no practical meaning, used only when plugging into the equation).", "截距估计值 β̂₀：当 Horsepower = 0 时预测车价为 −1.399 千美元（现实无意义，仅用于套公式算预测值 ŷ）。"),
          },
          hp_est: {
            title: "Horsepower Estimate = 0.145",
            desc: t("Slope β̂₁: each additional unit of horsepower is associated with a $145 (0.145 thousand) increase in average predicted price.", "斜率估计值 β̂₁：马力每增加 1 单位，汽车的平均预测价格增加 0.145 千美元（约 145 美元）。"),
          },
          hp_se: {
            title: "Horsepower Std. Error = 0.013",
            desc: t("Slope SE(β̂₁): typical sampling wobble of the estimated slope across samples. Smaller SE means higher precision and a narrower 95% CI.", "斜率标准误 SE(β̂₁)：衡量换一批车抽样时，斜率估计值大概会上下波动多少。它越小，估计越精准，95% CI 越窄。"),
          },
          hp_t: {
            title: "Horsepower t value = 11.49",
            desc: t("Test statistic t = Estimate / Std. Error ≈ 0.145 / 0.013 = 11.49—over 11 SEs above 0!", "检验统计量 t = Estimate / Std. Error ≈ 0.145 / 0.013 = 11.49。说明样本斜率高出零假设 0 足足 11.49 个标准误！"),
          },
          hp_p: {
            title: "Horsepower Pr(>|t|) = <2e-16 ***",
            desc: t("Two-tailed p-value (< 2×10⁻¹⁶, far below 0.05). Under H₀: β₁ = 0, a slope this extreme is virtually impossible by chance → reject H₀.", "双侧 p 值（2e-16 即 2×10⁻¹⁶，远小于 0.05）。说明在 H₀: β₁ = 0 成立下，几乎不可能靠运气抽到这么大的斜率 → 拒绝 H₀，关系高度显著。"),
          },
          rse: {
            title: "Residual standard error: 6.18 on 91 df",
            desc: t("Residual standard error sₑ = 6.18 ($6,180, same units as Y): typical prediction miss. Since df = n − 2 = 91, sample size is n = 93.", "残差标准误 sₑ = 6.18（单位与 Y 相同，即千美元），代表典型预测误差大小。自由度 df = n − 2 = 91，说明样本量 n = 93！"),
          },
          r2: {
            title: "Multiple R-squared: 0.592",
            desc: t("R² = 0.592: Horsepower explains 59.2% of total variance in Price. In SLR, R² also equals r² (squared correlation).", "R² = 0.592：Horsepower 这一条直线解释了汽车价格总方差的 59.2%。在简单线性回归中，R² 也是 r²（相关系数的平方）。"),
          },
          fstat: {
            title: "F-statistic: 132.1 on 1 and 91 DF, p < 2.2e-16",
            desc: t("Overall model F-test. In <strong>SLR</strong> with one predictor, F = t² (11.49² ≈ 132.1) and its p-value matches the slope's p-value exactly.", "整体模型 F 检验。在<strong>简单线性回归</strong>里只有一个预测变量，所以 F = t²（11.49² ≈ 132.1），p 值和斜率的 p 值完全一致！"),
          },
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
              <thead>
                <tr><th></th><th>Estimate</th><th>Std. Error</th><th>t value</th><th>Pr(&gt;|t|)</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>(Intercept)</td>
                  <td>${btn("int_est", "-1.399")}</td>
                  <td>1.946</td>
                  <td>-0.72</td>
                  <td>0.474</td>
                </tr>
                <tr>
                  <td>Horsepower</td>
                  <td>${btn("hp_est", "0.145")}</td>
                  <td>${btn("hp_se", "0.013")}</td>
                  <td>${btn("hp_t", "11.49")}</td>
                  <td>${btn("hp_p", "&lt;2e-16 ***")}</td>
                </tr>
              </tbody>
            </table>
            <div style="margin-top:6px;">
              Residual standard error: ${btn("rse", "6.18 on 91 df")}<br/>
              Multiple R-squared: ${btn("r2", "0.592")}, Adjusted R-squared: 0.588<br/>
              F-statistic: ${btn("fstat", "132.1 on 1 and 91 DF, p &lt; 2.2e-16")}
            </div>
          `;
          rBox.querySelectorAll("[data-k]").forEach((b) => {
            b.addEventListener("click", () => {
              activeKey = b.getAttribute("data-k");
              renderTable();
            });
          });
          const cur = INFO[activeKey];
          detail.innerHTML = `<strong>${cur.title}</strong><br/>${cur.desc}`;
        }
        renderTable();
      },
    },
    {
      badge: t("Step 6 · CI Width & Precision", "第 6 步 · CI 宽度与精度"),
      badgeTone: "teal",
      title: t("Narrower CI means higher precision — why CI beats p alone", "置信区间越窄越精准：为什么 CI 比单看 p 值更有用？"),
      body:
        t("Using Estimate and SE from the R table gives both a p-value and a 95% CI. What does the interval's width tell you? Because <strong>CI width depends directly on SE</strong>, a narrower CI means <strong>higher precision</strong>. And while p only tells you whether a result is significant, a 95% CI gives <strong>significance, direction, size, and precision</strong> all at once!", "刚才我们看到，用 R 表里的 Estimate 和 SE 既能算 p 值，也能算 95% CI。那区间宽一点、窄一点说明什么？因为 <strong>CI 宽度直接取决于 SE</strong>，所以区间越窄，说明<strong>估计精度 (Precision) 越高</strong>。而且 p 值只回答「有没有显著关系」，95% CI 却能一口气告诉你<strong>显著性、方向、大小和精度</strong>四件事！"),
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 150" });
        // Axis
        svg.appendChild(svgEl("line", { x1: 30, y1: 120, x2: 330, y2: 120, stroke: "#BDB9AE", "stroke-width": 1.3 }));
        svg.appendChild(svgEl("line", { x1: 90, y1: 18, x2: 90, y2: 120, stroke: "#E03131", "stroke-width": 1.6, "stroke-dasharray": "4 3" }));
        const zLbl = svgEl("text", { x: 90, y: 14, "text-anchor": "middle", fill: "#E03131", "font-size": 10.5, "font-weight": 700 });
        zLbl.textContent = "0";
        svg.appendChild(zLbl);

        // Narrow CI (top)
        svg.appendChild(svgEl("line", { x1: 175, y1: 45, x2: 225, y2: 45, stroke: "#0CA678", "stroke-width": 5, "stroke-linecap": "round" }));
        svg.appendChild(svgEl("circle", { cx: 200, cy: 45, r: 5.5, fill: "#3B5BDB", stroke: "#fff", "stroke-width": 1.8 }));
        const t1 = svgEl("text", { x: 200, y: 31, "text-anchor": "middle", fill: "#0CA678", "font-size": 11, "font-weight": 700 });
        t1.textContent = t("Narrow 95% CI: small SE → high precision", "窄 95% CI：SE 小 → 估计很精准");
        svg.appendChild(t1);

        // Wide CI (bottom)
        svg.appendChild(svgEl("line", { x1: 115, y1: 92, x2: 285, y2: 92, stroke: "#E8590C", "stroke-width": 5, "stroke-linecap": "round" }));
        svg.appendChild(svgEl("circle", { cx: 200, cy: 92, r: 5.5, fill: "#3B5BDB", stroke: "#fff", "stroke-width": 1.8 }));
        const t2 = svgEl("text", { x: 200, y: 78, "text-anchor": "middle", fill: "#E8590C", "font-size": 11, "font-weight": 700 });
        t2.textContent = t("Wide 95% CI: large SE → high uncertainty", "宽 95% CI：SE 大 → 不确定性大");
        svg.appendChild(t2);

        stageHost.appendChild(svg);
        extraHost.innerHTML = `<p style="margin:6px 0 0;font-size:13px;color:#5F6660;line-height:1.6;">${t("Both intervals exclude 0 (both significant), yet the top one is far more precise—that is why a 95% CI is more informative than a p-value alone.", "所以两条区间虽然都排除了 0（都显著），但上面那条明显更靠谱——这就是 95% CI 比单个 p 值信息更强的原因。")}</p>`;
      },
    },
    {
      badge: t("Step 7 · When SE Goes Wrong", "第 7 步 · SE 算错的连锁反应"),
      badgeTone: "coral",
      title: t("If SE is biased, which numbers break downstream?", "如果标准误 SE 算不准，后面哪些指标会跟着全错？"),
      body:
        t("Look back at the three formulas in this section: <strong>t</strong> divides by SE, <strong>p</strong> comes from t, and the <strong>95% CI</strong> multiplies by SE. So if a violated assumption makes <strong>SE inaccurate</strong>, then <strong>t, p, and the 95% CI all become unreliable</strong>—while the slope point estimate β̂₁ itself does not use SE and stays unaffected.", "回头看看这一节学过的三个公式：<strong>t 值</strong>要除以 SE，<strong>p 值</strong>从 t 值查出来，<strong>95% CI</strong> 也要乘以 SE。所以一旦某个模型的假设出问题导致<strong>标准误 SE 有偏或不准确</strong>，由它算出来的 <strong>t 值、p 值和 95% CI 会全军覆没</strong>——但斜率点估计 β̂₁ 本身的计算没用到 SE，所以点估计不受影响。"),
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 155" });
        // Chain of wrong SE
        const nodes = [
          { x: 14, w: 72, t: t("Wrong SE", "SE 算错"), sub: t("Source", "源头"), col: "#E03131" },
          { x: 102, w: 72, t: t("Wrong t", "t 值错"), sub: "β̂₁ / SE", col: "#E8590C" },
          { x: 190, w: 72, t: t("Wrong p", "p 值错"), sub: t("From t", "由 t 决定"), col: "#E8590C" },
          { x: 278, w: 70, t: t("Wrong CI", "CI 错"), sub: "β̂₁ ± t*·SE", col: "#E8590C" },
        ];
        nodes.forEach((n, i) => {
          svg.appendChild(svgEl("rect", { x: n.x, y: 20, width: n.w, height: 64, rx: 8, fill: "#FFF5F5", stroke: n.col, "stroke-width": 1.8 }));
          const tx = svgEl("text", { x: n.x + n.w / 2, y: 46, "text-anchor": "middle", fill: n.col, "font-size": 12, "font-weight": 700 });
          tx.textContent = n.t;
          const sx = svgEl("text", { x: n.x + n.w / 2, y: 68, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
          sx.textContent = n.sub;
          svg.appendChild(tx); svg.appendChild(sx);
          if (i < 3) {
            const ar = svgEl("text", { x: n.x + n.w + 8, y: 54, "text-anchor": "middle", fill: "#E03131", "font-size": 14, "font-weight": 700 });
            ar.textContent = "→";
            svg.appendChild(ar);
          }
        });
        // Safe box below
        svg.appendChild(svgEl("rect", { x: 40, y: 104, width: 280, height: 36, rx: 8, fill: "#EBFBEE", stroke: "#0CA678", "stroke-width": 1.6 }));
        const okT = svgEl("text", { x: 180, y: 126, "text-anchor": "middle", fill: "#087F5B", "font-size": 11.5, "font-weight": 700 });
        okT.textContent = t("Point estimate β̂₁ does not use SE → unaffected", "斜率点估计 β̂₁ 本身不依赖 SE → 不受 SE 误差影响");
        svg.appendChild(okT);
        stageHost.appendChild(svg);
        extraHost.innerHTML = `<p style="margin:6px 0 0;font-size:13px;color:#5F6660;line-height:1.6;">${t("Keep this chain in mind: in Chapter 6, when we use robust standard errors for heteroscedasticity, you will immediately see why only SE, t, and p change.", "记住这条连锁反应，后面第 6 章讲异方差和稳健标准误时，你会立刻明白为什么只改 SE、t、p 这三列。")}</p>`;
      },
    },
    {
      badge: t("Step 8 · Quick Check", "第 8 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick check: biased SE and CI width", "检查一下：SE 算错与置信区间宽度"),
      body:
        t("Suppose one regression model has <strong>inaccurate standard errors</strong>, while another model has a very narrow 95% CI. Which statement is completely correct?", "如果某个回归模型的<strong>标准误 (Standard Errors) 不准确</strong>，且我们在另一个模型里看到它的 95% CI 非常窄。以下哪项说法完全正确？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">t = Estimate / SE &nbsp;|&nbsp; 95% CI = Estimate ± t* · SE</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Inaccurate SEs make <strong>p-values and CIs inaccurate</strong>; a narrower 95% CI signals <strong>higher precision (smaller SE)</strong> and gives more information than a p-value alone.", "A. 标准误不准确会导致 <strong>p 值和 CI 不准确</strong>；95% CI 越窄说明估计的<strong>精度越高（SE 越小）</strong>，且 CI 能比单独 p 值提供更强的信息。"),
              t("B. Inaccurate SEs only affect the intercept, not p-values.", "B. 标准误不准确只会影响截距，不会影响 p 值。"),
              t("C. A wider 95% CI means the slope estimate is more precise and reliable.", "C. 95% CI 越宽，说明斜率估计越精准、越可靠。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Nailed it!</strong> Remember both: wrong SE → wrong t, p, and CI; smaller SE → narrower 95% CI → higher precision.", "<strong>全部拿捏！</strong> 记住这两条：SE 错 → t、p、CI 全错；SE 越小 → 95% CI 越窄 → 估计精度越高。"),
            badText: t("Check the formulas: both t and CI use SE directly, so wrong SE breaks p and CI; and smaller SE means a narrower, more precise CI!", "看一眼公式：t 值和 CI 都直接用到了 SE，所以 SE 错 → p 值和 CI 全错；而且 SE 越小区间越窄，代表精度越高！"),
            onPass: unlock,
          })
        );
      },
    },
  ];

  return createStepPlayer({
    container,
    steps,
    finishLabel: t("Finish 1.3 & go to Error Clinic", "完成 1.3，进入错题诊所"),
    onComplete,
  });
}
