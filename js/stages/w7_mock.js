// Stage 7.2: 18-Question Full-Course Mock Exam Gauntlet (第 1–6 章, 3 per week)
import { el, svgEl } from "../engine.js";

function miniResidualFunnelSvg() {
  const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 340 130" });
  svg.appendChild(svgEl("line", { x1: 30, y1: 65, x2: 320, y2: 65, stroke: "#8C928C", "stroke-dasharray": "4 3" }));
  svg.appendChild(svgEl("line", { x1: 30, y1: 112, x2: 320, y2: 112, stroke: "#BDB9AE" }));
  svg.appendChild(svgEl("line", { x1: 30, y1: 15, x2: 30, y2: 112, stroke: "#BDB9AE" }));
  for (let i = 0; i < 26; i++) {
    const u = i / 25;
    const x = 42 + u * 265;
    const spread = 4 + u * 42;
    const y = 65 + Math.sin(i * 2.3) * spread;
    svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 3.6, fill: "#E8590C", opacity: 0.85 }));
  }
  const t = svgEl("text", { x: 175, y: 126, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
  t.textContent = "Residuals vs Fitted Values (ŷ)";
  svg.appendChild(t);
  return svg;
}

function miniJnSvg() {
  const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 340 130" });
  svg.appendChild(svgEl("rect", { x: 205, y: 14, width: 115, height: 92, fill: "rgba(12,166,120,0.13)" }));
  svg.appendChild(svgEl("line", { x1: 30, y1: 72, x2: 320, y2: 72, stroke: "#E03131", "stroke-width": 1.4, "stroke-dasharray": "4 3" }));
  svg.appendChild(svgEl("line", { x1: 205, y1: 14, x2: 205, y2: 106, stroke: "#0CA678", "stroke-dasharray": "3 3" }));
  svg.appendChild(svgEl("path", { d: "M 35 96 L 315 24 L 315 48 L 35 112 Z", fill: "rgba(59,91,219,0.2)" }));
  svg.appendChild(svgEl("line", { x1: 35, y1: 104, x2: 315, y2: 36, stroke: "#3B5BDB", "stroke-width": 2.2 }));
  const l1 = svgEl("text", { x: 205, y: 119, "text-anchor": "middle", fill: "#0CA678", "font-size": 10, "font-weight": 700 });
  l1.textContent = "Z = 1.4 (显著性边界)";
  const l2 = svgEl("text", { x: 160, y: 66, fill: "#E03131", "font-size": 10 });
  l2.textContent = "0 线";
  svg.appendChild(l1); svg.appendChild(l2);
  return svg;
}

function miniTraceSvg() {
  const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 340 120" });
  svg.appendChild(svgEl("line", { x1: 28, y1: 100, x2: 320, y2: 100, stroke: "#BDB9AE" }));
  const cols = ["#3B5BDB", "#0CA678", "#E8590C"];
  cols.forEach((col, c) => {
    let d = "";
    for (let i = 0; i <= 15; i++) {
      const x = 32 + (i / 15) * 282;
      const y = 88 - c * 14 - (i / 15) * 38 + Math.sin(i * 1.9 + c) * 3;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
    }
    svg.appendChild(svgEl("path", { d, fill: "none", stroke: col, "stroke-width": 2 }));
  });
  const t = svgEl("text", { x: 175, y: 114, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
  t.textContent = "MICE Trace Plot (maxit = 5)";
  svg.appendChild(t);
  return svg;
}

const QUESTIONS = [
  { week: "第 1 章", q: "1. 样本斜率 β̂₁ = −4.2，SE = 0.6，检验零假设 H₀: β₁ = −1.2（注意非 0！）。检验统计量 t 值是多少？", opts: ["A. −7.0", "B. −5.0", "C. −3.0", "D. +5.0"], ans: 1, exp: "一般形式 t = (β̂₁ − β₁,₀) / SE = (−4.2 − (−1.2)) / 0.6 = <strong>−5.0</strong>（比假设值低 5 个 SE）。" },
  { week: "第 1 章", q: "2. 某简单线性回归输出 95% CI = [−0.08, 0.54]。关于双侧假设检验 H₀: β₁ = 0 (α = 0.05)，哪项正确？", opts: ["A. p < 0.05，因为大部分区间都在 0 右边。", "B. p ≥ 0.05（不能拒绝 H₀），因为 0 落在 95% CI 内部。", "C. 说明有 95% 概率 H₀ 为真。", "D. 无法从 95% CI 判断 p 是否小于 0.05。"], ans: 1, exp: "考场黄金等价：<strong>0 ∈ 95% CI ⇔ 双侧检验 p ≥ 0.05（不拒绝 H₀）</strong>。" },
  { week: "第 1 章", q: "3. 对简单线性回归的预测变量 X 做中心化（X_c = X − X̄）后，以下哪项会发生改变？", opts: ["A. 斜率 β̂₁ 会变大。", "B. Multiple R-squared 会提高。", "C. 截距 β̂₀（变为均值处预测值）及其标准误 SE(β̂₀) 会改变，而斜率与 R² 保持完全不变。", "D. 所有残差 eᵢ 都会改变。"], ans: 2, exp: "中心化只是平移纵轴到 X̄ 处：截距变为均值处预测值且 SE(β̂₀) 缩小，斜率、残差、R² 均 100% 不变。" },
  { week: "第 2 章", q: "4. 问卷中「年轻组漏填收入的比例远高于老年组」，但在同龄人内部，漏填与收入高低本身无关。该缺失机制是？", opts: ["A. MCAR", "B. MAR（Missing At Random）", "C. MNAR", "D. 无法判断，一定是完全随机"], ans: 1, exp: "缺失概率取决于<strong>已观测变量（年龄）</strong>，而不依赖缺失值本身 → <strong>MAR</strong>。" },
  { week: "第 2 章", q: "5. 对含有 30% 缺失值的数据使用「列均值填补 (Mean Imputation)」再跑普通 OLS，会造成什么后果？", opts: ["A. 保证在 MAR 下斜率无偏。", "B. 人为压小方差、扭曲变量间斜率、严重低估标准误 SE（导致假显著）。", "C. 只会略微增大 SE，非常保守安全。", "D. 效果等同于多重插补 (MI)。"], ans: 1, exp: "均值填补是经典大坑：人为压扁方差并假装样本完整，导致斜率有偏且 SE 严重低估。" },
  { week: "第 2 章", q: "6. Anscombe's Quartet 揭示的核心数据科学原则是什么？", opts: ["A. 只要 R² > 0.65 且 p < 0.01，就不需要画散点图。", "B. 相同的均值、斜率和 R² 背后可能隐藏着完全不同的非线性或极端异常点，必须先做 EDA 画图。", "C. 观察性研究样本够大就能直接证明因果。", "D. EDA 发现的规律可以直接拿同一批数据做 CDA 验证。"], ans: 1, exp: "永远先做 EDA 可视化检查数据分布与形状，不能只看回归数字摘要！" },
  { week: "第 3 章", q: "7. 模型 lm(Price ~ DriveTrain) 以 4WD 为参考组，输出 (Intercept)=17.6, DriveTrainRear=+11.3, DriveTrainFront=−0.1。Rear 组的预测平均车价是多少？", opts: ["A. 11.3", "B. 17.6", "C. 28.9", "D. 28.8"], ans: 2, exp: "Rear 组时 D_Rear = 1, D_Front = 0 → ŷ = 17.6 + 11.3 = <strong>28.9</strong>。" },
  { week: "第 3 章", q: "8. 模型 lm(Salary ~ Exp + Dept) 中 Dept 有 5 个部门（4 个 dummy）。想检验控制工龄后 Dept 整体上是否显著，该怎么做？", opts: ["A. 只要其中任意 1 个 dummy 的 p < 0.05 即可。", "B. 看模型最底部的整体 Omnibus F 检验。", "C. 拿掉 Dept 整组 4 个 dummy，跑嵌套增量 F 检验 anova(lm(Salary ~ Exp), lm(Salary ~ Exp + Dept))。", "D. 换 5 次参考组把 p 值求平均。"], ans: 2, exp: "多水平分类变量在多元模型中的整体检验，必须拿掉整组 dummy 跑嵌套 <code>anova()</code>！" },
  { week: "第 3 章", q: "9. 往回归模型里额外塞进 3 个与 Y 毫无关系的随机噪声变量，Multiple R² 和 Adjusted R² 会怎么变化？", opts: ["A. 两者都会下降。", "B. Multiple R² 只升不降（略有上升），而 Adjusted R² 会下降（惩罚多余参数）。", "C. 两者保持完全不变。", "D. Adjusted R² 一定会上升。"], ans: 1, exp: "普通 R² 加任何变量都不会降；Adjusted R² 引入自由度惩罚，加垃圾变量时会下降。" },
  { week: "第 4 章", q: "10. 医生想告诉一位具体的新患者「他个人的血压 95% 可能落在什么范围」，应该报哪种区间？与均值的 95% CI 相比谁更宽？", opts: ["A. 报 95% CI，且 CI 比 PI 更宽。", "B. 报 95% PI (Prediction Interval)，且 PI 永远比 CI 更宽。", "C. 报 95% PI，且 PI 比 CI 更窄。", "D. 两者宽度完全相同。"], ans: 1, exp: "单个新个体比群体均值多了一份个体随机误差 ε，所以必须报 <strong>95% PI</strong> 且 PI 永远更宽！" },
  { week: "第 4 章", q: "11. 用 5-Fold CV 从 12 个候选模型里挑出了 CV MSE 最低的模型（6.2），想报告该模型对未来新数据的无偏预测误差，最佳做法是？", opts: ["A. 直接报告 6.2，它完全无偏。", "B. 报告该模型在训练集上的 Training MSE。", "C. 在从未参与过选模的独立 Final Test Set 上评估一次并报告（三分法）。", "D. 把 5 折数据合起来再算一次 R²。"], ans: 2, exp: "挑冠军用的 CV 分数偏乐观，必须遵循<strong>三分法</strong>用从未碰过的 Final Test Set 报最终成绩！" },
  { week: "第 4 章", q: "12. 下图是跑完 mice(df, m=3, maxit=5) 的 Trace Plot，三条链一直在上升且互相分离。下一步该怎么改？", visual: miniTraceSvg, opts: ["A. 已经收敛，可以直接把 3 份数据求平均合并成 1 张表跑 lm()。", "B. 尚未收敛！应调大 maxit（如 20–30）直到链条无趋势且自由交织，再分别建模并用 Rubin's Rules 合并。", "C. 把 m 从 3 改成 50 即可自动收敛，不用管 maxit。", "D. 改成均值填补。"], ans: 1, exp: "Trace plot 有趋势/未交织说明<strong>未收敛</strong>，必须调大迭代次数 <code>maxit</code>，并且严格遵循 Impute → Analyze → Pool！" },
  { week: "第 5 章", q: "13. 交互模型 ŷ = 10 + 2X + 3Z + 0.5(X·Z) 中，当 Z = 4 时，X 对 Y 的简单斜率 (Simple Slope) 是多少？", opts: ["A. 2.0", "B. 4.0", "C. 5.0", "D. 14.0"], ans: 1, exp: "Simple Slope f(Z) = b₁ + b₃Z = 2 + 0.5 × 4 = <strong>4.0</strong>。" },
  { week: "第 5 章", q: "14. 观察下面这张 Johnson-Neyman 图（蓝线是简单斜率，浅蓝带是 95% 置信带，红虚线是 0）。在什么范围的 Z 下，X 的简单斜率显著大于 0？", visual: miniJnSvg, opts: ["A. Z > 1.4（整个 95% 置信带完全在 0 线之上）。", "B. 只要蓝线本身大于 0 的所有 Z 都显著。", "C. 只有 Z = 1.4 这一单个点显著。", "D. 所有 Z 都显著。"], ans: 0, exp: "J-N 图看显著区只认<strong>整个 95% 置信带不跨 0</strong> 的区域（这里即绿底 Z > 1.4）！" },
  { week: "第 5 章", q: "15. 在未中心化的交互模型 lm(Y ~ X * Z) 中（Z 范围 50~100），交互项 X:Z 极显著 (p < 0.001)，但 X 这一行的 p = 0.81。这说明？", opts: ["A. X 对 Y 总体上没有任何作用，应删除 X。", "B. p = 0.81 仅仅是在 Z = 0（远在样本范围之外！）这一点的条件斜率检验，不能由此断定 X 没用。", "C. 模型一定算错了。", "D. 应该删除交互项 X:Z。"], ans: 1, exp: "交互模型中 X 的系数只是 <strong>Z = 0 处的条件主效应</strong>！交互显著时应做中心化并看 Simple Slopes / J-N 图。" },
  { week: "第 6 章", q: "16. 观察下面这张 Residuals vs Fitted 残差图，它违背了哪条回归假设？最合适的修正方法是？", visual: miniResidualFunnelSvg, opts: ["A. 违背等方差假设（异方差/喇叭口）；用 HC / Sandwich 稳健标准误修正 SE 和 p 值（OLS 斜率不变）。", "B. 违背正态性；应删掉右边所有点。", "C. 完全健康，无需任何处理。", "D. 违背线性；加一个随机噪声变量即可。"], ans: 0, exp: "明显左窄右宽的喇叭口 = <strong>异方差 (Heteroscedasticity)</strong> → 用 <strong>HC / Sandwich 稳健 SE</strong> 修正推断，OLS 点估计不变。" },
  { week: "第 6 章", q: "17. 某数据点的 Leverage hᵢ = 0.58（很高），但它的 Externally Studentized Residual = 0.05（几乎落在回归线上）。关于它的 Cook's D，哪项正确？", opts: ["A. Cook's D 一定极大，必须立刻删除。", "B. Cook's D 很小，因为虽然 X 很极端，但它顺着趋势线走，删掉它几乎不改变回归线。", "C. 说明模型一定存在严重多重共线性。", "D. Cook's D 只取决于 Leverage，跟残差无关。"], ans: 1, exp: "<strong>Influence (Cook's D) ≈ Residual² × Leverage</strong>：高杠杆 + 极小残差 → 极小 Cook's D（反而提高斜率精度）！" },
  { week: "第 6 章", q: "18. 预测变量 X₁ 的 VIF = 9，这对其回归斜率标准误 SE(β̂₁) 意味着什么？", opts: ["A. SE 被缩小为原来的 1/9。", "B. SE 被放大了 √9 = 3 倍（多重共线性导致估计变不稳、p 值变大）。", "C. 说明残差严重非正态。", "D. 说明必须删除 9 个异常点。"], ans: 1, exp: "多重共线性通过 <strong>√VIF</strong> 放大斜率的标准误 SE（VIF = 9 → SE 膨胀 3 倍）。" },
];

export function mountW7Mock(container, onComplete, jumpToWeek) {
  let idx = 0;
  const results = [];

  function renderQuestion() {
    container.innerHTML = "";
    const item = QUESTIONS[idx];
    const player = el("div", { className: "frame-player" });

    player.appendChild(
      el("div", { className: "step-dots" }, QUESTIONS.map((_, i) => {
        const cls = i < idx ? "step-dot done" : i === idx ? "step-dot active" : "step-dot";
        return el("div", { className: cls });
      }))
    );

    const card = el("div", { className: "canvas-card" });
    card.appendChild(
      el("div", { className: "canvas-header" }, [
        el("span", { className: "canvas-badge amber", text: `模拟 · ${item.week}` }),
        el("span", { className: "step-counter", text: `${idx + 1} / ${QUESTIONS.length}` }),
      ])
    );
    card.appendChild(el("div", { style: "font-weight:700;font-size:15px;line-height:1.55;margin-bottom:8px;", html: item.q }));
    if (typeof item.visual === "function") card.appendChild(item.visual());
    player.appendChild(card);

    const ansCard = el("div", { className: "narrative-card" });
    const list = el("div", { className: "choice-list", style: "margin-top:0;" });
    const fb = el("div", { className: "feedback-box hidden" });
    let answered = false;

    const btnNext = el("button", {
      className: "btn btn-primary",
      text: idx === QUESTIONS.length - 1 ? "查看各章成绩报告" : "下一题 →",
      disabled: "true",
      onClick: () => {
        if (idx < QUESTIONS.length - 1) {
          idx++;
          renderQuestion();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          renderSummary();
        }
      },
    });
    btnNext.disabled = true;

    const btns = item.opts.map((opt, oIdx) => {
      const b = el("button", {
        className: "choice-btn",
        html: opt,
        onClick: () => {
          if (answered) return;
          answered = true;
          const ok = oIdx === item.ans;
          results.push({ week: item.week, ok });
          btns.forEach((x, j) => {
            x.disabled = true;
            if (j === item.ans) x.classList.add("correct");
            else if (j === oIdx && !ok) x.classList.add("wrong");
          });
          fb.className = ok ? "feedback-box ok" : "feedback-box bad";
          fb.innerHTML = `<strong>${ok ? "答对了！" : "答错了（考点：" + item.week + "）"}</strong><br/>${item.exp}`;
          btnNext.disabled = false;
        },
      });
      list.appendChild(b);
      return b;
    });

    ansCard.appendChild(list);
    ansCard.appendChild(fb);
    player.appendChild(ansCard);
    player.appendChild(el("div", { className: "btn-row" }, [btnNext]));
    container.appendChild(player);
  }

  function renderSummary() {
    container.innerHTML = "";
    const total = results.length;
    const correct = results.filter((r) => r.ok).length;
    const pct = Math.round((correct / total) * 100);

    container.appendChild(
      el("section", { className: "hero" }, [
        el("span", { className: "hero-eyebrow", text: "18 题综合测验完成！" }),
        el("h1", { text: `总分：${correct} / ${total}（${pct}%）` }),
        el("p", {
          text: pct >= 80
            ? "非常稳！6 周核心考点已基本打通，考前再瞄一眼弱项周的卡组即可上场。"
            : "已经摸清薄弱点！下面标橙的周就是你最值得回刷一轮的提分区：",
        }),
      ])
    );

    const weeks = ["第 1 章", "第 2 章", "第 3 章", "第 4 章", "第 5 章", "第 6 章"];
    const breakdown = el("section", { className: "stage-list" });
    weeks.forEach((w) => {
      const wr = results.filter((r) => r.week === w);
      const wc = wr.filter((r) => r.ok).length;
      const good = wc === wr.length;
      breakdown.appendChild(
        el("div", {
          className: `stage-item ${good ? "done" : "clinic"}`,
          onClick: () => jumpToWeek && jumpToWeek(("w" + w.match(/\d/)[0])),
        }, [
          el("div", { className: "stage-num", text: w }),
          el("div", { className: "stage-info" }, [
            el("div", { className: "stage-name", text: `${w} 正确率：${wc} / ${wr.length}` }),
            el("div", { className: "stage-desc", text: good ? "本周期考点很稳 ✓" : "建议点此回到该周快速复盘" }),
          ]),
          el("div", { className: "stage-status", text: good ? "稳" : "去复习 →" }),
        ])
      );
    });
    container.appendChild(breakdown);

    container.appendChild(
      el("div", { className: "btn-row" }, [
        el("button", { className: "btn btn-secondary", text: "再刷一遍综合测验", onClick: () => { idx = 0; results.length = 0; renderQuestion(); } }),
        el("button", { className: "btn btn-teal", text: "标记完成并返回", onClick: onComplete }),
      ])
    );
  }

  renderQuestion();
  return null;
}
