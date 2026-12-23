// Stage 4.4: Week 4 Clinic (2 interactive repair cases)
import { el, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW4Clinic(container, onComplete) {
  const steps = [
    {
      badge: "急诊 1 / 2 · MI 参数与合并排雷",
      badgeTone: "coral",
      title: "同事看 Trace Plot 一直在往上飘，决定把 m 改成 100！",
      body:
        "队友跑完 <code>mice(df, m = 5, maxit = 5)</code> 后发现 trace plot 的 5 条链还在单调上升、没有互相交织。他说：<em>「那我把 m 改成 100，再把 100 份数据求平均合成一张表跑回归！」</em> 选出最完整的修复处方：",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: "<strong>双病灶：</strong>① 调错参数治不收敛；② 错误合并原始数据集！" });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 改大 <strong>maxit</strong>（如 20–30）让迭代链收敛交织；然后对 m 份数据<strong>分别跑 lm()</strong>，最后用 <strong>Rubin's Rules</strong> 合并系数与总方差 T。",
              "B. 只要把 m 改成 100 就能收敛，然后平均成一张表即可。",
              "C. 直接删掉所有含 NA 的行最省事。",
            ],
            correctIndex: 0,
            okText: "<strong>药到病除！</strong> <code>maxit</code> 治不收敛，<code>Impute → Analyze → Pool</code> 保留组内+组间全部不确定性。",
            badText: "不对哦！<code>m</code> 是并行链条数，链本身没跑够步数需要加大 <code>maxit</code>，而且绝不能把 m 份原始数据平均成一张表！",
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>加大 maxit 收敛，严格按 Impute → Analyze → Pool 执行。";
              unlock();
            },
          })
        );
      },
    },
    {
      badge: "急诊 2 / 2 · 拿 Train MSE 选高阶多项式",
      badgeTone: "coral",
      title: "修复「9 阶多项式 Train MSE 最低所以最好」的误判",
      body:
        "模型 A（2 阶）：Train MSE = 8.1，5-Fold CV MSE = 8.5。<br/>模型 B（9 阶）：Train MSE = 1.2，5-Fold CV MSE = 24.3。<br/>队友选了模型 B 并说它拟合完美。怎么修？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: "<strong>病灶：</strong>模型 B 严重过拟合（Train 1.2 vs CV 24.3）！" });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 选模型 B，因为 Train MSE 越低泛化能力越强。",
              "B. 选<strong>模型 A</strong>：预测任务应以新数据误差（CV / Test MSE）为准；模型 B 虽然 Train MSE 极低，但 CV MSE 暴涨到 24.3，属于典型<strong>过拟合 (Overfitting)</strong>。",
              "C. 两个模型一样好，把它们平均就行。",
            ],
            correctIndex: 1,
            okText: "<strong>修复成功！</strong> 做预测选模型只认 <strong>Held-out / CV MSE</strong>，绝不看 Train MSE！",
            badText: "Train MSE 越低往往只是死记硬背了训练噪声，看 CV MSE 才能判断对新数据的预测力！",
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>选择 CV MSE 更低的模型 A，避开过拟合。";
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "急诊通关，解锁 Week 4 工具卡", onComplete });
}
