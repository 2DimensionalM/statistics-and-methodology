// Stage 3.1: MLR Partial Slopes, Centered MLR Intercept & Dummy Direction Trap (1 concept per frame)
import {t, el, svgEl, makePlot, createStepPlayer, createQuizBlock, getStepState, setStepState } from "../engine.js";

const YOUNG = [{ x: 20, y: 111 }, { x: 22, y: 113 }, { x: 24, y: 114 }, { x: 26, y: 116 }];
const OLD = [{ x: 25, y: 145 }, { x: 27, y: 147 }, { x: 29, y: 148 }, { x: 31, y: 150 }];

export function mountW3Partial(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · From SLR to MLR", "第 1 步 · 衔接第 1 章"),
      title: t("One predictor is not enough — add a second X!", "只放一个 X 猜不准，把第二个 X 放进来！"),
      body:
        t("Chapter 1 used a single predictor. In reality, blood pressure (BP) depends on both <strong>BMI (X₁)</strong> and <strong>Age (X₂)</strong>. Toggle below to see why the slope <strong>without controlling for Age (marginal slope)</strong> differs so much from the slope <strong>controlling for Age (partial slope)</strong>!", "第 1 章用一条直线预测 Y。现实中血压 (BP) 同时受 <strong>BMI (X₁)</strong> 和 <strong>年龄 (X₂)</strong> 影响。切换下面按钮，亲眼看看<strong>不控制年龄（边际斜率）</strong>和<strong>控制年龄后（偏斜率 Partial Slope）</strong>为什么差别这么大！"),
      formula: "ŷ = β̂₀ + β̂₁·BMI + β̂₂·Age",
      mount({ stageHost, extraHost, bodyEl }) {
        let controlled = getStepState("w3_part_s1_ctrl", false);
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn" + (!controlled ? " active" : ""), text: t("BMI only (ignore Age)", "只放 BMI（不控年龄）") });
        const b2 = el("button", { className: "toggle-btn" + (controlled ? " active" : ""), text: t("BMI + Age (partial effect)", "同时放 BMI + 年龄（偏效应）") });
        toggle.appendChild(b1); toggle.appendChild(b2);
        const strip = el("div", { className: "stat-strip cols-2" });
        extraHost.appendChild(el("div", { className: "recap-box", html: t("<strong>Quick recap from Ch. 1:</strong> In simple regression (one X), β̂₁ is the average change in Y for +1 in X—without holding anything else fixed.", "<strong>第 1 章速记回顾：</strong>在一元回归里，β̂₁ 表示 X 每加 1 时 Y 的平均变化——当时还没有控制其他变量。") }));
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);

        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [18, 33], yDomain: [100, 160], xLabel: "BMI (X₁)", yLabel: t("Systolic BP (Y)", "收缩压 BP (Y)") });
          if (!controlled) {
            layer.appendChild(svgEl("line", { x1: sx(19), y1: sy(103), x2: sx(32), y2: sy(156), stroke: "#E8590C", "stroke-width": 2.6 }));
          } else {
            layer.appendChild(svgEl("line", { x1: sx(19), y1: sy(95 + 0.8 * 19), x2: sx(28), y2: sy(95 + 0.8 * 28), stroke: "#3B5BDB", "stroke-width": 2.4 }));
            layer.appendChild(svgEl("line", { x1: sx(23), y1: sy(125 + 0.8 * 23), x2: sx(32), y2: sy(125 + 0.8 * 32), stroke: "#0CA678", "stroke-width": 2.4 }));
            const l1 = svgEl("text", { x: sx(20), y: sy(107), fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 }); l1.textContent = t("Younger (Age=30)", "年轻组 (Age=30)");
            const l2 = svgEl("text", { x: sx(24), y: sy(152), fill: "#0CA678", "font-size": 10.5, "font-weight": 700 }); l2.textContent = t("Older (Age=60)", "年长组 (Age=60)");
            layer.appendChild(l1); layer.appendChild(l2);
          }
          YOUNG.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: controlled ? "#3B5BDB" : "#1F2421" })));
          OLD.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5, fill: controlled ? "#0CA678" : "#1F2421" })));

          if (bodyEl) {
            bodyEl.innerHTML = controlled
              ? t("Now we <strong>hold Age constant</strong> (comparing people inside the same age group): the <strong>partial slope</strong> of BMI drops to <strong>+0.80</strong>—that is BMI’s true net effect on blood pressure!", "现在我们<strong>控制年龄不变</strong>（只在同龄人内部比较）：BMI 的<strong>偏回归斜率</strong>降为 <strong>+0.80</strong>——这才是剥离年龄混淆后的净效应！")
              : t("Without controlling for Age, older people tend to have both higher BMI and higher blood pressure, inflating the raw slope to <strong>+4.08</strong>. Toggle to <strong>Hold Age Constant</strong> to isolate BMI’s partial slope!", "如果不控制年龄，年长者往往 BMI 更高、血压也更高，把原始斜率虚高到了 <strong>+4.08</strong>。切换到<strong>「控制年龄不变」</strong>，剥离出 BMI 真正的偏斜率！");
          }
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: `stat-pill ${controlled ? "good" : "warn"}` }, [el("span", { className: "k", text: t("BMI slope b₁", "BMI 斜率 b₁") }), el("span", { className: "v", text: controlled ? t("+0.80 (partial)", "+0.80 (偏斜率)") : t("+4.08 (mixed with Age)", "+4.08 (混了年龄)") })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("Meaning", "几何含义") }), el("span", { className: "v", text: controlled ? t("Within same age", "同龄内比较") : t("Groups mixed together", "两群混在一起") })]));
        }
        b1.onclick = () => { controlled = setStepState("w3_part_s1_ctrl", false); b1.classList.add("active"); b2.classList.remove("active"); draw(); };
        b2.onclick = () => { controlled = setStepState("w3_part_s1_ctrl", true); b2.classList.add("active"); b1.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 2 · Interpreting Partial Slopes", "第 2 步 · 偏系数标准话术"),
      badgeTone: "teal",
      title: t("Reading MLR coefficients: always hold other predictors constant", "解读多元回归系数：必须带「控制其他变量不变」"),
      body:
        t("Look at the <strong>R fitted equation</strong> below: once both predictors are in the model, <code>b₁ = 0.80</code> is a <strong>partial slope</strong>—meaning that <strong>holding Age constant</strong>, a 1-unit increase in BMI is associated with a 0.80 increase in average predicted BP (whenever predictors correlate, adding or removing one changes the other's slope). If continuous predictors are mean-centered (<code>BMI_c, Age_c</code>), the intercept <code>b₀ = 128.5</code> is the predicted BP when <strong>both BMI and Age are at their sample means</strong>.", "看下方 <strong>R 软件拟合的血压示例方程</strong>：把两个变量放进同一个方程后，<code>b₁ = 0.80</code> 叫做<strong>偏回归系数 (Partial Slope)</strong>，意思是「<strong>在保持 Age 不变（controlling for Age）</strong>的前提下，BMI 每增加 1 单位，平均预测血压上升 0.80」（只要预测变量间相关，增减变量就会改变偏斜率）。如果连续变量都提前中心化（<code>BMI_c, Age_c</code>），截距 <code>b₀ = 128.5</code> 就代表「<strong>BMI 和 Age 都在样本均值处</strong>的平均预测血压」。"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="formula-box" style="margin:0;">ŷ(BP) = 128.5 + 0.80·BMI_c + 1.00·Age_c</div>
          <div class="stat-strip cols-2" style="margin-top:10px;">
            ${t(`<div class="stat-pill highlight"><span class="k">b₀ = 128.5</span><span class="v">Pred at mean BMI & Age</span></div>`, `<div class="stat-pill highlight"><span class="k">b₀ = 128.5</span><span class="v">BMI与Age均值处预测</span></div>`)}
            ${t(`<div class="stat-pill good"><span class="k">b₁ = +0.80</span><span class="v">BMI +1, holding Age fixed</span></div>`, `<div class="stat-pill good"><span class="k">b₁ = +0.80</span><span class="v">控Age不变，BMI+1的效应</span></div>`)}
          </div>
        `;
      },
    },
    {
      badge: t("Step 3 · Quick Check", "第 3 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Interpreting MLR coefficients", "过关小测：多元回归系数的正确解读"),
      body:
        t("In <code>ŷ(BP) = 128.5 + 0.80·BMI_c + 1.00·Age_c</code> (where both predictors are mean-centered), which interpretation is completely correct?", "在模型 <code>ŷ(BP) = 128.5 + 0.80·BMI_c + 1.00·Age_c</code>（其中 BMI_c 和 Age_c 均已均值中心化）中，以下哪项解读完全正确？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">ŷ(BP) = 128.5 + 0.80·BMI_c + 1.00·Age_c</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Adding Age never changes the BMI slope b₁.", "A. 只要加进第二个变量 Age，BMI 的斜率 b₁ 永远不会变。"),
              t("B. b₁ = 0.80 means: <strong>holding Age constant</strong>, a 1-unit rise in BMI increases average predicted BP by 0.80; intercept 128.5 is predicted BP at average BMI and average Age.", "B. b₁ = 0.80 表示：<strong>在控制 Age 不变</strong>的条件下，BMI 每增加 1 单位，平均预测血压增加 0.80；截距 128.5 是 BMI 和 Age 都在样本均值处的预测血压。"),
              t("C. Intercept 128.5 is predicted BP when raw BMI = 0 and raw Age = 0.", "C. 截距 128.5 表示 BMI = 0 且 Age = 0 时的预测血压。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> Partial slopes always hold other predictors constant, and centering puts the intercept at the sample means.", "<strong>满分话术！</strong> 偏斜率必带「控制其他变量不变」，且中心化后的截距对应样本均值处！"),
            badText: t("Check Step 2: (1) correlated predictors shift each other's slopes; (2) <code>BMI_c, Age_c</code> are centered, so 0 means the sample mean!", "回顾第 2 步：① 预测变量相关时加入新变量会改变原斜率；② 方程里是中心化后的 <code>BMI_c, Age_c</code>，所以 0 代表样本均值！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 3.1 & go to Adjusted R² / F", "完成 3.1，看 R² 与 F 检验"), onComplete });
}
