// Stage 2.4: 第 2 章 Clinic (2 interactive repair cases)
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW2Clinic(container, onComplete) {
  const steps = [
    {
      badge: t("Case 1 / 2 · Missingness Diagnosis", "练习 1 / 2 · 缺失机制诊断"),
      badgeTone: "coral",
      title: t("A team mistook MAR for MCAR — fix their diagnosis!", "团队把 MAR 错当成 MCAR，帮他们纠偏！"),
      body:
        t("In a hospital survey, <strong>45% of young patients skip annual medical cost, vs 5% of older patients</strong>—yet within each age group, skipping does not depend on the cost itself. A teammate says: <em>“Missingness doesn't depend on cost, so it's MCAR and listwise deletion is fine!”</em>", "医院调查发现：<strong>年轻患者漏填「年度体检费用」的比例高达 45%，而老年患者只有 5%</strong>；但在同一年龄层内，漏填与否跟费用高低无关。同事说：<em>「这说明缺失和费用本身无关，所以是 MCAR，直接 Listwise 删除完全没问题！」</em>"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Bug:</strong> Missingness depends on observed Age — that is MAR, not MCAR!", "<strong>病灶：</strong>把「与已观测变量年龄有关」误判成了 MCAR！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. The teammate is right: if it doesn't depend on cost itself, it must be MCAR.", "A. 同事说得对，只要跟费用本身无关就一定是 MCAR。"),
              t("B. Wrong! Missingness depends on an <strong>observed variable (Age)</strong>, which is <strong>MAR</strong>, not MCAR. Listwise deletion skews the sample older and biases estimates.", "B. 错了！缺失概率取决于<strong>已观测变量（年龄）</strong>，这属于 <strong>MAR</strong>，不是 MCAR；直接整行删除会导致样本偏老龄化、估计产生偏差。"),
              t("C. It is MNAR because the missing rate exceeds 40%.", "C. 这属于 MNAR，因为缺失率超过 40%。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Fixed!</strong> The missing percentage does not determine the mechanism: depends on other observed variables = <strong>MAR</strong>; depends on missing value itself = <strong>MNAR</strong>; depends on nothing = <strong>MCAR</strong>.", "<strong>修复成功！</strong> 缺失率高低不决定机制：取决于「其他已观测变量」= <strong>MAR</strong>；取决于「缺失值本身」= <strong>MNAR</strong>；谁都不依赖 = <strong>MCAR</strong>。"),
            badText: t("Check the definition: MCAR requires missingness to be unrelated to <strong>every variable</strong>, observed or unobserved!", "注意定义：MCAR 要求缺失与<strong>任何变量</strong>（无论已观测还是未观测）都无关！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Diagnosed as MAR — use Multiple Imputation instead of listwise deletion.", "<strong>已修复：</strong>正确诊断为 MAR，应采用多重插补（MI）而非简单删行。");
              unlock();
            },
          })
        );
      },
    },
    {
      badge: t("Case 2 / 2 · Causation & EDA", "练习 2 / 2 · 因果与 EDA 排雷"),
      badgeTone: "coral",
      title: t("Fix this report claiming causation without plotting", "修复这份「只看 R² 就下因果结论」的报告"),
      body:
        t("An analyst fits an observational survey regression of heart health (Y) on daily wine glasses (X), sees a positive slope with p = 0.002, and writes: <em>“This proves wine directly improves heart health, and no scatter plot is needed.”</em> Pick the best fix:", "某分析师用观察性调查数据跑出「每天喝红酒杯数 X → 心脏健康分 Y」的回归，看到斜率为正、p = 0.002，立刻写结论：<em>「证明每天喝红酒能直接改善心脏健康，且不需要画散点图检查。」</em> 选出最完整的修复方案："),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Bug:</strong> Claiming causation from observational data + skipping EDA", "<strong>病灶：</strong>观察性数据强推因果 + 跳过 EDA 检查") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. (1) Observational data have <strong>confounders</strong> (income, diet), so we can only claim association, not causation; (2) we must plot the data (<strong>EDA</strong>), because a small p-value can still hide curves or outliers.", "A. ① 观察性数据存在<strong>混淆变量</strong>（如收入、饮食习惯），只能说存在统计关联而非因果；② 必须先画图做 <strong>EDA</strong>（如 Anscombe 所示，相同 p 值下可能藏着弧线或极端异常点）。"),
              t("B. Increasing sample size to 10,000 lets an observational study prove causation.", "B. 只要把样本量扩大到 10000 人，观察性研究就能自动证明因果。"),
              t("C. When p < 0.01, scatter plots are unnecessary.", "C. 只要 p < 0.01，就不需要做 EDA 画散点图了。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Fixed!</strong> Larger N never removes confounding bias, and a small p-value never guarantees linearity or clean data.", "<strong>彻底修好！</strong> 增大样本量也无法消除混淆偏倚；显著的 p 值也不能保证数据没有曲线或异常点。"),
            badText: t("Remember: big N cannot cure confounders, and small p never replaces plotting your data!", "记住：样本量再大也修不好混淆变量；p 值再小也不能替代画图看数据！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Limit claims to association and inspect the data with EDA.", "<strong>已修复：</strong>回归结论限于「关联」，并补做 EDA 可视化检查。");
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish clinic & open Chapter 2 cards", "急诊完成，解锁 第 2 章 工具卡"), onComplete });
}
