// Stage 5.3: Categorical Moderation (G-1 interaction terms) & Polynomial Regression (local slope at X_c=0)
import { el, svgEl, makePlot, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW5CatPoly(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · 分类调节 vs 加法模型",
      title: "两组的直线平行吗？G 组分类调节加 G − 1 个交互项！",
      body:
        "当调节变量是分类变量时：<strong>加法模型</strong>强迫各组直线<strong>平行（同斜率）</strong>；加上交互项后各组拥有<strong>专属斜率</strong>！<br/><em>考场填空考点：</em>如果分类调节变量有 <strong>G 个水平</strong>（如 Stress 有低/中/高 3 组），Dummy 有 <strong>G − 1 = 2</strong> 列，所以交互项也有 <strong>G − 1 = 2 个</strong>（检验整体调节显著性要拿掉整组跑 <code>anova()</code>）。",
      mount({ stageHost, extraHost }) {
        let hasInt = true;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn active", text: "有交互项（不同斜率）" });
        const b2 = el("button", { className: "toggle-btn", text: "加法模型（强制平行）" });
        toggle.appendChild(b1); toggle.appendChild(b2);
        extraHost.appendChild(toggle);

        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 10], yDomain: [10, 60], xLabel: "生活满意感 (X)", yLabel: "抑郁得分 (Y)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(52), x2: sx(10), y2: sy(20), stroke: "#3B5BDB", "stroke-width": 2.5 }));
          const y1a = hasInt ? 42 : 46, y1b = hasInt ? 30 : 14;
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(y1a), x2: sx(10), y2: sy(y1b), stroke: "#E8590C", "stroke-width": 2.5 }));
          const t0 = svgEl("text", { x: sx(0.5), y: sy(55), fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 }); t0.textContent = "参考组 D=0（斜率 = b₁）";
          const t1 = svgEl("text", { x: sx(0.5), y: sy(y1a - 4), fill: "#E8590C", "font-size": 10.5, "font-weight": 700 }); t1.textContent = hasInt ? "比较组 D=1（斜率 = b₁ + b₃）" : "比较组 D=1（同斜率 = b₁）";
          layer.appendChild(t0); layer.appendChild(t1);
        }
        b1.onclick = () => { hasInt = true; b1.classList.add("active"); b2.classList.remove("active"); draw(); };
        b2.onclick = () => { hasInt = false; b2.classList.add("active"); b1.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: "第 2 步 · 多项式回归",
      badgeTone: "teal",
      title: "多项式回归 X²：局部斜率随 X 变化，b₁ 是 X_c = 0 处的切线！",
      body:
        "在 <code>ŷ = b₀ + b₁X_c + b₂X_c²</code> 里，<code>X_c² = X_c·X_c</code> 是变量跟自己做交互！拖动 b₂ 观察弯曲方向（<strong>b₂ &gt; 0 开口向上 U 型；b₂ &lt; 0 开口向下倒 U 型</strong>）。<br/>因为切线斜率 <code>dŷ/dX_c = b₁ + 2b₂·X_c</code> 处处在变，所以一次项系数 <strong>b₁ 仅仅代表 X_c = 0（即 X 在样本均值处）的瞬时切线斜率</strong>！",
      mount({ stageHost, extraHost }) {
        let b2 = -0.4;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const vB2 = el("span", { className: "slider-val" });
        const rng = el("input", { type: "range", min: "-1.2", max: "1.2", step: "0.1", value: String(b2) });
        extraHost.appendChild(el("div", { className: "controls-box" }, [el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "二次项系数 b₂ (控制弯曲方向)" }), vB2]), rng])]));

        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [-5, 5], yDomain: [0, 45], xLabel: "中心化 X_c", yLabel: "预测值 ŷ" });
          let d = "";
          for (let i = 0; i <= 50; i++) {
            const x = -5 + (i / 50) * 10, y = 20 + 1.5 * x + b2 * x * x;
            d += (i === 0 ? "M" : "L") + sx(x).toFixed(1) + " " + sy(Math.max(0, Math.min(45, y))).toFixed(1) + " ";
          }
          layer.appendChild(svgEl("path", { d, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.6 }));
          // Tangent line at X_c = 0 (slope = 1.2)
          layer.appendChild(svgEl("line", { x1: sx(-2.5), y1: sy(20 - 1.5 * 2.5), x2: sx(2.5), y2: sy(20 + 1.5 * 2.5), stroke: "#E8590C", "stroke-width": 1.8, "stroke-dasharray": "4 3" }));
          layer.appendChild(svgEl("circle", { cx: sx(0), cy: sy(20), r: 5, fill: "#E8590C" }));
          vB2.textContent = `b₂ = ${b2 >= 0 ? "+" : ""}${b2.toFixed(1)} (${Math.abs(b2) < 0.05 ? "直线" : b2 > 0 ? "U 型向上" : "倒 U 向下"})`;
        }
        rng.oninput = (e) => { b2 = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 3 步 · 过关小测",
      badgeTone: "amber",
      title: "考场真题风：多项式回归里的 b₁ 是什么意思？",
      body: "模型 <code>ŷ = 20 + 1.5·X_c − 0.4·X_c²</code>（X_c 已均值中心化）。系数 <strong>1.5</strong> 代表什么？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">局部切线斜率 = dŷ/dX_c = 1.5 − 0.8·X_c</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 在所有 X 取值处，X 每增加 1，Y 都固定增加 1.5。",
              "B. 仅代表<strong>当 X_c = 0（即 X 处于样本均值处）</strong>曲线的瞬时切线斜率为 1.5；随着 X 增大，斜率会逐渐变小甚至变负。",
              "C. 代表抛物线的最高点高度是 1.5。",
            ],
            correctIndex: 1,
            okText: "<strong>完全通透！</strong> 中心化后，一次项系数 <code>b₁</code> 是均值处的瞬时切线斜率！",
            badText: "回顾第 2 步橙色切线：把 <code>X_c = 0</code> 代入导数 <code>1.5 − 0.8·X_c</code>！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 5.3，进入 Week 5 急诊室", onComplete });
}
