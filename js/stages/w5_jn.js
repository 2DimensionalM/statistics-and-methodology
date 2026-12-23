// Stage 5.2: Simple Slopes, Interactive Johnson-Neyman Plot, Boundary vs Zero Point & Continuous-Only Rule
import { el, svgEl, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW5Jn(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · 模拟卷真图直击",
      badgeTone: "teal",
      title: "看透 Johnson-Neyman 图：找出「显著区」的精确边界",
      body:
        "Simple Slopes 只挑几个特定 Z 值看斜率是否显著。<strong>Johnson-Neyman (J-N) 图</strong>直接反过来：横轴是<strong>调节变量 Z</strong>，纵轴是 <strong>X 的简单斜率 f(Z) = b₁ + b₃Z</strong> 及它的 95% 置信带！<br/>拖动滑块移动 Z：<strong>只要整个 95% 置信带都在 0 线之上（或之下），X 的斜率在该 Z 处就显著！</strong>",
      mount({ stageHost, extraHost }) {
        let z = 0.5;
        const slopeFn = (zv) => 0.4 + 0.5 * zv;
        const seFn = (zv) => Math.sqrt(0.06 + 0.03 * zv * zv);
        const tStar = 1.98;
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 190" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip" });
        const vZ = el("span", { className: "slider-val" });
        const rng = el("input", { type: "range", min: "-3", max: "3", step: "0.1", value: String(z) });
        extraHost.appendChild(strip);
        extraHost.appendChild(el("div", { className: "controls-box" }, [el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "滑动调节变量 Z 探查显著性" }), vZ]), rng])]));

        function draw() {
          svg.innerHTML = "";
          const W = 360, H = 190, pL = 38, pR = 16, pT = 18, pB = 30;
          const sx = (zv) => pL + ((zv + 3) / 6) * (W - pL - pR);
          const sy = (sv) => H - pB - ((sv + 2.2) / 4.8) * (H - pT - pB);

          svg.appendChild(svgEl("rect", { x: sx(0.16), y: pT, width: sx(3) - sx(0.16), height: H - pT - pB, fill: "rgba(12,166,120,0.12)" }));
          svg.appendChild(svgEl("rect", { x: sx(-3), y: pT, width: sx(-2.25) - sx(-3), height: H - pT - pB, fill: "rgba(12,166,120,0.12)" }));
          svg.appendChild(svgEl("line", { x1: pL, y1: H - pB, x2: W - pR, y2: H - pB, stroke: "#BDB9AE" }));
          svg.appendChild(svgEl("line", { x1: pL, y1: pT, x2: pL, y2: H - pB, stroke: "#BDB9AE" }));
          svg.appendChild(svgEl("line", { x1: pL, y1: sy(0), x2: W - pR, y2: sy(0), stroke: "#E03131", "stroke-width": 1.6, "stroke-dasharray": "4 3" }));
          [0.16, -2.25].forEach((jb) => svg.appendChild(svgEl("line", { x1: sx(jb), y1: pT, x2: sx(jb), y2: H - pB, stroke: "#0CA678", "stroke-width": 1.3, "stroke-dasharray": "3 3" })));

          let top = "", bot = "", mid = "";
          for (let i = 0; i <= 40; i++) {
            const zv = -3 + (i / 40) * 6, m = slopeFn(zv), h = tStar * seFn(zv);
            top += (i === 0 ? "M" : "L") + sx(zv).toFixed(1) + " " + sy(m + h).toFixed(1) + " ";
            bot = "L" + sx(zv).toFixed(1) + " " + sy(m - h).toFixed(1) + " " + bot;
            mid += (i === 0 ? "M" : "L") + sx(zv).toFixed(1) + " " + sy(m).toFixed(1) + " ";
          }
          svg.appendChild(svgEl("path", { d: top + bot + "Z", fill: "rgba(59,91,219,0.20)", stroke: "#3B5BDB", "stroke-width": 1 }));
          svg.appendChild(svgEl("path", { d: mid, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.3 }));

          const m = slopeFn(z), h = tStar * seFn(z), lo = m - h, hi = m + h;
          const sig = lo > 0 || hi < 0;
          const col = sig ? "#0CA678" : "#E8590C";
          svg.appendChild(svgEl("line", { x1: sx(z), y1: sy(hi), x2: sx(z), y2: sy(lo), stroke: col, "stroke-width": 4, "stroke-linecap": "round" }));
          svg.appendChild(svgEl("circle", { cx: sx(z), cy: sy(m), r: 5, fill: "#1F2421", stroke: "#fff", "stroke-width": 1.5 }));

          const xl = svgEl("text", { x: W / 2, y: H - 6, "text-anchor": "middle", fill: "#5F6660", "font-size": 10.5 });
          xl.textContent = "连续调节变量 Z（绿底 = 简单斜率显著区）";
          svg.appendChild(xl);

          vZ.textContent = `Z = ${z.toFixed(1)}`;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "简单斜率 f(Z)" }), el("span", { className: "v", text: m.toFixed(2) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: "95% 置信带" }), el("span", { className: "v", text: `[${lo.toFixed(2)}, ${hi.toFixed(2)}]` })]));
          strip.appendChild(el("div", { className: `stat-pill ${sig ? "good" : "warn"}` }, [el("span", { className: "k", text: "该 Z 处是否显著" }), el("span", { className: "v", text: sig ? "显著 (不含0)" : "不显著 (含0)" })]));
        }
        rng.oninput = (e) => { z = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 2 步 · 边界 vs 零点",
      badgeTone: "coral",
      title: "分清「显著性边界」与「效应零点」",
      body:
        "刚才拖动滑块时你会发现：有些 Z 下斜率明明不是 0，却显示「不显著」——为什么？第 1 步图的简单斜率公式是 <code>f(Z) = 0.40 + 0.50·Z</code>：令它等于 0 算出<strong>效应零点 Z = −0.80</strong>；而<strong>显著性边界</strong>是 95% 置信带边缘碰 0 的点（<code>Z = 0.16</code> 与 <code>−2.25</code>）。当 <code>Z = 0</code> 时 <code>f(0) = +0.40</code>，但 <code>SE = √0.06 ≈ 0.245</code> → <code>95% CI = [−0.09, +0.89]</code> 仍跨过 0，所以不显著！",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            <div class="stat-pill highlight"><span class="k">效应零点 (f(Z)=0)</span><span class="v">斜率点估计 = 0</span></div>
            <div class="stat-pill good"><span class="k">J-N 显著性边界</span><span class="v">95% CI 边缘碰 0</span></div>
          </div>
        `;
      },
    },
    {
      badge: "第 3 步 · 适用前提",
      badgeTone: "teal",
      title: "J-N 只能用于「连续」调节变量！",
      body:
        "Quiz 5 高频易错点：因为 J-N 图要在一条连续数轴上找精确的临界边界值，所以<strong>只有当调节变量 Z 是连续变量时才能用 J-N</strong>！如果 Z 是分类变量（比如性别、地区），只能用 <strong>Simple Slopes</strong> 逐组报告斜率。",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            <div class="stat-pill good"><span class="k">连续调节变量 Z</span><span class="v">Simple Slopes + J-N</span></div>
            <div class="stat-pill warn"><span class="k">分类调节变量 Z</span><span class="v">只用 Simple Slopes</span></div>
          </div>
        `;
      },
    },
    {
      badge: "第 4 步 · 过关小测",
      badgeTone: "amber",
      title: "考场真题风：J-N 不显著区与效应零点",
      body:
        "在上面 J-N 图中，不显著区是 <strong>Z ∈ [−2.25, 0.16]</strong>，效应零点是 <strong>Z = −0.80</strong>。当 <code>Z = 0.0</code> 时，下面哪句正确？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">Z = 0.0 时：f(0) = +0.40，95% CI = [−0.09, +0.89]</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 因为 Z = 0.0 在不显著区内，所以此时简单斜率的点估计一定等于 0。",
              "B. 此时简单斜率估计值是 +0.40（不为 0），但因为 <strong>95% 置信带包含了 0</strong>，所以在 α = 0.05 下统计上<strong>不显著</strong>。",
              "C. 只要简单斜率大于 0，在 J-N 图上就一定显著。",
            ],
            correctIndex: 1,
            okText: "<strong>精准避坑！</strong> 显著性边界看置信带边缘，效应零点看中间斜率线，清清楚楚！",
            badText: "回顾第 2 步：点估计不为 0 不代表显著，必须整个 95% 置信带都离开 0 才算显著！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 5.2，看分类调节与多项式", onComplete });
}
