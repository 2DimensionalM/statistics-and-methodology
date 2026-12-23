// Stage 5.4: Week 5 Clinic (2 interactive repair cases)
import { el, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW5Clinic(container, onComplete) {
  const steps = [
    {
      badge: "急诊 1 / 2 · R 交互表误读",
      badgeTone: "coral",
      title: "修复「主效应不显著所以 X 没用」的经典翻车！",
      body:
        "未中心化的交互模型 <code>lm(Y ~ X * Z)</code>（Z 样本范围是 20~80）输出：<code>X: b₁ = 0.05 (p = 0.72)</code>，<code>X:Z: b₃ = 0.12 (p = 0.0001)</code>。同学说：<em>「X 的 p 值是 0.72 不显著，说明 X 对 Y 没有影响！」</em> 帮他修好：",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: "<strong>病灶：</strong>把 Z = 0（样本外！）的条件斜率误当成了 X 的全局效应！" });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 同学说得对，应该直接把 X 从模型里删掉，只留 X:Z。",
              "B. <strong>错了！</strong> 交互项高度显著 (p = 0.0001) 说明 X 的斜率随 Z 剧烈变化；<code>b₁ (p=0.72)</code> 仅仅是 <strong>Z = 0（远在样本 20~80 之外）</strong>的斜率，毫无代表性！应看 Simple Slopes 或 J-N 图。",
              "C. 应该只保留 X 和 Z，删掉交互项。",
            ],
            correctIndex: 1,
            okText: "<strong>神级排雷！</strong> 这也是考试最爱出的分层原则 (Hierarchy)：交互项显著时，绝不能因为低阶主效应不显著就删掉 X 或下结论说 X 没用！",
            badText: "记住：有 <code>X:Z</code> 时，<code>X</code> 这一行的 p 值只检验 <strong>Z = 0</strong> 那一点的斜率！",
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>用中心化 + Simple Slopes / J-N 图探查样本范围内 X 的真实效应。";
              unlock();
            },
          })
        );
      },
    },
    {
      badge: "急诊 2 / 2 · 多组分类调节检验",
      badgeTone: "coral",
      title: "3 个组做调节，不能只看 1 个交互项 p 值！",
      body:
        "模型 <code>lm(Y ~ X * Group)</code> 中 <code>Group</code> 有 3 个水平（A/B/C），R 输出了 2 个交互项 <code>X:GroupB (p = 0.04)</code> 和 <code>X:GroupC (p = 0.31)</code>。怎么严格检验「Group 整体上是否调节了 X 对 Y 的关系」？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: "<strong>任务：</strong>为多水平分类调节选出正确的整体检验" });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 拿掉整组交互项，用嵌套模型比较 <span class='term-pill teal'>anova(lm(Y ~ X + Group), lm(Y ~ X * Group))</span>（联合 ΔF 检验）。",
              "B. 只要看到 X:GroupB 的 p = 0.04 就足够，不用做联合检验。",
              "C. 把 Group 的两个主效应也一起删掉再做 anova。",
            ],
            correctIndex: 0,
            okText: "<strong>完全正确！</strong> 对比「平行线加法模型 <code>Y ~ X + Group</code>」和「非平行交互模型 <code>Y ~ X * Group</code>」，联合检验全部交互项！",
            badText: "跟 Week 3 一样：多水平因子涉及多列交互项，必须对比加法模型与交互模型跑联合 <code>anova()</code>！",
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>用 anova(加法模型, 交互模型) 联合检验整组交互项。";
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "急诊通关，解锁 Week 5 工具卡", onComplete });
}
