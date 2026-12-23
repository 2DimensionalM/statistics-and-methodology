// Stage 7.1: All-Course Cheat Deck (All 25 Tool Cards from 第 1–6 章, filterable by week)
import { el } from "../engine.js";

const ALL_CARDS = [
  { w: "第 1 章", icon: "📐", name: "SLR 回归方程与残差", en: "SLR & Residual vs Error", rule: "ŷ = β̂₀ + β̂₁X 预测平均趋势（防 X=0 外推）；残差 eᵢ = yᵢ − ŷᵢ (样本可算)，误差 εᵢ (总体不可见)。", formula: "eᵢ = yᵢ − ŷᵢ" },
  { w: "第 1 章", icon: "🧲", name: "OLS 最小二乘法与中心化", en: "OLS & Centering", rule: "OLS 最小化 Σeᵢ²；中心化 X_c = X − X̄ 让截距成为均值处预测值并缩小 SE(b₀)，斜率与 R² 不变。", formula: "min Σeᵢ² | X_c = X − X̄" },
  { w: "第 1 章", icon: "📊", name: "R²、MSE 与 RSE", en: "R² / MSE / RSE", rule: "R² = 1 − SS_res/SS_tot；MSE = SS_res/(n−2)，RSE = √MSE；高 R² ≠ 因果，高 R² ≠ 线性。", formula: "R² = 1 − SS_res / SS_tot" },
  { w: "第 1 章", icon: "⚖️", name: "t 检验、SE 与双侧 p 值", en: "t-statistic & p-value", rule: "t = (β̂₁ − β₁,₀)/SE；p 值不是 H₀ 为真的概率；SE 不准 → t 值、p 值、CI 全受影响。", formula: "t = (β̂₁ − β₁,₀) / SE, df = n−2" },
  { w: "第 1 章", icon: "📏", name: "95% 置信区间（信息量 > p 值）", en: "95% Confidence Interval", rule: "CI 宽度反映精度（99% 比 95% 宽）；CI 信息量大于 p 值；0 ∉ 95% CI ⇔ p < 0.05。", formula: "β̂₁ ± t* · SE(β̂₁)" },
  { w: "第 2 章", icon: "🧪", name: "Data Science Cycle & 实验设计", en: "DS Cycle & Confounding", rule: "Define problem 必做，Collect data / Hypotheses 按需；仅随机实验可断混淆推因果。", formula: "Randomization → Causal" },
  { w: "第 2 章", icon: "🔍", name: "EDA vs CDA（先画图）", en: "Anscombe & EDA ≠ CDA", rule: "相同回归摘要可能藏着弧线/异常点；EDA 找线索，CDA 用独立数据验证预设假设。", formula: "Plot first! EDA ≠ CDA" },
  { w: "第 2 章", icon: "🧩", name: "缺失比例、md.pattern 与机制", en: "Cov. Coverage & MCAR/MAR/MNAR", rule: "Covariance Coverage = 成对共非缺失比例；md.pattern() 查完整行；MCAR 无关 / MAR 依已观测 / MNAR 依未观测。", formula: "Nothing / Obs / Unobs" },
  { w: "第 2 章", icon: "⚠️", name: "远离均值填补与乱删行", en: "Ad-hoc Imputation Traps", rule: "Mean Imputation 压扁方差、扭曲斜率、低估 SE（Type I 假阳性暴涨）；Listwise 仅 MCAR 无偏。", formula: "Avoid Mean Imp → Use MI" },
  { w: "第 3 章", icon: "🎚️", name: "偏回归系数 (Partial Slope)", en: "Holding Other Predictors Constant", rule: "bⱼ 表示「控制其他所有 X 不变」时 Xⱼ 每加 1 的平均变化；中心化 MLR 截距 = 全均值处预测值。", formula: "ŷ = b₀ + b₁X₁ + b₂X₂" },
  { w: "第 3 章", icon: "⚖️", name: "Adjusted R²、整模 F 与嵌套 ΔF", en: "Adjusted R² & anova(m1, m2)", rule: "普通 R² 加变量必涨；比较嵌套模型用 Adjusted R² 与 anova(m1, m2)（严格嵌套且同样本）。", formula: "anova(m_reduced, m_full)" },
  { w: "第 3 章", icon: "🏷️", name: "Dummy Coding (G−1 原则)", en: "Reference Group & Dummies", rule: "G 组用 G−1 个 0/1 列；截距 = 参考组均值，dummy 斜率 = 比较组 − 参考组（注意正负方向！）。", formula: "Group mean = b₀ + b_dummy" },
  { w: "第 3 章", icon: "📦", name: "分类变量检验三法则", en: "Categorical Significance Rules", rule: "①单分类看整模 F；②2水平在 MLR 看单个 dummy t；③≥3水平在 MLR 必须拿掉整组跑 anova()。", formula: "Drop entire factor → ΔF" },
  { w: "第 4 章", icon: "🎯", name: "CI vs PI、R² vs MSE 与中心化预测", en: "CI/PI & Centered Prediction", rule: "PI 估新个体永远比 CI 宽；R² 衡量解释力，Test MSE 衡量预测误差；中心化模型新样本需先减训练集均值。", formula: "X_c = X_new − X̄_train" },
  { w: "第 4 章", icon: "📉", name: "过拟合与 U 型 Test MSE", en: "Bias-Variance & Overfitting", rule: "复杂度越高 Train MSE 越低，但 Test MSE 呈 U 型反弹；预测选模只看新数据误差。", formula: "min Test MSE" },
  { w: "第 4 章", icon: "🔄", name: "K-Fold CV 与三分法", en: "CV & 3-Way Split", rule: "K 折 cv.lm() 算出 K 个误差取平均；两分法只选模或只评模，三分法用独立 Final Test Set 报最终无偏成绩。", formula: "Train / Val(CV) / Final Test" },
  { w: "第 4 章", icon: "🧬", name: "MICE (PNE)、Rubin 合并与 FMI", en: "MI, Rubin's Rules & FMI", rule: "PNE 补足三层不确定性；Impute→Analyze→Pool Late（B 越小越好，FMI 仅在 Pool 后报告）；不收敛加 maxit。", formula: "T = Ū + (1+1/m)B" },
  { w: "第 5 章", icon: "🎛️", name: "条件主效应与带协变量调节方程", en: "Conditional Main Effects", rule: "有交互项 b₃XZ 时，b₁ 只是 Z=0 处的条件斜率！写方程需含主效应+协变量+乘积项，交互系数才是调节效应。", formula: "Slope(X|Z) = b₁ + b₃Z" },
  { w: "第 5 章", icon: "🔦", name: "Simple Slopes & J-N 图", en: "J-N Significance Boundary", rule: "J-N 仅限连续调节变量！区分显著性边界（95% CI 边缘碰 0）与效应零点（f(Z)=0）。", formula: "0 ∉ CI(f(Z)) → Sig." },
  { w: "第 5 章", icon: "🔀", name: "分类调节（G−1 个交互项）", en: "Categorical Moderation", rule: "G 水平分类调节产生 G−1 个交互项（允许各组斜率不同）；整体调节检验跑 anova(加法, 交互)。", formula: "G levels → G−1 interactions" },
  { w: "第 5 章", icon: "🌈", name: "多项式回归 (X_c + X_c²)", en: "Polynomial Regression", rule: "b₂ > 0 开口向上 U 型，b₂ < 0 开口向下倒 U 型；中心化后 b₁ 是 X_c=0 处的瞬时切线斜率。", formula: "dŷ/dX_c = b₁ + 2b₂X_c" },
  { w: "第 6 章", icon: "🩺", name: "LINE 四大假设（拟合后查残差）", en: "Post-Fit Diagnostics", rule: "拟合后查误差 ε（非 X/Y）！违背线性歪斜率+推断；违背独立/等方差 OLS 仍无偏但 SE 有偏。", formula: "Linear · Indep · Norm · Equal Var" },
  { w: "第 6 章", icon: "🛡️", name: "HC / Sandwich 稳健 SE & VIF", en: "HC 3 Columns & VIF", rule: "异方差开 HC/Sandwich：Estimate 不变，仅 Std. Error / t value / Pr(>|t|) 改变；SE 放大 √VIF 倍。", formula: "VIF = 1 / (1 − R²ⱼ)" },
  { w: "第 6 章", icon: "⚖️", name: "Leverage · 离群点 · Cook's D", en: "Influence Diagnostics", rule: "Leverage 看 X 极端度，Externally Studentized Residual 删点看 Y 偏离，Cook's D 综合两者。", formula: "Influence ≈ Discrepancy × Leverage" },
  { w: "第 6 章", icon: "🔬", name: "敏感性分析（不盲删点）", en: "Sensitivity Analysis", rule: "真实极端点不可偷偷删除刷 R²；应做删点前后对比并透明报告，注意多点互相抵消。", formula: "Compare with vs without" },
];

export function mountW7Deck(container, onComplete) {
  let filter = "ALL";
  const wrap = el("div", { className: "stage-card" });
  wrap.appendChild(el("span", { className: "step-badge teal", text: "全课程 25 张高密度考前速查卡" }));
  wrap.appendChild(el("h2", { className: "step-title", text: "考前 5 分钟口袋速查卡 (第 1–6 章)" }));
  wrap.appendChild(el("p", { className: "step-body", html: "按章筛选复习全部核心工具卡，随时按章复习全部核心概念。" }));

  const bar = el("div", { className: "toggle-group", style: "margin:10px 0 12px;flex-wrap:wrap;" });
  const weeks = ["ALL", "第 1 章", "第 2 章", "第 3 章", "第 4 章", "第 5 章", "第 6 章"];
  const btns = [];
  const grid = el("div", { className: "deck-grid" });

  function render() {
    grid.innerHTML = "";
    const list = filter === "ALL" ? ALL_CARDS : ALL_CARDS.filter((c) => c.w === filter);
    list.forEach((c) => {
      grid.appendChild(
        el("div", { className: "tool-card" }, [
          el("div", { className: "tc-head" }, [
            el("div", { className: "tc-icon", text: c.icon }),
            el("div", {}, [
              el("div", { className: "tc-name", text: `[${c.w}] ${c.name}` }),
              el("div", { className: "tc-en", text: c.en }),
            ]),
          ]),
          el("div", { className: "tc-rule", text: c.rule }),
          el("div", { className: "tc-formula", text: c.formula }),
        ])
      );
    });
  }

  weeks.forEach((w) => {
    const b = el("button", { className: `toggle-btn ${w === "ALL" ? "active" : ""}`, text: w === "ALL" ? "全部 (25)" : w });
    b.onclick = () => { filter = w; btns.forEach((x) => x.classList.remove("active")); b.classList.add("active"); render(); };
    btns.push(b);
    bar.appendChild(b);
  });

  const footer = el("div", { className: "step-footer" });
  const doneBtn = el("button", { className: "btn btn-primary", text: "速查完毕，进入 18 题模拟实战 →" });
  doneBtn.onclick = () => onComplete?.();
  footer.appendChild(doneBtn);

  wrap.appendChild(bar);
  wrap.appendChild(grid);
  wrap.appendChild(footer);
  container.appendChild(wrap);
  render();
}
