// Stage 3.5: 第 3 章 Tool Cards & Exam Scenarios
import { t, el, createStepPlayer  } from "../engine.js";

export function mountW3Cards(container, onComplete) {

const CARDS = [
  { id: "partial", icon: "🎚️", name: t("Partial Slope", "偏回归系数 (Partial Slope)"), en: "Holding Other Predictors Constant", rule: t("In MLR, bⱼ is the average predicted change per +1 in Xⱼ holding all other predictors constant. Correlated predictors shift slopes when added or dropped.", "多元回归里 bⱼ 表示「控制其他所有 X 不变」时 Xⱼ 每加 1 的平均预测变化；变量相关时加减变量会改变斜率。"), formula: "ŷ = b₀ + b₁X₁ + b₂X₂ (holding others constant)" },
  { id: "adjr2", icon: "⚖️", name: t("Adjusted R² & Nested ΔF", "Adjusted R² 与嵌套 ΔF"), en: "Adjusted R² & Nested anova(m1, m2)", rule: t("Plain R² always rises with more predictors; compare nested models on the exact same sample using Adjusted R² and anova(m1, m2).", "普通 R² 加变量必涨；比较嵌套模型看 Adjusted R² 和 anova(m1, m2) 增量 F 检验（必须同一样本且严格嵌套）。"), formula: "anova(m_reduced, m_full) → ΔF test" },
  { id: "dummy", icon: "🏷️", name: t("Dummy Coding (G − 1 Rule)", "Dummy Coding (G−1 原则)"), en: "Reference Group & Dummy Slopes", rule: t("Use G−1 dummies for G groups. Intercept = reference group mean; dummy slope = difference from reference. Changing reference leaves group predictions unchanged.", "G 组用 G−1 个 0/1 列；截距 = 参考组均值，dummy 斜率 = 该组与参考组的差值，换参考组不改变任何组预测值。"), formula: "Group mean = b₀ + b_dummy" },
  { id: "cattest", icon: "📦", name: t("Joint Test for Categorical Predictors", "多组分类变量联合检验"), en: "Joint F-test for Categorical Predictor", rule: t("For a 3+ group factor alongside other predictors, never judge significance from one dummy's p-value—drop the full block and run anova().", "多水平分类变量在多元模型中是否显著，不能只看单个 dummy 的 p 值，必须拿掉整组 dummy 跑 anova()。"), formula: "Drop entire factor → anova(m_no_cat, m_full)" },
];

const SCENARIOS = [
  {
    title: t("Practice 1 / 3 · Overall test for a 4-region factor", "实战 1 / 3 · 4 组地区变量的整体显著性"),
    prompt: t("In lm(Sales ~ AdSpend + Region), Region has 4 levels (3 dummies). How do you test whether Region overall matters after controlling for AdSpend?", "模型 lm(Sales ~ AdSpend + Region) 中 Region 有 4 个地区（3 个 dummy）。想知道控制广告费后 Region 整体是否显著，该出哪张卡？"),
    correctCard: "cattest",
    okText: t("<strong>Nice!</strong> Drop all 3 Region dummies together and run <code>anova(m_ad, m_ad_region)</code> for the joint ΔF test!", "<strong>出招漂亮！</strong> 拿掉整个 Region（同时去掉 3 个 dummy），用 <code>anova(m_ad, m_ad_region)</code> 做联合增量 F 检验！"),
    wrongHint: t("Pick the card for testing a multi-level categorical predictor inside an MLR model!", "这是多水平分类变量在多元模型中的整体显著性检验，选对应的那张卡！"),
  },
  {
    title: t("Practice 2 / 3 · BMI slope shrinks after adding Age", "实战 2 / 3 · 加入年龄后 BMI 斜率变小了"),
    prompt: t("BMI's slope drops from 2.1 to 0.8 once Age enters the model. Which card explains how to interpret 0.8?", "原来只放 BMI 时斜率是 2.1，把 Age 放进回归后 BMI 斜率降到 0.8。考试问怎么解释 0.8，该出哪张卡？"),
    correctCard: "partial",
    okText: t("<strong>Spot on!</strong> 0.8 is a partial slope: <strong>holding Age constant</strong>, a 1-unit rise in BMI raises predicted Y by 0.8 on average.", "<strong>出招漂亮！</strong> 0.8 是偏回归系数：<strong>在控制 Age 不变</strong>的前提下，BMI 每增加 1 单位，平均预测 Y 增加 0.8。"),
    wrongHint: t("Think about interpreting slopes holding other predictors constant!", "这里考的是多元回归里「控制其他变量不变」的偏系数解读！"),
  },
  {
    title: t("Practice 3 / 3 · How many dummies for 3 cities?", "实战 3 / 3 · 3 个城市只要建几个 0/1 列？"),
    prompt: t("City has 3 levels (Amsterdam / Rotterdam / Utrecht). Including all 3 dummies plus an intercept causes the Dummy Variable Trap. Which card applies?", "城市有 Amsterdam / Rotterdam / Utrecht 三组，若建 3 个 0/1 列再加截距会触发完全共线性（Dummy Variable Trap）。该出哪张卡？"),
    correctCard: "dummy",
    okText: t("<strong>Correct!</strong> G groups need only G − 1 = 2 dummies; the omitted group becomes the reference represented by the intercept.", "<strong>出招漂亮！</strong> G 组只需 G − 1 = 2 个虚拟变量，剩下的 1 组自动作为截距对应的参考组！"),
    wrongHint: t("Check the card on the G − 1 dummy coding rule!", "考的是虚拟变量编码的 G − 1 原则和参考组设定！"),
  },
];

  const steps = [
    {
      badge: t("Chapter 3 Cards · 4 Unlocked", "第 3 章 工具卡 · 已解锁 4 张"),
      badgeTone: "amber",
      title: t("Chapter 3's 4 core concept cards", "第 3 章 多元回归与分类变量卡组"),
      body: t("Tap any card to review its rule and formula, then solve 3 quick scenarios.", "点卡片查看公式与英文考点，准备好就进实战出牌。"),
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
      nextLabel: i === SCENARIOS.length - 1 ? t("Finish Chapter 3", "完成第 3 章全部关卡") : t("Next question", "下一题"),
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Chapter 3 complete!", "第 3 章 完成！"), onComplete });
}
