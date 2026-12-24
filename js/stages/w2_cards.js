// Stage 2.5: 第 2 章 Tool Cards & Exam Scenarios
import { t, el, createStepPlayer  } from "../engine.js";

export function mountW2Cards(container, onComplete) {

const CARDS = [
  { id: "design", icon: "🧪", name: t("Experiment vs Observational", "实验 vs 观察 & 混淆"), en: "Experiment vs Observational & Confounding", rule: t("Only randomized experiments support causation; observational studies have confounders and show association only.", "随机实验才能推因果；观察性研究有混淆变量，只能下关联结论。"), formula: "Randomization → Causal | Observational → Association" },
  { id: "eda", icon: "🔍", name: t("EDA vs CDA (Plot First)", "EDA vs CDA（先画图）"), en: "Exploratory vs Confirmatory Analysis", rule: t("Anscombe's Quartet shows identical numbers can hide curves or outliers; EDA generates ideas, CDA confirms on new data.", "Anscombe 警示：相同回归数字可能藏着弧线/异常点；EDA 找线索，CDA 才用独立数据做验证。"), formula: "Plot first! EDA ≠ CDA" },
  { id: "mech", icon: "🧩", name: "MCAR / MAR / MNAR", en: "Missing Data Mechanisms", rule: t("MCAR depends on nothing; MAR depends on other observed variables; MNAR depends on the missing value itself.", "MCAR 与所有变量无关；MAR 取决于已观测其他变量；MNAR 取决于缺失值本身。"), formula: "P(Miss | Nothing) / P(Miss | Obs) / P(Miss | Unobs)" },
  { id: "cycle", icon: "🔁", name: t("Data Science Cycle & Research Design", "数据科学周期与研究设计"), en: "Data Science Cycle, Operationalization & Data Sources", rule: t("Always define the problem, collect (obtain) data, process data and clean data; hypotheses only if possible. Operationalize vague questions, choose a matching model/test, and check data sources. Own data is not always better than secondary data.", "总是要定义问题、收集（取得）数据、处理数据、清理数据；假设若可能才提出。把模糊问题操作化，选择匹配的模型／检验，并检查数据来源。自己的数据并不总比二手数据好。"), formula: t("Define → Collect → Process → Clean (always)", "定义 → 收集 → 处理 → 清理（总是需要）") },
  { id: "rates", icon: "📉", name: t("Nonresponse Rates & FMI", "未应答率与 FMI"), en: "Nonresponse Rates, Covariance Coverage & FMI", rule: t("Compute percent missing per variable; attrition uses the previous wave; complete-case proportion is nearly useless; covariance coverage counts pairs observed together; FMI belongs to an estimated parameter and is computed after treatment.", "缺失百分比按每个变量计算；流失率用上一波作分母；完整个案比例几乎没用；协方差覆盖率数同时观测到的变量对；FMI 属于某个估计参数，在处理后才能计算。"), formula: "cov coverage = both observed / N" },
  { id: "adhoc", icon: "⚠️", name: t("Bad, Okay & Good Methods", "不好、尚可与好的方法"), en: "Missing Data Treatments: Bad, Okay & Good", rule: t("Bad: listwise, pairwise, mean substitution (pulls slopes down), deterministic regression imputation (pushes them up), available-item averaging, LOCF. Okay: stochastic regression imputation (SE too small). Good: MI, Bayesian modeling, FIML.", "不好：整行删除、成对删除、均值替代（拉低斜率）、确定性回归插补（推高斜率）、可用题项平均、LOCF。尚可：随机回归插补（SE 偏小）。好：MI、贝叶斯建模、FIML。"), formula: t("Avoid Mean Imp → Use MI (Ch. 4)", "Avoid Mean Imp → Use MI (第 4 章)") },
];

const SCENARIOS = [
  {
    title: t("Practice 1 / 3 · High earners skip income", "实战 1 / 3 · 高薪人群不愿填收入"),
    prompt: t("In a survey, people with higher incomes are less likely to report income, and no other variable explains it. Which card applies?", "问卷调查里，收入本身越高的人越不愿意填写「年收入」一栏，且表里没有其他变量能完全解释这种漏填。这属于哪种缺失？该出哪张卡？"),
    correctCard: "mech",
    okText: t("<strong>Correct!</strong> Missingness depends directly on the unobserved income itself → <strong>MNAR</strong>.", "<strong>出招正确！</strong> 缺失概率直接依赖未观测到的收入本身 → <strong>MNAR</strong>。"),
    wrongHint: t("Think about which card classifies MCAR, MAR, and MNAR!", "这是在考缺失原因属于 MCAR / MAR / MNAR 中的哪一种！"),
  },
  {
    title: t("Practice 2 / 3 · Identical tables, different shapes", "实战 2 / 3 · 两套数据回归表完全一样"),
    prompt: t("Two datasets give identical b₀, b₁, R², and p-values, yet one is linear and the other is a parabola. Which card warns against this?", "两份数据集算出的 b₀、b₁、R² 和 p 值全都一模一样，但一份是完美直线，另一份是明显抛物线。该亮出哪张卡提醒队友？"),
    correctCard: "eda",
    okText: t("<strong>Spot on!</strong> That is Anscombe's Quartet—always plot first with <strong>EDA</strong>!", "<strong>出招正确！</strong> Anscombe's Quartet 的经典教训：建模前一定要先画图做 <strong>EDA</strong>！"),
    wrongHint: t("Which card reminds you to plot your data before trusting summary numbers?", "想想是哪张卡强调「不能只看数字摘要，必须先画图」？"),
  },
  {
    title: t("Practice 3 / 3 · Filling all NAs with the mean", "实战 3 / 3 · 老板想把 NA 全填成平均数"),
    prompt: t("With 25% missing data, a teammate suggests filling every NA with the column mean to keep N high and get smaller p-values. Which card stops them?", "数据有 25% 缺失，同事提议「把 NA 全填成列均值，这样样本量不损失，p 值还会更显著」。该出哪张卡拦住他？"),
    correctCard: "adhoc",
    okText: t("<strong>Nice!</strong> Mean imputation makes p-values look smaller only because it shrinks variance and underestimates SE—creating false positives!", "<strong>出招正确！</strong> 均值填补之所以“p 值更显著”，是因为它人为压扁方差、严重低估 SE，制造的是<strong>假显著</strong>！"),
    wrongHint: t("They are falling for the Mean Imputation trap—play the card that counters it!", "同事要用的是典型的 Mean Imputation 陷阱，出那张专门反制它的卡！"),
  },
];

  const steps = [
    {
      badge: t("Chapter 2 Cards · 6 Unlocked", "第 2 章 工具卡 · 已解锁 6 张"),
      badgeTone: "amber",
      title: t("Chapter 2's 6 core concept cards", "第 2 章 核心招式已入袋"),
      body: t("Tap any card to review its rule and formula, then solve 3 quick scenarios.", "点卡片可查看英文术语与白话规则，然后直接打通 3 道实战题。"),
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
      nextLabel: t("Start practice", "带上卡组，开始实战"),
    },
    ...SCENARIOS.map((sc, i) => ({
      badge: t(`Practice · ${i + 1} / ${SCENARIOS.length}`, `练习 · ${i + 1} / ${SCENARIOS.length}`),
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
      nextLabel: i === SCENARIOS.length - 1 ? t("Finish Chapter 2", "完成第 2 章全部关卡") : t("Next question", "下一题"),
    })),
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Chapter 2 complete!", "第 2 章 完成！"), onComplete });
}
