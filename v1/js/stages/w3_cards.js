// Stage 3.5: Week 3 Tool Cards & Exam Scenarios
import { el, createStepPlayer } from "../engine.js";

const CARDS = [
  { id: "partial", icon: "🎚️", name: "偏回归系数 (Partial Slope)", en: "Holding Other Predictors Constant", rule: "多元回归里 bⱼ 表示「控制其他所有 X 不变」时 Xⱼ 每加 1 的平均预测变化；变量相关时加减变量会改变斜率。", formula: "ŷ = b₀ + b₁X₁ + b₂X₂ (holding others constant)" },
  { id: "adjr2", icon: "⚖️", name: "Adjusted R² 与嵌套 ΔF", en: "Adjusted R² & Nested anova(m1, m2)", rule: "普通 R² 加变量必涨；比较嵌套模型看 Adjusted R² 和 anova(m1, m2) 增量 F 检验（必须同一样本且严格嵌套）。", formula: "anova(m_reduced, m_full) → ΔF test" },
  { id: "dummy", icon: "🏷️", name: "Dummy Coding (G−1 原则)", en: "Reference Group & Dummy Slopes", rule: "G 组用 G−1 个 0/1 列；截距 = 参考组均值，dummy 斜率 = 该组与参考组的差值，换参考组不改变任何组预测值。", formula: "Group mean = b₀ + b_dummy" },
  { id: "cattest", icon: "📦", name: "多组分类变量联合检验", en: "Joint F-test for Categorical Predictor", rule: "多水平分类变量在多元模型中是否显著，不能只看单个 dummy 的 p 值，必须拿掉整组 dummy 跑 anova()。", formula: "Drop entire factor → anova(m_no_cat, m_full)" },
];

const SCENARIOS = [
  {
    title: "实战 1 / 3 · 4 组地区变量的整体显著性",
    prompt: "模型 lm(Sales ~ AdSpend + Region) 中 Region 有 4 个地区（3 个 dummy）。想知道控制广告费后 Region 整体是否显著，该出哪张卡？",
    correctCard: "cattest",
    okText: "<strong>出招漂亮！</strong> 拿掉整个 Region（同时去掉 3 个 dummy），用 <code>anova(m_ad, m_ad_region)</code> 做联合增量 F 检验！",
    wrongHint: "这是多水平分类变量在多元模型中的整体显著性检验，选对应的那张卡！",
  },
  {
    title: "实战 2 / 3 · 加入年龄后 BMI 斜率变小了",
    prompt: "原来只放 BMI 时斜率是 2.1，把 Age 放进回归后 BMI 斜率降到 0.8。考试问怎么解释 0.8，该出哪张卡？",
    correctCard: "partial",
    okText: "<strong>出招漂亮！</strong> 0.8 是偏回归系数：<strong>在控制 Age 不变</strong>的前提下，BMI 每增加 1 单位，平均预测 Y 增加 0.8。",
    wrongHint: "这里考的是多元回归里「控制其他变量不变」的偏系数解读！",
  },
  {
    title: "实战 3 / 3 · 3 个城市只要建几个 0/1 列？",
    prompt: "城市有 Amsterdam / Rotterdam / Tilburg 三组，若建 3 个 0/1 列再加截距会触发完全共线性（Dummy Variable Trap）。该出哪张卡？",
    correctCard: "dummy",
    okText: "<strong>出招漂亮！</strong> G 组只需 G − 1 = 2 个虚拟变量，剩下的 1 组自动作为截距对应的参考组！",
    wrongHint: "考的是虚拟变量编码的 G − 1 原则和参考组设定！",
  },
];

export function mountW3Cards(container, onComplete) {
  const steps = [
    {
      badge: "Week 3 工具卡 · 已解锁 4 张",
      badgeTone: "amber",
      title: "Week 3 多元回归与分类变量卡组",
      body: "点卡片查看公式与英文考点，准备好就进实战出牌。",
      mount({ stageHost }) {
        let openId = "partial";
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
      nextLabel: i === SCENARIOS.length - 1 ? "完成 Week 3 全部关卡" : "下一题",
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: "Week 3 通关！", onComplete });
}
