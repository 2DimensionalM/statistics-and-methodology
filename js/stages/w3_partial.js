// Stage 3.1: MLR Partial Slopes, Centered MLR Intercept & Dummy Direction Trap (1 concept per frame)
import { el, svgEl, makePlot, createStepPlayer, createQuizBlock } from "../engine.js";

const YOUNG = [{ x: 20, y: 111 }, { x: 22, y: 113 }, { x: 24, y: 114 }, { x: 26, y: 116 }];
const OLD = [{ x: 25, y: 145 }, { x: 27, y: 147 }, { x: 29, y: 148 }, { x: 31, y: 150 }];

export function mountW3Partial(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · 衔接第 1 章",
      title: "只放一个 X 猜不准，把第二个 X 放进来！",
      body:
        "第 1 章 用一条直线预测 Y。现实中血压 (BP) 同时受 <strong>BMI (X₁)</strong> 和 <strong>年龄 (X₂)</strong> 影响。切换下面按钮，亲眼看看<strong>不控制年龄（边际斜率）</strong>和<strong>控制年龄后（偏斜率 Partial Slope）</strong>为什么差别这么大！",
      formula: "ŷ = β̂₀ + β̂₁·BMI + β̂₂·Age",
      mount({ stageHost, extraHost }) {
        let controlled = false;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn active", text: "只放 BMI（不控年龄）" });
        const b2 = el("button", { className: "toggle-btn", text: "同时放 BMI + 年龄（偏效应）" });
        toggle.appendChild(b1); toggle.appendChild(b2);
        const strip = el("div", { className: "stat-strip cols-2" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);

        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [18, 33], yDomain: [100, 160], xLabel: "BMI (X₁)", yLabel: "收缩压 BP (Y)" });
          if (!controlled) {
            layer.appendChild(svgEl("line", { x1: sx(19), y1: sy(103), x2: sx(32), y2: sy(156), stroke: "#E8590C", "stroke-width": 2.6 }));
          } else {
            layer.appendChild(svgEl("line", { x1: sx(19), y1: sy(95 + 0.8 * 19), x2: sx(28), y2: sy(95 + 0.8 * 28), stroke: "#3B5BDB", "stroke-width": 2.4 }));
            layer.appendChild(svgEl("line", { x1: sx(23), y1: sy(125 + 0.8 * 23), x2: sx(32), y2: sy(125 + 0.8 * 32), stroke: "#0CA678", "stroke-width": 2.4 }));
            const l1 = svgEl("text", { x: sx(20), y: sy(107), fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 }); l1.textContent = "年轻组 (Age=30)";
            const l2 = svgEl("text", { x: sx(24), y: sy(152), fill: "#0CA678", "font-size": 10.5, "font-weight": 700 }); l2.textContent = "年长组 (Age=60)";
            layer.appendChild(l1); layer.appendChild(l2);
          }
          YOUNG.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: controlled ? "#3B5BDB" : "#1F2421" })));
          OLD.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: controlled ? "#0CA678" : "#1F2421" })));

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${controlled ? "good" : "warn"}` }, [el("span", { className: "k", text: "BMI 斜率 b₁" }), el("span", { className: "v", text: controlled ? "+0.80 (偏斜率)" : "+4.08 (混了年龄)" })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "几何含义" }), el("span", { className: "v", text: controlled ? "同龄内比较" : "两群混在一起" })]));
        }
        b1.onclick = () => { controlled = false; b1.classList.add("active"); b2.classList.remove("active"); draw(); };
        b2.onclick = () => { controlled = true; b2.classList.add("active"); b1.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: "第 2 步 · 偏系数标准话术",
      badgeTone: "teal",
      title: "解读多元回归系数：必须带「控制其他变量不变」",
      body:
        "看下方 <strong>R 软件拟合的血压示例方程</strong>，记住两条考试铁律：<br/>① <strong>偏回归系数 (Partial Slope)</strong>：<code>b₁ = 0.80</code> 表示「<strong>在保持 Age 不变（controlling for Age）</strong>的前提下，BMI 每增加 1 单位，平均预测血压上升 0.80」。只要预测变量间相关，增减变量就会改变偏斜率。<br/>② <strong>中心化后的截距</strong>：如果所有连续变量都先中心化（如 <code>BMI_c, Age_c</code>），截距 <code>b₀ = 128.5</code> 就变成「<strong>BMI 和 Age 都在样本均值处</strong>的平均预测血压」！",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="formula-box" style="margin:0;">ŷ(BP) = 128.5 + 0.80·BMI_c + 1.00·Age_c</div>
          <div class="stat-strip cols-2" style="margin-top:10px;">
            <div class="stat-pill highlight"><span class="k">b₀ = 128.5</span><span class="v">BMI与Age均值处预测</span></div>
            <div class="stat-pill good"><span class="k">b₁ = +0.80</span><span class="v">控Age不变，BMI+1的效应</span></div>
          </div>
        `;
      },
    },
    {
      badge: "第 3 步 · 过关小测",
      badgeTone: "amber",
      title: "考场真题风：多元回归系数的正确解读",
      body:
        "在模型 <code>ŷ(BP) = 128.5 + 0.80·BMI_c + 1.00·Age_c</code>（其中 BMI_c 和 Age_c 均已均值中心化）中，以下哪项解读完全正确？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">ŷ(BP) = 128.5 + 0.80·BMI_c + 1.00·Age_c</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 只要加进第二个变量 Age，BMI 的斜率 b₁ 永远不会变。",
              "B. b₁ = 0.80 表示：<strong>在控制 Age 不变</strong>的条件下，BMI 每增加 1 单位，平均预测血压增加 0.80；截距 128.5 是 BMI 和 Age 都在样本均值处的预测血压。",
              "C. 截距 128.5 表示 BMI = 0 且 Age = 0 时的预测血压。",
            ],
            correctIndex: 1,
            okText: "<strong>满分话术！</strong> 偏斜率必带「控制其他变量不变」，且中心化后的截距对应样本均值处！",
            badText: "回顾第 2 步：① 预测变量相关时加入新变量会改变原斜率；② 方程里是中心化后的 <code>BMI_c, Age_c</code>，所以 0 代表样本均值！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 3.1，看 R² 与 F 检验", onComplete });
}
