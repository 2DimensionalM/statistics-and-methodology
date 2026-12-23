// Stage 2.5: Week 2 Tool Cards & Exam Scenarios
import { el, createStepPlayer } from "../engine.js";

const CARDS = [
  { id: "design", icon: "🧪", name: "实验 vs 观察 & 混淆", en: "Experiment vs Observational & Confounding", rule: "随机实验才能推因果；观察性研究有混淆变量，只能下关联结论。", formula: "Randomization → Causal | Observational → Association" },
  { id: "eda", icon: "🔍", name: "EDA vs CDA（先画图）", en: "Exploratory vs Confirmatory Analysis", rule: "Anscombe 警示：相同回归数字可能藏着弧线/异常点；EDA 找线索，CDA 才用独立数据做验证。", formula: "Plot first! EDA ≠ CDA" },
  { id: "mech", icon: "🧩", name: "MCAR / MAR / MNAR", en: "Missing Data Mechanisms", rule: "MCAR 与所有变量无关；MAR 取决于已观测其他变量；MNAR 取决于缺失值本身。", formula: "P(Miss | Nothing) / P(Miss | Obs) / P(Miss | Unobs)" },
  { id: "adhoc", icon: "⚠️", name: "远离均值填补与乱删行", en: "Ad-hoc Imputation Traps", rule: "Mean Imputation 压扁方差、扭曲斜率、低估 SE；Listwise 仅 MCAR 下无偏且浪费样本。", formula: "Avoid Mean Imp → Use MI (W4)" },
];

const SCENARIOS = [
  {
    title: "实战 1 / 3 · 高薪人群不愿填收入",
    prompt: "问卷调查里，收入本身越高的人越不愿意填写「年收入」一栏，且表里没有其他变量能完全解释这种漏填。这属于哪种缺失？该出哪张卡？",
    correctCard: "mech",
    okText: "<strong>出招正确！</strong> 缺失概率直接依赖未观测到的收入本身 → <strong>MNAR</strong>。",
    wrongHint: "这是在考缺失原因属于 MCAR / MAR / MNAR 中的哪一种！",
  },
  {
    title: "实战 2 / 3 · 两套数据回归表完全一样",
    prompt: "两份数据集算出的 b₀、b₁、R² 和 p 值全都一模一样，但一份是完美直线，另一份是明显抛物线。该亮出哪张卡提醒队友？",
    correctCard: "eda",
    okText: "<strong>出招正确！</strong> Anscombe's Quartet 的经典教训：建模前一定要先画图做 <strong>EDA</strong>！",
    wrongHint: "想想是哪张卡强调「不能只看数字摘要，必须先画图」？",
  },
  {
    title: "实战 3 / 3 · 老板想把 NA 全填成平均数",
    prompt: "数据有 25% 缺失，同事提议「把 NA 全填成列均值，这样样本量不损失，p 值还会更显著」。该出哪张卡拦住他？",
    correctCard: "adhoc",
    okText: "<strong>出招正确！</strong> 均值填补之所以“p 值更显著”，是因为它人为压扁方差、严重低估 SE，制造的是<strong>假显著</strong>！",
    wrongHint: "同事要用的是典型的 Mean Imputation 陷阱，出那张专门反制它的卡！",
  },
];

export function mountW2Cards(container, onComplete) {
  const steps = [
    {
      badge: "Week 2 工具卡 · 已解锁 4 张",
      badgeTone: "amber",
      title: "Week 2 核心招式已入袋",
      body: "点卡片可查看英文术语与白话规则，然后直接打通 3 道实战题。",
      mount({ stageHost }) {
        let openId = "mech";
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
      nextLabel: i === SCENARIOS.length - 1 ? "完成 Week 2 全部关卡" : "下一题",
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: "Week 2 通关！", onComplete });
}
