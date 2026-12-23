// Stage 5.5: 第 5 章 Tool Cards & Exam Scenarios
import { t, el, createStepPlayer  } from "../engine.js";

export function mountW5Cards(container, onComplete) {

const CARDS = [
  { id: "cond", icon: "🔀", name: t("Conditional Main Effects & Centering", "条件主效应与中心化"), en: "Conditional Main Effects (b₁ at Z=0)", rule: t("With b₃XZ in the model, b₁ is only the slope at Z = 0. Center Z so b₁ is the slope at mean Z, and never dismiss X when the interaction is significant.", "有交互项 b₃XZ 时，b₁ 只是 Z=0 处的斜率！对 Z 中心化让 b₁ 成为均值处斜率；交互显著时不可轻言 X 没用。"), formula: "Slope(X | Z) = b₁ + b₃·Z" },
  { id: "jn", icon: "🔦", name: t("Simple Slopes & J-N Plots", "Simple Slopes & J-N 图"), en: "Probing Interactions & Johnson-Neyman", rule: t("Simple Slopes checks specific Z values; a J-N plot finds the exact Z intervals where the 95% CI band excludes 0 (boundary ≠ effect zero point).", "Simple Slopes 查特定 Z 值的斜率；J-N 图反推「95% 置信带完全不跨 0 的精确 Z 区间」（区分显著边界 vs 效应零点）。"), formula: "Significant iff 0 ∉ 95% CI of f(Z)" },
  { id: "catmod", icon: "✂️", name: t("Categorical Moderation (Non-Parallel)", "分类调节（非平行线）"), en: "Categorical Moderation & Joint ΔF", rule: t("Adding X×Group lets slopes vary by group. For 2 groups check the single interaction p-value; for 3+ groups run anova(additive, interaction).", "加 X×Group 允许各组斜率不同；2 组看单个交互 p 值，多组必须跑 anova(加法模型, 交互模型)。"), formula: "anova(Y ~ X + G, Y ~ X * G)" },
  { id: "poly", icon: "〰️", name: t("Polynomial Regression (X + X²)", "多项式回归 (X + X²)"), en: "Polynomial = Self-Interaction", rule: t("X² is self-interaction: b₂ > 0 opens up (U), b₂ < 0 opens down (inverted U); local tangent slope = b₁ + 2b₂X changes with X.", "X² 是变量与自身的交互：b₂ > 0 开口向上，b₂ < 0 开口向下；局部斜率 = b₁ + 2b₂X 随 X 变化。"), formula: "dŷ/dX = b₁ + 2b₂X" },
];

const SCENARIOS = [
  {
    title: t("Practice 1 / 3 · Reading a Johnson-Neyman plot", "实战 1 / 3 · 看懂综合测验 Johnson-Neyman 图"),
    prompt: t("Given a J-N plot, you are asked for the range of Z where X's simple slope is significant. Which card applies?", "题目给了一张 J-N 图，问「在 Z 的哪个范围内，X 对 Y 的简单斜率统计显著？」。该出哪张卡？"),
    correctCard: "jn",
    okText: t("<strong>Spot on!</strong> Watch the horizontal 0 line: wherever the entire 95% CI band stays above or below 0 is a significant region!", "<strong>出招正确！</strong> 盯着 0 水平线看：整个 95% 置信带完全在 0 上方或完全在 0 下方的 Z 区间，就是显著区！"),
    wrongHint: t("Pick the card on probing interactions with Johnson-Neyman plots!", "这是专门考如何读 Johnson-Neyman 图的显著区间！"),
  },
  {
    title: t("Practice 2 / 3 · Significant interaction, but X has p = 0.68", "实战 2 / 3 · 交互显著但 X 的 p = 0.68"),
    prompt: t("In an uncentered model, X:Z has p < 0.001 while X has p = 0.68. Someone claims X has no overall effect on Y. Which card refutes this?", "未中心化回归中 X:Z 的 p < 0.001，但 X 自己的 p = 0.68。选项声称「说明 X 总体上对 Y 没有作用」。该出哪张卡反击？"),
    correctCard: "cond",
    okText: t("<strong>Correct!</strong> The coefficient for <code>X</code> is only a conditional effect at <code>Z = 0</code>, not a global effect!", "<strong>出招正确！</strong> <code>X</code> 的系数只是 <code>Z = 0</code> 处的条件效应，不能当成全局效应！"),
    wrongHint: t("This is the conditional main effect trap—play the matching card!", "这里踩的是把「条件主效应」当「全局效应」的坑！"),
  },
  {
    title: t("Practice 3 / 3 · Price falls then rises with car age (U-shape)", "实战 3 / 3 · 价格随车龄先降后升（U 型）"),
    prompt: t("Vintage cars get pricier again with age (U-shape), so the model includes Age_c² with b₂ = +0.18 (p < 0.01). Which card explains this?", "老爷车越老越值钱，导致车龄与车价呈 U 型关系，模型加入 Age_c² 且 b₂ = +0.18 (p < 0.01)。该出哪张卡解读？"),
    correctCard: "poly",
    okText: t("<strong>Nice!</strong> <code>b₂ &gt; 0</code> means an upward-opening U-curve whose local slope <code>b₁ + 2b₂·Age_c</code> shifts from negative to positive!", "<strong>出招正确！</strong> <code>b₂ &gt; 0</code> 代表开口向上的 U 型抛物线，局部斜率 <code>b₁ + 2b₂·Age_c</code> 随车龄由负转正！"),
    wrongHint: t("U-shaped curves belong to polynomial regression!", "U 型弯曲曲线属于二次多项式回归！"),
  },
];

  const steps = [
    {
      badge: t("Chapter 5 Cards · 4 Unlocked", "第 5 章 工具卡 · 已解锁 4 张"),
      badgeTone: "amber",
      title: t("Chapter 5's 4 core concept cards", "第 5 章 调节效应与非线性卡组"),
      body: t("Tap any card to review its rule and formula, then solve 3 quick scenarios.", "点卡片查看公式与考场要点，然后打通 3 道实战出牌。"),
      mount({ stageHost }) {
        let openId = "jn";
        const deck = el("div", { className: "card-deck" });
        stageHost.appendChild(deck);
        function render() {
          deck.innerHTML = "";
          CARDS.forEach((c) => {
            const open = openId === c.id;
            deck.appendChild(el("div", { className: `tool-card ${open ? "selected" : ""}`, onClick: () => { openId = c.id; render(); } }, [
              el("div", { className: "tool-card-top" }, [
                el("div", { className: "tool-icon", text: c.icon }),
                el("div", {}, [el("div", { className: "tool-name", text: c.name }), el("div", { className: "tool-en", text: c.en })]),
              ]),
              open ? el("div", { className: "tool-rule", text: c.rule }) : null,
              open ? el("div", { className: "tool-formula", text: c.formula }) : null,
            ]));
          });
        }
        render();
      },
      nextLabel: t("Start practice", "带上卡组，开始实战"),
    },
    ...SCENARIOS.map((sc, i) => ({
      badge: t(`Practice · ${i + 1} / ${SCENARIOS.length}`, `考场出招 · ${i + 1} / ${SCENARIOS.length}`),
      badgeTone: "amber",
      title: sc.title,
      body: sc.prompt,
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        let solved = false;
        const deck = el("div", { className: "card-deck" });
        const fb = el("div", { className: "feedback-box hidden" });
        stageHost.appendChild(deck);
        extraHost.appendChild(fb);
        CARDS.forEach((c) => {
          const node = el("div", {
            className: "tool-card",
            onClick: () => {
              if (solved) return;
              if (c.id === sc.correctCard) {
                solved = true;
                node.style.borderColor = "#0CA678";
                node.style.background = "#E6FCF5";
                fb.className = "feedback-box ok";
                fb.innerHTML = sc.okText;
                unlock();
              } else {
                node.style.borderColor = "#E03131";
                node.style.background = "#FFF5F5";
                fb.className = "feedback-box bad";
                fb.innerHTML = t(`<strong>Try again:</strong> ${sc.wrongHint}`, `<strong>翻车原因：</strong>${sc.wrongHint}`);
              }
            },
          }, [
            el("div", { className: "tool-card-top" }, [
              el("div", { className: "tool-icon", text: c.icon }),
              el("div", {}, [el("div", { className: "tool-name", text: c.name }), el("div", { className: "tool-en", text: c.en })]),
            ]),
          ]);
          deck.appendChild(node);
        });
      },
      nextLabel: i === SCENARIOS.length - 1 ? t("Finish Chapter 5", "完成第 5 章全部关卡") : t("Next question", "下一题"),
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Chapter 5 complete!", "第 5 章 完成！"), onComplete });
}
