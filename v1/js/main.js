// Stat Studio main router — Complete W1–W7 Live!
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

const STORAGE_KEY = "stat_studio_progress_v1_legacy";

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
}
function markDone(stageId) {
  const p = loadProgress();
  p[stageId] = true;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

const WEEKS = [
  {
    id: "w1", code: "W1", title: "简单线性回归 (SLR)",
    sub: "SLR 模型 · 残差 vs 误差 · OLS · 中心化 · R² · t/p/CI · 读 R 表",
    bridge: "地基关：从零建立回归直觉与统计推断的全部语言",
    stages: [
      { id: "w1_model", num: "1.1", name: "SLR 模型与残差", desc: "散点 → 拖动直线 → 残差 eᵢ vs 误差 εᵢ → X=0 陷阱", mount: mountW1Model },
      { id: "w1_estimation", num: "1.2", name: "OLS 估计、中心化与 R²", desc: "为什么平方 · 压扁残差方块 · 中心化 · 方差分解与 R² 陷阱", mount: mountW1Estimation },
      { id: "w1_inference", num: "1.3", name: "统计推断与读懂 R 回归表", desc: "抽样波动 · SE · t/p 双侧面积 · 95% CI 等价 · 逐格点亮 R 表", mount: mountW1Inference },
      { id: "w1_clinic", num: "1.4", name: "急诊室：看图修模型 & 排雷", desc: "3 道考试同款错题：修残差符号、戳破 R 表误读、修 CI 矛盾", kind: "clinic", mount: mountW1Clinic },
      { id: "w1_cards", num: "1.5", name: "工具卡：考场出招", desc: "5 张白话工具卡 + 4 道 TestVision 实战出牌", kind: "cards", mount: mountW1Cards },
    ],
  },
  {
    id: "w2", code: "W2", title: "研究设计、EDA 与缺失值机制",
    sub: "实验 vs 观察 · 混淆 · Anscombe/EDA · MCAR/MAR/MNAR · 均值填补陷阱",
    bridge: "衔接 W1：真实数据会缺格子、藏弧线，建模前先看清设计、画图与缺失机制",
    stages: [
      { id: "w2_design", num: "2.1", name: "研究设计、混淆与 EDA", desc: "实验 vs 观察 · Anscombe 四重奏 · EDA vs CDA 边界", mount: mountW2Design },
      { id: "w2_missing", num: "2.2", name: "缺失模式与 MCAR/MAR/MNAR", desc: "单变量/单调/任意形状 · 偷看真实值辨别三大缺失机制", mount: mountW2Missing },
      { id: "w2_traps", num: "2.3", name: "缺失值处理陷阱", desc: "均值填补扭曲斜率与低估 SE 动画 · Listwise 局限", mount: mountW2Traps },
      { id: "w2_clinic", num: "2.4", name: "急诊室：缺失与因果排雷", desc: "纠正 MAR 误判与观察性研究强推因果", kind: "clinic", mount: mountW2Clinic },
      { id: "w2_cards", num: "2.5", name: "工具卡：考场出招", desc: "4 张 Week 2 工具卡 + 3 道实战出牌", kind: "cards", mount: mountW2Cards },
    ],
  },
  {
    id: "w3", code: "W3", title: "多元线性回归 (MLR) 与分类变量",
    sub: "偏斜率 · Adjusted R² · 嵌套 ΔF 检验 · Dummy Coding (G−1) · 分类联合检验",
    bridge: "衔接 W1：一个 X 猜不准时，同时放进多个 X 和分类变量怎么解读与检验？",
    stages: [
      { id: "w3_partial", num: "3.1", name: "偏回归系数与控制变量", desc: "边际斜率 vs 偏斜率对比 · 控制其他变量不变的标准话术", mount: mountW3Partial },
      { id: "w3_variance", num: "3.2", name: "Adjusted R² 与嵌套 F 检验", desc: "加垃圾变量看 R² 骗局 · Omnibus F vs anova(m1, m2)", mount: mountW3Variance },
      { id: "w3_dummy", num: "3.3", name: "分类变量与 Dummy Coding", desc: "切换参考组看截距与差值 · 多组分类变量整体检验铁律", mount: mountW3Dummy },
      { id: "w3_clinic", num: "3.4", name: "急诊室：Dummy 与选模排雷", desc: "修复 Dummy 预测值误读与盲信 R² 选模", kind: "clinic", mount: mountW3Clinic },
      { id: "w3_cards", num: "3.5", name: "工具卡：考场出招", desc: "4 张 Week 3 工具卡 + 3 道实战出牌", kind: "cards", mount: mountW3Cards },
    ],
  },
  {
    id: "w4", code: "W4", title: "预测、交叉验证与多重插补",
    sub: "CI vs PI · 过拟合 · k-Fold CV & 三分法 · MICE / Trace Plot / Rubin 合并",
    bridge: "衔接 W2 & W3：解决缺失值补全与模型泛化预测能力评估",
    stages: [
      { id: "w4_pred", num: "4.1", name: "预测、CI vs PI 与过拟合", desc: "PI 永远比 CI 宽 · 复杂度滑块看 Train vs Test MSE", mount: mountW4Pred },
      { id: "w4_cv", num: "4.2", name: "K 折交叉验证与三分法", desc: "5-Fold 轮转动画 · 为什么选模与报成绩要分开", mount: mountW4Cv },
      { id: "w4_mi", num: "4.3", name: "多重插补 MICE 与 Rubin 合并", desc: "PNE 三层不确定性 · Trace Plot 收敛判别 · 合并要晚", mount: mountW4Mi },
      { id: "w4_clinic", num: "4.4", name: "急诊室：MI 与过拟合排雷", desc: "修 maxit 不收敛误调与 Train MSE 选模翻车", kind: "clinic", mount: mountW4Clinic },
      { id: "w4_cards", num: "4.5", name: "工具卡：考场出招", desc: "4 张 Week 4 工具卡 + 3 道实战出牌", kind: "cards", mount: mountW4Cards },
    ],
  },
  {
    id: "w5", code: "W5", title: "调节效应 (Moderation) 与非线性",
    sub: "交互项 X×Z · 条件主效应 · Simple Slopes · Johnson-Neyman 图 · 多项式",
    bridge: "衔接 W3：当 X 对 Y 的斜率本身随着 Z 改变时，怎么画图与检验？",
    stages: [
      { id: "w5_mod", num: "5.1", name: "交互项模型与条件主效应", desc: "拖动 Z 看斜率实时旋转 · b₁ 只是 Z=0 处的条件斜率", mount: mountW5Mod },
      { id: "w5_jn", num: "5.2", name: "Simple Slopes 与 J-N 图", desc: "互动 Johnson-Neyman 显著区探查 · 显著边界 vs 零点", mount: mountW5Jn },
      { id: "w5_catpoly", num: "5.3", name: "分类调节与多项式回归", desc: "非平行线对比 · X² 二次项开口方向与局部切线斜率", mount: mountW5CatPoly },
      { id: "w5_clinic", num: "5.4", name: "急诊室：交互表与多组排雷", desc: "破除主效应不显著误读 · 多组分类调节联合检验", kind: "clinic", mount: mountW5Clinic },
      { id: "w5_cards", num: "5.5", name: "工具卡：考场出招", desc: "4 张 Week 5 工具卡 + 3 道实战出牌", kind: "cards", mount: mountW5Cards },
    ],
  },
  {
    id: "w6", code: "W6", title: "回归假设诊断与强影响点",
    sub: "LINE 四大假设 · 残差图 & Q-Q · HC 稳健 SE & VIF · Leverage & Cook's D · 敏感性",
    bridge: "衔接 W1–W5：交卷前给模型做全面体检，揪出拉歪直线的极端点",
    stages: [
      { id: "w6_assumptions", num: "6.1", name: "LINE 假设、残差图与 VIF", desc: "健康/弧线/喇叭口/Q-Q 四图切换 · HC 稳健 SE · VIF 滑块", mount: mountW6Assumptions },
      { id: "w6_influence", num: "6.2", name: "杠杆、离群点与 Cook's D", desc: "亲自拖动红点看高杠杆如何与残差相乘掰歪回归线", mount: mountW6Influence },
      { id: "w6_sensitivity", num: "6.3", name: "敏感性分析与报告原则", desc: "绝不盲删真实极端点 · 删点前后对比与 Masking 抵消", mount: mountW6Sensitivity },
      { id: "w6_clinic", num: "6.4", name: "急诊室：假设与独立性排雷", desc: "纠正 X/Y 正态误解与重复测量独立性盲区", kind: "clinic", mount: mountW6Clinic },
      { id: "w6_cards", num: "6.5", name: "工具卡：考场出招", desc: "4 张 Week 6 工具卡 + 3 道实战出牌", kind: "cards", mount: mountW6Cards },
    ],
  },
  {
    id: "w7", code: "W7", title: "全卡组总览 & 全真模拟卷 (18 题)",
    sub: "25 张全课程白话卡速查 + 18 题 TestVision 综合模拟与分周薄弱诊断",
    bridge: "终极关：拿齐前 6 周 25 张工具卡，一次打通 1/12 补考全范围题型",
    stages: [
      { id: "w7_deck", num: "7.1", name: "全课程 25 张工具卡总览", desc: "按 W1–W6 筛选速查全部英文术语、白话规则与公式", kind: "cards", mount: mountW7Deck },
      { id: "w7_mock", num: "7.2", name: "18 题全真模拟卷挑战", desc: "覆盖 W1–W6 读图读表与概念陷阱，考完自动生成各周薄弱诊断", kind: "clinic", mount: mountW7Mock },
    ],
  },
];

const viewEl = document.getElementById("view");
const btnBack = document.getElementById("btn-back");
const backLabel = document.getElementById("back-label");
const topTitle = document.getElementById("topbar-title");
let currentCleanup = null;

function findWeekAndStage(route) {
  for (const w of WEEKS) {
    const st = w.stages.find((s) => s.id === route);
    if (st) return { week: w, stage: st };
  }
  return null;
}

function setRoute(route) {
  if (typeof currentCleanup === "function") { currentCleanup(); currentCleanup = null; }
  viewEl.innerHTML = "";
  window.scrollTo({ top: 0 });

  if (route === "home") {
    btnBack.classList.add("hidden");
    topTitle.textContent = "极简统计工坊";
    renderHome();
    return;
  }
  const wk = WEEKS.find((w) => w.id === route);
  if (wk) {
    btnBack.classList.remove("hidden");
    backLabel.textContent = "7周地图";
    btnBack.onclick = () => setRoute("home");
    topTitle.textContent = `${wk.code} · ${wk.title}`;
    renderWeekHub(wk);
    return;
  }
  const found = findWeekAndStage(route);
  if (!found) return setRoute("home");
  const { week, stage } = found;
  btnBack.classList.remove("hidden");
  backLabel.textContent = week.code;
  btnBack.onclick = () => setRoute(week.id);
  topTitle.textContent = `${stage.num} ${stage.name}`;
  currentCleanup = stage.mount(
    viewEl,
    () => {
      markDone(stage.id);
      const nextIdx = week.stages.findIndex((s) => s.id === stage.id) + 1;
      setRoute(nextIdx < week.stages.length ? week.stages[nextIdx].id : week.id);
    },
    (targetWeekId) => setRoute(targetWeekId)
  );
}

function renderHome() {
  const prog = loadProgress();
  const allStages = WEEKS.flatMap((w) => w.stages);
  const totalDone = allStages.filter((s) => prog[s.id]).length;

  viewEl.appendChild(
    el("section", { className: "hero" }, [
      el("span", { className: "hero-eyebrow", text: `Statistics & Methodology · 全 7 周已解锁 (${totalDone}/${allStages.length})` }),
      el("h1", { text: "从零垒起 7 周统计金字塔" }),
      el("p", { text: "先看懂动画直觉，再记住英文考点；学懂一关，解锁一张工具卡。随时打开，按自己的节奏玩。" }),
    ])
  );
  const map = el("section", { className: "roadmap" });
  WEEKS.forEach((w) => {
    const done = w.stages.filter((s) => prog[s.id]).length;
    const total = w.stages.length;
    const pct = Math.round((done / total) * 100);
    map.appendChild(
      el("div", { className: "week-card playable", onClick: () => setRoute(w.id) }, [
        el("div", { className: "week-badge", text: w.code }),
        el("div", { className: "week-body" }, [
          el("div", { className: "week-head" }, [
            el("span", { className: "week-title", text: w.title }),
            el("span", { className: "week-tag ready", text: done === total ? "已通关 ✓" : `可玩 · ${done}/${total}` }),
          ]),
          el("div", { className: "week-sub", text: w.sub }),
          el("div", { className: "week-bridge", text: w.bridge }),
          el("div", { className: "progress-bar-wrap" }, [el("div", { className: "progress-bar-fill", style: `width:${pct}%` })]),
        ]),
      ])
    );
  });
  viewEl.appendChild(map);
  viewEl.appendChild(el("p", { className: "mini-note", text: "进度自动保存在当前浏览器 · 祝 1/12 统计补考高分通关！" }));
}

function renderWeekHub(week) {
  const prog = loadProgress();
  const doneCount = week.stages.filter((s) => prog[s.id]).length;
  viewEl.appendChild(
    el("section", { className: "hero" }, [
      el("span", { className: "hero-eyebrow", text: `${week.code} 进度：${doneCount} / ${week.stages.length}` }),
      el("h1", { text: week.title }),
      el("p", { text: week.bridge }),
    ])
  );
  const list = el("section", { className: "stage-list" });
  week.stages.forEach((st) => {
    const isDone = Boolean(prog[st.id]);
    list.appendChild(
      el("div", { className: `stage-item ${isDone ? "done" : ""} ${st.kind || ""}`, onClick: () => setRoute(st.id) }, [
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
