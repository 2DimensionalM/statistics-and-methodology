// Stage 6.4: 第 6 章 Clinic (2 interactive repair cases)
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW6Clinic(container, onComplete) {
  const steps = [
    {
      badge: t("Drill 1 / 2 · The Normality Myth", "练习 1 / 2 · 正态性假设大误解"),
      badgeTone: "coral",
      title: t("A teammate sees a skewed Y histogram and says “we can't run linear regression!”", "队友看了 Y 的直方图偏态，说「不能跑线性回归」！"),
      body:
        t("Your teammate plots histograms of X and Y, sees neither is bell-shaped, and declares: <em>“That violates the normality assumption—lm() is ruined!”</em> Fix this classic misconception:", "队友画了自变量 X 和因变量 Y 的直方图，发现两者都不是钟形正态分布，于是直接宣布：<em>「违背了线性回归的正态性假设，整个 lm() 报废！」</em> 帮他修好这个经典误解："),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Diagnosis:</strong> Confusing “errors ε are normal” with “X or Y must be normal”!", "<strong>病灶：</strong>把「误差 ε 正态」误以为是「X 或 Y 本身必须正态」！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Normality applies to the <strong>errors ε (checked via a residual Q-Q plot)</strong>—<strong>raw X and Y do not need to be normal</strong>!", "A. 线性回归的正态性假设针对的是<strong>误差 ε（通过残差 e 的 Q-Q 图检查）</strong>，<strong>完全不要求 X 或 Y 本身服从正态分布</strong>！"),
              t("B. The teammate is right—even a 0/1 dummy isn't normal, so it can't go in a regression.", "B. 队友说得对，0/1 虚拟变量也不正态，所以不能放进回归。"),
              t("C. As long as R² > 0.5, normality must hold.", "C. 只要 R² > 0.5 就说明正态性一定成立。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Nailed it!</strong> Remember: <strong>assumptions are about errors (ε), evaluated via residuals (e)</strong>—never the marginal distributions of X or Y!", "<strong>秒杀考坑！</strong> 记住那句话：<strong>Assumptions are about errors (ε), evaluated via residuals (e)</strong> — 绝不是 X 或 Y 本身的边缘分布！"),
            badText: t("Think of a 0/1 dummy variable—obviously not normal, yet completely valid in OLS! Normality is about the <strong>errors/residuals</strong>.", "想想 0/1 的 Dummy 变量，它显然不是正态分布，但它照样可以放进线性回归！正态性要求的是<strong>误差/残差</strong>！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Use the Normal Q-Q plot of residuals to check normality.", "<strong>已修复：</strong>改用残差的 Normal Q-Q 图检查正态性假设。");
              unlock();
            },
          })
        );
      },
    },
    {
      badge: t("Drill 2 / 2 · Checking Independence with a Residual Plot", "练习 2 / 2 · 把「独立性」交给残差图"),
      badgeTone: "coral",
      title: t("Each student is measured 5 times—can an ordinary residual plot catch non-independence?", "同一批学生每人测了 5 次，画普通残差图能查出违背独立性吗？"),
      body:
        t("A study measures 30 students once a week for 5 weeks (150 rows) and fits plain OLS. Your teammate says: <em>“Residuals vs Fitted looks even, so independence is definitely fine!”</em>", "研究对 30 名学生每人连续 5 周测了 5 次成绩（共 150 行），直接跑普通 OLS。队友说：<em>「我看 Residuals vs Fitted 挺均匀的，所以独立性假设肯定没问题！」</em>"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Diagnosis:</strong> Repeated measures violate independence, and a plain residual plot won't show it!", "<strong>病灶：</strong>重复测量违背独立性，而普通残差图看不出来！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. <strong>Independence is judged mainly from study design</strong>: 5 repeated scores per student are correlated (not 150 independent observations), which an ordinary Residuals vs Fitted plot usually hides while SE is underestimated!", "A. <strong>独立性 (Independence) 主要靠研究数据结构判断</strong>：同一学生反复测 5 次存在组内相关（并非 150 份独立信息），普通 Residuals vs Fitted 图通常查不出来，会低估 SE！"),
              t("B. No fan shape in Residuals vs Fitted guarantees 100% independence.", "B. 只要 Residuals vs Fitted 没喇叭口，独立性就 100% 成立。"),
              t("C. Duplicating the dataset fixes independence.", "C. 把样本复制两遍就能修好独立性。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Spot on!</strong> Among LINE, L/N/E are checked via residual plots, whereas <strong>I (Independence) must be judged from the data-collection/clustering/repeated-measures design</strong>!", "<strong>精准排雷！</strong> 四个假设里，L/N/E 主要看残差图，而 <strong>I (Independence) 必须从数据采集/聚类/重复测量设计本身判断</strong>！"),
            badText: t("An ordinary Residuals vs Fitted plot mixes everyone's points together—you can't tell which points came from the same person!", "普通 Residuals vs Fitted 图把不同人的点混在一起，根本看不出「哪些点来自同一个人」！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Recognize repeated-measures non-independence from the design (use clustered SEs or multilevel models).", "<strong>已修复：</strong>从研究设计识别重复测量非独立性（需聚类稳健 SE 或多层模型）。");
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish Error Clinic & unlock Ch. 6 Cards", "急诊完成，解锁 第 6 章 工具卡"), onComplete });
}
