// Stage 5.1: Moderation / Interaction Model, Conditional Main Effects & Covariate Moderation Equation
import { el, svgEl, makePlot, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW5Mod(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · 衔接第 3 章",
      title: "当 X 的斜率本身被第三个变量 Z 拧动时！",
      body:
        "第 3 章 的加法模型里，不同组是<strong>平行线</strong>（斜率永远一样）。但在调节效应 <span class='term-pill'>Moderation</span> 中，加入乘积项 <span class='term-pill coral'>b₃·X·Z</span> 后，<strong>X 对 Y 的斜率变成了 b₁ + b₃·Z</strong>！拖动下面的 Z 滑块，看直线斜率实时旋转：",
      formula: "ŷ = b₀ + b₁X + b₂Z + b₃(X·Z) &nbsp;→&nbsp; X 的条件斜率 = b₁ + b₃·Z",
      mount({ stageHost, extraHost }) {
        let z = 0;
        const b0 = 125, b1 = 1.2, b2 = 3.0, b3 = 0.8;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const strip = el("div", { className: "stat-strip cols-2" });
        const vZ = el("span", { className: "slider-val" });
        const rng = el("input", { type: "range", min: "-2.5", max: "2.5", step: "0.1", value: "0" });
        extraHost.appendChild(strip);
        extraHost.appendChild(el("div", { className: "controls-box" }, [el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "调节变量 Z (中心化 LDL)" }), vZ]), rng])]));

        function draw() {
          const slopeX = b1 + b3 * z;
          const intAtZ = b0 + b2 * z;
          const { sx, sy, layer } = makePlot(svg, { xDomain: [-5, 5], yDomain: [100, 155], xLabel: "中心化 BMI (X)", yLabel: "预测血压 BP (ŷ)" });
          layer.appendChild(svgEl("line", { x1: sx(-5), y1: sy(b0 + b1 * -5), x2: sx(5), y2: sy(b0 + b1 * 5), stroke: "#8C928C", "stroke-width": 1.4, "stroke-dasharray": "5 4" }));
          layer.appendChild(svgEl("line", { x1: sx(-5), y1: sy(intAtZ + slopeX * -5), x2: sx(5), y2: sy(intAtZ + slopeX * 5), stroke: slopeX >= 0 ? "#3B5BDB" : "#E8590C", "stroke-width": 2.8 }));
          vZ.textContent = `Z = ${z >= 0 ? "+" : ""}${z.toFixed(1)}`;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${slopeX >= 0 ? "highlight" : "warn"}` }, [el("span", { className: "k", text: "当前 X 的简单斜率 (b₁+b₃Z)" }), el("span", { className: "v", text: (slopeX >= 0 ? "+" : "") + slopeX.toFixed(2) })]));
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: "交互系数 b₃" }), el("span", { className: "v", text: "+0.80 / 单位 Z" })]));
        }
        rng.oninput = (e) => { z = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 2 步 · 条件主效应",
      badgeTone: "coral",
      title: "交互模型里的 b₁ 是「条件效应」，不是全局主效应！",
      body:
        "刚才你亲手拖动 Z 把直线拧转了——这会立刻改变我们对主效应 <code>b₁</code> 的理解！在 <code>Y = b₀ + b₁X + b₂Z + b₃(X·Z)</code> 中，只有令 <strong>Z = 0</strong> 时，<code>b₃(X·Z)</code> 才消失！<br/>所以 <strong>b₁ 仅仅代表「当 Z = 0 时」X 的斜率</strong>（<span class='term-pill coral'>Conditional Effect</span>，绝不是全局偏回归系数！对 Z 中心化就能让 b₁ 变成 Z 在样本均值处的斜率）。",
      formula: "令 Z = 0 → ŷ = b₀ + b₁X （所以 b₁ 只在 Z = 0 时成立！）",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="stat-strip cols-2">
            <div class="stat-pill warn"><span class="k">未中心化 Z</span><span class="v">b₁ = Z=0 处斜率</span></div>
            <div class="stat-pill good"><span class="k">中心化 Z_c</span><span class="v">b₁ = Z̄ 均值处斜率</span></div>
          </div>
        `;
      },
    },
    {
      badge: "第 3 步 · 写调节方程",
      badgeTone: "teal",
      title: "带控制变量 W 的调节方程：哪个系数衡量调节效应？",
      body:
        "理解了交互项里 <code>b₁</code> 的条件含义后，再看怎么把带控制变量的调节问题写成方程：如果要检验「<strong>控制协变量 W 后</strong>，Z 是否调节 X → Y」，模型必须写齐主效应、协变量和乘积项：<code>Y = b₀ + b₁X + b₂Z + b₃W + b₄(X·Z)</code>，<strong>只有乘积项系数 b₄ 衡量调节效应</strong>！",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="formula-box" style="margin:0;font-size:12.5px;">Y = b₀ + b₁X + b₂Z + b₃W + <strong style="color:#E8590C;">b₄(X·Z)</strong></div>
          <div class="stat-strip cols-2" style="margin-top:8px;">
            <div class="stat-pill"><span class="k">控制变量 W</span><span class="v">作为普通主效应放入</span></div>
            <div class="stat-pill warn"><span class="k">调节效应看谁？</span><span class="v">交互项系数 b₄</span></div>
          </div>
        `;
      },
    },
    {
      badge: "第 4 步 · 过关小测",
      badgeTone: "amber",
      title: "考场真题风：交互模型里的 b₁ 怎么解读？",
      body: "在交互模型 <code>ŷ = b₀ + b₁X + b₂Z + b₃(X·Z)</code> 中，以下哪句解读是<strong>正确</strong>的？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">令 Z = 0 代入：ŷ = b₀ + b₁X + 0 + 0</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. b₁、b₂、b₃ 全都是普通的无条件偏回归系数（不管 Z 是多少都成立）。",
              "B. b₁ 是<strong>条件效应 (Conditional Effect)</strong>：它仅仅代表<strong>当 Z = 0 时</strong> X 对 Y 的斜率；对 Z 做中心化能让 b₁ 变成 Z 在均值处的斜率。",
              "C. 只要 b₃ 显著，b₁ 就自动等于 0。",
            ],
            correctIndex: 1,
            okText: "<strong>精准拿分！</strong> 有交互项时，低阶项 <code>b₁, b₂</code> 都是条件效应，绝不是无条件全局主效应！",
            badText: "回顾第 2 步：把 <code>Z = 0</code> 代进公式，只有当 <code>Z = 0</code> 时交互项才消失，所以 <code>b₁</code> 是 Z = 0 处的条件斜率！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 5.1，看 Simple Slopes & J-N 图", onComplete });
}
