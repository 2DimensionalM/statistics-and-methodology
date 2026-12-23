// Stage 6.5: Chapter 6 Tool Cards & Exam Scenarios
import { el, t, createStepPlayer } from "../engine.js";

export function mountW6Cards(container, onComplete) {
  const CARDS = [
    {
      id: "line",
      icon: "🩺",
      name: t("LINE Assumptions (Check Residuals)", "LINE 四大假设（查残差）"),
      en: "Linearity · Independence · Normality · Equal Var",
      rule: t(
        "Assumptions apply to errors ε—not raw X or Y! Check linearity (no curve) and equal variance (no fan) via residual plots, normality via Q-Q plot, and independence via study design.",
        "假设针对误差 ε 而非 X/Y 本身！残差图查线性(无弧线)与等方差(无喇叭)；Q-Q 查残差正态；研究设计查独立性。"
      ),
      formula: "Check ε via residuals e (except I: design)",
    },
    {
      id: "hc",
      icon: "🛡️",
      name: t("HC / Sandwich Robust SE & VIF", "HC / Sandwich 稳健 SE & VIF"),
      en: "Robust SE for Heteroscedasticity & VIF",
      rule: t(
        "For heteroscedasticity, HC/Sandwich updates only SE/t/p/CI and leaves OLS slopes unchanged. For multicollinearity, VIF = 1/(1−R²ⱼ) inflates SE by √VIF.",
        "异方差用 HC/Sandwich 只修 SE/p/CI，不改 OLS 斜率；多重共线性看 VIF = 1/(1−R²ⱼ)，SE 放大 √VIF 倍。"
      ),
      formula: "SE_inflated ∝ √VIF  |  HC fixes SE only",
    },
    {
      id: "cook",
      icon: "🧲",
      name: t("Leverage · Outlier · Cook's D", "Leverage · 离群点 · Cook's D"),
      en: "Leverage vs Studentized Residual vs Cook's D",
      rule: t(
        "Leverage = extreme X; Externally Studentized Residual = leave-one-out Y deviation; Cook's D combines both to measure pull on fitted values. High leverage alone ≠ high influence!",
        "Leverage 看 X 极端度，Studentized Residual 看 Y 偏离，Cook's D 综合两者看删点对预测的拉扯；高杠杆未必高影响！"
      ),
      formula: "Cook's D ≈ Residual² × Leverage",
    },
    {
      id: "sens",
      icon: "⚖️",
      name: t("Sensitivity Analysis (Never Delete Blindly)", "敏感性分析（不盲删点）"),
      en: "Sensitivity Analysis & Masking",
      rule: t(
        "Never quietly delete genuine extreme observations to boost R². Refit with and without them, report both transparently, and watch for masking.",
        "真实极端点不可偷偷删掉刷 R²；应做删点前后对比并透明报告，留意多点互相抵消 (Masking)。"
      ),
      formula: "Refit with & without → report transparently",
    },
  ];

  const SCENARIOS = [
    {
      title: t("Scenario 1 / 3 · Clear fan shape in Residuals vs Fitted", "实战 1 / 3 · 残差图呈明显喇叭口"),
      prompt: t(
        "Residuals vs Fitted fans out from narrow on the left to wide on the right, though the linear trend looks fine. What fix should you use, and does it change the OLS slope? Which card fits?",
        "Residuals vs Fitted 呈明显的左窄右宽喇叭口，但直线趋势很好。应该采用什么修正，且它会不会改变回归斜率？该出哪张卡？"
      ),
      correctCard: "hc",
      okText: t(
        "<strong>Great play!</strong> Fan shape = heteroscedasticity → use <strong>HC / Sandwich robust SEs</strong> to fix SE and p-values; <strong>OLS slopes stay completely unchanged</strong>!",
        "<strong>出招漂亮！</strong> 喇叭口 = 异方差 → 用 <strong>HC / Sandwich 稳健 SE</strong> 修正标准误与 p 值，<strong>OLS 斜率保持完全不变</strong>！"
      ),
      wrongHint: t("The tool built for a heteroscedastic fan shape is HC / Sandwich robust SE!", "专门对付异方差喇叭口的是 HC / Sandwich 稳健标准误！"),
    },
    {
      title: t("Scenario 2 / 3 · High X right on the regression line", "实战 2 / 3 · 某点 X 极高但稳稳落在回归线上"),
      prompt: t(
        "One point has high Leverage (hᵢ = 0.65) but an Externally Studentized Residual of 0.1 (nearly zero). Is its Cook's D large? Which card fits?",
        "一个数据点的 Leverage hᵢ = 0.65 很高，但它的 Studentized Residual = 0.1 几乎为 0。问它的 Cook's D 大不大？该出哪张卡？"
      ),
      correctCard: "cook",
      okText: t(
        "<strong>Great play!</strong> Cook's D is tiny! Because its residual is near zero, it sits right along the trend and doesn't pull the line off course.",
        "<strong>出招漂亮！</strong> Cook's D 极小！因为残差几乎为 0，它完全顺着趋势线走，没有把回归线拉歪。"
      ),
      wrongHint: t("This tests how Leverage, residuals, and Cook's D relate!", "这是在考 Leverage、残差和 Cook's D 之间的关系！"),
    },
    {
      title: t("Scenario 3 / 3 · A genuine high-salary CEO observation", "实战 3 / 3 · 发现真实极端高薪 CEO 样本"),
      prompt: t(
        "Your salary dataset includes a real CEO with high Cook's D. An intern suggests deleting that row quietly and pretending it was never there. Which card fits?",
        "员工薪资数据里有一位真实存在的 CEO 导致 Cook's D 偏高。实习生提议直接把这行删掉假装没见过。该出哪张卡？"
      ),
      correctCard: "sens",
      okText: t(
        "<strong>Great play!</strong> Never blindly delete genuine observations! Confirm it's not a data error, then run a <strong>sensitivity analysis</strong> comparing results with and without it and report transparently.",
        "<strong>出招漂亮！</strong> 绝不盲删真实样本！先确认非录入错误，再做<strong>敏感性分析</strong>对比保留与剔除的结果并透明报告。"
      ),
      wrongHint: t("For genuine extreme cases, use Sensitivity Analysis rather than quietly dropping rows!", "遇到真实极端点该用「敏感性分析」而不是偷偷删行！"),
    },
  ];

  const steps = [
    {
      badge: t("Chapter 6 Tool Cards · 4 Unlocked", "第 6 章 工具卡 · 已解锁 4 张"),
      badgeTone: "amber",
      title: t("Chapter 6 Diagnostics & Influence Deck", "第 6 章 诊断与强影响点卡组"),
      body: t("Tap each card to review its rule, then play 3 scenario drills to complete all 6 chapters' decks!", "点卡片复习考场规则，接着打通 3 道实战出牌，集齐全部 6 周卡组！"),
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
                el("div", {}, [
                  el("div", { className: "tool-name", text: c.name }),
                  el("div", { className: "tool-sub", text: c.en }),
                ]),
              ]),
              el("div", { className: "tool-rule", html: open ? `<strong>${t("Rule:", "口诀：")}</strong>${c.rule}<div class="tool-formula">${c.formula}</div>` : t("Tap to expand →", "点开查看口诀与公式 →") }),
            ]));
          });
        }
        render();
      },
    },
    ...SCENARIOS.map((sc) => ({
      badge: sc.title,
      badgeTone: "teal",
      title: t("Play the right card!", "选出最对症的工具卡！"),
      body: sc.prompt,
      mount({ stageHost, unlock }) {
        let solved = false;
        const deck = el("div", { className: "card-deck" });
        const fb = el("div", { className: "feedback-box", style: { display: "none" } });
        stageHost.appendChild(deck);
        stageHost.appendChild(fb);
        function render(picked) {
          deck.innerHTML = "";
          CARDS.forEach((c) => {
            let cls = "tool-card";
            if (picked === c.id) cls += c.id === sc.correctCard ? " correct" : " wrong";
            else if (solved && c.id === sc.correctCard) cls += " correct";
            deck.appendChild(el("div", {
              className: cls,
              onClick: () => {
                if (solved) return;
                if (c.id === sc.correctCard) {
                  solved = true;
                  fb.className = "feedback-box ok"; fb.style.display = "block"; fb.innerHTML = sc.okText;
                  unlock();
                } else {
                  fb.className = "feedback-box bad"; fb.style.display = "block"; fb.innerHTML = sc.wrongHint;
                }
                render(c.id);
              },
            }, [
              el("div", { className: "tool-card-top" }, [
                el("div", { className: "tool-icon", text: c.icon }),
                el("div", {}, [el("div", { className: "tool-name", text: c.name }), el("div", { className: "tool-sub", text: c.en })]),
              ]),
              el("div", { className: "tool-rule", text: c.formula }),
            ]));
          });
        }
        render(null);
      },
      locked: true,
    })),
  ];

  return createStepPlayer({ container, steps, finishLabel: t("Chapter 6 complete! Unlock Full Course Review & Mock Exam", "第 6 章 全通关！解锁总复习与全真模拟"), onComplete });
}
