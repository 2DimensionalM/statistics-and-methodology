// Stage 1.3: Statistical Inference (Sample vs Population, Resampling & SE, H₀, t-Statistic, Exact df=3 p-Value, 95% CI & Precision, SE Cascade, Cars93 R Output)
import { t, el, svgEl, makePlot, computeOLS, createStepPlayer, createQuizBlock, getStepState, setStepState } from "../engine.js";

// Exact Student-t PDF & CDF for df = 3 (n = 5 students -> df = n - 2 = 3)
const SQRT3 = Math.sqrt(3);
function tPdfDf3(x) {
  const denom = 1 + (x * x) / 3;
  return 2 / (Math.PI * SQRT3 * denom * denom);
}
function tCdfDf3(x) {
  const u = x / SQRT3;
  return 0.5 + (1 / Math.PI) * (u / (1 + u * u) + Math.atan(u));
}
function twoTailedPDf3(tVal) {
  return Math.max(0.0001, 2 * (1 - tCdfDf3(Math.abs(tVal))));
}

// Consistent 5-student dataset from 1.1 & 1.2
const FIVE = [
  { x: 1, y: 48 },
  { x: 2, y: 48 },
  { x: 3, y: 58 },
  { x: 4, y: 68 },
  { x: 5, y: 68 },
];
const RSE_FIVE = Math.sqrt(40 / 3);       // 3.651484
const SE_FIVE = RSE_FIVE / Math.sqrt(10); // 1.154701
const T_FIVE = 6 / SE_FIVE;               // 5.196152
const TCRIT_95_DF3 = 3.182446;
const TCRIT_99_DF3 = 5.840909;

function randNorm() {
  const u1 = Math.max(1e-6, Math.random());
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function mountW1Inference(container, onComplete) {
  const steps = [
    // ── STEP 1: Bridge from 1.2 — Sample vs Population, β̂₁ vs β₁ ──
    {
      badge: t("Step 1 · Sample vs. Population", "第 1 步 · 样本与总体"),
      title: t("Our slope 6 comes from 5 students — what about all students?", "斜率 6 只是 5 名学生的成绩——那全校所有学生呢？"),
      body: t(
        "In 1.2 we fitted our 5 students and found a line with slope <strong>6</strong> (one extra hour of study, about 6 more points) and residual standard error <strong>RSE ≈ 3.65</strong>. But these 5 students are only a tiny <strong>sample</strong> drawn from <strong>all students</strong> (the <strong>population</strong>). We write the true population slope as <span class='term-pill'>β₁</span> (no hat), and our sample estimate as <span class='term-pill teal'>β̂₁ = 6</span>—the little hat literally means “estimated from a sample.” So our next goal is to ask how trustworthy β̂₁ = 6 is as a guess for the true β₁.",
        "在 1.2 里，我们给这 5 名同学拟合出斜率 <strong>6</strong>（多复习 1 小时大约多考 6 分）和残差标准误 <strong>RSE ≈ 3.65</strong>。但这 5 人只是从<strong>所有学生（总体 Population）</strong>里随机抽出的一个小<strong>样本（Sample）</strong>。全校学生的真实斜率记作 <span class='term-pill'>β₁</span>（不戴帽子），而我们从这 5 人算出的估计值记作 <span class='term-pill teal'>β̂₁ = 6</span>——头顶这顶“小帽子”就代表“由样本估出来的”。所以接下来我们要问：用 β̂₁ = 6 去猜真实的 β₁，到底有多靠谱？"
      ),
      mount({ stageHost, extraHost }) {
        const popPts = [];
        for (let i = 0; i < 40; i++) {
          const x = 0.7 + ((i * 37) % 46) / 10;
          const noise = Math.sin(i * 1.9) * 5.2 + Math.cos(i * 3.1) * 2.8;
          popPts.push({ x, y: Math.max(34, Math.min(82, 40 + 6 * x + noise)) });
        }
        let mode = getStepState("w1_inf_s1_mode", "both");
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [30, 86],
          xLabel: t("Study Hours (X)", "复习小时 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group" });
        const btnPop = el("button", { className: "toggle-btn" + (mode === "pop" ? " active" : ""), text: t("Population (all students, β₁)", "看总体（所有学生 β₁）") });
        const btnBoth = el("button", { className: "toggle-btn" + (mode === "both" ? " active" : ""), text: t("Our 5-student sample (β̂₁ = 6)", "高亮我们的 5 人样本 (β̂₁ = 6)") });
        toggle.appendChild(btnPop);
        toggle.appendChild(btnBoth);

        const strip = el("div", { className: "stat-strip cols-2" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);

        function render() {
          layer.innerHTML = "";
          popPts.forEach((p) => {
            layer.appendChild(svgEl("circle", {
              cx: sx(p.x), cy: sy(p.y), r: 3.4,
              fill: "#94A3B8", opacity: mode === "both" ? 0.35 : 0.72,
            }));
          });
          layer.appendChild(svgEl("line", {
            x1: sx(0.4), y1: sy(40 + 6 * 0.4), x2: sx(5.6), y2: sy(40 + 6 * 5.6),
            stroke: "#475569", "stroke-width": 2, "stroke-dasharray": "5 4",
          }));
          const popLbl = svgEl("text", { x: sx(5.55), y: sy(76), "text-anchor": "end", fill: "#475569", "font-size": 10.5, "font-weight": 700 });
          popLbl.textContent = t("True population slope β₁ (unseen)", "总体真实斜率 β₁（未知）");
          layer.appendChild(popLbl);

          if (mode === "both") {
            layer.appendChild(svgEl("line", {
              x1: sx(0.6), y1: sy(40 + 6 * 0.6), x2: sx(5.4), y2: sy(40 + 6 * 5.4),
              stroke: "#3B5BDB", "stroke-width": 2.8,
            }));
            FIVE.forEach((p) => {
              layer.appendChild(svgEl("circle", {
                cx: sx(p.x), cy: sy(p.y), r: 5.5,
                fill: "#3B5BDB", stroke: "#FFF", "stroke-width": 1.8,
              }));
            });
            const sLbl = svgEl("text", { x: sx(0.75), y: sy(80), fill: "#3B5BDB", "font-size": 11, "font-weight": 700 });
            sLbl.textContent = t("Our sample (n = 5): β̂₁ = 6", "我们的 5 人样本：β̂₁ = 6");
            layer.appendChild(sLbl);
          }

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: t("Population (target)", "总体（真正想知道）") }),
            el("span", { className: "v", text: t("β₁ (no hat)", "β₁（无帽子）") }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [
            el("span", { className: "k", text: t("Our 5-student sample", "我们的 5 人样本") }),
            el("span", { className: "v", text: t("β̂₁ = 6 (hat)", "β̂₁ = 6（戴帽子）") }),
          ]));
        }

        btnPop.addEventListener("click", () => { mode = setStepState("w1_inf_s1_mode", "pop"); btnPop.classList.add("active"); btnBoth.classList.remove("active"); render(); });
        btnBoth.addEventListener("click", () => { mode = setStepState("w1_inf_s1_mode", "both"); btnBoth.classList.add("active"); btnPop.classList.remove("active"); render(); });
        render();
      },
    },

    // ── STEP 2: Draw another 5 students -> slope wobbles -> Standard Error SE(β̂₁) ──
    {
      badge: t("Step 2 · Resampling & SE", "第 2 步 · 重新抽样与标准误"),
      title: t("Draw another 5 students and the slope changes — that wobble is SE", "换 5 名学生斜率就会晃——晃动幅度就是标准误 SE"),
      body: t(
        "Because our 5 students are just one random draw from the population, grabbing a <em>different</em> 5 students would give a slightly different slope β̂₁. Below, the true population slope is 6 with noise similar to our RSE (3.65). Tap <strong>“Draw 5 students”</strong> or <strong>“Draw 20 samples”</strong> and watch the histogram of sample slopes build up. How much β̂₁ typically wobbles from sample to sample is the <strong>Standard Error</strong> <span class='term-pill teal'>SE(β̂₁)</span> (called <code>Std. Error</code> in R). So SE measures how noisy our slope estimate is.",
        "既然这 5 人只是随机抽出来的一批，那如果换 5 名同学再测一次，算出的斜率 β̂₁ 肯定会略微不同。下面我们设定总体真实斜率就是 6、随机噪声大小接近我们的 RSE (3.65)。点<strong>「抽 5 名新学生」</strong>或<strong>「连抽 20 批」</strong>，看下方斜率直方图慢慢长出来。样本斜率 β̂₁ 每次抽样大约会上下晃动多少，就叫<strong>标准误</strong> <span class='term-pill teal'>SE(β̂₁)</span>（R 表格里写 <code>Std. Error</code>）。所以 SE 就是斜率估计的“晃动幅度”。"
      ),
      mount({ stageHost, extraHost }) {
        const xs = [1, 2, 3, 4, 5];
        const slopes = [6.0];
        let lastPts = FIVE.map((p) => ({ ...p }));
        let lastFit = { b0: 40, b1: 6 };

        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 240" });
        stageHost.appendChild(svg);

        const btnRow = el("div", { className: "btn-row", style: "margin-top:8px;" });
        const btnOne = el("button", { className: "btn btn-primary btn-sm", text: t("Draw 5 new students", "抽 5 名新学生") });
        const btnTwenty = el("button", { className: "btn btn-secondary btn-sm", text: t("Draw 20 samples", "连抽 20 批") });
        btnRow.appendChild(btnOne);
        btnRow.appendChild(btnTwenty);

        const strip = el("div", { className: "stat-strip cols-3" });
        extraHost.appendChild(btnRow);
        extraHost.appendChild(strip);

        function oneDraw() {
          const pts = xs.map((x) => ({
            x,
            y: Math.max(30, Math.min(88, 40 + 6 * x + randNorm() * RSE_FIVE)),
          }));
          const fit = computeOLS(pts);
          slopes.push(fit.b1);
          lastPts = pts;
          lastFit = fit;
        }

        function render() {
          svg.innerHTML = "";
          const sx = (x) => 38 + (x / 6) * 305;
          const sy = (y) => 122 - ((y - 28) / 62) * 106;
          svg.appendChild(svgEl("line", { x1: 38, y1: 122, x2: 343, y2: 122, stroke: "#CBD5E1" }));
          svg.appendChild(svgEl("line", { x1: 38, y1: 16, x2: 38, y2: 122, stroke: "#CBD5E1" }));
          svg.appendChild(svgEl("line", {
            x1: sx(0.5), y1: sy(40 + 6 * 0.5), x2: sx(5.5), y2: sy(40 + 6 * 5.5),
            stroke: "#94A3B8", "stroke-width": 1.6, "stroke-dasharray": "4 3",
          }));
          svg.appendChild(svgEl("line", {
            x1: sx(0.5), y1: sy(lastFit.b0 + lastFit.b1 * 0.5), x2: sx(5.5), y2: sy(lastFit.b0 + lastFit.b1 * 5.5),
            stroke: "#3B5BDB", "stroke-width": 2.4,
          }));
          lastPts.forEach((p) => {
            svg.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.2, fill: "#3B5BDB" }));
          });
          const topLbl = svgEl("text", { x: 44, y: 24, fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 });
          topLbl.textContent = t("Latest sample slope β̂₁ = " + lastFit.b1.toFixed(2), "最新这批斜率 β̂₁ = " + lastFit.b1.toFixed(2));
          svg.appendChild(topLbl);

          const hMin = 2, hMax = 10, bins = 16;
          const counts = new Array(bins).fill(0);
          slopes.forEach((v) => {
            const idx = Math.max(0, Math.min(bins - 1, Math.floor(((v - hMin) / (hMax - hMin)) * bins)));
            counts[idx]++;
          });
          const maxC = Math.max(1, ...counts);
          const hx = (v) => 38 + ((v - hMin) / (hMax - hMin)) * 305;
          svg.appendChild(svgEl("line", { x1: 38, y1: 216, x2: 343, y2: 216, stroke: "#94A3B8" }));
          svg.appendChild(svgEl("line", { x1: hx(6), y1: 146, x2: hx(6), y2: 216, stroke: "#0CA678", "stroke-width": 1.6, "stroke-dasharray": "3 3" }));

          const binW = 305 / bins - 2;
          counts.forEach((c, i) => {
            if (!c) return;
            const h = (c / maxC) * 58;
            svg.appendChild(svgEl("rect", {
              x: 38 + i * (305 / bins) + 1,
              y: 216 - h,
              width: binW,
              height: h,
              rx: 2,
              fill: "rgba(59,91,219,0.55)",
            }));
          });

          [2, 4, 6, 8, 10].forEach((tick) => {
            const tx = svgEl("text", { x: hx(tick), y: 230, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
            tx.textContent = String(tick);
            svg.appendChild(tx);
          });
          const hTitle = svgEl("text", { x: 42, y: 152, fill: "#5F6660", "font-size": 10, "font-weight": 700 });
          hTitle.textContent = t("Histogram of sample slopes β̂₁ (" + slopes.length + " draws)", "样本斜率 β̂₁ 的直方图（已抽 " + slopes.length + " 批）");
          svg.appendChild(hTitle);

          const meanS = slopes.reduce((a, b) => a + b, 0) / slopes.length;
          const sdS = slopes.length > 1
            ? Math.sqrt(slopes.reduce((a, b) => a + (b - meanS) ** 2, 0) / (slopes.length - 1))
            : 0;

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: t("Draws", "已抽批数") }),
            el("span", { className: "v", text: String(slopes.length) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: t("Observed wobble", "实测晃动 SD") }),
            el("span", { className: "v", text: slopes.length > 1 ? sdS.toFixed(2) : "—" }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [
            el("span", { className: "k", text: t("Theoretical SE", "理论 SE(β̂₁)") }),
            el("span", { className: "v", text: SE_FIVE.toFixed(2) }),
          ]));
        }

        btnOne.addEventListener("click", () => { oneDraw(); render(); });
        btnTwenty.addEventListener("click", () => { for (let i = 0; i < 20; i++) oneDraw(); render(); });
        render();
      },
    },

    // ── STEP 3: Where SE ≈ 1.15 comes from (RSE recap + live calc-table + text follows toggle) ──
    {
      badge: t("Step 3 · Computing SE(β̂₁)", "第 3 步 · 算出我们的 SE"),
      title: t("Where does SE come from? Noise divided by X spread", "SE 怎么算出来的？残差噪声 ÷ X 的分散程度"),
      body: t("Loading...", "加载中..."),
      mount({ stageHost, extraHost, bodyEl }) {
        const modes = {
          narrow: {
            xs: [2.2, 2.6, 3.0, 3.4, 3.8],
            label: t("Narrow X (2.2–3.8)", "X 挤在中间 (2.2–3.8)"),
            sxx: 1.6,
            noteEn: "Because all 5 X values are squeezed near the middle (2.2–3.8), adding the last column gives only <strong>Σ(xᵢ − X̄)² = 1.6</strong>. Dividing RSE by √1.6 gives a much larger <strong>SE(β̂₁) = 3.651 / √1.6 ≈ 2.89</strong>—like balancing a seesaw on a narrow base, the line wobbles wildly!",
            noteZh: "因为 5 个 X 值全挤在中间 (2.2–3.8)，把下表最后一列加起来只有 <strong>Σ(xᵢ − X̄)² = 1.6</strong>。代入公式得到很大的 <strong>SE(β̂₁) = 3.651 / √1.6 ≈ 2.89</strong>——就像把跷跷板架在很窄的支点上，直线稍微一碰就剧烈晃动！",
          },
          ours: {
            xs: [1, 2, 3, 4, 5],
            label: t("Our 5 students (1–5)", "我们的 5 人 (1–5)"),
            sxx: 10,
            noteEn: "For our 5 students (X = 1, 2, 3, 4, 5; mean X̄ = 3), adding the last column gives <strong>Σ(xᵢ − X̄)² = 10</strong>. Dividing RSE by √10 gives <strong>SE(β̂₁) = 3.651 / √10 ≈ 1.15</strong> (this is R’s <code>Std. Error</code>). Tap the buttons below to see the table and SE change with the spread of X!",
            noteZh: "对我们的 5 名同学（X = 1, 2, 3, 4, 5，均值 X̄ = 3），把下表最后一列加起来得到 <strong>Σ(xᵢ − X̄)² = 10</strong>。因此 <strong>SE(β̂₁) = 3.651 / √10 ≈ 1.15</strong>（就是 R 里的 <code>Std. Error</code>）。点下面按钮切换，看 X 变窄或变宽时，表格和 SE 怎么跟着变！",
          },
          wide: {
            xs: [0.5, 1.75, 3.0, 4.25, 5.5],
            label: t("Wide X (0.5–5.5)", "X 铺得更开 (0.5–5.5)"),
            sxx: 15.625,
            noteEn: "With X spread wider (0.5–5.5), the squared deviations grow and the table total jumps to <strong>Σ(xᵢ − X̄)² = 15.625</strong>. Dividing RSE by √15.625 shrinks the wobble down to <strong>SE(β̂₁) = 3.651 / √15.625 ≈ 0.92</strong>—wider X pins the line down!",
            noteZh: "当 X 铺得更开 (0.5–5.5) 时，每行离均差平方明显变大，表格合计涨到 <strong>Σ(xᵢ − X̄)² = 15.625</strong>。代入公式后标准误缩到 <strong>SE(β̂₁) = 3.651 / √15.625 ≈ 0.92</strong>——X 铺得越开，直线就被钉得越稳！",
          },
        };
        let cur = getStepState("w1_inf_s3_mode", "ours");

        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, {
          xDomain: [0, 6],
          yDomain: [30, 86],
          xLabel: t("Study Hours (X)", "复习小时 (X)"),
          yLabel: t("Exam Score (Y)", "考试分数 (Y)"),
        });
        stageHost.appendChild(svg);

        const recap = el("div", {
          className: "recap-box",
          html: t(
            "<strong>Quick recap from 1.2:</strong> RSE is the typical size of a prediction miss, √(SS_res / (n − 2)) = √(40 / 3) ≈ <strong>3.65 points</strong>.",
            "<strong>1.2 速记回顾：</strong>RSE（残差标准误）是回归线预测失误的典型大小，√(SS_res / (n − 2)) = √(40 / 3) ≈ <strong>3.65 分</strong>。"
          ),
        });

        const toggle = el("div", { className: "toggle-group" });
        const btns = {};
        Object.keys(modes).forEach((k) => {
          const b = el("button", { className: "toggle-btn " + (k === cur ? "active" : ""), text: modes[k].label });
          b.addEventListener("click", () => {
            cur = setStepState("w1_inf_s3_mode", k);
            Object.values(btns).forEach((x) => x.classList.remove("active"));
            b.classList.add("active");
            render();
          });
          btns[k] = b;
          toggle.appendChild(b);
        });

        const tableWrap = el("div", { className: "calc-table-wrap" });
        const formula = el("div", { className: "formula-box" });
        const strip = el("div", { className: "stat-strip cols-3" });
        extraHost.appendChild(recap);
        extraHost.appendChild(toggle);
        extraHost.appendChild(tableWrap);
        extraHost.appendChild(formula);
        extraHost.appendChild(strip);

        function fmtNum(v) {
          const r = Math.round(v * 1000) / 1000;
          return Number.isInteger(r) ? String(r) : String(r);
        }

        function render() {
          const m = modes[cur];
          const se = RSE_FIVE / Math.sqrt(m.sxx);
          if (bodyEl) {
            bodyEl.innerHTML = t(
              "In real research we only have one sample, so we compute <span class='term-pill teal'>SE(β̂₁) = RSE / √Σ(xᵢ − X̄)²</span> directly from our data. " + m.noteEn,
              "现实中手头只有一份样本，好在可以直接套公式 <span class='term-pill teal'>SE(β̂₁) = RSE / √Σ(xᵢ − X̄)²</span> 算出来。" + m.noteZh
            );
          }

          let rowsHtml = "";
          m.xs.forEach((x, i) => {
            const diff = x - 3;
            const sq = diff * diff;
            const diffStr = (diff > 0 ? "+" : diff < 0 ? "−" : "") + fmtNum(Math.abs(diff));
            rowsHtml += "<tr><td>#" + (i + 1) + "</td><td>" + fmtNum(x) + "</td><td>" + diffStr + "</td><td>" + fmtNum(sq) + "</td></tr>";
          });
          tableWrap.innerHTML = "<table class='calc-table'><thead><tr>"
            + "<th>" + t("Student", "学生") + "</th><th>xᵢ</th><th>xᵢ − X̄</th><th>(xᵢ − X̄)²</th></tr></thead><tbody>"
            + rowsHtml
            + "<tr class='calc-total'><td colspan='3'>" + t("Total  Σ(xᵢ − X̄)²", "合计  Σ(xᵢ − X̄)²") + "</td><td>" + fmtNum(m.sxx) + "</td></tr>"
            + "</tbody></table>";

          layer.innerHTML = "";
          const bHigh = 6 + se;
          const bLow = 6 - se;
          const fanPath = "M " + sx(0.4).toFixed(1) + " " + sy(58 + bHigh * (0.4 - 3)).toFixed(1)
            + " L " + sx(5.6).toFixed(1) + " " + sy(58 + bHigh * (5.6 - 3)).toFixed(1)
            + " L " + sx(5.6).toFixed(1) + " " + sy(58 + bLow * (5.6 - 3)).toFixed(1)
            + " L " + sx(0.4).toFixed(1) + " " + sy(58 + bLow * (0.4 - 3)).toFixed(1) + " Z";
          layer.appendChild(svgEl("path", { d: fanPath, fill: "rgba(59,91,219,0.13)" }));
          layer.appendChild(svgEl("line", {
            x1: sx(0.4), y1: sy(40 + 6 * 0.4), x2: sx(5.6), y2: sy(40 + 6 * 5.6),
            stroke: "#3B5BDB", "stroke-width": 2.4,
          }));
          const resids = [2, -4, 0, 4, -2];
          m.xs.forEach((x, i) => {
            const y = 40 + 6 * x + resids[i];
            layer.appendChild(svgEl("circle", { cx: sx(x), cy: sy(y), r: 5, fill: "#3B5BDB", stroke: "#FFF", "stroke-width": 1.6 }));
          });
          const lbl = svgEl("text", { x: sx(0.55), y: sy(81), fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 });
          lbl.textContent = t("Shaded fan = ±1 SE (±" + se.toFixed(2) + " slope wobble)", "蓝色扇形 = ±1 SE（斜率晃动 ±" + se.toFixed(2) + "）");
          layer.appendChild(lbl);

          formula.innerHTML = "SE(β̂₁) = RSE / √Σ(xᵢ − X̄)² = 3.651 / √" + fmtNum(m.sxx) + " = <strong>" + se.toFixed(2) + "</strong>";

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: "RSE (df=3)" }),
            el("span", { className: "v", text: RSE_FIVE.toFixed(2) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: "Σ(xᵢ − X̄)²" }),
            el("span", { className: "v", text: fmtNum(m.sxx) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill " + (se < 1.3 ? "good" : "warn") }, [
            el("span", { className: "k", text: "Std. Error" }),
            el("span", { className: "v", text: se.toFixed(2) }),
          ]));
        }
        render();
      },
    },

    // ── STEP 4: The Worry & Null Hypothesis H₀: β₁ = 0 ──
    {
      badge: t("Step 4 · The Null Hypothesis H₀", "第 4 步 · 零假设 H₀ 的逻辑"),
      title: t("What if study hours have zero effect and 6 was just luck?", "万一复习其实毫无作用，斜率 6 只是纯属运气呢？"),
      body: t(
        "We know our sample slope is <strong>β̂₁ = 6</strong> and 5-student slopes typically wobble by <strong>SE ≈ 1.15</strong>. A skeptic could still ask: <em>“What if, across all students, study hours have no effect at all (β₁ = 0), and you just got lucky?”</em> That skeptical starting assumption is the <strong>null hypothesis</strong> <span class='term-pill'>H₀: β₁ = 0</span>. Why assume “no effect” first? Because it gives us a clear test: pretend β₁ = 0 is true, and see how hard it is to get β̂₁ = 6 by luck alone. Tap below to draw samples from that zero-effect world!",
        "现在我们知道样本斜率是 <strong>β̂₁ = 6</strong>，且 5 人样本的斜率通常晃动 <strong>SE ≈ 1.15</strong>。但怀疑者完全可以追问：<em>「万一在全校学生里，复习时长对分数根本没作用（β₁ = 0），你只是刚好抽到 5 个凑巧的同学呢？」</em> 这条怀疑论的起点就叫<strong>零假设</strong> <span class='term-pill'>H₀: β₁ = 0</span>。为什么要先假设“没关系”？因为只有先站在这个假设里，我们才能算出“纯靠运气抽到斜率 6 有多难”。点下面按钮，从“真没关系”的世界里抽几批看看！"
      ),
      mount({ stageHost, extraHost }) {
        const xs = [1, 2, 3, 4, 5];
        const nullSlopes = [];
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 190" });
        stageHost.appendChild(svg);

        const btnRow = el("div", { className: "btn-row", style: "margin-top:8px;" });
        const btnDraw = el("button", { className: "btn btn-primary btn-sm", text: t("Draw 5 students from H₀ (β₁ = 0)", "从 H₀ (β₁=0) 世界抽 5 人") });
        const btnTen = el("button", { className: "btn btn-secondary btn-sm", text: t("Draw 10 samples", "连抽 10 批") });
        btnRow.appendChild(btnDraw);
        btnRow.appendChild(btnTen);

        const note = el("div", { className: "feedback-box ok", style: "margin-top:10px;" });
        extraHost.appendChild(btnRow);
        extraHost.appendChild(note);

        function drawNull() {
          const pts = xs.map((x) => ({ x, y: 58 + randNorm() * RSE_FIVE }));
          nullSlopes.push(computeOLS(pts).b1);
        }
        for (let i = 0; i < 5; i++) drawNull();

        function render() {
          svg.innerHTML = "";
          const xMin = -4.5, xMax = 7.5;
          const sx = (v) => 26 + ((v - xMin) / (xMax - xMin)) * 308;

          svg.appendChild(svgEl("line", { x1: 26, y1: 138, x2: 334, y2: 138, stroke: "#94A3B8", "stroke-width": 1.4 }));
          svg.appendChild(svgEl("line", { x1: sx(0), y1: 30, x2: sx(0), y2: 138, stroke: "#64748B", "stroke-dasharray": "4 3" }));
          const zLbl = svgEl("text", { x: sx(0), y: 22, "text-anchor": "middle", fill: "#475569", "font-size": 10.5, "font-weight": 700 });
          zLbl.textContent = t("H₀: true β₁ = 0", "H₀：假设总体 β₁ = 0");
          svg.appendChild(zLbl);

          svg.appendChild(svgEl("rect", {
            x: sx(-2 * SE_FIVE), y: 34, width: sx(2 * SE_FIVE) - sx(-2 * SE_FIVE), height: 104,
            fill: "rgba(100,116,139,0.10)",
          }));
          const zoneLbl = svgEl("text", { x: sx(0), y: 48, "text-anchor": "middle", fill: "#64748B", "font-size": 9.5 });
          zoneLbl.textContent = t("Typical luck under H₀ (±2 SE)", "H₀ 下常见随机晃动 (±2 SE)");
          svg.appendChild(zoneLbl);

          nullSlopes.slice(-40).forEach((s, i) => {
            const clamped = Math.max(xMin + 0.2, Math.min(xMax - 0.2, s));
            const row = i % 5;
            svg.appendChild(svgEl("circle", {
              cx: sx(clamped), cy: 126 - row * 12, r: 4,
              fill: "#64748B", opacity: 0.72,
            }));
          });

          svg.appendChild(svgEl("line", { x1: sx(6), y1: 32, x2: sx(6), y2: 138, stroke: "#E8590C", "stroke-width": 2.4 }));
          svg.appendChild(svgEl("circle", { cx: sx(6), cy: 138, r: 5.5, fill: "#E8590C" }));
          const obsLbl = svgEl("text", { x: sx(6), y: 24, "text-anchor": "middle", fill: "#E8590C", "font-size": 10.5, "font-weight": 700 });
          obsLbl.textContent = t("Our β̂₁ = 6", "我们的 β̂₁ = 6");
          svg.appendChild(obsLbl);

          [-4, -2, 0, 2, 4, 6].forEach((tick) => {
            const tx = svgEl("text", { x: sx(tick), y: 156, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
            tx.textContent = String(tick);
            svg.appendChild(tx);
          });
          const cap = svgEl("text", { x: 180, y: 176, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
          cap.textContent = t("Sample slopes β̂₁ drawn when true β₁ = 0", "当真实总体 β₁ = 0 时抽出的样本斜率 β̂₁");
          svg.appendChild(cap);

          const maxSeen = Math.max(...nullSlopes.map((v) => Math.abs(v)));
          note.innerHTML = t(
            "Out of <strong>" + nullSlopes.length + "</strong> samples drawn from a zero-effect world, the biggest |β̂₁| was <strong>" + maxSeen.toFixed(2) + "</strong> — nowhere near our <strong>6.0</strong>! Next, let’s measure that gap precisely.",
            "在“真没关系”的世界里已经抽了 <strong>" + nullSlopes.length + "</strong> 批，最大 |β̂₁| 只有 <strong>" + maxSeen.toFixed(2) + "</strong>——离我们的 <strong>6.0</strong> 差得老远！下一步我们用一把统一尺子量出这段距离。"
          );
        }

        btnDraw.addEventListener("click", () => { drawNull(); render(); });
        btnTen.addEventListener("click", () => { for (let i = 0; i < 10; i++) drawNull(); render(); });
        render();
      },
    },

    // ── STEP 5: t-Statistic — Using SE as the Ruler (+ general β₁,₀ aside) ──
    {
      badge: t("Step 5 · The t-Statistic", "第 5 步 · 用 SE 当尺子量 t 值"),
      title: t("Why divide by SE? Because SE is our ruler!", "为什么要除以 SE？因为 SE 就是量距离的尺子！"),
      body: t(
        "To judge how surprising <strong>β̂₁ = 6</strong> is compared to <strong>0</strong>, raw distance alone isn’t enough: a slope of 6 is huge if slopes normally wobble by <strong>0.5</strong>, but unremarkable if they wobble by <strong>5</strong>. Dividing by SE measures the gap in units of typical wobble—that is the <span class='term-pill'>t-statistic</span>: <strong>t = (β̂₁ − 0) / SE</strong>. For our 5 students: <strong>t = 6 / 1.1547 ≈ 5.20</strong> (over 5 standard errors above 0!). So t turns our slope into a universal signal-to-noise score.",
        "光看 <strong>β̂₁ = 6</strong> 离 <strong>0</strong> 差了 6 还不够：如果斜率平时只晃 <strong>0.5</strong>，那 6 就非常惊人；如果平时动不动就晃 <strong>5</strong>，那 6 根本不算什么。用 SE 当尺子去量这段距离，就是 <span class='term-pill'>t 值</span>：<strong>t = (β̂₁ − 0) / SE</strong>。代入我们的 5 名学生：<strong>t = 6 / 1.1547 ≈ 5.20</strong>——高出 0 足足 5.20 个标准误！所以 t 值把斜率换算成了通用的“信噪比”。"
      ),
      mount({ stageHost, extraHost, bodyEl }) {
        let seVal = getStepState("w1_inf_s5_se", SE_FIVE);
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 150" });
        stageHost.appendChild(svg);

        const presets = el("div", { className: "toggle-group" });
        const pSmall = el("button", { className: "toggle-btn" + (Math.abs(seVal - 0.5) < 0.01 ? " active" : ""), text: t("Tiny wobble (SE = 0.5)", "晃动很小 (SE = 0.5)") });
        const pOurs = el("button", { className: "toggle-btn" + (Math.abs(seVal - SE_FIVE) < 0.01 ? " active" : ""), text: t("Our 5 students (SE = 1.15)", "我们的 5 人 (SE = 1.15)") });
        const pBig = el("button", { className: "toggle-btn" + (Math.abs(seVal - 5.0) < 0.01 ? " active" : ""), text: t("Huge wobble (SE = 5.0)", "晃动很大 (SE = 5.0)") });
        presets.appendChild(pSmall);
        presets.appendChild(pOurs);
        presets.appendChild(pBig);

        const formula = el("div", { className: "formula-box" });
        const aside = el("div", { className: "feedback-box", style: "margin-top:8px; background:#F8FAFC; border-color:#CBD5E1; color:#334155;" });
        aside.innerHTML = t(
          "<strong>General form (non-zero H₀):</strong> What if a claim tests a non-zero slope, like <code>H₀: β₁ = β₁,₀</code> (for example, <code>H₀: β₁ = 2</code>)? Same ruler—just measure from <code>β₁,₀</code> instead of 0: <strong>t = (β̂₁ − β₁,₀) / SE</strong>. Here <code>(6 − 2) / 1.1547 ≈ 3.46</code>.",
          "<strong>一般形式（非 0 零假设）：</strong>如果题目检验的不是 0，而是某个指定值 <code>H₀: β₁ = β₁,₀</code>（比如 <code>H₀: β₁ = 2</code>）呢？尺子完全一样，只是起点从 0 换成 <code>β₁,₀</code>：<strong>t = (β̂₁ − β₁,₀) / SE</strong>。比如这里就是 <code>(6 − 2) / 1.1547 ≈ 3.46</code>。"
        );

        extraHost.appendChild(presets);
        extraHost.appendChild(formula);
        extraHost.appendChild(aside);

        function setPreset(val, activeBtn) {
          seVal = setStepState("w1_inf_s5_se", val);
          [pSmall, pOurs, pBig].forEach((b) => b.classList.remove("active"));
          activeBtn.classList.add("active");
          render();
        }
        pSmall.addEventListener("click", () => setPreset(0.5, pSmall));
        pOurs.addEventListener("click", () => setPreset(SE_FIVE, pOurs));
        pBig.addEventListener("click", () => setPreset(5.0, pBig));

        function render() {
          const tVal = 6 / seVal;
          svg.innerHTML = "";
          const x0 = 36, x6 = 320;
          const sx = (v) => x0 + (v / 6) * (x6 - x0);

          svg.appendChild(svgEl("line", { x1: x0, y1: 72, x2: x6, y2: 72, stroke: "#3B5BDB", "stroke-width": 4, "stroke-linecap": "round" }));
          svg.appendChild(svgEl("circle", { cx: x0, cy: 72, r: 5, fill: "#64748B" }));
          svg.appendChild(svgEl("circle", { cx: x6, cy: 72, r: 6, fill: "#E8590C" }));

          const stepCount = Math.floor(6 / seVal);
          for (let k = 0; k < stepCount; k++) {
            const a = sx(k * seVal);
            const b = sx((k + 1) * seVal);
            svg.appendChild(svgEl("rect", {
              x: a + 1.5, y: 84, width: Math.max(2, b - a - 3), height: 18, rx: 4,
              fill: k % 2 === 0 ? "rgba(12,166,120,0.32)" : "rgba(12,166,120,0.18)",
              stroke: "#0CA678", "stroke-width": 1,
            }));
          }
          const rem = 6 - stepCount * seVal;
          if (rem > 0.05) {
            const a = sx(stepCount * seVal);
            svg.appendChild(svgEl("rect", {
              x: a + 1.5, y: 84, width: Math.max(2, x6 - a - 3), height: 18, rx: 4,
              fill: "rgba(12,166,120,0.14)", stroke: "#0CA678", "stroke-dasharray": "3 2",
            }));
          }

          const lbl0 = svgEl("text", { x: x0, y: 56, "text-anchor": "middle", fill: "#475569", "font-size": 11, "font-weight": 700 });
          lbl0.textContent = "0 (H₀)";
          const lbl6 = svgEl("text", { x: x6, y: 56, "text-anchor": "middle", fill: "#E8590C", "font-size": 11, "font-weight": 700 });
          lbl6.textContent = "β̂₁ = 6";
          const lblT = svgEl("text", { x: 180, y: 30, "text-anchor": "middle", fill: tVal >= 3.18 ? "#0CA678" : "#E8590C", "font-size": 13, "font-weight": 700 });
          lblT.textContent = t("Distance = " + tVal.toFixed(2) + " SE rulers  (t = " + tVal.toFixed(2) + ")", "距离 = " + tVal.toFixed(2) + " 把 SE 尺子（t = " + tVal.toFixed(2) + "）");
          const lblR = svgEl("text", { x: 180, y: 124, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
          lblR.textContent = t("Each green block = 1 SE (" + seVal.toFixed(2) + " pts/hr)", "每个绿色刻度 = 1 个 SE（" + seVal.toFixed(2) + " 分/小时）");
          svg.appendChild(lbl0); svg.appendChild(lbl6); svg.appendChild(lblT); svg.appendChild(lblR);

          formula.innerHTML = "t = (6 − 0) / " + seVal.toFixed(2) + " = <strong>" + tVal.toFixed(2) + "</strong>";
          if (bodyEl) {
            const vEn = seVal < 0.8 ? "With tiny wobble (SE = 0.50), 6 is a massive <strong>t = 12.00</strong> standard errors above 0!" : seVal > 3 ? "With huge wobble (SE = 5.00), 6 is only <strong>t = 1.20</strong> standard errors above 0—easily buried in noise!" : "For our 5 students (SE = 1.15), <strong>t = 6 / 1.1547 ≈ 5.20</strong>—over 5 standard errors above 0!";
            const vZh = seVal < 0.8 ? "当晃动很小 (SE = 0.50) 时，6 高出 0 足足 <strong>t = 12.00</strong> 个标准误，非常惊人！" : seVal > 3 ? "当晃动很大 (SE = 5.00) 时，6 仅仅高出 0 <strong>t = 1.20</strong> 个标准误——很容易淹没在噪声里！" : "代入我们的 5 名学生 (SE = 1.15)：<strong>t = 6 / 1.1547 ≈ 5.20</strong>——高出 0 足足 5.20 个标准误！";
            bodyEl.innerHTML = t("To judge how surprising <strong>β̂₁ = 6</strong> is compared to <strong>0</strong>, we divide by SE to use it as our ruler: <span class='term-pill'>t = (β̂₁ − 0) / SE</span>. " + vEn + " So t turns our slope into a universal signal-to-noise score.", "要判断 <strong>β̂₁ = 6</strong> 离 <strong>0</strong> 到底算不算远，我们用 SE 当尺子去量：<span class='term-pill'>t = (β̂₁ − 0) / SE</span>。" + vZh + " 所以 t 值把斜率换算成了通用的“信噪比”。");
          }
        }
        render();
      },
    },

    // ── STEP 6: Exact t-distribution (df=3) & Two-tailed p-value ──
    {
      badge: t("Step 6 · Exact Two-Tailed p-Value", "第 6 步 · 多远才算够远？双侧 p 值"),
      title: t("Turn t = 5.20 into a probability: p = 0.014 < 0.05", "把 t = 5.20 换成概率：精确双侧 p = 0.014 < 0.05"),
      body: t(
        "We found <strong>t = 5.20</strong>—but how far is far enough to rule out luck? When H₀: β₁ = 0 is true, sample t values follow a <strong>t-distribution with df = n − 2 = 3</strong> (the same <code>df = 3</code> from RSE in 1.2!). The <strong>two-tailed p-value</strong> is the shaded area in <em>both</em> tails at least as extreme as ±5.20. For our 5 students (df = 3), <strong>p = 0.0138 ≈ 0.014</strong>. Using the standard threshold <strong>α = 0.05</strong>, since <strong>p = 0.014 &lt; 0.05</strong>, we <strong>reject H₀</strong>! (Remember: p is the chance of data this extreme <em>if H₀ is true</em>—never “the probability that H₀ is true”.)",
        "我们算出了 <strong>t = 5.20</strong>，但到底多远才算“不是运气”？当 H₀: β₁ = 0 成立时，样本 t 值服从<strong>自由度 df = n − 2 = 3 的 t 分布</strong>（正是 1.2 里算 RSE 的那个 <code>df = 3</code>！）。<strong>双侧 p 值</strong>就是曲线两端至少像 ±5.20 这么极端的阴影面积。对我们的 5 名学生（df = 3），精确算出 <strong>p = 0.0138 ≈ 0.014</strong>。按常用门槛 <strong>α = 0.05</strong>，因为 <strong>p = 0.014 &lt; 0.05</strong>，我们<strong>拒绝 H₀</strong>！（牢记：p 值是“假如 H₀ 为真，看到至少这么极端数据的概率”，绝不是“H₀ 为真的概率”。）"
      ),
      mount({ stageHost, extraHost }) {
        let tVal = getStepState("w1_inf_s6_t", T_FIVE);
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 190" });
        stageHost.appendChild(svg);

        const row = el("div", { className: "slider-row", style: "margin-top:8px;" });
        const lbl = el("span", { text: t("Explore t (df = 3)", "拖动试试 t (df = 3)") });
        const input = el("input", { type: "range", min: -6.5, max: 6.5, step: 0.05, value: tVal.toFixed(2) });
        const valEl = el("span", { className: "val", text: T_FIVE.toFixed(2) });
        row.appendChild(lbl); row.appendChild(input); row.appendChild(valEl);

        const btnReset = el("button", { className: "btn btn-secondary btn-sm", text: t("Reset to our 5 students (t = 5.20)", "回到我们的 5 人样本 (t = 5.20)"), style: "margin-top:8px;" });
        const strip = el("div", { className: "stat-strip cols-3" });
        extraHost.appendChild(el("div", { className: "recap-box", html: t("<strong>Quick recap from 1.2:</strong> Fitting an intercept and slope uses 2 degrees of freedom, so 5 students leave <strong>df = n − 2 = 3</strong>.", "<strong>1.2 速记回顾：</strong>拟合截距和斜率消耗 2 个自由度，所以 5 名学生剩下 <strong>df = n − 2 = 3</strong>。") }));
        extraHost.appendChild(row);
        extraHost.appendChild(btnReset);
        extraHost.appendChild(strip);

        function render() {
          valEl.textContent = tVal.toFixed(2);
          const p = twoTailedPDf3(tVal);
          const sig = p < 0.05;
          svg.innerHTML = "";

          const xMin = -6.8, xMax = 6.8, base = 152;
          const sx = (z) => 22 + ((z - xMin) / (xMax - xMin)) * 316;
          const sy = (d) => base - (d / 0.40) * 116;

          svg.appendChild(svgEl("line", { x1: 22, y1: base, x2: 338, y2: base, stroke: "#94A3B8" }));
          [-TCRIT_95_DF3, TCRIT_95_DF3].forEach((c) => {
            svg.appendChild(svgEl("line", { x1: sx(c), y1: 42, x2: sx(c), y2: base, stroke: "#CBD5E1", "stroke-dasharray": "3 3" }));
          });

          let dCurve = "";
          for (let i = 0; i <= 140; i++) {
            const z = xMin + (i / 140) * (xMax - xMin);
            dCurve += (i === 0 ? "M " : "L ") + sx(z).toFixed(1) + " " + sy(tPdfDf3(z)).toFixed(1) + " ";
          }

          const absT = Math.min(6.6, Math.abs(tVal));
          function tailPath(from, to) {
            let d = "M " + sx(from).toFixed(1) + " " + base + " ";
            for (let i = 0; i <= 36; i++) {
              const z = from + (i / 36) * (to - from);
              d += "L " + sx(z).toFixed(1) + " " + sy(tPdfDf3(z)).toFixed(1) + " ";
            }
            d += "L " + sx(to).toFixed(1) + " " + base + " Z";
            return d;
          }
          const fillCol = sig ? "rgba(12,166,120,0.38)" : "rgba(232,89,12,0.30)";
          svg.appendChild(svgEl("path", { d: tailPath(xMin, -absT), fill: fillCol }));
          svg.appendChild(svgEl("path", { d: tailPath(absT, xMax), fill: fillCol }));
          svg.appendChild(svgEl("path", { d: dCurve, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.2 }));

          const tc = Math.max(xMin, Math.min(xMax, tVal));
          svg.appendChild(svgEl("line", {
            x1: sx(tc), y1: 24, x2: sx(tc), y2: base,
            stroke: sig ? "#0CA678" : "#E8590C", "stroke-width": 2.2, "stroke-dasharray": "4 3",
          }));
          const tag = svgEl("text", { x: sx(tc), y: 18, "text-anchor": "middle", fill: sig ? "#0CA678" : "#E8590C", "font-size": 10.5, "font-weight": 700 });
          tag.textContent = "t = " + tVal.toFixed(2);
          svg.appendChild(tag);

          [-6, -3.18, 0, 3.18, 6].forEach((tick) => {
            const tx = svgEl("text", { x: sx(tick), y: base + 14, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
            tx.textContent = String(tick);
            svg.appendChild(tx);
          });
          const cap = svgEl("text", { x: 180, y: 184, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
          cap.textContent = t("t-distribution (df = 3) · α = 0.05 cutoff at ±3.182", "t 分布 (df = 3) · α = 0.05 临界线在 ±3.182");
          svg.appendChild(cap);

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: "t (df = 3)" }),
            el("span", { className: "v", text: tVal.toFixed(2) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill " + (sig ? "good" : "warn") }, [
            el("span", { className: "k", text: t("Two-tailed p", "双侧 p 值") }),
            el("span", { className: "v", text: p < 0.001 ? "< 0.001" : p.toFixed(4) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill " + (sig ? "good" : "warn") }, [
            el("span", { className: "k", text: t("Decision (α=0.05)", "结论 (α=0.05)") }),
            el("span", { className: "v", text: sig ? t("Reject H₀", "拒绝 H₀") : t("Keep H₀", "不拒绝 H₀") }),
          ]));
        }

        input.addEventListener("input", () => { tVal = setStepState("w1_inf_s6_t", parseFloat(input.value)); render(); });
        btnReset.addEventListener("click", () => { tVal = setStepState("w1_inf_s6_t", T_FIVE); input.value = T_FIVE.toFixed(2); render(); });
        render();
      },
    },

    // ── STEP 7: 95% Confidence Interval, Golden Rule & Precision ──
    {
      badge: t("Step 7 · 95% Confidence Interval", "第 7 步 · 95% 置信区间与精度"),
      title: t("Not just “not zero”: our 95% CI is [2.33, 9.67]", "不只看“是不是 0”：我们的 95% CI 是 [2.33, 9.67]"),
      body: t(
        "Rejecting H₀ tells us β₁ is probably not 0, but a p-value alone doesn’t say <em>how large</em> the effect might be. A <strong>95% Confidence Interval</strong> gives a plausible range: <span class='term-pill teal'>β̂₁ ± t_crit(df=3) × SE</span>. For df = 3, <code>t_crit = 3.182</code>, so <strong>6 ± 3.182 × 1.1547 = [2.33, 9.67]</strong>. <strong>Golden rule:</strong> 0 is outside the 95% CI ⇔ two-tailed p &lt; 0.05! A <strong>narrower CI</strong> means higher precision (smaller SE), and raising confidence to 99% (<code>t_crit = 5.841</code>) widens it to <strong>[−0.74, 12.74]</strong>—which contains 0 (matching p = 0.014 &gt; 0.01). So a CI tells you more than a p-value alone.",
        "拒绝 H₀ 只说明 β₁ 很可能不是 0，但单看 p 值并不知道效应大概有多大。<strong>95% 置信区间 (CI)</strong> 给出合理范围：<span class='term-pill teal'>β̂₁ ± t_crit(df=3) × SE</span>。对 df = 3，临界值 <code>t_crit = 3.182</code>，所以 <strong>6 ± 3.182 × 1.1547 = [2.33, 9.67]</strong>。<strong>黄金等价：</strong>0 落在 95% CI 外 ⇔ 双侧 p &lt; 0.05！<strong>CI 越窄代表精度越高（SE 越小）</strong>；若把置信度提高到 99%（<code>t_crit = 5.841</code>），区间会变宽成 <strong>[−0.74, 12.74]</strong>，刚好包住 0（对应 p = 0.014 &gt; 0.01）。所以 CI 提供的信息比单看 p 值更丰富。"
      ),
      mount({ stageHost, extraHost, bodyEl }) {
        let level = getStepState("w1_inf_s7_lvl", 95);
        let seVal = getStepState("w1_inf_s7_se", SE_FIVE);
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 155" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group" });
        const b95 = el("button", { className: "toggle-btn" + (level === 95 ? " active" : ""), text: t("95% CI (t_crit = 3.182)", "95% CI (t_crit = 3.182)") });
        const b99 = el("button", { className: "toggle-btn" + (level === 99 ? " active" : ""), text: t("99% CI (t_crit = 5.841)", "99% CI (t_crit = 5.841)") });
        toggle.appendChild(b95); toggle.appendChild(b99);

        const row = el("div", { className: "slider-row", style: "margin-top:8px;" });
        const lbl = el("span", { text: t("Standard Error SE", "标准误 SE") });
        const input = el("input", { type: "range", min: 0.4, max: 2.5, step: 0.05, value: seVal.toFixed(2) });
        const valEl = el("span", { className: "val", text: SE_FIVE.toFixed(2) });
        row.appendChild(lbl); row.appendChild(input); row.appendChild(valEl);

        const formula = el("div", { className: "formula-box" });
        const note = el("div", { className: "feedback-box ok", style: "margin-top:8px;" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(row);
        extraHost.appendChild(formula);
        extraHost.appendChild(note);

        function render() {
          valEl.textContent = seVal.toFixed(2);
          const tc = level === 95 ? TCRIT_95_DF3 : TCRIT_99_DF3;
          const half = tc * seVal;
          const lo = 6 - half;
          const hi = 6 + half;
          const excludesZero = lo > 0 || hi < 0;

          svg.innerHTML = "";
          const xMin = -6, xMax = 16;
          const sx = (v) => 24 + ((v - xMin) / (xMax - xMin)) * 312;
          const cy = 78;

          svg.appendChild(svgEl("line", { x1: 24, y1: 118, x2: 336, y2: 118, stroke: "#94A3B8" }));
          svg.appendChild(svgEl("line", { x1: sx(0), y1: 24, x2: sx(0), y2: 118, stroke: "#E03131", "stroke-width": 1.8, "stroke-dasharray": "4 3" }));
          const zLbl = svgEl("text", { x: sx(0), y: 18, "text-anchor": "middle", fill: "#E03131", "font-size": 10.5, "font-weight": 700 });
          zLbl.textContent = "0 (H₀)";
          svg.appendChild(zLbl);

          const cLo = Math.max(xMin, lo), cHi = Math.min(xMax, hi);
          const col = excludesZero ? "#0CA678" : "#E8590C";
          svg.appendChild(svgEl("line", { x1: sx(cLo), y1: cy, x2: sx(cHi), y2: cy, stroke: col, "stroke-width": 6, "stroke-linecap": "round" }));
          svg.appendChild(svgEl("line", { x1: sx(cLo), y1: cy - 10, x2: sx(cLo), y2: cy + 10, stroke: col, "stroke-width": 2.4 }));
          svg.appendChild(svgEl("line", { x1: sx(cHi), y1: cy - 10, x2: sx(cHi), y2: cy + 10, stroke: col, "stroke-width": 2.4 }));
          svg.appendChild(svgEl("circle", { cx: sx(6), cy, r: 5.5, fill: "#3B5BDB", stroke: "#FFF", "stroke-width": 1.8 }));

          const bLbl = svgEl("text", { x: sx(6), y: cy - 18, "text-anchor": "middle", fill: "#3B5BDB", "font-size": 11, "font-weight": 700 });
          bLbl.textContent = "β̂₁ = 6  [" + lo.toFixed(2) + ", " + hi.toFixed(2) + "]";
          svg.appendChild(bLbl);

          [-4, 0, 4, 8, 12, 16].forEach((tick) => {
            const tx = svgEl("text", { x: sx(tick), y: 136, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
            tx.textContent = String(tick);
            svg.appendChild(tx);
          });

          if (bodyEl) {
            const aStr = (1 - level / 100).toFixed(2);
            bodyEl.innerHTML = t("A <strong>" + level + "% Confidence Interval</strong> gives a plausible range for the true slope: <span class='term-pill teal'>β̂₁ ± t_crit(df=3) × SE</span>. With <code>t_crit = " + tc.toFixed(3) + "</code> and <code>SE = " + seVal.toFixed(2) + "</code>, our interval is <strong>[" + lo.toFixed(2) + ", " + hi.toFixed(2) + "]</strong>. <strong>Golden rule:</strong> 0 outside the " + level + "% CI ⇔ two-tailed p &lt; " + aStr + ". Narrower CI = higher precision!", "<strong>" + level + "% 置信区间 (CI)</strong> 给出真实斜率的合理范围：<span class='term-pill teal'>β̂₁ ± t_crit(df=3) × SE</span>。当前 <code>t_crit = " + tc.toFixed(3) + "</code>、<code>SE = " + seVal.toFixed(2) + "</code>，算出区间为 <strong>[" + lo.toFixed(2) + ", " + hi.toFixed(2) + "]</strong>。<strong>黄金等价：</strong>0 在 " + level + "% CI 之外 ⇔ 双侧 p &lt; " + aStr + "；区间越窄代表精度越高！");
          }
          formula.innerHTML = level + "% CI = 6 ± " + tc.toFixed(3) + " × " + seVal.toFixed(2) + " = <strong>[" + lo.toFixed(2) + ", " + hi.toFixed(2) + "]</strong>";
          const alphaStr = (1 - level / 100).toFixed(2);
          note.className = excludesZero ? "feedback-box ok" : "feedback-box bad";
          note.innerHTML = excludesZero
            ? t(
                "<strong>0 is outside the " + level + "% CI</strong> → reject H₀ at α = " + alphaStr + "! Width = " + (2 * half).toFixed(2) + " (smaller SE makes this narrower and more precise).",
                "<strong>0 落在 " + level + "% CI 之外</strong> → 在 α = " + alphaStr + " 下拒绝 H₀！区间宽度 = " + (2 * half).toFixed(2) + "（SE 越小，区间越窄、精度越高）。"
              )
            : t(
                "<strong>0 falls inside the " + level + "% CI</strong> → cannot reject H₀ at α = " + alphaStr + ". Notice how raising confidence or increasing SE widens the interval!",
                "<strong>0 落在 " + level + "% CI 内部</strong> → 在 α = " + alphaStr + " 下不能拒绝 H₀。提高置信度或增大 SE 都会让区间变宽！"
              );
        }

        b95.addEventListener("click", () => { level = setStepState("w1_inf_s7_lvl", 95); b95.classList.add("active"); b99.classList.remove("active"); render(); });
        b99.addEventListener("click", () => { level = setStepState("w1_inf_s7_lvl", 99); b99.classList.add("active"); b95.classList.remove("active"); render(); });
        input.addEventListener("input", () => { seVal = setStepState("w1_inf_s7_se", parseFloat(input.value)); render(); });
        render();
      },
    },

    // ── STEP 8: SE Inaccuracy Cascade ──
    {
      badge: t("Step 8 · When SE Goes Wrong", "第 8 步 · SE 算错的连锁反应"),
      title: t("If SE is inaccurate, which numbers break downstream?", "如果标准误 SE 算不准，后面哪些指标会跟着全错？"),
      body: t(
        "Look back at Steps 5–7: <strong>t</strong>, <strong>p</strong>, and the <strong>95% CI</strong> all rely directly on <strong>SE(β̂₁)</strong>. Later (in Chapter 6) you’ll see that broken regression assumptions—like uneven error spread or non-independent data—make the ordinary SE formula inaccurate. When SE is wrong, <strong>t, p, and the CI all become wrong</strong>, whereas the OLS slope point estimate <strong>β̂₁ = 6 does not use SE at all and stays unaffected</strong>! So getting SE right is essential for valid inference.",
        "回头看第 5–7 步：<strong>t 值</strong>、<strong>p 值</strong>和 <strong>95% CI</strong> 全都直接用到了 <strong>SE(β̂₁)</strong>。后面第 6 章你会见到，一旦违背某些回归假设（比如异方差或观测不独立），普通 SE 就会算不准。此时 <strong>t 值、p 值和 CI 会连环出错</strong>，而 OLS 斜率点估计 <strong>β̂₁ = 6 压根不用 SE，完全不受影响</strong>！所以 SE 准不准，直接决定整个统计推断靠不靠谱。"
      ),
      mount({ stageHost, extraHost }) {
        let mode = getStepState("w1_inf_s8_mode", "true");
        const box = el("div", {});
        stageHost.appendChild(box);

        const toggle = el("div", { className: "toggle-group" });
        const bTrue = el("button", { className: "toggle-btn" + (mode === "true" ? " active" : ""), text: t("Valid SE = 1.15", "准确 SE = 1.15") });
        const bBad = el("button", { className: "toggle-btn" + (mode === "bad" ? " active" : ""), text: t("Biased SE = 0.58 (half too small!)", "算偏的 SE = 0.58（低估一半！）") });
        toggle.appendChild(bTrue); toggle.appendChild(bBad);
        extraHost.appendChild(toggle);

        function render() {
          const se = mode === "true" ? SE_FIVE : SE_FIVE / 2;
          const tVal = 6 / se;
          const pVal = twoTailedPDf3(tVal);
          const lo = 6 - TCRIT_95_DF3 * se;
          const hi = 6 + TCRIT_95_DF3 * se;
          const bad = mode === "bad";

          box.innerHTML = '<div style="display:grid; gap:10px;">'
            + '<div class="stat-strip cols-2">'
            + '<div class="stat-pill good"><span class="k">' + t("OLS Slope β̂₁ (no SE used)", "OLS 斜率 β̂₁（不用 SE）") + '</span><span class="v">6.00 ✓</span></div>'
            + '<div class="stat-pill ' + (bad ? "warn" : "good") + '"><span class="k">' + t("Standard Error SE(β̂₁)", "标准误 SE(β̂₁)") + '</span><span class="v">' + se.toFixed(2) + (bad ? " ✗" : " ✓") + '</span></div>'
            + '</div>'
            + '<div style="text-align:center; font-size:12px; font-weight:700; color:' + (bad ? "#E03131" : "#0CA678") + ';">↓ '
            + (bad ? t("Wrong SE cascades into every inference number below!", "SE 算偏 → 下面三个推断指标全跟着出错！") : t("Valid SE feeds accurate t, p, and 95% CI", "准确的 SE → 下面三个推断指标都可靠"))
            + ' ↓</div>'
            + '<div class="stat-strip cols-3">'
            + '<div class="stat-pill ' + (bad ? "warn" : "") + '"><span class="k">t = 6 / SE</span><span class="v">' + tVal.toFixed(2) + '</span></div>'
            + '<div class="stat-pill ' + (bad ? "warn" : "") + '"><span class="k">' + t("Two-tailed p", "双侧 p 值") + '</span><span class="v">' + (pVal < 0.001 ? "&lt;0.001" : pVal.toFixed(4)) + '</span></div>'
            + '<div class="stat-pill ' + (bad ? "warn" : "") + '"><span class="k">95% CI</span><span class="v">[' + lo.toFixed(1) + ', ' + hi.toFixed(1) + ']</span></div>'
            + '</div></div>';
        }

        bTrue.addEventListener("click", () => { mode = setStepState("w1_inf_s8_mode", "true"); bTrue.classList.add("active"); bBad.classList.remove("active"); render(); });
        bBad.addEventListener("click", () => { mode = setStepState("w1_inf_s8_mode", "bad"); bBad.classList.add("active"); bTrue.classList.remove("active"); render(); });
        render();
      },
    },

    // ── STEP 9: Reading Real R Output (Cars93) ──
    {
      badge: t("Step 9 · Real R Output", "第 9 步 · 读懂真实 R 输出"),
      badgeTone: "amber",
      title: t("Now read a real R summary(lm) output with the exact same parts", "现在用同一套积木，读懂真实 R 回归输出"),
      body: t(
        "You’ve now built every piece of regression inference by hand on our 5 students. In practice, R prints all of those pieces in one <span class='term-pill'>summary(lm(...))</span> table. Below is <strong>real R output on the Cars93 dataset</strong> (93 cars, df = 91)—<strong>tap any highlighted number</strong> to see what it means and how it connects to its neighbors. So every column in R is just the exact chain you learned above.",
        "你已经亲手在 5 名学生的数据上走完了整条推断链。实战里，R 会把这些数字汇总进一张 <span class='term-pill'>summary(lm(...))</span> 表格。下面是 <strong>R 软件在真实 Cars93 数据上的输出</strong>（93 辆车，df = 91）——<strong>点击任意带框的数字</strong>，对照刚才的公式看懂它和旁边数字的关系。所以 R 表里每一列，都是你刚搭好的积木！"
      ),
      mount({ stageHost, extraHost }) {
        const INFO = {
          int_est: {
            title: "(Intercept) Estimate = −1.399",
            desc: t("Intercept β̂₀: predicted price at Horsepower = 0 is −$1,399 (no practical meaning, used only when plugging into the equation).", "截距估计值 β̂₀：当 Horsepower = 0 时预测车价为 −1.399 千美元（现实无意义，仅用于套公式算预测值 ŷ）。"),
          },
          hp_est: {
            title: "Horsepower Estimate = 0.145",
            desc: t("Slope β̂₁: each additional unit of horsepower is associated with a $145 (0.145 thousand) increase in average predicted price.", "斜率估计值 β̂₁：马力每增加 1 单位，汽车的平均预测价格增加 0.145 千美元（约 145 美元）。"),
          },
          hp_se: {
            title: "Horsepower Std. Error = 0.013",
            desc: t("Slope SE(β̂₁): typical sampling wobble of the estimated slope across samples. Smaller SE means higher precision and a narrower 95% CI.", "斜率标准误 SE(β̂₁)：衡量换一批车抽样时，斜率估计值大概会上下波动多少。它越小，估计越精准，95% CI 越窄。"),
          },
          hp_t: {
            title: "Horsepower t value = 11.49",
            desc: t("Test statistic t = Estimate / Std. Error ≈ 0.145 / 0.013 = 11.49—over 11 SEs above 0!", "检验统计量 t = Estimate / Std. Error ≈ 0.145 / 0.013 = 11.49。说明样本斜率高出零假设 0 足足 11.49 个标准误！"),
          },
          hp_p: {
            title: "Horsepower Pr(>|t|) = <2e-16 ***",
            desc: t("Two-tailed p-value (< 2×10⁻¹⁶, far below 0.05). Under H₀: β₁ = 0, a slope this extreme is virtually impossible by chance → reject H₀.", "双侧 p 值（2e-16 即 2×10⁻¹⁶，远小于 0.05）。说明在 H₀: β₁ = 0 成立下，几乎不可能靠运气抽到这么大的斜率 → 拒绝 H₀，关系高度显著。"),
          },
          rse: {
            title: "Residual standard error: 6.18 on 91 df",
            desc: t("RSE = 6.18 ($6,180, same units as Y): typical prediction miss. Since df = n − 2 = 91, sample size is n = 93.", "残差标准误 RSE = 6.18（单位与 Y 相同，即千美元），代表典型预测误差大小。自由度 df = n − 2 = 91，说明样本量 n = 93！"),
          },
          r2: {
            title: "Multiple R-squared: 0.592",
            desc: t("R² = 0.592: Horsepower explains 59.2% of total variance in Price. In SLR, R² also equals r² (squared correlation).", "R² = 0.592：Horsepower 这一条直线解释了汽车价格总方差的 59.2%。在简单线性回归中，R² 也是 r²（相关系数的平方）。"),
          },
          fstat: {
            title: "F-statistic: 132.1 on 1 and 91 DF, p < 2.2e-16",
            desc: t("Overall model F-test. In <strong>SLR</strong> with one predictor, F = t² (11.49² ≈ 132.1) and its p-value matches the slope’s p-value exactly.", "整体模型 F 检验。在<strong>简单线性回归</strong>里只有一个预测变量，所以 F = t²（11.49² ≈ 132.1），p 值和斜率的 p 值完全一致！"),
          },
        };

        let activeKey = getStepState("w1_inf_s9_key", "hp_est");
        const rBox = el("div", { className: "r-output" });
        const detail = el("div", { className: "feedback-box ok", style: "margin-top:0;" });
        stageHost.appendChild(rBox);
        extraHost.appendChild(detail);

        function btn(key, label) {
          return '<button class="r-cell-btn ' + (activeKey === key ? "active" : "") + '" data-k="' + key + '">' + label + '</button>';
        }

        function renderTable() {
          rBox.innerHTML = '<div class="r-dim">R output · lm(formula = Price ~ Horsepower, data = Cars93)</div>'
            + '<table><thead><tr><th></th><th>Estimate</th><th>Std. Error</th><th>t value</th><th>Pr(&gt;|t|)</th></tr></thead><tbody>'
            + '<tr><td>(Intercept)</td><td>' + btn("int_est", "-1.399") + '</td><td>1.946</td><td>-0.72</td><td>0.474</td></tr>'
            + '<tr><td>Horsepower</td><td>' + btn("hp_est", "0.145") + '</td><td>' + btn("hp_se", "0.013") + '</td><td>' + btn("hp_t", "11.49") + '</td><td>' + btn("hp_p", "&lt;2e-16 ***") + '</td></tr>'
            + '</tbody></table>'
            + '<div style="margin-top:6px;">Residual standard error: ' + btn("rse", "6.18 on 91 df")
            + '<br/>Multiple R-squared: ' + btn("r2", "0.592") + ', Adjusted R-squared: 0.588'
            + '<br/>F-statistic: ' + btn("fstat", "132.1 on 1 and 91 DF, p &lt; 2.2e-16") + '</div>';
          rBox.querySelectorAll("[data-k]").forEach((b) => {
            b.addEventListener("click", () => {
              activeKey = setStepState("w1_inf_s9_key", b.getAttribute("data-k"));
              renderTable();
            });
          });
          const cur = INFO[activeKey];
          detail.innerHTML = "<strong>" + cur.title + "</strong><br/>" + cur.desc;
        }
        renderTable();
      },
    },

    // ── STEP 10: Quick Check 1 / 2 — SE meaning, H₀ logic & non-zero β₁,₀ t-stat ──
    {
      badge: t("Step 10 · Quick Check (1 / 2)", "第 10 步 · 过关小测 (1 / 2)"),
      badgeTone: "amber",
      title: t("Testing a non-zero H₀ with our SE ruler", "用 SE 尺子检验非 0 零假设"),
      body: t(
        "Suppose for our 5 students (<strong>β̂₁ = 6, SE = 1.1547</strong>), someone claims the true population slope is <strong>H₀: β₁ = 2</strong> (not 0!). How do we compute t, and what does it mean?",
        "假设基于我们的 5 名学生（<strong>β̂₁ = 6，SE = 1.1547</strong>），有人主张总体真实斜率是 <strong>H₀: β₁ = 2</strong>（注意不是 0！）。t 值该怎么算，代表什么意思？"
      ),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = '<div class="formula-box" style="margin:0;">β̂₁ = 6 &nbsp;|&nbsp; SE = 1.1547 &nbsp;|&nbsp; H₀: β₁ = 2</div>';
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t(
                "A. <strong>t = (6 − 2) / 1.1547 ≈ 3.46</strong> — assuming H₀: β₁ = 2 is true, our sample slope sits 3.46 standard errors (typical sample-to-sample wobbles) above 2.",
                "A. <strong>t = (6 − 2) / 1.1547 ≈ 3.46</strong>——先假设 H₀: β₁ = 2 成立，我们的样本斜率比 2 高出了 3.46 个标准误（样本间典型晃动幅度）。"
              ),
              t(
                "B. t = 6 / 1.1547 ≈ 5.20 — we always divide β̂₁ by SE without subtracting β₁,₀.",
                "B. t = 6 / 1.1547 ≈ 5.20——不管 H₀ 是多少，永远直接用 β̂₁ 除以 SE。"
              ),
              t(
                "C. t = (6 − 2) × 1.1547 ≈ 4.62 — larger SE makes the result more surprising.",
                "C. t = (6 − 2) × 1.1547 ≈ 4.62——SE 越大说明结果越惊人。"
              ),
            ],
            correctIndex: 0,
            okText: t(
              "<strong>Spot on!</strong> General formula <code>t = (β̂₁ − β₁,₀) / SE</code> uses SE as the ruler to measure how far our sample estimate sits from the hypothesized value under H₀.",
              "<strong>满分！</strong> 一般公式 <code>t = (β̂₁ − β₁,₀) / SE</code> 正是用 SE 当尺子，量出样本斜率离 H₀ 指定的数值有多远。"
            ),
            badText: t(
              "Check Step 5: subtract the hypothesized value β₁,₀ = 2 first, then divide by the SE ruler: (6 − 2) / 1.1547 ≈ 3.46!",
              "回头看第 5 步：先减去假设值 β₁,₀ = 2，再除以 SE 这把尺子：(6 − 2) / 1.1547 ≈ 3.46！"
            ),
            onPass: unlock,
          })
        );
      },
    },

    // ── STEP 11: Quick Check 2 / 2 — p-value decision, 95% CI & SE inaccuracy ──
    {
      badge: t("Step 11 · Quick Check (2 / 2)", "第 11 步 · 过关小测 (2 / 2)"),
      badgeTone: "amber",
      title: t("p-value, 95% CI, and what breaks when SE is wrong", "p 值决策、95% CI 与 SE 算错的后果"),
      body: t(
        "For our 5 students testing H₀: β₁ = 0, we got <strong>p = 0.014</strong> and <strong>95% CI = [2.33, 9.67]</strong>. Which statement is completely accurate?",
        "对我们的 5 名学生检验 H₀: β₁ = 0，得到 <strong>p = 0.014</strong> 与 <strong>95% CI = [2.33, 9.67]</strong>。下面哪项说法完全正确？"
      ),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = '<div class="formula-box" style="margin:0;">p = 0.014 &nbsp;|&nbsp; 95% CI = [2.33, 9.67] &nbsp;|&nbsp; df = 3</div>';
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t(
                "A. <strong>0 is outside [2.33, 9.67]</strong>, matching p = 0.014 &lt; 0.05 (reject H₀); a narrower CI means higher precision; and if SE is inaccurate, <strong>t, p, and CI all break</strong> while β̂₁ = 6 stays unaffected.",
                "A. <strong>0 落在 [2.33, 9.67] 之外</strong>，与 p = 0.014 &lt; 0.05 对应（拒绝 H₀）；CI 越窄代表精度越高；且一旦 SE 不准，<strong>t、p、CI 全会出错</strong>，而 β̂₁ = 6 不受影响。"
              ),
              t(
                "B. p = 0.014 means there is a 1.4% probability that H₀ is true, and a wider CI means higher precision.",
                "B. p = 0.014 说明有 1.4% 的概率 H₀ 为真，而且 CI 越宽代表精度越高。"
              ),
              t(
                "C. If SE is inaccurate, only β̂₁ changes; p-values and 95% CIs stay completely valid.",
                "C. 如果 SE 算不准，只有斜率 β̂₁ 会变，p 值和 95% CI 仍然完全准确。"
              ),
            ],
            correctIndex: 0,
            okText: t(
              "<strong>Nailed it!</strong> You’ve mastered the entire inference chain—ready to debug common traps in the Error Clinic!",
              "<strong>全部拿捏！</strong> 整条统计推断链条已经彻底打通，准备去错题诊所实战排雷吧！"
            ),
            badText: t(
              "Watch out for three classic traps: p is NOT P(H₀ is true), narrower CI = higher precision, and wrong SE breaks t, p, and CI (never β̂₁)!",
              "避开三大经典坑：p 值不是 H₀ 为真的概率；CI 越窄精度越高；SE 算错会连累 t、p、CI 全错，而不影响 β̂₁！"
            ),
            onPass: unlock,
          })
        );
      },
    },
  ];

  return createStepPlayer({
    container,
    steps,
    finishLabel: t("Finish 1.3 & go to Error Clinic", "完成 1.3，进入错题诊所"),
    onComplete,
  });
}
