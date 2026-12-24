// Stage 2.3: Missing Data Treatments: deletion, single imputation, stochastic imputation, MI / Bayesian / FIML, comparison by mechanism and SE
import { t, createStepPlayer, createQuizBlock } from "../engine.js";

// Small running example for the imputation steps: rows 1-3 observed, row 4 has y missing.
const OBS4 = [[0, 0], [1, 2], [2, 1]];
const X4 = 3;

function ols(pts) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
  const b1 = sxx ? sxy / sxx : 0;
  return { mx, my, sxy, sxx, syy, b1, b0: my - b1 * mx, r: Math.sqrt(sxx * syy) ? sxy / Math.sqrt(sxx * syy) : 0, varY: syy / (n - 1) };
}
const FIT = ols(OBS4);
const YBAR = FIT.my;
const YHAT = FIT.b0 + FIT.b1 * X4;
const NOISE = OBS4[0][1] - (FIT.b0 + FIT.b1 * OBS4[0][0]); // residual of row 1
const FILLS = { mean: YBAR, det: YHAT, sto: YHAT + NOISE };
const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
const f3 = (v) => (Math.round(v * 1000) / 1000).toFixed(3);
const num = (v) => (Math.round(v * 100) / 100).toString();

// Scatter plot for the 4-row example. fill: null | "mean" | "det" | "sto"; ghost = show true value of row 4.
function plot4(fill, ghost) {
  const sx = (x) => 40 + x * 72;
  const sy = (y) => 160 - (y + 0.6) * 46;
  let s = "<svg class='svg-stage' viewBox='0 0 300 190' style='max-width:320px;display:block;margin:0 auto;'>";
  s += "<line x1='" + sx(-0.2) + "' y1='" + sy(-0.6) + "' x2='290' y2='" + sy(-0.6) + "' stroke='#BDB9AE'/>";
  s += "<line x1='" + sx(-0.2) + "' y1='12' x2='" + sx(-0.2) + "' y2='" + sy(-0.6) + "' stroke='#BDB9AE'/>";
  [0, 1, 2, 3].forEach((x) => { s += "<text x='" + sx(x) + "' y='" + (sy(-0.6) + 14) + "' text-anchor='middle' font-size='11' fill='#7A807A'>" + x + "</text>"; });
  [0, 1, 2].forEach((y) => { s += "<text x='" + (sx(-0.2) - 5) + "' y='" + (sy(y) + 4) + "' text-anchor='end' font-size='11' fill='#7A807A'>" + y + "</text>"; });
  s += "<text x='170' y='188' text-anchor='middle' font-size='11' fill='#7A807A'>x</text><text x='10' y='80' text-anchor='middle' font-size='11' fill='#7A807A'>y</text>";
  // horizontal mean line when mean fill is shown
  if (fill === "mean") s += "<line x1='" + sx(-0.2) + "' y1='" + sy(YBAR) + "' x2='288' y2='" + sy(YBAR) + "' stroke='#C9B48C' stroke-width='1.5' stroke-dasharray='4 3'/>";
  // regression line through observed rows
  s += "<line x1='" + sx(-0.15) + "' y1='" + sy(FIT.b0 - 0.15 * FIT.b1) + "' x2='" + sx(3.35) + "' y2='" + sy(FIT.b0 + 3.35 * FIT.b1) + "' stroke='#3B5BDB' stroke-width='2'/>";
  // fitted line on all 4 rows after the fill
  if (fill) {
    const o = ols([...OBS4, [X4, FILLS[fill]]]);
    s += "<line x1='" + sx(-0.15) + "' y1='" + sy(o.b0 - 0.15 * o.b1) + "' x2='" + sx(3.35) + "' y2='" + sy(o.b0 + 3.35 * o.b1) + "' stroke='#E03131' stroke-width='2' stroke-dasharray='6 4'/>";
  }
  OBS4.forEach(([x, y]) => { s += "<circle cx='" + sx(x) + "' cy='" + sy(y) + "' r='5' fill='#1F2421' stroke='#fff' stroke-width='1.2'/>"; });
  if (ghost) {
    s += "<circle cx='" + sx(X4) + "' cy='" + sy(2.5) + "' r='6' fill='none' stroke='#0CA678' stroke-width='2'/>";
    s += "<text x='" + (sx(X4) - 9) + "' y='" + (sy(2.5) - 4) + "' text-anchor='end' font-size='11' fill='#0CA678' font-weight='700'>" + t("true 2.5", "真实值 2.5") + "</text>";
  }
  if (!fill) {
    s += "<circle cx='" + sx(X4) + "' cy='" + sy(YHAT) + "' r='6.5' fill='none' stroke='#E03131' stroke-width='1.6' stroke-dasharray='3 2'/>";
    s += "<text x='" + (sx(X4) + 10) + "' y='" + (sy(YHAT) + 14) + "' font-size='11' fill='#E03131' font-weight='700'>y = NA</text>";
  } else {
    const y = FILLS[fill];
    s += "<circle cx='" + sx(X4) + "' cy='" + sy(y) + "' r='6.5' fill='#E03131' stroke='#fff' stroke-width='1.5'/>";
    s += "<text x='" + (sx(X4) + 9) + "' y='" + (sy(y) + 4) + "' font-size='11' fill='#E03131' font-weight='700'>" + num(y) + "</text>";
    if (fill === "sto") s += "<line x1='" + sx(X4) + "' y1='" + sy(YHAT) + "' x2='" + sx(X4) + "' y2='" + sy(y) + "' stroke='#E03131' stroke-width='1.2' stroke-dasharray='2 2'/>";
  }
  return s + "</svg>";
}

function legend4(fill) {
  let h = "<div class='w3-legend' style='text-align:center;margin-top:2px;'>";
  h += "<span class='w23-sw' style='border-top:2.5px solid #3B5BDB'></span> " + t("line through the observed rows", "穿过已观测行的直线");
  if (fill) h += " &nbsp; <span class='w23-sw' style='border-top:2.5px dashed #E03131'></span> " + t("line after filling row 4", "填补第 4 行后的直线");
  return h + "</div>";
}

function slopeTable(keys) {
  const rows = {
    obs: [t("Observed rows only", "只用已观测行"), "—"],
    mean: [t("Mean substitution", "均值替代"), num(FILLS.mean)],
    det: [t("Deterministic regression", "确定性回归插补"), num(FILLS.det)],
    sto: [t("Stochastic regression", "随机回归插补"), num(FILLS.sto)],
  };
  let h = "<div class='w2-tblwrap'><table class='w2-tbl'><tr><th>" + t("Data used", "所用数据") + "</th><th>" + t("Row 4 filled with", "第 4 行填入") + "</th><th>" + t("Slope", "斜率") + "</th><th>r</th></tr>";
  keys.forEach((k) => {
    const o = k === "obs" ? FIT : ols([...OBS4, [X4, FILLS[k]]]);
    h += "<tr><td>" + rows[k][0] + "</td><td>" + rows[k][1] + "</td><td>" + f2(o.b1) + "</td><td>" + f3(o.r) + "</td></tr>";
  });
  return h + "</table></div>";
}

function devTable(fillKey) {
  const pts = fillKey ? [...OBS4, [X4, FILLS[fillKey]]] : OBS4;
  const o = ols(pts);
  let h = "<div class='w2-tblwrap'><table class='w2-tbl'><tr><th>" + t("Row", "行") + "</th><th>x</th><th>y</th><th>x − x̄</th><th>y − ȳ</th><th>" + t("product", "乘积") + "</th><th>(x − x̄)²</th></tr>";
  pts.forEach(([x, y], i) => {
    const dx = x - o.mx, dy = y - o.my;
    h += "<tr><td>" + (i + 1) + "</td><td>" + x + "</td><td>" + num(y) + "</td><td>" + num(dx) + "</td><td>" + num(dy) + "</td><td>" + num(dx * dy) + "</td><td>" + num(dx * dx) + "</td></tr>";
  });
  h += "<tr><td>" + t("Sum", "合计") + "</td><td></td><td></td><td></td><td></td><td><strong>" + num(o.sxy) + "</strong></td><td><strong>" + num(o.sxx) + "</strong></td></tr></table></div>";
  h += "<div class='formula-box' style='margin-top:6px;'>" + t("x̄ = ", "x̄ = ") + num(o.mx) + ", ȳ = " + num(o.my) + ". " + t("Slope = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² = ", "斜率 = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² = ") + num(o.sxy) + " / " + num(o.sxx) + " = <strong>" + f2(o.b1) + "</strong></div>";
  return h;
}

function dataTable4(fillKey) {
  const fill = fillKey ? "<span style='color:#E03131'>" + num(FILLS[fillKey]) + "</span>" : "<span class='w3-na'>NA</span>";
  let h = "<div class='w3-grid' style='grid-template-columns:26px repeat(2, minmax(0, 1fr));max-width:240px;'><div class='h'></div><div class='h'>x</div><div class='h'>y</div>";
  OBS4.forEach(([x, y], i) => { h += "<div class='rl'>" + (i + 1) + "</div><div class='c'>" + x + "</div><div class='c'>" + y + "</div>"; });
  h += "<div class='rl'>4</div><div class='c'>3</div><div class='c " + (fillKey ? "hit" : "na") + "'>" + (fillKey ? num(FILLS[fillKey]) : "NA") + "</div></div>";
  return h;
}

function toggleGroup(items, active) {
  return "<div class='toggle-group w3-toggle'>" + items.map(([k, label]) => "<button class='toggle-btn" + (k === active ? " active" : "") + "' data-k='" + k + "'>" + label + "</button>").join("") + "</div>";
}
function bindToggle(host, fn) {
  const bs = [...host.querySelectorAll(".toggle-btn")];
  bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.classList.remove("active")); b.classList.add("active"); fn(b.dataset.k); });
}

// Deletion grid: 8 people, 4 variables
const G8 = [["1", "5", "2", "7"], [".", "3", "4", "6"], ["2", "6", ".", "5"], ["3", ".", "5", "8"], ["4", "7", "6", "."], [".", "2", "3", "4"], ["5", "8", "7", "9"], ["6", "4", ".", "3"]];
function grid8() {
  let h = "<div class='w3-grid' style='grid-template-columns:22px repeat(4, minmax(0, 1fr))'><div class='h'></div><div class='h'>X</div><div class='h'>Y</div><div class='h'>Z</div><div class='h'>W</div>";
  G8.forEach((row, r) => {
    h += "<div class='rl'>" + (r + 1) + "</div>";
    row.forEach((v, c) => { h += "<div class='c" + (v === "." ? " na" : "") + "' data-r='" + r + "' data-c='" + c + "'>" + (v === "." ? "NA" : v) + "</div>"; });
  });
  return h + "</div><div class='w3-cap'></div>";
}

export function mountW2Traps(container, onComplete) {
  const steps = [];

  // ---------- 1. Problem: two families of treatments ----------
  steps.push({
    badge: t("Step 1 · Two Kinds of Fixes", "第 1 步 · 两类处理方法"),
    badgeTone: "teal",
    title: t("Delete the gaps, or fill them?", "删掉空格，还是填上空格？"),
    body: t("2.2 ended with a problem: the data cannot tell us why values are missing. Still, every analysis needs a decision about the empty cells. There are two families of fixes: <strong>delete</strong> the incomplete rows, or <strong>fill in</strong> (impute) the missing values. Switch between them.", "2.2 最后留下一个问题：数据无法告诉我们值为什么缺失。但每次分析都必须决定怎么处理空格。处理方法分两类：<strong>删除</strong>不完整的行，或者<strong>填补</strong>（插补）缺失值。在两者之间切换。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML = dataTable4(null) + "<div class='feedback-box ok w3-detail' style='margin-top:8px;'></div>";
      extraHost.innerHTML = toggleGroup([["del", t("Delete", "删除")], ["fill", t("Fill in", "填补")]], "del") + "<div class='recap-box' style='margin-top:8px;'>" + t("Whichever we choose, the question is the same: <strong>does the fix change the estimate, and does it make the uncertainty (SE) look smaller than it is?</strong>", "无论选哪种，问题都一样：<strong>这种处理会不会改变估计值？会不会让不确定性（SE）看起来比实际更小？</strong>") + "</div>";
      const det = stageHost.querySelector(".w3-detail");
      const D = {
        del: t("<strong>Delete:</strong> drop row 4, because its y is missing. The analysis then uses only rows 1–3.", "<strong>删除：</strong>去掉第 4 行，因为它的 y 缺失。之后的分析只用第 1–3 行。"),
        fill: t("<strong>Fill in:</strong> keep row 4 and put a guessed value in its empty y cell. All 4 rows are then analysed.", "<strong>填补：</strong>保留第 4 行，在它空着的 y 格子里填一个猜测值。之后分析全部 4 行。"),
      };
      bindToggle(extraHost, (k) => { det.innerHTML = D[k]; });
      det.innerHTML = D.del;
    },
  });

  // ---------- 2. Deletion methods ----------
  steps.push({
    badge: t("Step 2 · Deletion Methods", "第 2 步 · 删除法"),
    badgeTone: "coral",
    title: t("Deleting rows throws away observed data too", "删行时，也会丢掉已观测的数据"),
    body: t("Start with deletion. Eight people, four variables. Switch the method: faded rows or cells are not used. For pairwise deletion, the analysis uses X and Y.", "先看删除法。八个人、四个变量。切换方法：变淡的行或格子不会被使用。成对删除时，分析使用 X 和 Y。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML = grid8();
      extraHost.innerHTML = toggleGroup([["lw", t("Listwise deletion", "整行删除")], ["pw", t("Pairwise deletion", "成对删除")]], "lw") + t("<div class='w3-cards c2'><div class='w3-card bad'><b>Listwise (complete case)</b><span>Use only complete rows.</span></div><div class='w3-card bad'><b>Pairwise (available case)</b><span>For each pair of variables, use the rows where both are observed.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card bad'><b>整行删除（完整个案）</b><span>只使用完整的行。</span></div><div class='w3-card bad'><b>成对删除（可用个案）</b><span>对每一对变量，使用两者都被观测到的行。</span></div></div>");
      const cells = [...stageHost.querySelectorAll(".w3-grid .c")];
      const rls = [...stageHost.querySelectorAll(".w3-grid .rl")];
      const cap = stageHost.querySelector(".w3-cap");
      const show = (k) => {
        cells.forEach((c) => c.classList.remove("dim", "hit")); rls.forEach((r) => r.style.opacity = "");
        let used = 0;
        G8.forEach((row, r) => {
          const ok = k === "lw" ? !row.includes(".") : row[0] !== "." && row[1] !== ".";
          if (ok) used++;
          cells.filter((c) => +c.dataset.r === r).forEach((c) => {
            if (k === "lw") c.classList.add(ok ? "hit" : "dim");
            else c.classList.add((+c.dataset.c < 2 && ok) ? "hit" : "dim");
          });
          if (!ok && rls[r]) rls[r].style.opacity = "0.35";
        });
        cap.innerHTML = k === "lw"
          ? "<strong>" + used + " / 8</strong> " + t("rows are complete. Rows 2–6 and 8 each lose their observed values too, so listwise deletion is <strong>very wasteful</strong> and loses statistical power.", "行是完整的。第 2–6 行和第 8 行连同已观测的值也一起被丢掉，所以整行删除<strong>非常浪费</strong>，会损失统计功效。")
          : "<strong>" + used + " / 8</strong> " + t("rows have both X and Y. Another pair, such as X and Z, uses different rows, so estimates can have <strong>different sample sizes</strong>, which can cause computational problems.", "行的 X 和 Y 都有。另一对变量（例如 X 和 Z）会用不同的行，所以各估计的<strong>样本量可能不同</strong>，可能引起计算问题。");
      };
      bindToggle(extraHost, show);
      show("lw");
    },
  });

  // ---------- 3. Deletion and the mechanism ----------
  steps.push({
    badge: t("Step 3 · Deletion and the Mechanism", "第 3 步 · 删除法与缺失机制"),
    badgeTone: "coral",
    title: t("Are the rows that stay a fair sample?", "留下的行是不是一个公平的样本？"),
    body: t("Deleting rows is safe only if the rows that stay look like the rows that go. Whether that is true depends on the mechanism from 2.2. Switch the mechanism.", "只有当留下的行和被删掉的行差不多时，删行才安全。这一点是否成立，取决于 2.2 讲的缺失机制。切换机制。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML = "<div class='w3-cards c1 w23-mech'></div><div class='feedback-box ok w3-detail' style='margin-top:8px;'></div>";
      extraHost.innerHTML = toggleGroup([["mcar", "MCAR"], ["mar", "MAR"], ["mnar", "MNAR"]], "mcar") + "<div class='recap-box' style='margin-top:8px;'>" + t("So both claims are false: “Listwise deletion will <strong>always</strong> bias the estimates” (it does not under MCAR), and “Listwise deletion is always a good way to deal with <strong>MAR</strong> data.” Even under MCAR it wastes data, so it is usually less precise than MI.", "所以两种说法都是错的：“整行删除<strong>总是</strong>使估计有偏”（MCAR 下不会），以及“整行删除总是处理 <strong>MAR</strong> 数据的好方法”。即使在 MCAR 下，它也浪费数据，所以通常不如 MI 精确。") + "</div>";
      const box = stageHost.querySelector(".w23-mech");
      const det = stageHost.querySelector(".w3-detail");
      const D = {
        mcar: [t("Missingness depends on nothing", "缺失与任何东西都无关"), t("The complete rows are a <strong>random subset</strong> of all rows.", "完整的行是所有行的一个<strong>随机子集</strong>。"), t("<strong>Unbiased</strong>, but less precise: fewer rows means less power.", "<strong>无偏</strong>，但不够精确：行数变少，统计功效下降。"), "good"],
        mar: [t("Missingness depends on observed variables", "缺失依赖于已观测变量"), t("The complete rows differ <strong>systematically</strong> from the deleted rows.", "完整的行与被删掉的行有<strong>系统性</strong>差异。"), t("<strong>Biased</strong> estimates.", "估计<strong>有偏</strong>。"), "bad"],
        mnar: [t("Missingness depends on the missing value itself", "缺失依赖于缺失值本身"), t("The rows that stay are selected by the very values we cannot see.", "留下哪些行，恰恰由我们看不到的值决定。"), t("<strong>Biased</strong> estimates.", "估计<strong>有偏</strong>。"), "bad"],
      };
      const show = (k) => {
        const d = D[k];
        box.innerHTML = "<div class='w3-card'><b>" + k.toUpperCase() + ": " + d[0] + "</b><span>↓ " + d[1] + "</span></div><div class='w3-card " + d[3] + "'><b>" + t("Deletion", "删除法") + "</b><span>" + d[2] + "</span></div>";
        det.innerHTML = k === "mcar"
          ? t("Under MCAR the missing rows are missing by chance, so dropping them does not change what the sample represents.", "在 MCAR 下，缺失的行是偶然缺失的，所以删掉它们不会改变样本代表的总体。")
          : t("Because both methods are biased unless MCAR holds, the course lists listwise and pairwise deletion as <strong>bad methods</strong>.", "因为除非 MCAR 成立，否则两种方法都有偏，所以课程把整行删除和成对删除列为<strong>不好的方法</strong>。");
      };
      bindToggle(extraHost, show);
      show("mcar");
    },
  });

  // ---------- 4. Mean substitution ----------
  steps.push({
    badge: t("Step 4 · Mean Substitution", "第 4 步 · 均值替代"),
    badgeTone: "coral",
    title: t("Filling with the mean weakens the relationship", "用均值填补，会削弱变量间的关系"),
    body: t("If deleting wastes data, fill the gaps instead. The simplest fill is <strong>(unconditional) mean substitution</strong>: replace every missing y with Ȳobs, the mean of the observed y values. Use the 4-row example: rows 1–3 are (0, 0), (1, 2), (2, 1); row 4 has x = 3 and y missing.", "如果删除会浪费数据，那就改成填补空格。最简单的填法是<strong>（无条件）均值替代</strong>：把每个缺失的 y 都换成 Ȳobs，即已观测 y 的均值。用 4 行的例子：第 1–3 行是 (0, 0)、(1, 2)、(2, 1)；第 4 行 x = 3，y 缺失。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML = "<div class='w23-plot'></div><div class='stat-strip w3-stats'></div>";
      extraHost.innerHTML = toggleGroup([["obs", t("Before filling", "填补前")], ["mean", t("Mean substitution", "均值替代")]], "obs") + "<div class='w23-calc'></div><div class='feedback-box ok w3-detail' style='margin-top:8px;'></div>";
      const plot = stageHost.querySelector(".w23-plot");
      const strip = stageHost.querySelector(".w3-stats");
      const calc = extraHost.querySelector(".w23-calc");
      const det = extraHost.querySelector(".w3-detail");
      const pill = (k, v, cls) => "<div class='stat-pill " + cls + "'><span class='k'>" + k + "</span><span class='v'>" + v + "</span></div>";
      const show = (k) => {
        const fill = k === "mean" ? "mean" : null;
        plot.innerHTML = plot4(fill, false) + legend4(fill);
        const o = fill ? ols([...OBS4, [X4, FILLS.mean]]) : FIT;
        strip.innerHTML = pill(t("Filled value", "填入值"), fill ? num(FILLS.mean) : "—", "") + pill(t("Slope", "斜率"), f2(o.b1), fill ? "warn" : "") + pill(t("Correlation r", "相关系数 r"), f3(o.r), fill ? "warn" : "");
        calc.innerHTML = "<div class='w3-cap' style='margin-top:6px;'>" + (fill ? t("Slope after filling row 4 with the mean:", "用均值填补第 4 行后的斜率：") : t("Slope of the observed rows:", "已观测行的斜率：")) + "</div>" + devTable(fill);
        det.innerHTML = fill
          ? t("<strong>Ȳobs = (0 + 2 + 1) / 3 = 1</strong>, so row 4 is filled with 1. The filled point ignores x and lies on the flat line y = 1. It adds no upward trend, so the slope drops from 0.50 to <strong>0.20</strong> and r from 0.500 to <strong>0.316</strong>. This <strong>negatively biases</strong> slopes and correlations: it <strong>attenuates</strong> (weakens) linear association.", "<strong>Ȳobs = (0 + 2 + 1) / 3 = 1</strong>，所以第 4 行填 1。填入的点不考虑 x，落在水平线 y = 1 上。它不带来任何上升趋势，所以斜率从 0.50 降到 <strong>0.20</strong>，r 从 0.500 降到 <strong>0.316</strong>。这会使斜率和相关系数<strong>产生负向偏差</strong>：<strong>削弱</strong>（attenuates）线性关联。")
          : t("The observed rows rise with x: the slope is 0.50. Row 4 is still empty.", "已观测行随 x 上升：斜率是 0.50。第 4 行仍然空着。");
      };
      bindToggle(extraHost, show);
      show("obs");
    },
  });

  // ---------- 10. Averaging and LOCF ----------
  steps.push({
    badge: t("Step 5 · Two Special Simple Fills", "第 5 步 · 两种特殊的简单填法"),
    badgeTone: "coral",
    title: t("Averaging items and carrying values forward also assume too much", "题项平均和前移填补同样假设太多"),
    body: t("Mean substitution is not the only simple fill. Two more appear in questionnaires and follow-up studies. Neither uses a model, and each hides a strong assumption.", "均值替代不是唯一的简单填法。问卷研究和追踪研究中还有两种简单填法。它们都不用模型，而且各自隐藏着一个很强的假设。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML =
        "<div class='w3-card bad' style='margin-bottom:6px;'><b>" + t("Averaging available items (person-mean imputation)", "对可用题项求平均（个人均值插补）") + "</b></div>" +
        t("<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>Item 1</div><div class='h'>Item 2</div><div class='h'>Item 3</div><div class='h'>Score</div><div class='c'>4</div><div class='c na'>NA</div><div class='c'>2</div><div class='c hit'>3</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>题项 1</div><div class='h'>题项 2</div><div class='h'>题项 3</div><div class='h'>得分</div><div class='c'>4</div><div class='c na'>NA</div><div class='c'>2</div><div class='c hit'>3</div></div>") +
        "<div class='w3-cap'>" + t("Score = (4 + 2) / 2 = 3, using only the answered items.", "得分 = (4 + 2) / 2 = 3，只用已回答的题项。") + "</div>" +
        "<div class='w3-card bad' style='margin:10px 0 6px;'><b>" + t("Last observation carried forward (LOCF)", "末次观测值前移（LOCF）") + "</b></div>" +
        t("<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>Time 1</div><div class='h'>Time 2</div><div class='h'>Time 3</div><div class='h'>Time 4</div><div class='c'>3</div><div class='c'>5</div><div class='c hit'>5</div><div class='c hit'>5</div></div>", "<div class='w3-grid' style='grid-template-columns:repeat(4, minmax(0, 1fr))'><div class='h'>时间 1</div><div class='h'>时间 2</div><div class='h'>时间 3</div><div class='h'>时间 4</div><div class='c'>3</div><div class='c'>5</div><div class='c hit'>5</div><div class='c hit'>5</div></div>") +
        "<div class='w3-cap'>" + t("After time 2 the person drops out, so the last value 5 is copied forward.", "时间 2 之后此人退出，于是把最后的值 5 往后复制。") + "</div>";
      extraHost.innerHTML = t("<div class='w3-cards c2'><div class='w3-card bad'><b>Averaging is valid only if</b><span>the missing data are MCAR, and each item contributes equally to the aggregate score.</span></div><div class='w3-card bad'><b>LOCF assumes</b><span>dropouts would keep their last known value. If people would have kept changing, it attenuates estimates of growth or development.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card bad'><b>题项平均只有在以下条件成立时才有效</b><span>缺失数据是 MCAR，且每个题项对合成得分的贡献相同。</span></div><div class='w3-card bad'><b>LOCF 假设</b><span>退出者会保持最后已知的值。如果这些人本来会继续变化，它就会削弱对成长或发展的估计。</span></div></div>");
    },
  });

  // ---------- 5. Deterministic regression imputation ----------
  steps.push({
    badge: t("Step 6 · Deterministic Regression Imputation", "第 6 步 · 确定性回归插补"),
    badgeTone: "coral",
    title: t("Using x helps, but the point lands exactly on the line", "利用 x 有帮助，但填入的点正好落在直线上"),
    body: t("All three simple fills ignore, or assume away, the link between variables. Mean substitution ignored x. <strong>Deterministic regression imputation</strong> (conditional mean substitution) uses it: fit a line to the observed rows and fill Ymis with the predicted value Ŷmis. Compare it with the mean fill.", "这三种简单填法都忽略了变量之间的联系，或者假设它不存在。均值替代不考虑 x。<strong>确定性回归插补</strong>（条件均值替代）会利用 x：对已观测行拟合一条直线，用预测值 Ŷmis 填补 Ymis。把它和均值填补比较。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML = "<div class='w23-plot'></div><div class='stat-strip w3-stats'></div>";
      extraHost.innerHTML = toggleGroup([["mean", t("Mean substitution", "均值替代")], ["det", t("Deterministic regression", "确定性回归插补")]], "det") + slopeTable(["obs", "mean", "det"]) + "<div class='feedback-box ok w3-detail' style='margin-top:8px;'></div>";
      const plot = stageHost.querySelector(".w23-plot");
      const strip = stageHost.querySelector(".w3-stats");
      const det = extraHost.querySelector(".w3-detail");
      const pill = (k, v, cls) => "<div class='stat-pill " + cls + "'><span class='k'>" + k + "</span><span class='v'>" + v + "</span></div>";
      const show = (k) => {
        plot.innerHTML = plot4(k, true) + legend4(k);
        const o = ols([...OBS4, [X4, FILLS[k]]]);
        strip.innerHTML = pill(t("Filled value", "填入值"), num(FILLS[k]), "") + pill(t("Slope", "斜率"), f2(o.b1), "warn") + pill(t("Correlation r", "相关系数 r"), f3(o.r), "warn");
        det.innerHTML = k === "det"
          ? t("The line through the observed rows is ŷ = 0.5 + 0.5x, so Ŷmis = 0.5 + 0.5 × 3 = <strong>2</strong>. The slope stays 0.50, but the filled point sits exactly on the line, as if the line predicted perfectly. So r rises from 0.500 to <strong>0.674</strong>. This <strong>positively biases</strong> slopes and correlations: it <strong>inflates</strong> linear association. The open green circle is the true value, 2.5, which nobody knows in real data.", "穿过已观测行的直线是 ŷ = 0.5 + 0.5x，所以 Ŷmis = 0.5 + 0.5 × 3 = <strong>2</strong>。斜率保持 0.50，但填入的点正好在直线上，好像直线预测得完美无缺。因此 r 从 0.500 升到 <strong>0.674</strong>。这会使斜率和相关系数<strong>产生正向偏差</strong>：<strong>夸大</strong>（inflates）线性关联。绿色空心圆是真实值 2.5，在真实数据中没有人知道它。")
          : t("<strong>Mean substitution:</strong> row 4 is filled with 1, on the flat line y = 1, so the slope and r go down.", "<strong>均值替代：</strong>第 4 行填 1，落在水平线 y = 1 上，所以斜率和 r 都下降。");
      };
      bindToggle(extraHost, show);
      show("det");
    },
  });

  // ---------- 6. Stochastic regression imputation ----------
  steps.push({
    badge: t("Step 7 · Stochastic Regression Imputation", "第 7 步 · 随机回归插补"),
    badgeTone: "teal",
    title: t("Add noise so the filled point is not glued to the line", "加上随机噪声，让填入的点不粘在直线上"),
    body: t("The deterministic fill was too perfect because real points scatter around the line. <strong>Stochastic regression imputation</strong> puts that scatter back: fill Ymis with Ŷmis <strong>plus some random noise</strong>.", "确定性插补太完美了，因为真实的点会散布在直线周围。<strong>随机回归插补</strong>把这种散布加回来：用 Ŷmis <strong>加上一些随机噪声</strong>来填 Ymis。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML = "<div class='w23-plot'></div><div class='stat-strip w3-stats'></div>";
      extraHost.innerHTML = toggleGroup([["det", t("Deterministic", "确定性")], ["sto", t("Stochastic", "随机")]], "sto") + slopeTable(["obs", "det", "sto"]) + "<div class='feedback-box ok w3-detail' style='margin-top:8px;'></div>";
      const plot = stageHost.querySelector(".w23-plot");
      const strip = stageHost.querySelector(".w3-stats");
      const det = extraHost.querySelector(".w3-detail");
      const pill = (k, v, cls) => "<div class='stat-pill " + cls + "'><span class='k'>" + k + "</span><span class='v'>" + v + "</span></div>";
      const show = (k) => {
        plot.innerHTML = plot4(k, true) + legend4(k);
        const o = ols([...OBS4, [X4, FILLS[k]]]);
        strip.innerHTML = pill(t("Filled value", "填入值"), num(FILLS[k]), "") + pill(t("Slope", "斜率"), f2(o.b1), "") + pill(t("Correlation r", "相关系数 r"), f3(o.r), "");
        det.innerHTML = k === "sto"
          ? t("Here the noise is the residual of row 1: 0 − (0.5 + 0.5 × 0) = <strong>−0.5</strong>. So the filled value is 2 + (−0.5) = <strong>1.5</strong>, off the line. Another draw would give another value. The scatter is kept, so r = 0.529 is close to 0.500. The course calls this the <strong>okay</strong> method: it gives unbiased estimates and predictions <strong>if MAR or MCAR holds</strong>, and it is computationally efficient. The next step shows its remaining problem.", "这里的噪声取第 1 行的残差：0 − (0.5 + 0.5 × 0) = <strong>−0.5</strong>。所以填入值是 2 + (−0.5) = <strong>1.5</strong>，不在直线上。换一次抽取会得到另一个值。散布被保留下来，所以 r = 0.529，接近 0.500。课程称它为<strong>尚可</strong>的方法：<strong>如果 MAR 或 MCAR 成立</strong>，它给出无偏的估计和预测，而且计算高效。下一步说明它剩下的问题。")
          : t("<strong>Deterministic:</strong> the filled point is exactly Ŷmis = 2, on the line, so r is inflated to 0.674.", "<strong>确定性：</strong>填入的点正好是 Ŷmis = 2，在直线上，所以 r 被夸大到 0.674。");
      };
      bindToggle(extraHost, show);
      show("sto");
    },
  });

  // ---------- 7. Why one stochastic imputation is only okay ----------
  steps.push({
    badge: t("Step 8 · One Fill Is Not Enough", "第 8 步 · 只填一次还不够"),
    badgeTone: "coral",
    title: t("A filled value is a guess, but the analysis treats it as real", "填入的值是猜测，但分析把它当成真实数据"),
    body: t("Stochastic imputation gives unbiased estimates, yet the course rates it only okay. The reason is the <strong>standard error (SE)</strong>: the SE says how much an estimate would vary across samples. Press the button to fill row 4 again.", "随机插补给出无偏的估计，但课程只把它评为尚可。原因在<strong>标准误（SE）</strong>：SE 表示估计值在不同样本间会有多大变动。按按钮，再填一次第 4 行。"),
    mount({ stageHost, extraHost }) {
      const noises = [-0.5, 0.5, 0, -0.5, 0.5];
      let i = 0;
      stageHost.innerHTML = "<div class='w23-draws'></div><div class='stat-strip w3-stats'></div>";
      extraHost.innerHTML = "<div class='toggle-group w3-toggle'><button class='toggle-btn w23-again'>" + t("Fill row 4 again ▶", "再填一次第 4 行 ▶") + "</button></div><div class='feedback-box ok w3-detail' style='margin-top:8px;'></div><div class='recap-box' style='margin-top:8px;'>" + t("So one stochastic imputation <strong>attenuates the SEs</strong> (makes them too small), and that leads to <strong>wrong inferences</strong>: a result can look significant when it is not.", "所以一次随机插补会<strong>削弱 SE</strong>（使它偏小），从而导致<strong>错误的推断</strong>：结果可能在并不显著时显得显著。") + "</div>";
      const draws = stageHost.querySelector(".w23-draws");
      const strip = stageHost.querySelector(".w3-stats");
      const det = extraHost.querySelector(".w3-detail");
      const render = () => {
        let h = "<div class='w2-tblwrap'><table class='w2-tbl'><tr><th>" + t("Fill", "第几次填补") + "</th><th>" + t("Noise", "噪声") + "</th><th>" + t("Filled value = 2 + noise", "填入值 = 2 + 噪声") + "</th><th>" + t("Slope", "斜率") + "</th></tr>";
        for (let j = 0; j <= i; j++) {
          const v = YHAT + noises[j];
          const o = ols([...OBS4, [X4, v]]);
          h += "<tr><td>" + (j + 1) + "</td><td>" + num(noises[j]) + "</td><td>" + num(v) + "</td><td>" + f2(o.b1) + "</td></tr>";
        }
        draws.innerHTML = h + "</table></div>";
        const slopes = [];
        for (let j = 0; j <= i; j++) slopes.push(ols([...OBS4, [X4, YHAT + noises[j]]]).b1);
        strip.innerHTML = "<div class='stat-pill'><span class='k'>" + t("Different slopes so far", "目前得到的不同斜率") + "</span><span class='v'>" + [...new Set(slopes.map(f2))].join(" · ") + "</span></div>";
        det.innerHTML = i === 0
          ? t("First fill: noise −0.5 gives 1.5, and the slope is 0.35. Press the button to see other plausible fills.", "第一次填补：噪声 −0.5 得到 1.5，斜率是 0.35。按按钮看其他合理的填法。")
          : t("Each draw of the noise gives a different filled value and a different slope. After one fill, the analysis keeps only one of these results and treats the filled value as if it had been observed. It ignores that other fills were possible, so the SE comes out <strong>too small</strong>.", "每次抽取的噪声不同，填入值和斜率也不同。只填一次后，分析只保留其中一个结果，并把填入值当作真实观测。它忽略了其他填法的可能性，所以 SE <strong>偏小</strong>。");
      };
      extraHost.querySelector(".w23-again").onclick = () => { i = (i + 1) % noises.length; render(); };
      render();
    },
  });

  // ---------- 8. Multiple imputation ----------
  steps.push({
    badge: t("Step 9 · Multiple Imputation", "第 9 步 · 多重插补"),
    badgeTone: "teal",
    title: t("Fill several times and let the results disagree", "填补多次，让结果之间产生差异"),
    body: t("If one fill hides the uncertainty, keep several fills. <strong>Multiple imputation (MI)</strong> replaces the missing values with <strong>M plausible estimates</strong>. Step through the three phases.", "如果只填一次会掩盖不确定性，那就保留多次填补。<strong>多重插补（MI）</strong>用 <strong>M 个合理的估计</strong>替换缺失值。按顺序看三个阶段。"),
    mount({ stageHost, extraHost }) {
      let ph = 1;
      const noises = [-0.5, 0.5, 0];
      stageHost.innerHTML = "<div class='w23-mi'></div>";
      extraHost.innerHTML = "<div class='toggle-group w3-toggle'><button class='toggle-btn w23-prev'>◀ " + t("Back", "上一步") + "</button><button class='toggle-btn w23-next'>" + t("Next phase", "下一阶段") + " ▶</button></div><div class='feedback-box ok w3-detail' style='margin-top:8px;'></div><div class='recap-box' style='margin-top:8px;'>" + t("MI is a <strong>good</strong> method: unbiased estimates and predictions <strong>if MAR or MCAR holds</strong>, and <strong>accurate SEs</strong>. Its cost: it is computationally expensive. From 2.2: always use MI, because it does not hurt under MCAR or MNAR.", "MI 是<strong>好</strong>的方法：<strong>如果 MAR 或 MCAR 成立</strong>，估计和预测无偏，而且 <strong>SE 准确</strong>。代价是计算成本高。回顾 2.2：总是使用 MI，因为在 MCAR 或 MNAR 下它也没有坏处。") + "</div>";
      const box = stageHost.querySelector(".w23-mi");
      const det = extraHost.querySelector(".w3-detail");
      const slopes = noises.map((nz) => ols([...OBS4, [X4, YHAT + nz]]).b1);
      const render = () => {
        let h = "<div class='w3-cards c1'>";
        for (let m = 0; m < 3; m++) {
          h += "<div class='w3-card" + (ph >= 1 ? " info" : "") + "'><b>" + t("Completed dataset", "完整数据集") + " " + (m + 1) + "</b><span>" + t("row 4 filled with", "第 4 行填入") + " 2 + (" + num(noises[m]) + ") = " + num(YHAT + noises[m]) + (ph >= 2 ? " → " + t("slope", "斜率") + " <strong>" + f2(slopes[m]) + "</strong>" : "") + "</span></div>";
        }
        h += "</div>";
        if (ph >= 3) {
          const mean = slopes.reduce((s, v) => s + v, 0) / 3;
          h += "<div class='formula-box' style='margin-top:6px;'>" + t("Pooled slope = (", "合并斜率 = (") + slopes.map(f2).join(" + ") + ") / 3 = <strong>" + f2(mean) + "</strong><br>" + t("The slopes range from ", "斜率范围从 ") + f2(Math.min(...slopes)) + t(" to ", " 到 ") + f2(Math.max(...slopes)) + t(". This spread between datasets is the uncertainty that one fill hides, and pooling adds it to the SE.", "。数据集之间的这种差异，就是只填一次时被隐藏的不确定性，合并时会把它加进 SE。") + "</div>";
        }
        box.innerHTML = h;
        det.innerHTML = ph === 1
          ? t("<strong>Phase 1 · Impute:</strong> repeat stochastic regression imputation M times (here M = 3), each time with new noise. This gives M completed datasets.", "<strong>阶段 1 · 插补：</strong>把随机回归插补重复 M 次（这里 M = 3），每次用新的噪声。得到 M 个完整数据集。")
          : ph === 2
            ? t("<strong>Phase 2 · Analyse:</strong> run the same analysis on each completed dataset.", "<strong>阶段 2 · 分析：</strong>在每个完整数据集上做同样的分析。")
            : t("<strong>Phase 3 · Pool:</strong> combine the M results into one estimate. Because the results differ, the pooled SE includes the uncertainty from the missing values.", "<strong>阶段 3 · 合并：</strong>把 M 个结果合成一个估计。因为各结果不同，合并后的 SE 包含了缺失值带来的不确定性。");
      };
      extraHost.querySelector(".w23-next").onclick = () => { ph = Math.min(3, ph + 1); render(); };
      extraHost.querySelector(".w23-prev").onclick = () => { ph = Math.max(1, ph - 1); render(); };
      render();
    },
  });

  // ---------- 9. Other good methods ----------
  steps.push({
    badge: t("Step 10 · Other Good Methods", "第 10 步 · 其他好方法"),
    badgeTone: "teal",
    title: t("Two more methods are listed as good", "另外两种方法也被列为好方法"),
    body: t("MI is not the only <strong>good</strong> method. The course lists two more next to it.", "MI 不是唯一的<strong>好</strong>方法。课程在它旁边还列出了另外两种。"),
    mount({ stageHost, extraHost }) {
      stageHost.innerHTML = t("<div class='w3-cards c1'><div class='w3-card good'><b>Bayesian modeling</b><span>A good method, listed together with MI.</span></div><div class='w3-card good'><b>Full information maximum likelihood (FIML)</b><span>A good method, listed together with MI.</span></div></div>", "<div class='w3-cards c1'><div class='w3-card good'><b>贝叶斯建模</b><span>好方法，与 MI 并列。</span></div><div class='w3-card good'><b>完全信息极大似然（FIML）</b><span>好方法，与 MI 并列。</span></div></div>");
      extraHost.innerHTML = "<div class='recap-box' style='margin-top:8px;'>" + t("The slides give only their names. Like MI, they belong to the group that almost always works; their details come later in the course.", "课件只给出了它们的名称。和 MI 一样，它们属于几乎总是有效的一组；细节在课程后面讲。") + "</div>";
    },
  });

  // ---------- 11. Comparison ----------
  const METHODS = [
    { k: "lw", g: "bad", n: t("Listwise deletion", "整行删除"),
      est: [t("Unbiased", "无偏"), t("Biased", "有偏"), t("Biased", "有偏")],
      se: t("Loses power: incomplete rows and their observed values are thrown away.", "损失功效：不完整的行连同其中已观测的值一起被丢掉。"),
      why: t("Only under MCAR are the complete rows a random subset. It is biased unless MCAR holds.", "只有在 MCAR 下，完整的行才是随机子集。除非 MCAR 成立，否则有偏。") },
    { k: "pw", g: "bad", n: t("Pairwise deletion", "成对删除"),
      est: [t("Unbiased", "无偏"), t("Biased", "有偏"), t("Biased", "有偏")],
      se: t("Different pairs can use different sample sizes, which can cause computational problems.", "不同的变量对可能使用不同的样本量，可能引起计算问题。"),
      why: t("Like listwise deletion, it is biased unless MCAR holds.", "和整行删除一样，除非 MCAR 成立，否则有偏。") },
    { k: "mean", g: "bad", n: t("Mean substitution", "均值替代"),
      est: [t("Biased", "有偏"), t("Biased", "有偏"), t("Biased", "有偏")],
      se: t("All filled values are equal, so the variance shrinks and SEs become too small.", "所有填入值都相同，所以方差缩小，SE 偏小。"),
      why: t("The filled points ignore x and lie on a flat line (Step 4): slopes and correlations are pulled toward 0, whatever the mechanism.", "填入的点不考虑 x，落在水平线上（第 4 步）：无论哪种机制，斜率和相关系数都被拉向 0。") },
    { k: "det", g: "bad", n: t("Deterministic regression imputation", "确定性回归插补"),
      est: [t("Biased", "有偏"), t("Biased", "有偏"), t("Biased", "有偏")],
      se: t("Filled points lie exactly on the line, so the spread is too small and SEs become too small.", "填入的点正好在直线上，所以散布偏小，SE 也偏小。"),
      why: t("The filled points follow the line perfectly (Step 6), so the linear association is inflated.", "填入的点完美地落在直线上（第 6 步），所以线性关联被夸大。") },
    { k: "avg", g: "bad", n: t("Averaging available items", "可用题项平均"),
      est: [t("OK only if items weigh equally", "仅当各题项权重相同时可用"), t("Biased", "有偏"), t("Biased", "有偏")],
      se: t("No correction for the missing items.", "不对缺失的题项做任何修正。"),
      why: t("It needs MCAR, and each item must contribute equally to the aggregate score (Step 5).", "它要求 MCAR，且每个题项对合成得分的贡献必须相同（第 5 步）。") },
    { k: "locf", g: "bad", n: t("LOCF", "LOCF"),
      est: [t("Biased if people change", "若人们会变化则有偏"), t("Biased if people change", "若人们会变化则有偏"), t("Biased if people change", "若人们会变化则有偏")],
      se: t("Copied values look like real observations.", "复制来的值看起来像真实观测。"),
      why: t("It assumes dropouts keep their last value; if they would have changed, growth estimates are attenuated (Step 5).", "它假设退出者保持最后的值；如果他们本来会变化，成长的估计就会被削弱（第 5 步）。") },
    { k: "sto", g: "okay", n: t("Stochastic regression imputation", "随机回归插补"),
      est: [t("Unbiased", "无偏"), t("Unbiased", "无偏"), t("Not guaranteed", "不保证")],
      se: t("<strong>Too small:</strong> one fill is treated as real data, so inferences can be wrong (Step 8). Plus: computationally efficient.", "<strong>偏小：</strong>一次填补被当成真实数据，所以推断可能出错（第 8 步）。优点：计算高效。"),
      why: t("The noise restores the scatter, so estimates are unbiased if MAR or MCAR holds. But the SE ignores that other fills were possible.", "噪声恢复了散布，所以 MAR 或 MCAR 成立时估计无偏。但 SE 忽略了其他可能的填法。") },
    { k: "mi", g: "good", n: t("Multiple imputation (MI)", "多重插补（MI）"),
      est: [t("Unbiased", "无偏"), t("Unbiased", "无偏"), t("Not guaranteed", "不保证")],
      se: t("<strong>Accurate:</strong> differences between the M datasets add the uncertainty back (Step 9). Cost: computationally expensive.", "<strong>准确：</strong>M 个数据集之间的差异把不确定性加回来（第 9 步）。代价：计算成本高。"),
      why: t("Same unbiased estimates as stochastic imputation, and the pooling fixes its SE problem.", "与随机插补一样估计无偏，而合并步骤修正了它的 SE 问题。") },
    { k: "bayes", g: "good", n: t("Bayesian modeling", "贝叶斯建模"),
      est: [t("Unbiased", "无偏"), t("Unbiased", "无偏"), t("Not guaranteed", "不保证")],
      se: t("Accounts for the uncertainty from missing data.", "考虑了缺失数据带来的不确定性。"),
      why: t("Model-based, listed with MI as a good method; details are beyond this week.", "基于模型，与 MI 一起列为好方法；细节超出本周范围。") },
    { k: "fiml", g: "good", n: t("FIML", "FIML"),
      est: [t("Unbiased", "无偏"), t("Unbiased", "无偏"), t("Not guaranteed", "不保证")],
      se: t("Accounts for the uncertainty from missing data.", "考虑了缺失数据带来的不确定性。"),
      why: t("Model-based, listed with MI as a good method; details are beyond this week.", "基于模型，与 MI 一起列为好方法；细节超出本周范围。") },
  ];
  const GROUPS = {
    bad: [t("Bad", "不好"), t("almost never work", "几乎从不起作用"), "bad"],
    okay: [t("Okay", "尚可"), t("works in some situations", "在某些情况下有效"), "warn"],
    good: [t("Good", "好"), t("almost always work", "几乎总是有效"), "good"],
  };
  steps.push({
    badge: t("Step 11 · Comparing All Methods", "第 11 步 · 比较所有方法"),
    badgeTone: "teal",
    title: t("Why each method is bad, okay, or good", "为什么每种方法是不好、尚可或好"),
    body: t("The course groups the methods by two questions: <strong>1. Is the estimate unbiased, and under which mechanism? 2. Is the SE right?</strong> A method is good only if both answers are yes. Tap a method to see its answers.", "课程按两个问题给方法分组：<strong>1. 估计是否无偏？在哪种机制下无偏？2. SE 是否正确？</strong>只有两个答案都是肯定的，方法才算好。点一种方法，看它的答案。"),
    mount({ stageHost, extraHost }) {
      let cur = "sto";
      stageHost.innerHTML = "<div class='w23-groups'></div>";
      extraHost.innerHTML = "<div class='w23-detail'></div><div class='recap-box' style='margin-top:8px;'>" + t("<strong>Bad:</strong> biased estimates, or valid only under strict conditions. <strong>Okay:</strong> unbiased if MAR or MCAR holds, but SE too small. <strong>Good:</strong> unbiased if MAR or MCAR holds, and SE right. Under MNAR no method here is guaranteed unbiased.", "<strong>不好：</strong>估计有偏，或只在严格条件下有效。<strong>尚可：</strong>MAR 或 MCAR 成立时无偏，但 SE 偏小。<strong>好：</strong>MAR 或 MCAR 成立时无偏，且 SE 正确。在 MNAR 下，这里没有哪种方法能保证无偏。") + "</div>";
      const gh = stageHost.querySelector(".w23-groups");
      const dh = extraHost.querySelector(".w23-detail");
      const tone = (s) => /^(Unbiased|无偏|Accurate|准确)/.test(s) ? "good" : /^(Not guaranteed|不保证|OK only|仅当)/.test(s) ? "warn" : "bad";
      const render = () => {
        let h = "";
        ["bad", "okay", "good"].forEach((g) => {
          const G = GROUPS[g];
          h += "<div class='w3-card " + G[2] + "' style='margin-top:6px;'><b>" + G[0] + "</b><span>" + G[1] + "</span><div class='w3-chips' style='justify-content:flex-start;'>";
          METHODS.filter((m) => m.g === g).forEach((m) => { h += "<button class='w3-chip w23-m" + (m.k === cur ? " sel" : "") + "' data-k='" + m.k + "'>" + m.n + "</button>"; });
          h += "</div></div>";
        });
        gh.innerHTML = h;
        const m = METHODS.find((x) => x.k === cur);
        const G = GROUPS[m.g];
        let d = "<div class='w2-tblwrap'><table class='w2-tbl left'><tr><th colspan='2'>" + m.n + " · <span class='w3-chip " + G[2] + "'>" + G[0] + "</span></th></tr>";
        ["MCAR", "MAR", "MNAR"].forEach((mech, i) => { d += "<tr><td>" + t("Estimate under ", "估计，在 ") + mech + t("", " 下") + "</td><td class='w23-" + tone(m.est[i]) + "'>" + m.est[i] + "</td></tr>"; });
        d += "<tr><td>SE / " + t("uncertainty", "不确定性") + "</td><td>" + m.se + "</td></tr></table></div>";
        d += "<div class='feedback-box ok' style='margin-top:6px;'><strong>" + t("Why ", "为什么是“") + G[0] + t(": ", "”：") + "</strong>" + m.why + "</div>";
        dh.innerHTML = d;
        gh.querySelectorAll(".w23-m").forEach((b) => b.onclick = () => { cur = b.dataset.k; render(); });
      };
      render();
    },
  });

  // ---------- 12. Quick check ----------
  steps.push({
    badge: t("Step 12 · Quick Check", "第 12 步 · 快速检查"),
    badgeTone: "coral",
    title: t("Why is one stochastic imputation only okay?", "为什么一次随机插补只是尚可？"),
    body: t("Stochastic regression imputation gives unbiased estimates if MAR or MCAR holds. Why is it still not a good method?", "如果 MAR 或 MCAR 成立，随机回归插补给出无偏的估计。为什么它仍然不是好方法？"),
    requireUnlock: true,
    mount({ stageHost, extraHost, unlock }) {
      stageHost.innerHTML = "<div class='formula-box' style='margin:0;'>" + t("Unbiased estimate + SE too small = wrong inferences", "估计无偏 + SE 偏小 = 推断错误") + "</div>";
      extraHost.appendChild(createQuizBlock({
        options: [
          t("A. Its estimates are biased under MAR.", "A. 在 MAR 下它的估计有偏。"),
          t("B. It treats one filled value as real, so the SE is too small and inferences can be wrong.", "B. 它把一次填入的值当成真实数据，所以 SE 偏小，推断可能出错。"),
          t("C. It is computationally expensive.", "C. 它的计算成本高。"),
        ],
        correctIndex: 1,
        okText: t("<strong>Right.</strong> MI repeats the fill M times, and pooling adds that uncertainty back, so its SE is accurate.", "<strong>正确。</strong>MI 把填补重复 M 次，合并时把这种不确定性加回来，所以它的 SE 是准确的。"),
        badText: t("Check Steps 8 and 11: the estimate can be unbiased while the SE is too small.", "回顾第 8 步和第 11 步：估计可以无偏，但 SE 偏小。"),
        onPass: unlock,
      }));
    },
  });

  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.3 & go to Error Clinic", "完成 2.3，进入错题诊所"), onComplete });
}
