// Stage 1.5: 第 1 章 Tool Cards (5 unlocked plain-language cards + 4 exam scenarios)
import { t, el, createStepPlayer  } from "../engine.js";

export function mountW1Cards(container, onComplete) {

const CARDS = [
  {
    id: "slr",
    icon: "📐",
    name: t("SLR Equation & Residuals", "SLR 回归方程与残差"),
    en: "Simple Linear Regression & Residual",
    rule: t("Use ŷ = β̂₀ + β̂₁X for the average trend; residual is always eᵢ = actual yᵢ − predicted ŷᵢ. Distinguish population (β, ε) from sample (β̂, e).", "用直线 ŷ = β̂₀ + β̂₁X 预测平均趋势；残差永远是 eᵢ = 真实值 yᵢ − 预测值 ŷᵢ。区分总体 (β, ε) 与样本 (β̂, e)。"),
    formula: "ŷᵢ = β̂₀ + β̂₁xᵢ  |  eᵢ = yᵢ − ŷᵢ",
  },
  {
    id: "ols",
    icon: "🧲",
    name: t("OLS & Centering", "OLS 最小二乘法与中心化"),
    en: "OLS & Centering (X − X̄)",
    rule: t("OLS finds the unique line minimizing Σeᵢ². Centering X makes the intercept the predicted Y at mean X and shrinks SE(b₀), while leaving slope and R² unchanged.", "OLS 通过最小化残差平方和 Σeᵢ² 唯一确定最佳拟合线；中心化 X 让截距成为均值处的预测值且缩小截距 SE，斜率与 R² 不变。"),
    formula: "min Σ(yᵢ − ŷᵢ)²  |  X_c = X − X̄",
  },
  {
    id: "r2",
    icon: "📊",
    name: t("R² (Variance Explained)", "R² 解释方差比"),
    en: "Coefficient of Determination (R²)",
    rule: t("Share of Y's total variation explained by the line over guessing Ȳ. High R² proves neither causation nor linearity.", "衡量直线比“全猜均值 Ȳ”多解释了多少比例的 Y 方差。高 R² 既不证明因果，也不保证关系是线性的。"),
    formula: "R² = SS_reg / SS_tot = 1 − SS_res / SS_tot",
  },
  {
    id: "tp",
    icon: "⚖️",
    name: t("t-Test & p-Value", "t 检验与 p 值"),
    en: "t-statistic & Two-tailed p-value",
    rule: t("t measures how many SEs the sample slope is from the null value. p-value is the probability of seeing a result at least this extreme if H₀ is true—not P(H₀ is true).", "t 量出样本斜率离假设值有多少个 SE；p 值是在 H₀ 为真前提下看到至少这么极端结果的概率，不是 H₀ 为真的概率。"),
    formula: "t = (β̂₁ − β₁,₀) / SE(β̂₁),  df = n − 2",
  },
  {
    id: "ci",
    icon: "📏",
    name: t("95% Confidence Interval", "95% 置信区间"),
    en: "95% Confidence Interval",
    rule: t("Gives a plausible range for the slope; 95% is long-run coverage. 0 outside the 95% CI ⇔ two-tailed p < 0.05 (reject H₀).", "给出斜率的合理估计范围；95% 指方法的长期覆盖率。0 落在 95% CI 之外 ⇔ 双侧检验 p < 0.05（拒绝 H₀）。"),
    formula: "β̂₁ ± t*_(n−2) · SE(β̂₁)",
  },
];

const SCENARIOS = [
  {
    title: t("Practice 1 / 4 · Meaningless intercept?", "实战 1 / 4 · 截距无意义怎么办？"),
    prompt: t("Predicting adult weight Y from height X (150–195 cm) gives an uninterpretable intercept of −95 kg. Your advisor suggests centering X. Which card applies?", "用成年人身高 X（范围 150~195 cm）预测体重 Y，直接回归得到截距 −95 kg 没法解释。导师让你对 X 做中心化处理，下面哪张工具卡 & 结论正确？"),
    correctCard: "ols",
    okText: t("<strong>Great play!</strong> After centering X_c = X − X̄, the intercept becomes predicted weight at average height, while slope β̂₁ and R² stay 100% unchanged.", "<strong>出招漂亮！</strong> 中心化 X_c = X − X̄ 后，截距变成「平均身高者的预测体重」，斜率 β̂₁ 和 R² 保持 100% 不变。"),
    wrongHint: t("Try again! Which card fixes a meaningless X = 0 intercept without changing the slope?", "翻车了！想想是哪张卡专门解决「X = 0 没意义但不想改变斜率」的问题？"),
  },
  {
    title: t("Practice 2 / 4 · Testing a non-zero slope", "实战 2 / 4 · 检验斜率是否等于非零值"),
    prompt: t("Given sample slope β̂₁ = −3 and SE = 0.5, we test <strong>H₀: β₁ = −1</strong> (not 0!). What is the t-statistic, and which card applies?", "题目问：样本斜率 β̂₁ = −3，SE = 0.5，现在要检验零假设 <strong>H₀: β₁ = −1</strong>（注意不是 0！），问检验统计量 t 是多少？该出哪张卡？"),
    correctCard: "tp",
    okText: t("<strong>Nice!</strong> Using the general form t = (β̂₁ − β₁,₀) / SE = (−3 − (−1)) / 0.5 = <strong>−4</strong> (4 SEs below −1).", "<strong>出招漂亮！</strong> 用一般形式 t = (β̂₁ − β₁,₀) / SE = (−3 − (−1)) / 0.5 = <strong>−4</strong>（样本斜率比假设值 −1 低了 4 个 SE）。"),
    wrongHint: t("Try again! You are given β̂₁, SE, and a null value β₁,₀ to compute a t-statistic.", "翻车了！题目给了样本斜率、SE 和零假设指定值 β₁,₀，要算的是检验统计量 t。"),
  },
  {
    title: t("Practice 3 / 4 · Judge significance from CI alone", "实战 3 / 4 · 只看区间秒判显著性"),
    prompt: t("No p-value is given—only a slope's <strong>95% CI = [0.22, 0.78]</strong>. Can you reject H₀: β₁ = 0 at α = 0.05? Which card applies?", "题干没给 p 值，只给了某回归斜率的 <strong>95% CI = [0.22, 0.78]</strong>，问在 α = 0.05 下能否拒绝 H₀: β₁ = 0？该出哪张卡？"),
    correctCard: "ci",
    okText: t("<strong>Spot on!</strong> Since <strong>0 is outside [0.22, 0.78]</strong>, two-tailed p < 0.05, so reject H₀!", "<strong>出招漂亮！</strong> 因为 <strong>0 落在 [0.22, 0.78] 之外</strong>，等价于双侧 p < 0.05，直接拒绝 H₀！"),
    wrongHint: t("Try again! You only have a 95% CI—check whether 0 falls inside it.", "翻车了！题干没给 p 值，只给了 95% 置信区间，靠区间与 0 的位置关系就能秒答。"),
  },
  {
    title: t("Practice 4 / 4 · Debunk “high R² = causation”", "实战 4 / 4 · 拆穿“高拟合 = 因果”"),
    prompt: t("A claim states: “Multiple R-squared = 0.82 proves X causes Y and the relationship must be linear.” Which card refutes it?", "综合测验选项声称：「模型 Multiple R-squared = 0.82，说明 X 是导致 Y 变化的主要原因，且二者一定是线性关系。」该出哪张卡驳倒它？"),
    correctCard: "r2",
    okText: t("<strong>Well played!</strong> R² = 0.82 only means the line explains 82% of sample variance in Y—it proves neither causation nor linearity.", "<strong>出招漂亮！</strong> R² = 0.82 只说明直线解释了样本中 82% 的 Y 方差，既不能推导因果，也不能证明线性假设成立。"),
    wrongHint: t("Try again! The claim misuses Multiple R-squared to argue for causation and linearity.", "翻车了！选项是在滥用 Multiple R-squared 下因果和线性结论，亮出对应的那张卡！"),
  },
];

  const steps = [
    {
      badge: t("Reference Cards · 5 Unlocked", "工具卡 · 已解锁 5 张"),
      badgeTone: "amber",
      title: t("Chapter 1's 5 core ideas, distilled into plain cards", "第 1 章 全部核心招式，已凝结成 5 张白话卡"),
      body: t("Tap any card to expand its formula, then use this deck to solve 4 quick practice scenarios.", "每一张都是你刚才亲手学懂的概念。点任意卡片可以展开它的考试公式，看完就用这副手牌打通 4 道实战题。"),
      mount({ stageHost }) {
        let openId = "slr";
        const deck = el("div", { className: "card-deck" });
        stageHost.appendChild(deck);

        function renderDeck() {
          deck.innerHTML = "";
          CARDS.forEach((c) => {
            const isOpen = openId === c.id;
            const card = el("div", {
              className: `tool-card ${isOpen ? "selected" : ""}`,
              onClick: () => { openId = c.id; renderDeck(); },
            }, [
              el("div", { className: "tool-card-top" }, [
                el("div", { className: "tool-icon", text: c.icon }),
                el("div", {}, [
                  el("div", { className: "tool-name", text: c.name }),
                  el("div", { className: "tool-en", text: c.en }),
                ]),
              ]),
              isOpen ? el("div", { className: "tool-rule", text: c.rule }) : null,
              isOpen ? el("div", { className: "tool-formula", text: c.formula }) : null,
            ]);
            deck.appendChild(card);
          });
        }
        renderDeck();
      },
      nextLabel: t("Start practice", "带上卡组，开始实战"),
    },
    ...SCENARIOS.map((sc, sIdx) => ({
      badge: t(`Practice · ${sIdx + 1} / ${SCENARIOS.length}`, `考场出招 · ${sIdx + 1} / ${SCENARIOS.length}`),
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

        const cardNodes = CARDS.map((c) => {
          const node = el("div", {
            className: "tool-card",
            onClick: () => {
              if (solved) return;
              cardNodes.forEach((x) => x.classList.remove("wrong"));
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
                node.style.animation = "shake 0.3s ease";
                setTimeout(() => { node.style.animation = ""; }, 320);
                fb.className = "feedback-box bad";
                fb.innerHTML = t(`<strong>Not quite:</strong> You played "${c.name}". ${sc.wrongHint}`, `<strong>翻车原因：</strong>你打出了「${c.name}」。${sc.wrongHint}`);
              }
            },
          }, [
            el("div", { className: "tool-card-top" }, [
              el("div", { className: "tool-icon", text: c.icon }),
              el("div", {}, [
                el("div", { className: "tool-name", text: c.name }),
                el("div", { className: "tool-en", text: c.en }),
              ]),
            ]),
          ]);
          deck.appendChild(node);
          return node;
        });
      },
      nextLabel: sIdx === SCENARIOS.length - 1 ? t("Finish Chapter 1", "完成第 1 章全部关卡") : t("Next question", "下一题"),
    })),
  ];

  return createStepPlayer({
    container,
    steps,
    finishLabel: t("Chapter 1 complete! Back to hub", "第 1 章 完成！返回总览"),
    onComplete,
  });
}
