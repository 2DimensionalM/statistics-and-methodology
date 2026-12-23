// Stage 5.4: 第 5 章 Clinic (2 interactive repair cases)
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW5Clinic(container, onComplete) {
  const steps = [
    {
      badge: t("Case 1 / 2 · Misreading Interaction Tables", "练习 1 / 2 · R 交互表误读"),
      badgeTone: "coral",
      title: t("Fix: “Main effect isn't significant, so X doesn't matter!”", "修复「主效应不显著所以 X 没用」的经典翻车！"),
      body:
        t("An uncentered interaction model <code>lm(Y ~ X * Z)</code> (Z ranges 20–80) outputs: <code>X: b₁ = 0.05 (p = 0.72)</code>, <code>X:Z: b₃ = 0.12 (p = 0.0001)</code>. A student says: <em>“X has p = 0.72, so X has no effect on Y!”</em> Fix this:", "未中心化的交互模型 <code>lm(Y ~ X * Z)</code>（Z 样本范围是 20~80）输出：<code>X: b₁ = 0.05 (p = 0.72)</code>，<code>X:Z: b₃ = 0.12 (p = 0.0001)</code>。同学说：<em>「X 的 p 值是 0.72 不显著，说明 X 对 Y 没有影响！」</em> 帮他修好："),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Bug:</strong> Treating the conditional slope at Z = 0 (outside the data!) as X's overall effect!", "<strong>病灶：</strong>把 Z = 0（样本外！）的条件斜率误当成了 X 的全局效应！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. The student is right—drop X and keep only X:Z.", "A. 同学说得对，应该直接把 X 从模型里删掉，只留 X:Z。"),
              t("B. <strong>Wrong!</strong> The significant interaction (p = 0.0001) shows X's slope varies strongly with Z; <code>b₁ (p = 0.72)</code> is only the slope at <strong>Z = 0 (far outside 20–80)</strong>. Probe with Simple Slopes or a J-N plot!", "B. <strong>错了！</strong> 交互项高度显著 (p = 0.0001) 说明 X 的斜率随 Z 剧烈变化；<code>b₁ (p=0.72)</code> 仅仅是 <strong>Z = 0（远在样本 20~80 之外）</strong>的斜率，毫无代表性！应看 Simple Slopes 或 J-N 图。"),
              t("C. Drop the interaction term and keep only X and Z.", "C. 应该只保留 X 和 Z，删掉交互项。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Fixed!</strong> By the hierarchy principle, when an interaction is significant, never drop X or declare X useless just because its conditional main effect at Z = 0 is non-significant.", "<strong>神级排雷！</strong> 这也是考试最爱出的分层原则 (Hierarchy)：交互项显著时，绝不能因为低阶主效应不显著就删掉 X 或下结论说 X 没用！"),
            badText: t("Remember: with <code>X:Z</code> in the model, the p-value for <code>X</code> only tests the slope at <strong>Z = 0</strong>!", "记住：有 <code>X:Z</code> 时，<code>X</code> 这一行的 p 值只检验 <strong>Z = 0</strong> 那一点的斜率！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Center Z and probe X's effect across the sample range with Simple Slopes / J-N.", "<strong>已修复：</strong>用中心化 + Simple Slopes / J-N 图探查样本范围内 X 的真实效应。");
              unlock();
            },
          })
        );
      },
    },
    {
      badge: t("Case 2 / 2 · Multi-Group Moderation Test", "练习 2 / 2 · 多组分类调节检验"),
      badgeTone: "coral",
      title: t("With 3 moderator groups, don't rely on one interaction p-value!", "3 个组做调节，不能只看 1 个交互项 p 值！"),
      body:
        t("In <code>lm(Y ~ X * Group)</code> with 3 levels of Group (A/B/C), R outputs <code>X:GroupB (p = 0.04)</code> and <code>X:GroupC (p = 0.31)</code>. How do you test whether Group overall moderates X → Y?", "模型 <code>lm(Y ~ X * Group)</code> 中 <code>Group</code> 有 3 个水平（A/B/C），R 输出了 2 个交互项 <code>X:GroupB (p = 0.04)</code> 和 <code>X:GroupC (p = 0.31)</code>。怎么严格检验「Group 整体上是否调节了 X 对 Y 的关系」？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Task:</strong> Pick the right overall test for a 3-group categorical moderator", "<strong>任务：</strong>为多水平分类调节选出正确的整体检验") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Drop both interaction terms together and run <span class='term-pill teal'>anova(lm(Y ~ X + Group), lm(Y ~ X * Group))</span> (joint ΔF test).", "A. 拿掉整组交互项，用嵌套模型比较 <span class='term-pill teal'>anova(lm(Y ~ X + Group), lm(Y ~ X * Group))</span>（联合 ΔF 检验）。"),
              t("B. Seeing X:GroupB p = 0.04 is already enough; no joint test needed.", "B. 只要看到 X:GroupB 的 p = 0.04 就足够，不用做联合检验。"),
              t("C. Drop Group's main effects too before running anova.", "C. 把 Group 的两个主效应也一起删掉再做 anova。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Spot on!</strong> Compare the additive parallel-lines model <code>Y ~ X + Group</code> against <code>Y ~ X * Group</code> to jointly test all interaction terms!", "<strong>完全正确！</strong> 对比「平行线加法模型 <code>Y ~ X + Group</code>」和「非平行交互模型 <code>Y ~ X * Group</code>」，联合检验全部交互项！"),
            badText: t("Just like Chapter 3: a multi-level moderator creates multiple interaction columns, so compare additive vs interaction models with <code>anova()</code>!", "跟 第 3 章 一样：多水平因子涉及多列交互项，必须对比加法模型与交互模型跑联合 <code>anova()</code>！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Use anova(additive, interaction) to test the full interaction block.", "<strong>已修复：</strong>用 anova(加法模型, 交互模型) 联合检验整组交互项。");
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish clinic & open Chapter 5 cards", "急诊完成，解锁 第 5 章 工具卡"), onComplete });
}
