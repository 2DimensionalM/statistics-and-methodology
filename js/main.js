// Statistics and Methodology — Interactive Learning App Router (Bilingual EN/ZH)
import { el, t, getLang, setLang, onLangChange, getActiveStepIdx, setPendingStepIdx, setActiveStageContext } from "./engine.js";
import { mountW1Model } from "./stages/w1_model.js";
import { mountW1Estimation } from "./stages/w1_estimation.js";
import { mountW1Inference } from "./stages/w1_inference.js";
import { mountW1Clinic } from "./stages/w1_clinic.js";
import { mountW1Cards } from "./stages/w1_cards.js";
import { mountW2Design } from "./stages/w2_design.js";
import { mountW2Missing } from "./stages/w2_missing.js";
import { mountW2Traps } from "./stages/w2_traps.js";
import { mountW2Clinic } from "./stages/w2_clinic.js";
import { mountW2Cards } from "./stages/w2_cards.js";
import { mountW3Partial } from "./stages/w3_partial.js";
import { mountW3Variance } from "./stages/w3_variance.js";
import { mountW3Dummy } from "./stages/w3_dummy.js";
import { mountW3Clinic } from "./stages/w3_clinic.js";
import { mountW3Cards } from "./stages/w3_cards.js";
import { mountW4Pred } from "./stages/w4_pred.js";
import { mountW4Cv } from "./stages/w4_cv.js";
import { mountW4Mi } from "./stages/w4_mi.js";
import { mountW4Clinic } from "./stages/w4_clinic.js";
import { mountW4Cards } from "./stages/w4_cards.js";
import { mountW5Mod } from "./stages/w5_mod.js";
import { mountW5Jn } from "./stages/w5_jn.js";
import { mountW5CatPoly } from "./stages/w5_catpoly.js";
import { mountW5Clinic } from "./stages/w5_clinic.js";
import { mountW5Cards } from "./stages/w5_cards.js";
import { mountW6Assumptions } from "./stages/w6_assumptions.js";
import { mountW6Influence } from "./stages/w6_influence.js";
import { mountW6Sensitivity } from "./stages/w6_sensitivity.js";
import { mountW6Clinic } from "./stages/w6_clinic.js";
import { mountW6Cards } from "./stages/w6_cards.js";
import { mountW7Deck } from "./stages/w7_deck.js";
import { mountW7Mock } from "./stages/w7_mock.js";
import { mountW1Quiz, mountW2Quiz, mountW3Quiz, mountW4Quiz, mountW5Quiz, mountW6Quiz, mountW7Final } from "./stages/chapter_quizzes.js";
import { setQuizNavigator } from "./quiz.js";

const STORAGE_KEY = "stat_studio_progress_v1";

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
}
function markDone(stageId) {
  const p = loadProgress();
  p[stageId] = true;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

const CHAPTERS = [
  {
    id: "w1", code: "01",
    label: { en: "Chapter 1", zh: "第 1 章" },
    title: { en: "Simple Linear Regression (SLR)", zh: "简单线性回归 (SLR)" },
    sub: {
      en: "SLR model · Residuals vs Errors · OLS · Centering · R² · MSE/RSE · t/p/CI · Reading R output",
      zh: "SLR 模型 · 残差 vs 误差 · OLS · 中心化 · R² · MSE/RSE · t/p/CI · R 回归表",
    },
    stages: [
      {
        id: "w1_model", num: "1.1",
        name: { en: "SLR Model & Residuals", zh: "SLR 模型与残差" },
        desc: { en: "Scatter trend · Intercept & slope · Residual eᵢ vs error εᵢ · Extrapolation trap", zh: "散点趋势 · 截距与斜率 · 残差 eᵢ vs 误差 εᵢ · 外推陷阱" },
        mount: mountW1Model,
      },
      {
        id: "w1_estimation", num: "1.2",
        name: { en: "OLS, Centering & R²", zh: "OLS 估计、中心化与 R²" },
        desc: { en: "Squared residuals & OLS · Centering · SS decomposition & R² · MSE/RSE · R² traps", zh: "平方和与 OLS · 中心化 · SS 分解与 R² · MSE/RSE · R² 陷阱" },
        mount: mountW1Estimation,
      },
      {
        id: "w1_inference", num: "1.3",
        name: { en: "Inference & Reading R Output", zh: "统计推断与读懂 R 回归表" },
        desc: { en: "Sampling variability · SE · t & two-tailed p · 95% CI · Reading summary(lm)", zh: "抽样波动 · SE · t 值与双侧 p 值 · 95% CI · 解读 R 输出表" },
        mount: mountW1Inference,
      },
      {
        id: "w1_clinic", num: "1.4",
        name: { en: "Error Clinic: Fix the Model", zh: "错题诊所：看图修模型" },
        desc: { en: "3 classic mistakes: residual sign, misreading R tables, CI vs p-value", zh: "3 道经典误区：残差符号、R 表误读、CI 与 p 值矛盾" },
        kind: "clinic", mount: mountW1Clinic,
      },
      {
        id: "w1_cards", num: "1.5",
        name: { en: "Reference Cards & Warm-up", zh: "速查卡与热身" },
        desc: { en: "5 concept cards + 4 quick questions to warm up before the chapter quiz", zh: "5 张概念卡 + 4 道小题，为本章测验热身" },
        kind: "cards", mount: mountW1Cards,
      },
      {
        id: "w1_quiz", num: "1.6",
        name: { en: "Chapter Quiz", zh: "本章测验" },
        desc: { en: "12 questions with step-by-step explanations", zh: "12 道题，每题附逐步解析" },
        kind: "quiz-stage", mount: mountW1Quiz,
      },
    ],
  },
  {
    id: "w2", code: "02",
    label: { en: "Chapter 2", zh: "第 2 章" },
    title: { en: "Research Design, EDA & Missing Data", zh: "研究设计、EDA 与缺失值机制" },
    sub: {
      en: "Data Science Cycle · Experiments vs Observational · Confounding · EDA vs CDA · MCAR/MAR/MNAR",
      zh: "数据科学周期 · 实验 vs 观察 · 混淆 · EDA vs CDA · 缺失模式与 MCAR/MAR/MNAR",
    },
    stages: [
      {
        id: "w2_design", num: "2.1",
        name: { en: "Research Design, Confounding & EDA", zh: "研究设计、混淆与 EDA" },
        desc: { en: "Data Science Cycle · Research Design & Operationalization · Data Sources · Experiments vs Observational · EDA · Anscombe's Quartet · EDA vs CDA", zh: "数据科学周期 · 研究设计与操作化 · 数据来源 · 实验 vs 观察 · EDA · Anscombe 四重奏 · EDA vs CDA" },
        mount: mountW2Design,
      },
      {
        id: "w2_missing", num: "2.2",
        name: { en: "Missing Patterns & MCAR/MAR/MNAR", zh: "缺失模式与 MCAR/MAR/MNAR" },
        desc: { en: "Definition & notation · Missing patterns · Nonresponse rates · Covariance coverage · md.pattern() · MCAR/MAR/MNAR · Why the mechanism is unknown", zh: "定义与记号 · 缺失模式 · 未应答率 · 协方差覆盖率 · md.pattern() · MCAR/MAR/MNAR · 为什么机制无法确定" },
        mount: mountW2Missing,
      },
      {
        id: "w2_traps", num: "2.3",
        name: { en: "Missing Data Traps", zh: "缺失值处理陷阱" },
        desc: { en: "Mean imputation distorts slope & SE · Mean vs deterministic vs stochastic regression imputation · Bad, okay & good methods · Type I error", zh: "均值填补扭曲斜率与低估 SE · 均值 vs 确定性 vs 随机回归插补 · 不好、尚可与好的方法 · 假阳性 (Type I error)" },
        mount: mountW2Traps,
      },
      {
        id: "w2_clinic", num: "2.4",
        name: { en: "Error Clinic: Missing Data & Causality", zh: "错题诊所：缺失与因果" },
        desc: { en: "Fix MAR misdiagnosis and causal claims in observational studies", zh: "纠正 MAR 误判与观察性研究因果误推" },
        kind: "clinic", mount: mountW2Clinic,
      },
      {
        id: "w2_cards", num: "2.5",
        name: { en: "Reference Cards & Warm-up", zh: "速查卡与热身" },
        desc: { en: "6 concept cards + 3 quick questions to warm up before the chapter quiz", zh: "6 张概念卡 + 3 道小题，为本章测验热身" },
        kind: "cards", mount: mountW2Cards,
      },
      {
        id: "w2_quiz", num: "2.6",
        name: { en: "Chapter Quiz", zh: "本章测验" },
        desc: { en: "10 questions with step-by-step explanations", zh: "10 道题，每题附逐步解析" },
        kind: "quiz-stage", mount: mountW2Quiz,
      },
    ],
  },
  {
    id: "w3", code: "03",
    label: { en: "Chapter 3", zh: "第 3 章" },
    title: { en: "Multiple Linear Regression (MLR) & Dummies", zh: "多元线性回归 (MLR) 与分类变量" },
    sub: {
      en: "Partial slopes · Adjusted R² · Nested ΔF test · Dummy coding (G−1) · Categorical joint tests",
      zh: "偏回归系数 · Adjusted R² · 嵌套 ΔF 检验 · Dummy Coding (G−1) · 分类联合检验",
    },
    stages: [
      {
        id: "w3_partial", num: "3.1",
        name: { en: "Partial Slopes & Controlling Variables", zh: "偏回归系数与控制变量" },
        desc: { en: "Marginal vs partial slope · Interpreting coefficients holding other predictors constant", zh: "边际斜率 vs 偏斜率 · 控制其他变量不变的标准解读" },
        mount: mountW3Partial,
      },
      {
        id: "w3_variance", num: "3.2",
        name: { en: "Adjusted R² & Nested F-Tests", zh: "Adjusted R² 与嵌套 F 检验" },
        desc: { en: "R² inflation & Adjusted R² · Omnibus F-test · anova(m1, m2)", zh: "R² 膨胀与 Adjusted R² · 整体 F 检验 · anova(m1, m2)" },
        mount: mountW3Variance,
      },
      {
        id: "w3_dummy", num: "3.3",
        name: { en: "Categorical Predictors & Dummy Coding", zh: "分类变量与 Dummy Coding" },
        desc: { en: "G−1 dummy variables · Mixed prediction calculations · 3 rules for testing categories", zh: "G−1 虚拟变量 · 混合方程预测计算 · 分类变量检验三法则" },
        mount: mountW3Dummy,
      },
      {
        id: "w3_clinic", num: "3.4",
        name: { en: "Error Clinic: Dummies & Model Choice", zh: "错题诊所：Dummy 与选模" },
        desc: { en: "Fix dummy prediction mistakes and blindly trusting R² for model selection", zh: "修复 Dummy 预测值误读与盲信 R² 选模" },
        kind: "clinic", mount: mountW3Clinic,
      },
      {
        id: "w3_cards", num: "3.5",
        name: { en: "Reference Cards & Warm-up", zh: "速查卡与热身" },
        desc: { en: "4 concept cards + 3 quick questions to warm up before the chapter quiz", zh: "4 张概念卡 + 3 道小题，为本章测验热身" },
        kind: "cards", mount: mountW3Cards,
      },
      {
        id: "w3_quiz", num: "3.6",
        name: { en: "Chapter Quiz", zh: "本章测验" },
        desc: { en: "8 questions with step-by-step explanations", zh: "8 道题，每题附逐步解析" },
        kind: "quiz-stage", mount: mountW3Quiz,
      },
    ],
  },
  {
    id: "w4", code: "04",
    label: { en: "Chapter 4", zh: "第 4 章" },
    title: { en: "Prediction, Cross-Validation & Multiple Imputation", zh: "预测、交叉验证与多重插补" },
    sub: {
      en: "CI vs PI · R² vs MSE · Overfitting · K-Fold CV & 3-way split · MICE & Rubin's Rules",
      zh: "CI vs PI · R² vs MSE · 过拟合 · K-Fold CV & 三分法 · MICE / Rubin 合并",
    },
    stages: [
      {
        id: "w4_pred", num: "4.1",
        name: { en: "Prediction, CI vs PI & Overfitting", zh: "预测、CI vs PI 与过拟合" },
        desc: { en: "PI vs CI · Complexity & overfitting · R² vs MSE · Centered substitution", zh: "PI vs CI · 复杂度与过拟合 · R² vs MSE · 中心化代入" },
        mount: mountW4Pred,
      },
      {
        id: "w4_cv", num: "4.2",
        name: { en: "K-Fold Cross-Validation & 3-Way Split", zh: "K 折交叉验证与三分法" },
        desc: { en: "Interactive 5-Fold rotation · 2-way vs 3-way split", zh: "5-Fold 轮转演示 · 二分法 vs 三分法" },
        mount: mountW4Cv,
      },
      {
        id: "w4_mi", num: "4.3",
        name: { en: "Multiple Imputation (MICE) & Rubin's Rules", zh: "多重插补 MICE 与 Rubin 合并" },
        desc: { en: "PNE uncertainty · Pool Late · Rubin's Rules & FMI · Trace plots", zh: "PNE 不确定性 · 合并要晚 · Rubin's Rules 与 FMI · Trace Plot" },
        mount: mountW4Mi,
      },
      {
        id: "w4_clinic", num: "4.4",
        name: { en: "Error Clinic: MI & Overfitting", zh: "错题诊所：MI 与过拟合" },
        desc: { en: "Fix maxit convergence mistakes and choosing models by training MSE", zh: "修复 maxit 收敛误调与 Train MSE 选模误判" },
        kind: "clinic", mount: mountW4Clinic,
      },
      {
        id: "w4_cards", num: "4.5",
        name: { en: "Reference Cards & Warm-up", zh: "速查卡与热身" },
        desc: { en: "4 concept cards + 3 quick questions to warm up before the chapter quiz", zh: "4 张概念卡 + 3 道小题，为本章测验热身" },
        kind: "cards", mount: mountW4Cards,
      },
      {
        id: "w4_quiz", num: "4.6",
        name: { en: "Chapter Quiz", zh: "本章测验" },
        desc: { en: "9 questions with step-by-step explanations", zh: "9 道题，每题附逐步解析" },
        kind: "quiz-stage", mount: mountW4Quiz,
      },
    ],
  },
  {
    id: "w5", code: "05",
    label: { en: "Chapter 5", zh: "第 5 章" },
    title: { en: "Moderation & Nonlinear Regression", zh: "调节效应 (Moderation) 与非线性" },
    sub: {
      en: "Interaction X×Z · Conditional main effects · Simple Slopes · Johnson-Neyman · Polynomials",
      zh: "交互项 X×Z · 条件主效应 · Simple Slopes · Johnson-Neyman 图 · 多项式回归",
    },
    stages: [
      {
        id: "w5_mod", num: "5.1",
        name: { en: "Interactions & Conditional Main Effects", zh: "交互项模型与条件主效应" },
        desc: { en: "Slope rotating with Z · Conditional effect b₁ · Moderation with covariates", zh: "斜率随 Z 旋转 · 条件主效应 b₁ · 带协变量的调节方程" },
        mount: mountW5Mod,
      },
      {
        id: "w5_jn", num: "5.2",
        name: { en: "Simple Slopes & Johnson-Neyman Plots", zh: "Simple Slopes 与 J-N 图" },
        desc: { en: "J-N significance regions · Boundary vs zero point · Continuous moderator rule", zh: "Johnson-Neyman 显著区 · 显著边界 vs 效应零点 · 适用前提" },
        mount: mountW5Jn,
      },
      {
        id: "w5_catpoly", num: "5.3",
        name: { en: "Categorical Moderation & Polynomials", zh: "分类调节与多项式回归" },
        desc: { en: "G−1 interaction terms · X² curvature & local tangent slope", zh: "G−1 个交互项 · X² 开口方向与局部切线斜率" },
        mount: mountW5CatPoly,
      },
      {
        id: "w5_clinic", num: "5.4",
        name: { en: "Error Clinic: Interaction Tables & Multi-Group", zh: "错题诊所：交互表与多组调节" },
        desc: { en: "Misreading non-significant main effects & testing multi-group interactions", zh: "主效应不显著误读 · 多组分类调节联合检验" },
        kind: "clinic", mount: mountW5Clinic,
      },
      {
        id: "w5_cards", num: "5.5",
        name: { en: "Reference Cards & Warm-up", zh: "速查卡与热身" },
        desc: { en: "4 concept cards + 3 quick questions to warm up before the chapter quiz", zh: "4 张概念卡 + 3 道小题，为本章测验热身" },
        kind: "cards", mount: mountW5Cards,
      },
      {
        id: "w5_quiz", num: "5.6",
        name: { en: "Chapter Quiz", zh: "本章测验" },
        desc: { en: "9 questions with step-by-step explanations", zh: "9 道题，每题附逐步解析" },
        kind: "quiz-stage", mount: mountW5Quiz,
      },
    ],
  },
  {
    id: "w6", code: "06",
    label: { en: "Chapter 6", zh: "第 6 章" },
    title: { en: "Regression Diagnostics & Influential Points", zh: "回归假设诊断与强影响点" },
    sub: {
      en: "LINE assumptions · Residual & Q-Q plots · HC robust SE & VIF · Leverage & Cook's D · Sensitivity",
      zh: "LINE 四大假设 · 残差图 & Q-Q · HC 稳健 SE & VIF · Leverage & Cook's D · 敏感性分析",
    },
    stages: [
      {
        id: "w6_assumptions", num: "6.1",
        name: { en: "LINE Assumptions, Residual Plots & VIF", zh: "LINE 假设、残差图与 VIF" },
        desc: { en: "Post-fit diagnostics · Q-Q normality · Independence · HC robust SE · VIF", zh: "拟合后残差图 · Q-Q 正态 · 独立性 · HC 稳健 SE · VIF" },
        mount: mountW6Assumptions,
      },
      {
        id: "w6_influence", num: "6.2",
        name: { en: "Leverage, Outliers & Cook's D", zh: "杠杆、离群点与 Cook's D" },
        desc: { en: "High leverage vs high influence · Externally Studentized Residual", zh: "高杠杆 vs 强影响 · Externally Studentized Residual" },
        mount: mountW6Influence,
      },
      {
        id: "w6_sensitivity", num: "6.3",
        name: { en: "Sensitivity Analysis & Reporting", zh: "敏感性分析与报告原则" },
        desc: { en: "Keep genuine extreme cases · Compare results with and without the point", zh: "保留真实极端样本 · 删点前后对比报告" },
        mount: mountW6Sensitivity,
      },
      {
        id: "w6_clinic", num: "6.4",
        name: { en: "Error Clinic: Assumptions & Independence", zh: "错题诊所：假设与独立性" },
        desc: { en: "Fix normality myths (X/Y vs residuals) & repeated-measures independence", zh: "纠正 X/Y 正态误解与重复测量独立性盲区" },
        kind: "clinic", mount: mountW6Clinic,
      },
      {
        id: "w6_cards", num: "6.5",
        name: { en: "Reference Cards & Warm-up", zh: "速查卡与热身" },
        desc: { en: "4 concept cards + 3 quick questions to warm up before the chapter quiz", zh: "4 张概念卡 + 3 道小题，为本章测验热身" },
        kind: "cards", mount: mountW6Cards,
      },
      {
        id: "w6_quiz", num: "6.6",
        name: { en: "Chapter Quiz", zh: "本章测验" },
        desc: { en: "10 questions with step-by-step explanations", zh: "10 道题，每题附逐步解析" },
        kind: "quiz-stage", mount: mountW6Quiz,
      },
    ],
  },
  {
    id: "w7", code: "07",
    label: { en: "Chapter 7", zh: "第 7 章" },
    title: { en: "Full Reference Deck, Review Quiz & Final Exam", zh: "全课程速查卡、复习测验与最终考试" },
    sub: {
      en: "All 25 concept cards filterable by chapter, an 18-question review quiz, and a 30-question final exam with chapter breakdown",
      zh: "25 张核心概念卡按章速查 + 18 题复习测验 + 30 题最终考试与分章反馈",
    },
    stages: [
      {
        id: "w7_deck", num: "7.1",
        name: { en: "All 25 Concept Reference Cards", zh: "全课程 25 张概念速查卡" },
        desc: { en: "Filter by chapter to review every key term, rule, and formula", zh: "按章节筛选复习全部核心术语、规则与公式" },
        kind: "cards", mount: mountW7Deck,
      },
      {
        id: "w7_mock", num: "7.2",
        name: { en: "18-Question Comprehensive Quiz", zh: "18 题综合测验" },
        desc: { en: "Covers Chapters 1–6 plots, tables, and concepts with per-chapter breakdown", zh: "覆盖第 1–6 章读图、读表与概念辨析，自动生成分章反馈" },
        kind: "clinic", mount: mountW7Mock,
      },
      {
        id: "w7_final", num: "7.3",
        name: { en: "Final Exam", zh: "最终考试" },
        desc: { en: "30 questions across Chapters 1–6, with step-by-step explanations and a per-chapter breakdown", zh: "30 道题，覆盖第 1–6 章，每题附逐步解析，结束时给出分章成绩" },
        kind: "quiz-stage", mount: mountW7Final,
      },
    ],
  },
];

const viewEl = document.getElementById("view");
const btnBack = document.getElementById("btn-back");
const backLabel = document.getElementById("back-label");
const topTitle = document.getElementById("topbar-title");
const langToggle = document.getElementById("lang-toggle");
let currentCleanup = null;
let currentRoute = "home";

function syncLangUI() {
  const lang = getLang();
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }
  if (langToggle) {
    langToggle.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-lang") === lang);
    });
  }
  if (btnBack) {
    btnBack.setAttribute("aria-label", t("Back", "返回"));
  }
  syncThemeUI();
}

if (langToggle) {
  langToggle.querySelectorAll(".lang-btn").forEach((b) => {
    b.addEventListener("click", () => setLang(b.getAttribute("data-lang")));
  });
}

// Dark / light theme. The choice is saved in localStorage ("stat_studio_theme");
// on a first visit the inline script in index.html follows prefers-color-scheme.
const THEME_KEY = "stat_studio_theme";
const themeToggle = document.getElementById("theme-toggle");

function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme, save) {
  const next = theme === "dark" ? "dark" : "light";
  const root = document.documentElement;
  root.setAttribute("data-theme", next);
  root.style.colorScheme = next;
  const meta = document.getElementById("meta-theme-color");
  if (meta) meta.setAttribute("content", next === "dark" ? "#1B1E1C" : "#FAF9F6");
  if (save) {
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  }
  syncThemeUI();
}

function syncThemeUI() {
  if (!themeToggle) return;
  const dark = getTheme() === "dark";
  const label = dark ? t("Switch to light mode", "切换到浅色模式") : t("Switch to dark mode", "切换到夜间模式");
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
  themeToggle.setAttribute("aria-pressed", dark ? "true" : "false");
}

if (themeToggle) {
  // Only change colours: the current screen, step, and progress stay exactly as they are.
  themeToggle.addEventListener("click", () => applyTheme(getTheme() === "dark" ? "light" : "dark", true));
}

// Until the user picks a theme, keep following the system setting.
try {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = (e) => {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch {}
    if (saved !== "dark" && saved !== "light") applyTheme(e.matches ? "dark" : "light", false);
  };
  if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
  else if (mq.addListener) mq.addListener(onSystemChange);
} catch {}
applyTheme(getTheme(), false);

function findChapterAndStage(route) {
  for (const ch of CHAPTERS) {
    const st = ch.stages.find((s) => s.id === route);
    if (st) return { chapter: ch, stage: st };
  }
  return null;
}

function setRoute(route, opts = {}) {
  const preserveStep = Boolean(opts.preserveStep);
  const savedStep = preserveStep ? getActiveStepIdx() : null;
  if (typeof currentCleanup === "function") { currentCleanup(); currentCleanup = null; }
  currentRoute = route;
  viewEl.innerHTML = "";
  viewEl.classList.toggle("ch2-stage", typeof route === "string" && route.startsWith("w2_"));
  if (!preserveStep && typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0 });
  syncLangUI();

  if (route === "home") {
    btnBack.classList.add("hidden");
    topTitle.textContent = "Statistics and Methodology";
    renderHome();
    return;
  }
  const ch = CHAPTERS.find((c) => c.id === route);
  if (ch) {
    btnBack.classList.remove("hidden");
    backLabel.textContent = t("Home", "目录");
    btnBack.onclick = () => setRoute("home");
    topTitle.textContent = t(ch.label) + " · " + t(ch.title);
    renderChapterHub(ch);
    return;
  }
  const found = findChapterAndStage(route);
  if (!found) return setRoute("home");
  const { chapter, stage } = found;
  btnBack.classList.remove("hidden");
  backLabel.textContent = t(chapter.label);
  btnBack.onclick = () => setRoute(chapter.id);
  topTitle.textContent = stage.num + " " + t(stage.name);
  setActiveStageContext(stage.id, !!loadProgress()[stage.id]);
  if (preserveStep && savedStep !== null) setPendingStepIdx(savedStep);
  currentCleanup = stage.mount(
    viewEl,
    () => {
      markDone(stage.id);
      const nextIdx = chapter.stages.findIndex((s) => s.id === stage.id) + 1;
      setRoute(nextIdx < chapter.stages.length ? chapter.stages[nextIdx].id : chapter.id);
    },
    (targetId) => setRoute(targetId)
  );
}

function renderHome() {
  viewEl.appendChild(
    el("section", { className: "hero" }, [
      el("h1", { text: "Statistics and Methodology" }),
    ])
  );
  const map = el("section", { className: "roadmap" });
  CHAPTERS.forEach((ch) => {
    map.appendChild(
      el("div", { className: "week-card playable", onClick: () => setRoute(ch.id) }, [
        el("div", { className: "week-badge", text: ch.code }),
        el("div", { className: "week-body" }, [
          el("div", { className: "week-title", text: t(ch.title) }),
          el("div", { className: "week-sub", text: t(ch.sub) }),
        ]),
      ])
    );
  });
  viewEl.appendChild(map);
}

function renderChapterHub(chapter) {
  const prog = loadProgress();
  viewEl.appendChild(
    el("section", { className: "hero" }, [
      el("span", {
        className: "hero-eyebrow",
        text: t(chapter.label),
      }),
      el("h1", { text: t(chapter.title) }),
      el("p", { text: t(chapter.sub) }),
    ])
  );
  const list = el("section", { className: "stage-list" });
  chapter.stages.forEach((st) => {
    const isDone = Boolean(prog[st.id]);
    list.appendChild(
      el("div", { className: "stage-item " + (isDone ? "done " : "") + (st.kind || ""), onClick: () => setRoute(st.id) }, [
        el("div", { className: "stage-num", text: isDone ? "✓" : st.num }),
        el("div", { className: "stage-info" }, [
          el("div", { className: "stage-name", text: t(st.name) }),
          el("div", { className: "stage-desc", text: t(st.desc) }),
        ]),
        el("div", { className: "stage-status", text: isDone ? t("Done", "已完成") : t("Start →", "开始 →") }),
      ])
    );
  });
  viewEl.appendChild(list);
}

setQuizNavigator((stageId, stepIdx) => { setPendingStepIdx(stepIdx); setRoute(stageId); });
onLangChange(() => setRoute(currentRoute, { preserveStep: true }));
syncLangUI();
setRoute("home");
