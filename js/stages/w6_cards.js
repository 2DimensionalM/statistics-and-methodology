// Stage 6.5: Week 6 Tool Cards & Exam Scenarios
import { el, createStepPlayer } from "../engine.js";

const CARDS = [
  { id: "line", icon: "🩺", name: "LINE 四大假设（查残差）", en: "Linearity · Independence · Normality · Equal Var", rule: "假设针对误差 ε 而非 X/Y 本身！残差图查线性(无弧线)与等方差(无喇叭)；Q-Q 查残差正态；研究设计查独立性。", formula: "Check ε via residuals e (except I: design)" },
  { id: "hc", icon: "🛡️", name: "HC / Sandwich 稳健 SE & VIF", en: "Robust SE for Heteroscedasticity & VIF", rule: "异方差用 HC/Sandwich 只修 SE/p/CI，不改 OLS 斜率；多重共线性看 VIF = 1/(1−R²ⱼ)，SE 放大 √VIF 倍。", formula: "SE_inflated ∝ √VIF  |  HC fixes SE only" },
  { id: "cook", icon: "🧲", name: "Leverage · 离群点 · Cook's D", en: "Leverage vs Studentized Residual vs Cook's D", rule: "Leverage 看 X 极端度，Studentized Residual 看 Y 偏离，Cook's D 综合两者看删点对预测的拉扯；高杠杆未必高影响！", formula: "Cook's D ≈ Residual² × Leverage" },
  { id: "sens", icon: "⚖️", name: "敏感性分析（不盲删点）", en: "Sensitivity Analysis & Masking", rule: "真实极端点不可偷偷删掉刷 R²；应做删点前后对比并透明报告，留意多点互相抵消 (Masking)。", formula: "Refit with & without → report transparently" },
];

const SCENARIOS = [
  {
    title: "实战 1 / 3 · 残差图呈明显喇叭口",
    prompt: "Residuals vs Fitted 呈明显的左窄右宽喇叭口，但直线趋势很好。应该采用什么修正，且它会不会改变回归斜率？该出哪张卡？",
    correctCard: "hc",
    okText: "<strong>出招漂亮！</strong> 喇叭口 = 异方差 → 用 <strong>HC / Sandwich 稳健 SE</strong> 修正标准误与 p 值，<strong>OLS 斜率保持完全不变</strong>！",
    wrongHint: "专门对付异方差喇叭口的是 HC / Sandwich 稳健标准误！",
  },
  {
    title: "实战 2 / 3 · 某点 X 极高但稳稳落在回归线上",
    prompt: "一个数据点的 Leverage hᵢ = 0.65 很高，但它的 Studentized Residual = 0.1 几乎为 0。问它的 Cook's D 大不大？该出哪张卡？",
    correctCard: "cook",
    okText: "<strong>出招漂亮！</strong> Cook's D 极小！因为残差几乎为 0，它完全顺着趋势线走，没有把回归线拉歪。",
    wrongHint: "这是在考 Leverage、残差和 Cook's D 之间的关系！",
  },
  {
    title: "实战 3 / 3 · 发现真实极端高薪 CEO 样本",
    prompt: "员工薪资数据里有一位真实存在的 CEO 导致 Cook's D 偏高。实习生提议直接把这行删掉假装没见过。该出哪张卡？",
    correctCard: "sens",
    okText: "<strong>出招漂亮！</strong> 绝不盲删真实样本！先确认非录入错误，再做<strong>敏感性分析</strong>对比保留与剔除的结果并透明报告。",
    wrongHint: "遇到真实极端点该用「敏感性分析」而不是偷偷删行！",
  },
];

export function mountW6Cards(container, onComplete) {
  const steps = [
    {
      badge: "Week 6 工具卡 · 已解锁 4 张",
      badgeTone: "amber",
      title: "Week 6 诊断与强影响点卡组",
      body: "点卡片复习考场规则，接着打通 3 道实战出牌，集齐全部 6 周卡组！",
      mount({ stageHost }) {
        let openId = "line";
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
      nextLabel: i === SCENARIOS.length - 1 ? "完成 Week 6 全部关卡" : "下一题",
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: "Week 6 通关！进入终极模拟卷", onComplete });
}
