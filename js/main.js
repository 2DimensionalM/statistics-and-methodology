// Statistics and Methodology — Interactive Learning App Router
import { el } from "./engine.js";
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
    id: "w1", code: "01", label: "第 1 章", title: "简单线性回归 (SLR)",
    sub: "SLR 模型 · 残差 vs 误差 · OLS · 中心化 · R² · MSE/RSE · t/p/CI · R 回归表",
    stages: [
      { id: "w1_model", num: "1.1", name: "SLR 模型与残差", desc: "散点趋势 · 截距与斜率 · 残差 eᵢ vs 误差 εᵢ · 外推陷阱", mount: mountW1Model },
      { id: "w1_estimation", num: "1.2", name: "OLS 估计、中心化与 R²", desc: "平方和与 OLS · 中心化 · SS 分解与 R² · MSE/RSE · R² 陷阱", mount: mountW1Estimation },
      { id: "w1_inference", num: "1.3", name: "统计推断与读懂 R 回归表", desc: "抽样波动 · SE · t 值与双侧 p 值 · 95% CI · 解读 R 输出表", mount: mountW1Inference },
      { id: "w1_clinic", num: "1.4", name: "错题诊所：看图修模型", desc: "3 道经典误区：残差符号、R 表误读、CI 与 p 值矛盾", kind: "clinic", mount: mountW1Clinic },
      { id: "w1_cards", num: "1.5", name: "第 1 章速查卡与练习", desc: "5 张核心概念卡 + 4 道应用题", kind: "cards", mount: mountW1Cards },
    ],
  },
  {
    id: "w2", code: "02", label: "第 2 章", title: "研究设计、EDA 与缺失值机制",
    sub: "数据科学周期 · 实验 vs 观察 · 混淆 · EDA vs CDA · 缺失模式与 MCAR/MAR/MNAR",
    stages: [
      { id: "w2_design", num: "2.1", name: "研究设计、混淆与 EDA", desc: "数据科学周期 · 实验 vs 观察 · Anscombe 四重奏 · EDA vs CDA", mount: mountW2Design },
      { id: "w2_missing", num: "2.2", name: "缺失模式与 MCAR/MAR/MNAR", desc: "缺失形状 · 协方差覆盖率 · md.pattern() · 三大缺失机制", mount: mountW2Missing },
      { id: "w2_traps", num: "2.3", name: "缺失值处理陷阱", desc: "均值填补扭曲斜率与低估 SE · 无偏性对比 · 假阳性 (Type I error)", mount: mountW2Traps },
      { id: "w2_clinic", num: "2.4", name: "错题诊所：缺失与因果", desc: "纠正 MAR 误判与观察性研究因果误推", kind: "clinic", mount: mountW2Clinic },
      { id: "w2_cards", num: "2.5", name: "第 2 章速查卡与练习", desc: "4 张核心概念卡 + 3 道应用题", kind: "cards", mount: mountW2Cards },
    ],
  },
  {
    id: "w3", code: "03", label: "第 3 章", title: "多元线性回归 (MLR) 与分类变量",
    sub: "偏回归系数 · Adjusted R² · 嵌套 ΔF 检验 · Dummy Coding (G−1) · 分类联合检验",
    stages: [
      { id: "w3_partial", num: "3.1", name: "偏回归系数与控制变量", desc: "边际斜率 vs 偏斜率 · 控制其他变量不变的标准解读", mount: mountW3Partial },
      { id: "w3_variance", num: "3.2", name: "Adjusted R² 与嵌套 F 检验", desc: "R² 膨胀与 Adjusted R² · 整体 F 检验 · anova(m1, m2)", mount: mountW3Variance },
      { id: "w3_dummy", num: "3.3", name: "分类变量与 Dummy Coding", desc: "G−1 虚拟变量 · 混合方程预测计算 · 分类变量检验三法则", mount: mountW3Dummy },
      { id: "w3_clinic", num: "3.4", name: "错题诊所：Dummy 与选模", desc: "修复 Dummy 预测值误读与盲信 R² 选模", kind: "clinic", mount: mountW3Clinic },
      { id: "w3_cards", num: "3.5", name: "第 3 章速查卡与练习", desc: "4 张核心概念卡 + 3 道应用题", kind: "cards", mount: mountW3Cards },
    ],
  },
  {
    id: "w4", code: "04", label: "第 4 章", title: "预测、交叉验证与多重插补",
    sub: "CI vs PI · R² vs MSE · 过拟合 · K-Fold CV & 三分法 · MICE / Rubin 合并",
    stages: [
      { id: "w4_pred", num: "4.1", name: "预测、CI vs PI 与过拟合", desc: "PI vs CI · 复杂度与过拟合 · R² vs MSE · 中心化代入", mount: mountW4Pred },
      { id: "w4_cv", num: "4.2", name: "K 折交叉验证与三分法", desc: "5-Fold 轮转演示 · 二分法 vs 三分法", mount: mountW4Cv },
      { id: "w4_mi", num: "4.3", name: "多重插补 MICE 与 Rubin 合并", desc: "PNE 不确定性 · 合并要晚 · Rubin's Rules 与 FMI · Trace Plot", mount: mountW4Mi },
      { id: "w4_clinic", num: "4.4", name: "错题诊所：MI 与过拟合", desc: "修复 maxit 收敛误调与 Train MSE 选模误判", kind: "clinic", mount: mountW4Clinic },
      { id: "w4_cards", num: "4.5", name: "第 4 章速查卡与练习", desc: "4 张核心概念卡 + 3 道应用题", kind: "cards", mount: mountW4Cards },
    ],
  },
  {
    id: "w5", code: "05", label: "第 5 章", title: "调节效应 (Moderation) 与非线性",
    sub: "交互项 X×Z · 条件主效应 · Simple Slopes · Johnson-Neyman 图 · 多项式回归",
    stages: [
      { id: "w5_mod", num: "5.1", name: "交互项模型与条件主效应", desc: "斜率随 Z 旋转 · 条件主效应 b₁ · 带协变量的调节方程", mount: mountW5Mod },
      { id: "w5_jn", num: "5.2", name: "Simple Slopes 与 J-N 图", desc: "Johnson-Neyman 显著区 · 显著边界 vs 效应零点 · 适用前提", mount: mountW5Jn },
      { id: "w5_catpoly", num: "5.3", name: "分类调节与多项式回归", desc: "G−1 个交互项 · X² 开口方向与局部切线斜率", mount: mountW5CatPoly },
      { id: "w5_clinic", num: "5.4", name: "错题诊所：交互表与多组调节", desc: "主效应不显著误读 · 多组分类调节联合检验", kind: "clinic", mount: mountW5Clinic },
      { id: "w5_cards", num: "5.5", name: "第 5 章速查卡与练习", desc: "4 张核心概念卡 + 3 道应用题", kind: "cards", mount: mountW5Cards },
    ],
  },
  {
    id: "w6", code: "06", label: "第 6 章", title: "回归假设诊断与强影响点",
    sub: "LINE 四大假设 · 残差图 & Q-Q · HC 稳健 SE & VIF · Leverage & Cook's D · 敏感性分析",
    stages: [
      { id: "w6_assumptions", num: "6.1", name: "LINE 假设、残差图与 VIF", desc: "拟合后残差图 · Q-Q 正态 · 独立性 · HC 稳健 SE · VIF", mount: mountW6Assumptions },
      { id: "w6_influence", num: "6.2", name: "杠杆、离群点与 Cook's D", desc: "高杠杆 vs 强影响 · Externally Studentized Residual", mount: mountW6Influence },
      { id: "w6_sensitivity", num: "6.3", name: "敏感性分析与报告原则", desc: "保留真实极端样本 · 删点前后对比报告", mount: mountW6Sensitivity },
      { id: "w6_clinic", num: "6.4", name: "错题诊所：假设与独立性", desc: "纠正 X/Y 正态误解与重复测量独立性盲区", kind: "clinic", mount: mountW6Clinic },
      { id: "w6_cards", num: "6.5", name: "第 6 章速查卡与练习", desc: "4 张核心概念卡 + 3 道应用题", kind: "cards", mount: mountW6Cards },
    ],
  },
  {
    id: "w7", code: "07", label: "第 7 章", title: "全课程速查卡 & 综合测验 (18 题)",
    sub: "25 张核心概念卡按章速查 + 18 题综合测验与分章反馈",
    stages: [
      { id: "w7_deck", num: "7.1", name: "全课程 25 张概念速查卡", desc: "按章节筛选复习全部核心术语、规则与公式", kind: "cards", mount: mountW7Deck },
      { id: "w7_mock", num: "7.2", name: "18 题综合测验", desc: "覆盖第 1–6 章读图、读表与概念辨析，自动生成分章反馈", kind: "clinic", mount: mountW7Mock },
    ],
  },
];

const viewEl = document.getElementById("view");
const btnBack = document.getElementById("btn-back");
const backLabel = document.getElementById("back-label");
const topTitle = document.getElementById("topbar-title");
const topMeta = document.getElementById("topbar-meta");
let currentCleanup = null;

function findChapterAndStage(route) {
  for (const ch of CHAPTERS) {
    const st = ch.stages.find((s) => s.id === route);
    if (st) return { chapter: ch, stage: st };
  }
  return null;
}

function setRoute(route) {
  if (typeof currentCleanup === "function") { currentCleanup(); currentCleanup = null; }
  viewEl.innerHTML = "";
  window.scrollTo({ top: 0 });

  if (route === "home") {
    btnBack.classList.add("hidden");
    topTitle.textContent = "Statistics and Methodology";
    if (topMeta) topMeta.textContent = "";
    renderHome();
    return;
  }
  const ch = CHAPTERS.find((c) => c.id === route);
  if (ch) {
    btnBack.classList.remove("hidden");
    backLabel.textContent = "目录";
    btnBack.onclick = () => setRoute("home");
    topTitle.textContent = ch.label + " · " + ch.title;
    if (topMeta) topMeta.textContent = "";
    renderChapterHub(ch);
    return;
  }
  const found = findChapterAndStage(route);
  if (!found) return setRoute("home");
  const { chapter, stage } = found;
  btnBack.classList.remove("hidden");
  backLabel.textContent = chapter.label;
  btnBack.onclick = () => setRoute(chapter.id);
  topTitle.textContent = stage.num + " " + stage.name;
  if (topMeta) topMeta.textContent = "";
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
  const prog = loadProgress();
  const allStages = CHAPTERS.flatMap((c) => c.stages);
  const totalDone = allStages.filter((s) => prog[s.id]).length;

  viewEl.appendChild(
    el("section", { className: "hero" }, [
      el("span", { className: "hero-eyebrow", text: "7 个板块 · 已完成 " + totalDone + " / " + allStages.length }),
      el("h1", { text: "Statistics and Methodology" }),
    ])
  );
  const map = el("section", { className: "roadmap" });
  CHAPTERS.forEach((ch) => {
    const done = ch.stages.filter((s) => prog[s.id]).length;
    const total = ch.stages.length;
    const pct = Math.round((done / total) * 100);
    map.appendChild(
      el("div", { className: "week-card playable", onClick: () => setRoute(ch.id) }, [
        el("div", { className: "week-badge", text: ch.code }),
        el("div", { className: "week-body" }, [
          el("div", { className: "week-head" }, [
            el("span", { className: "week-title", text: ch.title }),
            el("span", { className: "week-tag ready", text: done === total ? "已完成 ✓" : done + " / " + total }),
          ]),
          el("div", { className: "week-sub", text: ch.sub }),
          el("div", { className: "progress-bar-wrap" }, [el("div", { className: "progress-bar-fill", style: "width:" + pct + "%" })]),
        ]),
      ])
    );
  });
  viewEl.appendChild(map);
  viewEl.appendChild(el("p", { className: "mini-note", text: "学习进度自动保存在当前浏览器。" }));
}

function renderChapterHub(chapter) {
  const prog = loadProgress();
  const doneCount = chapter.stages.filter((s) => prog[s.id]).length;
  viewEl.appendChild(
    el("section", { className: "hero" }, [
      el("span", { className: "hero-eyebrow", text: chapter.label + " · 进度 " + doneCount + " / " + chapter.stages.length }),
      el("h1", { text: chapter.title }),
      el("p", { text: chapter.sub }),
    ])
  );
  const list = el("section", { className: "stage-list" });
  chapter.stages.forEach((st) => {
    const isDone = Boolean(prog[st.id]);
    list.appendChild(
      el("div", { className: "stage-item " + (isDone ? "done " : "") + (st.kind || ""), onClick: () => setRoute(st.id) }, [
        el("div", { className: "stage-num", text: isDone ? "✓" : st.num }),
        el("div", { className: "stage-info" }, [
          el("div", { className: "stage-name", text: st.name }),
          el("div", { className: "stage-desc", text: st.desc }),
        ]),
        el("div", { className: "stage-status", text: isDone ? "已完成" : "开始 →" }),
      ])
    );
  });
  viewEl.appendChild(list);
}

setRoute("home");
