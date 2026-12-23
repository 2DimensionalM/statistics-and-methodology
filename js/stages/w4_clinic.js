// Stage 4.4: 第 4 章 Clinic (2 interactive repair cases)
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW4Clinic(container, onComplete) {
  const steps = [
    {
      badge: t("Case 1 / 2 · MI Convergence & Pooling", "练习 1 / 2 · MI 参数与合并排雷"),
      badgeTone: "coral",
      title: t("Trace plot is still drifting upward — your teammate raises m to 100!", "同事看 Trace Plot 一直在往上飘，决定把 m 改成 100！"),
      body:
        t("After running <code>mice(df, m = 5, maxit = 5)</code>, the 5 chains in the trace plot are still drifting upward without mixing. Your teammate says: <em>“Let's set m = 100, then average all 100 datasets into one table for regression!”</em> Pick the fix:", "队友跑完 <code>mice(df, m = 5, maxit = 5)</code> 后发现 trace plot 的 5 条链还在单调上升、没有互相交织。他说：<em>「那我把 m 改成 100，再把 100 份数据求平均合成一张表跑回归！」</em> 选出最完整的修复处方："),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Two bugs:</strong> (1) wrong parameter for convergence; (2) averaging raw imputed datasets!", "<strong>双病灶：</strong>① 调错参数治不收敛；② 错误合并原始数据集！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Increase <strong>maxit</strong> (e.g. 20–30) so chains converge and mix; then fit <strong>lm() separately</strong> on each of the m datasets and pool estimates and total variance T with <strong>Rubin's Rules</strong>.", "A. 改大 <strong>maxit</strong>（如 20–30）让迭代链收敛交织；然后对 m 份数据<strong>分别跑 lm()</strong>，最后用 <strong>Rubin's Rules</strong> 合并系数与总方差 T。"),
              t("B. Setting m = 100 fixes convergence, and averaging into one table is fine.", "B. 只要把 m 改成 100 就能收敛，然后平均成一张表即可。"),
              t("C. Just delete every row with an NA.", "C. 直接删掉所有含 NA 的行最省事。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Fixed!</strong> <code>maxit</code> fixes convergence, and <code>Impute → Analyze → Pool</code> preserves both within- and between-imputation uncertainty.", "<strong>药到病除！</strong> <code>maxit</code> 治不收敛，<code>Impute → Analyze → Pool</code> 保留组内+组间全部不确定性。"),
            badText: t("Not quite! <code>m</code> is the number of datasets; chains that haven't converged need larger <code>maxit</code>, and never average raw imputed tables!", "不对哦！<code>m</code> 是并行链条数，链本身没跑够步数需要加大 <code>maxit</code>，而且绝不能把 m 份原始数据平均成一张表！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Raise maxit for convergence and follow Impute → Analyze → Pool.", "<strong>已修复：</strong>加大 maxit 收敛，严格按 Impute → Analyze → Pool 执行。");
              unlock();
            },
          })
        );
      },
    },
    {
      badge: t("Case 2 / 2 · Choosing by Training MSE", "练习 2 / 2 · 拿 Train MSE 选高阶多项式"),
      badgeTone: "coral",
      title: t("Fix picking a degree-9 polynomial just because Training MSE is lowest", "修复「9 阶多项式 Train MSE 最低所以最好」的误判"),
      body:
        t("Model A (degree 2): Train MSE = 8.1, 5-Fold CV MSE = 8.5.<br/>Model B (degree 9): Train MSE = 1.2, 5-Fold CV MSE = 24.3.<br/>Your teammate picks Model B for its tiny Train MSE. How do you fix this?", "模型 A（2 阶）：Train MSE = 8.1，5-Fold CV MSE = 8.5。<br/>模型 B（9 阶）：Train MSE = 1.2，5-Fold CV MSE = 24.3。<br/>队友选了模型 B 并说它拟合完美。怎么修？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Bug:</strong> Model B is severely overfitting (Train 1.2 vs CV 24.3)!", "<strong>病灶：</strong>模型 B 严重过拟合（Train 1.2 vs CV 24.3）！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Pick Model B—lower Train MSE means stronger generalization.", "A. 选模型 B，因为 Train MSE 越低泛化能力越强。"),
              t("B. Pick <strong>Model A</strong>: judge predictive models by out-of-sample error (CV / Test MSE); Model B's CV MSE of 24.3 is textbook <strong>overfitting</strong>.", "B. 选<strong>模型 A</strong>：预测任务应以新数据误差（CV / Test MSE）为准；模型 B 虽然 Train MSE 极低，但 CV MSE 暴涨到 24.3，属于典型<strong>过拟合 (Overfitting)</strong>。"),
              t("C. Both models are equally good; just average them.", "C. 两个模型一样好，把它们平均就行。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Fixed!</strong> For prediction, select models using <strong>held-out / CV MSE</strong>, never Training MSE.", "<strong>修复成功！</strong> 做预测选模型只认 <strong>Held-out / CV MSE</strong>，绝不看 Train MSE！"),
            badText: t("A tiny Train MSE often just means memorizing training noise—check CV MSE for real predictive power!", "Train MSE 越低往往只是死记硬背了训练噪声，看 CV MSE 才能判断对新数据的预测力！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Pick Model A with the lower CV MSE to avoid overfitting.", "<strong>已修复：</strong>选择 CV MSE 更低的模型 A，避开过拟合。");
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish clinic & open Chapter 4 cards", "急诊完成，解锁 第 4 章 工具卡"), onComplete });
}
