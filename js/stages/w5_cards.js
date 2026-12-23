// Stage 5.5: Week 5 Tool Cards & Exam Scenarios
import { el, createStepPlayer } from "../engine.js";

const CARDS = [
  { id: "cond", icon: "🔀", name: "条件主效应与中心化", en: "Conditional Main Effects (b₁ at Z=0)", rule: "有交互项 b₃XZ 时，b₁ 只是 Z=0 处的斜率！对 Z 中心化让 b₁ 成为均值处斜率；交互显著时不可轻言 X 没用。", formula: "Slope(X | Z) = b₁ + b₃·Z" },
  { id: "jn", icon: "🔦", name: "Simple Slopes & J-N 图", en: "Probing Interactions & Johnson-Neyman", rule: "Simple Slopes 查特定 Z 值的斜率；J-N 图反推「95% 置信带完全不跨 0 的精确 Z 区间」（区分显著边界 vs 效应零点）。", formula: "Significant iff 0 ∉ 95% CI of f(Z)" },
  { id: "catmod", icon: "✂️", name: "分类调节（非平行线）", en: "Categorical Moderation & Joint ΔF", rule: "加 X×Group 允许各组斜率不同；2 组看单个交互 p 值，多组必须跑 anova(加法模型, 交互模型)。", formula: "anova(Y ~ X + G, Y ~ X * G)" },
  { id: "poly", icon: "〰️", name: "多项式回归 (X + X²)", en: "Polynomial = Self-Interaction", rule: "X² 是变量与自身的交互：b₂ > 0 开口向上，b₂ < 0 开口向下；局部斜率 = b₁ + 2b₂X 随 X 变化。", formula: "dŷ/dX = b₁ + 2b₂X" },
];

const SCENARIOS = [
  {
    title: "实战 1 / 3 · 看懂模拟卷 Johnson-Neyman 图",
    prompt: "题目给了一张 J-N 图，问「在 Z 的哪个范围内，X 对 Y 的简单斜率统计显著？」。该出哪张卡？",
    correctCard: "jn",
    okText: "<strong>出招正确！</strong> 盯着 0 水平线看：整个 95% 置信带完全在 0 上方或完全在 0 下方的 Z 区间，就是显著区！",
    wrongHint: "这是专门考如何读 Johnson-Neyman 图的显著区间！",
  },
  {
    title: "实战 2 / 3 · 交互显著但 X 的 p = 0.68",
    prompt: "未中心化回归中 X:Z 的 p < 0.001，但 X 自己的 p = 0.68。选项声称「说明 X 总体上对 Y 没有作用」。该出哪张卡反击？",
    correctCard: "cond",
    okText: "<strong>出招正确！</strong> <code>X</code> 的系数只是 <code>Z = 0</code> 处的条件效应，不能当成全局效应！",
    wrongHint: "这里踩的是把「条件主效应」当「全局效应」的坑！",
  },
  {
    title: "实战 3 / 3 · 价格随车龄先降后升（U 型）",
    prompt: "老爷车越老越值钱，导致车龄与车价呈 U 型关系，模型加入 Age_c² 且 b₂ = +0.18 (p < 0.01)。该出哪张卡解读？",
    correctCard: "poly",
    okText: "<strong>出招正确！</strong> <code>b₂ &gt; 0</code> 代表开口向上的 U 型抛物线，局部斜率 <code>b₁ + 2b₂·Age_c</code> 随车龄由负转正！",
    wrongHint: "U 型弯曲曲线属于二次多项式回归！",
  },
];

export function mountW5Cards(container, onComplete) {
  const steps = [
    {
      badge: "Week 5 工具卡 · 已解锁 4 张",
      badgeTone: "amber",
      title: "Week 5 调节效应与非线性卡组",
      body: "点卡片查看公式与考场要点，然后打通 3 道实战出牌。",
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
      nextLabel: "带上卡组，开始实战",
    },
    ...SCENARIOS.map((sc, i) => ({
      badge: `考场出招 · ${i + 1} / ${SCENARIOS.length}`,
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
                fb.innerHTML = `<strong>翻车原因：</strong>${sc.wrongHint}`;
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
      nextLabel: i === SCENARIOS.length - 1 ? "完成 Week 5 全部关卡" : "下一题",
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: "Week 5 通关！", onComplete });
}
