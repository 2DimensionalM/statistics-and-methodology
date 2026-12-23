// Stage 4.5: 第 4 章 Tool Cards & Exam Scenarios
import { t, el, createStepPlayer  } from "../engine.js";

export function mountW4Cards(container, onComplete) {

const CARDS = [
  { id: "cipi", icon: "🎯", name: t("CI vs PI & Centered Prediction", "CI vs PI 与中心化预测"), en: "Confidence vs Prediction Interval", rule: t("CI is for a group mean (narrower); PI is for one new individual (always wider). For centered models, subtract the training mean before plugging in new X.", "CI 估均值、较窄；PI 估单个新个体、永远更宽。用中心化模型预测新样本时，必须先减去原训练集均值！"), formula: "Width(PI) > Width(CI)" },
  { id: "overfit", icon: "📈", name: t("Overfitting & U-Shaped Test MSE", "过拟合与 U 型 Test MSE"), en: "Bias-Variance & Overfitting", rule: t("Higher complexity always lowers Train MSE, while Test MSE forms a U-shape. Pick predictive models by out-of-sample error.", "模型越复杂 Train MSE 越低，但 Test MSE 呈 U 型反弹；预测选模必须看新数据误差。"), formula: "Train MSE ↓  vs  Test MSE (U-shape)" },
  { id: "cv", icon: "🔄", name: t("K-Fold CV & 3-Way Split", "K-Fold CV 与三分法"), en: "Cross-Validation & 3-Way Split", rule: t("Rotate K held-out folds for average CV MSE. Select models with Train/CV, and keep an untouched Final Test Set for unbiased final scoring.", "K 折轮流当测试折取平均 CV MSE；选模型用 CV/Validation，报最终成绩必须留独立 Final Test Set。"), formula: "Train/CV (select) → Final Test (report)" },
  { id: "mice", icon: "🧬", name: t("Multiple Imputation (MICE) & Rubin's Rules", "多重插补 MICE 与 Rubin 合并"), en: "PNE · maxit · Rubin's Rules · Pool Late", rule: t("Impute m datasets → Analyze separately → Pool with Rubin's Rules T = Ū + (1+1/m)B. Raise maxit if chains fail to converge; never average raw tables.", "Impute(m 份) → Analyze(分别建模) → Pool(Rubin 总方差 T = Ū + (1+1/m)B)；不收敛调 maxit，绝不合并原表。"), formula: "T = Ū + (1 + 1/m)B" },
];

const SCENARIOS = [
  {
    title: t("Practice 1 / 3 · Price range for one house", "实战 1 / 3 · 给单个客户报房价区间"),
    prompt: t("An agent wants a 95% interval for one specific house's sale price—not the average price of similar houses. Which card applies?", "中介想告诉一位具体买家「你这套房子大概能卖多少钱（95% 区间）」，而不是全城同面积房子的平均价区间。该出哪张卡？"),
    correctCard: "cipi",
    okText: t("<strong>Correct!</strong> Predicting one specific new case requires the wider <strong>95% PI (Prediction Interval)</strong>!", "<strong>出招正确！</strong> 预测单个新个体必须用更宽的 <strong>95% PI (Prediction Interval)</strong>！"),
    wrongHint: t("Distinguish mean intervals (CI) from individual prediction intervals (PI)!", "区分均值区间 (CI) 和个体预测区间 (PI)，选对应的卡！"),
  },
  {
    title: t("Practice 2 / 3 · Unbiased score after picking a winner", "实战 2 / 3 · 挑完冠军还要报无偏成绩"),
    prompt: t("You used 10-Fold CV to pick the best of 15 models. How do you report its unbiased final test error? Which card applies?", "你用 10-Fold CV 在 15 个候选模型里挑出了最佳模型，导师问「怎么报告这个模型的无偏最终测试误差？」。该出哪张卡？"),
    correctCard: "cv",
    okText: t("<strong>Spot on!</strong> Follow the <strong>3-way split</strong>: evaluate once on an untouched <strong>Final Test Set</strong>!", "<strong>出招正确！</strong> 遵循<strong>三分法</strong>：在从未参与 CV 选模的独立 <strong>Final Test Set</strong> 上评估一次并报告！"),
    wrongHint: t("Check the card on CV and separating selection from final evaluation!", "这是在考交叉验证与独立最终测试集的分工！"),
  },
  {
    title: t("Practice 3 / 3 · Why Rubin's Rules beat single imputation", "实战 3 / 3 · Rubin 合并为什么比单次插补准？"),
    prompt: t("Why does MI's total variance T include both within-imputation variance Ū and between-imputation variance B? Which card applies?", "考试问：多重插补的总方差 T 为什么既包含组内方差 Ū 又包含组间方差 B？该出哪张卡？"),
    correctCard: "mice",
    okText: t("<strong>Nice!</strong> Between-imputation variance B captures uncertainty about the missing values across the m datasets (full PNE uncertainty)!", "<strong>出招正确！</strong> 组间方差 B 捕捉了「缺失值本身不确定性（因为 m 份填补结果不同）」，完整保留了 PNE 三层不确定性！"),
    wrongHint: t("Play the MICE & Rubin's Rules card!", "这是多重插补 Rubin's Rules 的核心原理，打出 MICE 卡！"),
  },
];

  const steps = [
    {
      badge: t("Chapter 4 Cards · 4 Unlocked", "第 4 章 工具卡 · 已解锁 4 张"),
      badgeTone: "amber",
      title: t("Chapter 4's 4 core concept cards", "第 4 章 预测、CV 与多重插补卡组"),
      body: t("Tap any card to review its rule and formula, then solve 3 quick scenarios.", "点卡片复习关键英文术语和公式，接着打通 3 道实战题。"),
      mount({ stageHost }) {
        let openId = "mice";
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
      nextLabel: i === SCENARIOS.length - 1 ? t("Finish Chapter 4", "完成第 4 章全部关卡") : t("Next question", "下一题"),
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Chapter 4 complete!", "第 4 章 完成！"), onComplete });
}
