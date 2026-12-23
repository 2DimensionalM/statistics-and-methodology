// Stage 6.3: Sensitivity Analysis & Never Blindly Deleting Outliers
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW6Sensitivity(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Sensitivity Analysis", "第 1 步 · 处理原则"),
      badgeTone: "teal",
      title: t("Found a high Cook's D point? Never quietly delete it!", "发现高 Cook's D 点之后：千万别直接删掉假装没发生！"),
      body:
        t("Below is <strong>R output on Cars93</strong> comparing the model with and without influential case #59. Follow proper <strong>Sensitivity Analysis</strong>:<br/>1. Inspect the raw record: is it a <strong>data-entry error</strong> (e.g., height = 1800 cm) or a <strong>genuine extreme case</strong>?<br/>2. <strong>Fit both with and without the point</strong> and compare b₁, SE, p, and R².<br/>3. Report both transparently—and watch for <strong>masking</strong>, where two extreme points hide each other!", "下表是 <strong>R 软件在真实 Cars93（与第 1 章同一份车价数据）</strong>中删去第 59 号高影响点前后的输出对比。正确流程是做<strong>敏感性分析 (Sensitivity Analysis)</strong>：<br/>1. 先查原始记录：是<strong>录入错误/数据故障</strong>（如身高填成 1800 cm），还是<strong>真实存在的极端个体</strong>？<br/>2. <strong>保留 vs 剔除分别拟合</strong>，对比斜率 b₁、SE、p 值、R² 是否改变实质结论。<br/>3. 报告中透明呈现两套结果，并注意：<strong>两个极端点有时会互相抵消（Masking）</strong>，只删一个可能看不出全貌！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;font-family:var(--font-mono);">
            <thead><tr style="border-bottom:1.5px solid var(--border);color:var(--text-subtle);">
              ${t(`<th style="text-align:left;padding:6px;">Comparison</th><th style="text-align:right;padding:6px;">Slope b₁</th><th style="text-align:right;padding:6px;">SE</th><th style="text-align:right;padding:6px;">p</th><th style="text-align:right;padding:6px;">R²</th>`, `<th style="text-align:left;padding:6px;">敏感性对比</th><th style="text-align:right;padding:6px;">斜率 b₁</th><th style="text-align:right;padding:6px;">SE</th><th style="text-align:right;padding:6px;">p 值</th><th style="text-align:right;padding:6px;">R²</th>`)}
            </tr></thead>
            <tbody>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;">${t("Full sample (n=93)", "完整样本 (n=93)")}</td><td style="text-align:right;padding:6px;">0.145</td><td style="text-align:right;padding:6px;">0.013</td><td style="text-align:right;padding:6px;">&lt;0.001</td><td style="text-align:right;padding:6px;">0.59</td></tr>
              <tr><td style="padding:6px;color:#0CA678;font-weight:700;">${t("Without #59 (n=92)", "剔除 #59 (n=92)")}</td><td style="text-align:right;padding:6px;">0.141</td><td style="text-align:right;padding:6px;">0.011</td><td style="text-align:right;padding:6px;">&lt;0.001</td><td style="text-align:right;padding:6px;">0.64</td></tr>
            </tbody>
          </table>
        `;
      },
    },
    {
      badge: t("Step 2 · Quick Check", "第 2 步 · 过关小测"),
      badgeTone: "amber",
      title: t("How do you report a sensitivity analysis properly?", "如何写出一份考官给满分的敏感性结论？"),
      body: t("Removing a genuine high Cook's D observation nudges the slope from 0.145 to 0.141 with no change in significance. What is the best practice?", "如果删掉某个真实存在的高 Cook's D 样本后，斜率从 0.145 微调到 0.141、显著性结论完全不变，最佳做法是？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("Genuine extreme case ≠ data error → never delete quietly just to boost R²!", "真实极端样本 ≠ 数据错误 → 绝不偷偷删掉刷高 R²！")}</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Delete it and report only the R² = 0.64 version because it looks cleaner.", "A. 把它删掉然后只报告 R² = 0.64 的那版，因为看起来更漂亮。"),
              t("B. <strong>Keep the genuine observation</strong> in the main model and transparently note that sensitivity analysis without it yields essentially the same slope and conclusions.", "B. <strong>保留真实样本</strong>在主模型中，同时在报告里透明说明「做过敏感性分析，剔除该高影响点后斜率与显著性结论保持稳健」。"),
              t("C. Replace it with the sample mean.", "C. 把它改成平均值再放回去。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Textbook practice!</strong> Only confirmed, unfixable data errors should be removed; keep real cases and report the sensitivity check.", "<strong>教科书级满分做法！</strong> 只有确认为不可修复的数据录入错误才删除；真实样本应保留，并用敏感性分析证明结论稳健。"),
            badText: t("Never quietly drop genuine observations just to inflate R²!", "千万不能为了刷高 R² 偷偷删除真实观测值，这是学术和考试的大忌！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 6.3 & go to Error Clinic", "完成 6.3，进入 第 6 章 错题诊所"), onComplete });
}
