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

    // ── STEP 5: Turning Slopes into a Number Line (Spatial Bridge) ──
    {
      badge: t("Step 5 · The Slope Number Line", "第 5 步 · 把斜率放到数轴上"),
      title: t("Where is the “distance from 6 to 0”? On a slope number line!", "“6 离 0 有多远”在哪量？在斜率数轴上量！"),
      body: t("Loading...", "加载中..."),
      mount({ stageHost, extraHost, bodyEl }) {
        let collapsed = getStepState("w1_inf_s5a_col", true);
        let animT = collapsed ? 1 : 0;
        let rafId = null;
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 245" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group" });
        const bLines = el("button", { className: "toggle-btn" + (!collapsed ? " active" : ""), text: t("1. Two tilted lines (scatter)", "1. 先看散点图里的两条线") });
        const bNum = el("button", { className: "toggle-btn" + (collapsed ? " active" : ""), text: t("2. Collapse to slope number line", "2. 压缩到斜率数轴上") });
        toggle.appendChild(bLines);
        toggle.appendChild(bNum);
        extraHost.appendChild(toggle);

        function updateBody() {
          if (!bodyEl) return;
          bodyEl.innerHTML = collapsed
            ? t(
                "In the scatter plot above, <strong>H₀ (slope 0)</strong> is a flat line and our <strong>fitted line (slope 6)</strong> tilts upward. To measure how far apart they are, we collapse each line into one dot on the <strong>horizontal slope number line</strong> below (units: <strong>points per hour</strong>). Notice: this distance of <strong>6 − 0 = 6 pts/hr</strong> is measured along the slope number line, <em>not</em> as a gap inside the scatter plot! So every fitted line becomes a single point we can compare.",
                "在上面的散点图里，<strong>H₀（斜率 0）</strong>是一条平线，我们的<strong>拟合线（斜率 6）</strong>向上倾斜。为了量它们隔了多远，我们把每条线压缩成下方<strong>水平斜率数轴</strong>上的一个点（单位：<strong>分/小时</strong>）。注意：<strong>6 − 0 = 6 分/小时</strong>这段距离是在这条数轴上量的，<em>不是</em>在散点图里量点到线的距离！所以每条直线都能变成数轴上的一个位置来比较。"
              )
            : t(
                "In Step 4 we asked whether our fitted slope <strong>6</strong> could just be luck when the true slope is <strong>0</strong>. Right now both appear as lines in the scatter plot—the flat gray line (slope 0) and our blue line (slope 6). Tap <strong>“Collapse to slope number line”</strong> to turn both lines into two points on one horizontal ruler!",
                "第 4 步我们问：如果真实斜率是 <strong>0</strong>，我们的拟合斜率 <strong>6</strong> 会不会只是运气？现在它们还是散点图里的两条直线——灰色平线（斜率 0）和蓝色斜线（斜率 6）。点<strong>「压缩到斜率数轴上」</strong>，把两条线变成数轴上的两个点！"
              );
        }

        function draw(prog) {
          svg.innerHTML = "";
          // Top scatter panel: y = 14..128
          const sx = (x) => 40 + (x / 6) * 296;
          const sy = (y) => 122 - ((y - 32) / 52) * 102;
          svg.appendChild(svgEl("line", { x1: 40, y1: 122, x2: 336, y2: 122, stroke: "#CBD5E1" }));
          svg.appendChild(svgEl("line", { x1: 40, y1: 18, x2: 40, y2: 122, stroke: "#CBD5E1" }));
          // Flat H0 line (slope 0 at y = 58)
          svg.appendChild(svgEl("line", { x1: sx(0.5), y1: sy(58), x2: sx(5.5), y2: sy(58), stroke: "#64748B", "stroke-width": 2, "stroke-dasharray": "5 4" }));
          // Fitted line (slope 6)
          svg.appendChild(svgEl("line", { x1: sx(0.5), y1: sy(40 + 6 * 0.5), x2: sx(5.5), y2: sy(40 + 6 * 5.5), stroke: "#3B5BDB", "stroke-width": 2.6 }));
          FIVE.forEach((p) => {
            svg.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 4.5, fill: "#1F2421", stroke: "#FFF", "stroke-width": 1.3 }));
          });
          const l0 = svgEl("text", { x: sx(5.45), y: sy(58) - 5, "text-anchor": "end", fill: "#64748B", "font-size": 10, "font-weight": 700 });
          l0.textContent = t("Flat line: slope = 0", "平线：斜率 = 0");
          const l6 = svgEl("text", { x: sx(5.45), y: sy(74), "text-anchor": "end", fill: "#3B5BDB", "font-size": 10, "font-weight": 700 });
          l6.textContent = t("Our line: slope = 6", "拟合线：斜率 = 6");
          svg.appendChild(l0); svg.appendChild(l6);

          // Bottom number line panel: y = 196, domain [-2, 8]
          const nx = (v) => 38 + ((v + 2) / 10) * 284;
          const ny = 196;
          svg.appendChild(svgEl("line", { x1: 30, y1: ny, x2: 330, y2: ny, stroke: "#475569", "stroke-width": 1.8 }));
          [-2, 0, 2, 4, 6, 8].forEach((tk) => {
            svg.appendChild(svgEl("line", { x1: nx(tk), y1: ny - 4, x2: nx(tk), y2: ny + 4, stroke: "#64748B" }));
            const tt = svgEl("text", { x: nx(tk), y: ny + 17, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
            tt.textContent = String(tk);
            svg.appendChild(tt);
          });
          const axisLbl = svgEl("text", { x: 180, y: 234, "text-anchor": "middle", fill: "#334155", "font-size": 10.5, "font-weight": 700 });
          axisLbl.textContent = t("Slope Number Line (points per study hour)", "斜率数轴（单位：分 / 小时）");
          svg.appendChild(axisLbl);

          // Animated collapsing dots from scatter lines down to 0 and 6 on the number line
          if (prog > 0.02) {
            const p0x = sx(2.2) + (nx(0) - sx(2.2)) * prog;
            const p0y = sy(58) + (ny - sy(58)) * prog;
            const p6x = sx(4.4) + (nx(6) - sx(4.4)) * prog;
            const p6y = sy(40 + 6 * 4.4) + (ny - sy(40 + 6 * 4.4)) * prog;
            svg.appendChild(svgEl("line", { x1: sx(2.2), y1: sy(58), x2: p0x, y2: p0y, stroke: "#94A3B8", "stroke-width": 1.3, "stroke-dasharray": "3 3" }));
            svg.appendChild(svgEl("line", { x1: sx(4.4), y1: sy(40 + 6 * 4.4), x2: p6x, y2: p6y, stroke: "#748FFC", "stroke-width": 1.3, "stroke-dasharray": "3 3" }));
            svg.appendChild(svgEl("circle", { cx: p0x, cy: p0y, r: 6, fill: "#64748B", stroke: "#FFF", "stroke-width": 1.6 }));
            svg.appendChild(svgEl("circle", { cx: p6x, cy: p6y, r: 6.5, fill: "#E8590C", stroke: "#FFF", "stroke-width": 1.6 }));

            if (prog > 0.85) {
              // Highlight distance bracket between 0 and 6
              svg.appendChild(svgEl("line", { x1: nx(0), y1: ny - 18, x2: nx(6), y2: ny - 18, stroke: "#E8590C", "stroke-width": 2.4 }));
              svg.appendChild(svgEl("line", { x1: nx(0), y1: ny - 23, x2: nx(0), y2: ny - 13, stroke: "#E8590C", "stroke-width": 2 }));
              svg.appendChild(svgEl("line", { x1: nx(6), y1: ny - 23, x2: nx(6), y2: ny - 13, stroke: "#E8590C", "stroke-width": 2 }));
              const dLbl = svgEl("text", { x: (nx(0) + nx(6)) / 2, y: ny - 26, "text-anchor": "middle", fill: "#E8590C", "font-size": 11, "font-weight": 700 });
              dLbl.textContent = t("Distance = 6 − 0 = 6 pts/hr", "距离 = 6 − 0 = 6 分/小时");
              svg.appendChild(dLbl);
            }
          }
        }

        function animateTo(target) {
          if (rafId) { try { cancelAnimationFrame(rafId); } catch {} }
          const start = animT;
          let step = 0;
          function tick() {
            step++;
            animT = start + (target - start) * Math.min(1, step / 12);
            draw(animT);
            if (step < 12 && typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(tick);
            else { animT = target; draw(animT); }
          }
          if (typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(tick);
          else { animT = target; draw(animT); }
        }

        bLines.addEventListener("click", () => {
          collapsed = setStepState("w1_inf_s5a_col", false);
          bLines.classList.add("active"); bNum.classList.remove("active");
          updateBody(); animateTo(0);
        });
        bNum.addEventListener("click", () => {
          collapsed = setStepState("w1_inf_s5a_col", true);
          bNum.classList.add("active"); bLines.classList.remove("active");
          updateBody(); animateTo(1);
        });

        updateBody();
        draw(animT);
        return () => { if (rafId) { try { cancelAnimationFrame(rafId); } catch {} } };
      },
    },

    // ── STEP 6: Resampling Pile + SE as the Ruler -> t-Statistic ──
    {
      badge: t("Step 6 · SE as the Ruler (t-Statistic)", "第 6 步 · 用 SE 当尺子量出 t 值"),
      title: t("Is 6 far from 0? Measure it with SE rulers!", "6 离 0 算不算远？用 SE 这把尺子量一量！"),
      body: t("Loading...", "加载中..."),
      mount({ stageHost, extraHost, bodyEl }) {
        let seVal = getStepState("w1_inf_s6_se", SE_FIVE);
        const pileOffsets = [];
        for (let i = 0; i < 36; i++) {
          // Deterministic Gaussian-like offsets around 0 so the pile looks clean and reproducible
          const z = Math.sin(i * 1.7) * 0.95 + Math.cos(i * 2.9) * 0.72;
          pileOffsets.push(z);
        }
        let shownCount = 36;
        let timer = null;

        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 195" });
        stageHost.appendChild(svg);

        const presets = el("div", { className: "toggle-group" });
        const pSmall = el("button", { className: "toggle-btn" + (Math.abs(seVal - 0.5) < 0.01 ? " active" : ""), text: t("Tiny wobble (SE = 0.5)", "晃动很小 (SE = 0.5)") });
        const pOurs = el("button", { className: "toggle-btn" + (Math.abs(seVal - SE_FIVE) < 0.01 ? " active" : ""), text: t("Our 5 students (SE = 1.15)", "我们的 5 人 (SE = 1.15)") });
        const pBig = el("button", { className: "toggle-btn" + (Math.abs(seVal - 5.0) < 0.01 ? " active" : ""), text: t("Huge wobble (SE = 5.0)", "晃动很大 (SE = 5.0)") });
        presets.appendChild(pSmall); presets.appendChild(pOurs); presets.appendChild(pBig);

        const btnReplay = el("button", { className: "btn btn-secondary btn-sm", text: t("Replay resampling pile around 6", "重播：围绕 6 抽样堆积动画"), style: "margin-top:8px;" });
        const formula = el("div", { className: "formula-box" });
        const aside = el("div", { className: "feedback-box", style: "margin-top:8px; background:#F8FAFC; border-color:#CBD5E1; color:#334155;" });
        aside.innerHTML = t(
          "<strong>General form (non-zero H₀):</strong> If a claim tests a non-zero slope <code>H₀: β₁ = β₁,₀</code> (e.g., <code>H₀: β₁ = 2</code>), use the exact same SE ruler starting from <code>β₁,₀</code>: <strong>t = (β̂₁ − β₁,₀) / SE</strong>. Here <code>(6 − 2) / 1.1547 ≈ 3.46</code>.",
          "<strong>一般形式（非 0 零假设）：</strong>如果题目检验非 0 数值 <code>H₀: β₁ = β₁,₀</code>（如 <code>H₀: β₁ = 2</code>），尺子完全一样，只需把起点换成 <code>β₁,₀</code>：<strong>t = (β̂₁ − β₁,₀) / SE</strong>。这里即 <code>(6 − 2) / 1.1547 ≈ 3.46</code>。"
        );

        extraHost.appendChild(presets);
        extraHost.appendChild(btnReplay);
        extraHost.appendChild(formula);
        extraHost.appendChild(aside);

        function setPreset(val, activeBtn) {
          seVal = setStepState("w1_inf_s6_se", val);
          [pSmall, pOurs, pBig].forEach((b) => b.classList.remove("active"));
          activeBtn.classList.add("active");
          render();
        }
        pSmall.addEventListener("click", () => setPreset(0.5, pSmall));
        pOurs.addEventListener("click", () => setPreset(SE_FIVE, pOurs));
        pBig.addEventListener("click", () => setPreset(5.0, pBig));
        btnReplay.addEventListener("click", () => {
          if (timer) clearInterval(timer);
          shownCount = 2;
          render();
          timer = setInterval(() => {
            shownCount = Math.min(pileOffsets.length, shownCount + 4);
            render();
            if (shownCount >= pileOffsets.length) { clearInterval(timer); timer = null; }
          }, 60);
        });

        function render() {
          const tVal = 6 / seVal;
          if (bodyEl) {
            const vEn = seVal < 0.8
              ? "With a tight pile (<strong>SE = 0.50</strong>), 0 sits a massive <strong>t = 6 / 0.50 = 12.00</strong> rulers away—virtually impossible to reach by luck!"
              : seVal > 3
                ? "With a huge sloppy pile (<strong>SE = 5.00</strong>), the pile easily spills past 0: 0 is only <strong>t = 6 / 5.00 = 1.20</strong> rulers away—easily just noise!"
                : "For our 5 students, new samples pile around 6 with typical width <strong>SE = 1.1547</strong>. Stepping from 0 to 6 takes <strong>t = 6 / 1.1547 ≈ 5.20</strong> SE rulers!";
            const vZh = seVal < 0.8
              ? "当抽样堆积很紧（<strong>SE = 0.50</strong>）时，0 离 6 足足有 <strong>t = 6 / 0.50 = 12.00</strong> 把尺子远，几乎不可能是运气！"
              : seVal > 3
                ? "当抽样堆积很松散（<strong>SE = 5.00</strong>）时，点堆直接盖过了 0：0 离 6 只有 <strong>t = 6 / 5.00 = 1.20</strong> 把尺子远，完全可能是噪声！"
                : "对我们的 5 名同学，反复抽样得到的斜率会堆在 6 附近，典型宽度是 <strong>SE = 1.1547</strong>。用这把尺子从 0 量到 6，一共要走 <strong>t = 6 / 1.1547 ≈ 5.20</strong> 把尺子！";
            bodyEl.innerHTML = t(
              "On the slope number line, repeated 5-student samples pile up around 6—and the typical width of that pile is <strong>SE</strong>. Dividing the gap by SE gives the <span class='term-pill'>t-statistic</span>: <strong>t = (β̂₁ − 0) / SE</strong>. " + vEn + " So t tells us how many SE rulers separate our slope from 0.",
              "在斜率数轴上，换批抽样得到的斜率会堆在 6 附近，这堆点的典型宽度就是 <strong>SE</strong>。用 SE 当尺子量 6 到 0 的距离，就是 <span class='term-pill'>t 值</span>：<strong>t = (β̂₁ − 0) / SE</strong>。" + vZh + " 所以 t 值就是“我们的斜率离 0 隔了几把 SE 尺子”。"
            );
          }

          svg.innerHTML = "";
          const xMin = -3, xMax = 11;
          const sx = (v) => 24 + ((v - xMin) / (xMax - xMin)) * 312;
          const baseY = 124;

          // Number line axis
          svg.appendChild(svgEl("line", { x1: 24, y1: baseY, x2: 336, y2: baseY, stroke: "#94A3B8", "stroke-width": 1.4 }));
          // Pile of resampled slopes around 6 with width = seVal
          const bins = {};
          for (let i = 0; i < shownCount; i++) {
            const val = Math.max(xMin + 0.3, Math.min(xMax - 0.3, 6 + pileOffsets[i] * seVal));
            const bKey = Math.round(val * 3);
            bins[bKey] = (bins[bKey] || 0) + 1;
            const row = Math.min(7, bins[bKey] - 1);
            svg.appendChild(svgEl("circle", {
              cx: sx(val), cy: baseY - 8 - row * 7.5, r: 3.3,
              fill: "#3B5BDB", opacity: 0.55,
            }));
          }

          // Highlight 0 and 6 markers
          svg.appendChild(svgEl("line", { x1: sx(0), y1: 36, x2: sx(0), y2: baseY, stroke: "#64748B", "stroke-dasharray": "4 3" }));
          svg.appendChild(svgEl("circle", { cx: sx(0), cy: baseY, r: 5, fill: "#64748B" }));
          svg.appendChild(svgEl("circle", { cx: sx(6), cy: baseY, r: 5.8, fill: "#E8590C" }));

          // Draw SE ruler blocks between 0 and 6 below the axis
          const fullSteps = Math.floor(6 / seVal);
          for (let k = 0; k < fullSteps; k++) {
            const a = sx(k * seVal), b = sx((k + 1) * seVal);
            svg.appendChild(svgEl("rect", {
              x: a + 1, y: baseY + 8, width: Math.max(2, b - a - 2), height: 16, rx: 3,
              fill: k % 2 === 0 ? "rgba(12,166,120,0.35)" : "rgba(12,166,120,0.18)",
              stroke: "#0CA678", "stroke-width": 1,
            }));
          }
          const rem = 6 - fullSteps * seVal;
          if (rem > 0.05) {
            const a = sx(fullSteps * seVal);
            svg.appendChild(svgEl("rect", {
              x: a + 1, y: baseY + 8, width: Math.max(2, sx(6) - a - 2), height: 16, rx: 3,
              fill: "rgba(12,166,120,0.14)", stroke: "#0CA678", "stroke-dasharray": "3 2",
            }));
          }

          const lblT = svgEl("text", { x: 180, y: 16, "text-anchor": "middle", fill: tVal >= 3.18 ? "#0CA678" : "#E8590C", "font-size": 12.5, "font-weight": 700 });
          lblT.textContent = t("Gap = " + tVal.toFixed(2) + " SE rulers  (t = " + tVal.toFixed(2) + ")", "距离 = " + tVal.toFixed(2) + " 把 SE 尺子（t = " + tVal.toFixed(2) + "）");
          const lbl0 = svgEl("text", { x: sx(0), y: 32, "text-anchor": "middle", fill: "#475569", "font-size": 10, "font-weight": 700 });
          lbl0.textContent = "0 (H₀)";
          const lbl6 = svgEl("text", { x: sx(6), y: 32, "text-anchor": "middle", fill: "#E8590C", "font-size": 10, "font-weight": 700 });
          lbl6.textContent = "β̂₁ = 6";
          svg.appendChild(lblT); svg.appendChild(lbl0); svg.appendChild(lbl6);

          [-2, 0, 2, 4, 6, 8, 10].forEach((tk) => {
            const tt = svgEl("text", { x: sx(tk), y: baseY + 39, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
            tt.textContent = String(tk);
            svg.appendChild(tt);
          });
          const cap = svgEl("text", { x: 180, y: 183, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
          cap.textContent = t("Blue dots = resampled slopes around 6 · Green blocks = 1 SE (" + seVal.toFixed(2) + ")", "蓝点 = 围绕 6 的重抽样斜率 · 绿块 = 1 把 SE 尺子 (" + seVal.toFixed(2) + ")");
          svg.appendChild(cap);

          formula.innerHTML = "t = (6 − 0) / " + seVal.toFixed(2) + " = <strong>" + tVal.toFixed(2) + "</strong>";
        }
        render();
        return () => { if (timer) clearInterval(timer); };
      },
    },

    // ── STEP 15: Where the t-Distribution Comes From (Animated Accumulation, df=3) ──
    {
      badge: t("Step 7 · Building the t-Distribution", "第 7 步 · t 分布从哪来"),
      title: t("If H₀ were true, what t values happen by luck?", "如果 H₀ 为真，纯靠运气会掉出什么 t 值？"),
      body: t(
        "We measured our gap as <strong>t = 5.20</strong>. To know if 5.20 is truly rare, imagine the skeptical world where <strong>H₀: β₁ = 0 is true</strong>: sample slopes would pile around 0. Convert each random sample into its t value (<code>t = β̂₁ / SE</code>) and let them drop below—they accumulate into a bell-shaped curve called the <span class='term-pill'>t-distribution (df = 3)</span>! Tap <strong>“Drop 30 t values”</strong> to watch the curve form from pure luck. So this curve is our map of “normal luck” under H₀.",
        "刚才我们算出自己的距离是 <strong>t = 5.20</strong>。要知道 5.20 算不算罕见，我们回到怀疑者的世界——假设 <strong>H₀: β₁ = 0 真的成立</strong>，样本斜率就会堆在 0 附近。把每一批随机样本都换算成 <code>t = β̂₁ / SE</code> 往下掉，它们会堆出一条钟形曲线——这就是 <span class='term-pill'>t 分布 (df = 3)</span>！点<strong>「再掉 30 个 t 值」</strong>看它怎么一点点堆出来。所以这条曲线就是 H₀ 下“正常运气”的分布图。"
      ),
      mount({ stageHost, extraHost }) {
        const xs = [1, 2, 3, 4, 5];
        const tVals = [];
        function sampleNullT() {
          const pts = xs.map((x) => ({ x, y: 58 + randNorm() * RSE_FIVE }));
          const o = computeOLS(pts);
          const rse = Math.sqrt(o.ssres / 3);
          const se = rse / Math.sqrt(10);
          return se > 1e-6 ? o.b1 / se : 0;
        }
        for (let i = 0; i < 40; i++) tVals.push(sampleNullT());

        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 190" });
        stageHost.appendChild(svg);

        const recap = el("div", {
          className: "recap-box",
          html: t(
            "<strong>Quick recap from 1.2:</strong> Fitting an intercept and slope uses 2 degrees of freedom, so 5 students leave <strong>df = n − 2 = 3</strong>.",
            "<strong>1.2 速记回顾：</strong>拟合截距和斜率消耗 2 个自由度，所以 5 名学生剩下 <strong>df = n − 2 = 3</strong>。"
          ),
        });
        const btnRow = el("div", { className: "btn-row", style: "margin-top:8px;" });
        const b30 = el("button", { className: "btn btn-primary btn-sm", text: t("Drop 30 random t values", "掉下 30 个随机 t 值") });
        const b150 = el("button", { className: "btn btn-secondary btn-sm", text: t("Drop 150 t values", "连掉 150 个 t 值") });
        btnRow.appendChild(b30); btnRow.appendChild(b150);
        const strip = el("div", { className: "stat-strip cols-2" });
        extraHost.appendChild(recap);
        extraHost.appendChild(btnRow);
        extraHost.appendChild(strip);

        function render() {
          svg.innerHTML = "";
          const xMin = -6.5, xMax = 6.5, base = 152, bins = 26;
          const sx = (z) => 22 + ((z - xMin) / (xMax - xMin)) * 316;
          const sy = (d) => base - (d / 0.42) * 118;
          const counts = new Array(bins).fill(0);
          const binStep = (xMax - xMin) / bins;
          tVals.forEach((v) => {
            if (v >= xMin && v <= xMax) {
              const idx = Math.min(bins - 1, Math.floor((v - xMin) / binStep));
              counts[idx]++;
            }
          });

          svg.appendChild(svgEl("line", { x1: 22, y1: base, x2: 338, y2: base, stroke: "#94A3B8" }));
          // Histogram normalized to density scale
          const barW = 316 / bins - 1.5;
          counts.forEach((c, i) => {
            if (!c) return;
            const dens = c / (tVals.length * binStep);
            const yTop = Math.max(22, sy(dens));
            svg.appendChild(svgEl("rect", {
              x: 22 + i * (316 / bins) + 0.75, y: yTop, width: barW, height: base - yTop, rx: 1.5,
              fill: "rgba(59,91,219,0.28)", stroke: "rgba(59,91,219,0.45)", "stroke-width": 0.6,
            }));
          });

          // Smooth theoretical t(df=3) curve
          let dCurve = "";
          for (let i = 0; i <= 120; i++) {
            const z = xMin + (i / 120) * (xMax - xMin);
            dCurve += (i === 0 ? "M " : "L ") + sx(z).toFixed(1) + " " + sy(tPdfDf3(z)).toFixed(1) + " ";
          }
          svg.appendChild(svgEl("path", { d: dCurve, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.3 }));

          [-6, -4, -2, 0, 2, 4, 6].forEach((tk) => {
            const tt = svgEl("text", { x: sx(tk), y: base + 14, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
            tt.textContent = String(tk);
            svg.appendChild(tt);
          });
          const cap = svgEl("text", { x: 180, y: 182, "text-anchor": "middle", fill: "#5F6660", "font-size": 10 });
          cap.textContent = t("Blue bars = simulated luck under H₀ · Curve = exact t-distribution (df = 3)", "蓝色柱 = H₀ 下模拟掉出的 t 值 · 蓝线 = 精确 t 分布 (df = 3)");
          svg.appendChild(cap);

          const extremeCount = tVals.filter((v) => Math.abs(v) >= T_FIVE).length;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: t("Simulated H₀ draws", "已模拟 H₀ 样本数") }),
            el("span", { className: "v", text: String(tVals.length) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [
            el("span", { className: "k", text: t("Reached |t| ≥ 5.20", "达到 |t| ≥ 5.20 的次数") }),
            el("span", { className: "v", text: extremeCount + " (" + ((extremeCount / tVals.length) * 100).toFixed(1) + "%)" }),
          ]));
        }

        b30.addEventListener("click", () => { for (let i = 0; i < 30; i++) tVals.push(sampleNullT()); render(); });
        b150.addEventListener("click", () => { for (let i = 0; i < 150; i++) tVals.push(sampleNullT()); render(); });
        render();
      },
    },

    // ── STEP 12: Where Our t = 5.20 Lands -> Two-Tailed p-Value ──
    {
      badge: t("Step 8 · The Two-Tailed p-Value", "第 8 步 · 认识双侧 p 值"),
      title: t("How rare is t = 5.20? Shade both tails to get the p-value", "t = 5.20 有多罕见？两端阴影面积就是双侧 p 值"),
      body: t("Loading...", "加载中..."),
      mount({ stageHost, extraHost, bodyEl }) {
        let tVal = getStepState("w1_inf_s8_t", 5.20);
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 186" });
        stageHost.appendChild(svg);

        const row = el("div", { className: "slider-row", style: "margin-top:8px;" });
        const lbl = el("span", { text: t("Slide t (df = 3)", "拖动试试 t (df = 3)") });
        const input = el("input", { type: "range", min: -6.5, max: 6.5, step: 0.05, value: tVal.toFixed(2) });
        const valEl = el("span", { className: "val", text: tVal.toFixed(2) });
        row.appendChild(lbl); row.appendChild(input); row.appendChild(valEl);

        const btnReset = el("button", { className: "btn btn-secondary btn-sm", text: t("Reset to our 5 students (t = 5.20)", "回到我们的 5 人样本 (t = 5.20)"), style: "margin-top:8px;" });
        const strip = el("div", { className: "stat-strip cols-2" });
        extraHost.appendChild(row);
        extraHost.appendChild(btnReset);
        extraHost.appendChild(strip);

        function render() {
          valEl.textContent = tVal.toFixed(2);
          const absT = Math.abs(tVal);
          const p = twoTailedPDf3(tVal);
          const pStr = p < 0.001 ? "< 0.001" : p.toFixed(4);
          const pctStr = (p * 100).toFixed(2) + "%";
          const isOurs = Math.abs(absT - 5.20) < 0.04;

          if (bodyEl) {
            bodyEl.innerHTML = t(
              "Now drop " + (isOurs ? "<strong>our 5 students’ t = 5.20</strong>" : "<strong>t = " + tVal.toFixed(2) + "</strong>") + " onto the t-distribution (df = 3). Because a surprising slope could tilt either positive (≥ +" + absT.toFixed(2) + ") or negative (≤ −" + absT.toFixed(2) + "), we shade <strong>both tails</strong>. That combined shaded area is the <span class='term-pill teal'>two-tailed p-value</span>: here <strong>p = " + pStr + "</strong> (" + pctStr + " chance under H₀). So the smaller the p-value, the rarer our result is under H₀.",
              "现在把" + (isOurs ? "<strong>我们 5 名同学的 t = 5.20</strong>" : "<strong>t = " + tVal.toFixed(2) + "</strong>") + "放回这条 t 分布 (df = 3) 上。因为意外的斜率既可能往正方向偏（≥ +" + absT.toFixed(2) + "），也可能往负方向偏（≤ −" + absT.toFixed(2) + "），所以我们把<strong>左右两端</strong>一起涂上阴影。两块阴影加起来的面积就是 <span class='term-pill teal'>双侧 p 值</span>：当前 <strong>p = " + pStr + "</strong>（在 H₀ 下概率仅 " + pctStr + "）。所以 p 值越小，说明在 H₀ 下看到这么极端的结果越罕见。"
            );
          }

          svg.innerHTML = "";
          const xMin = -6.8, xMax = 6.8, base = 148;
          const sx = (z) => 22 + ((z - xMin) / (xMax - xMin)) * 316;
          const sy = (d) => base - (d / 0.40) * 114;
          svg.appendChild(svgEl("line", { x1: 22, y1: base, x2: 338, y2: base, stroke: "#94A3B8" }));

          let dCurve = "";
          for (let i = 0; i <= 140; i++) {
            const z = xMin + (i / 140) * (xMax - xMin);
            dCurve += (i === 0 ? "M " : "L ") + sx(z).toFixed(1) + " " + sy(tPdfDf3(z)).toFixed(1) + " ";
          }
          const clampA = Math.min(6.6, absT);
          function tailPath(from, to) {
            let d = "M " + sx(from).toFixed(1) + " " + base + " ";
            for (let i = 0; i <= 36; i++) {
              const z = from + (i / 36) * (to - from);
              d += "L " + sx(z).toFixed(1) + " " + sy(tPdfDf3(z)).toFixed(1) + " ";
            }
            d += "L " + sx(to).toFixed(1) + " " + base + " Z";
            return d;
          }
          svg.appendChild(svgEl("path", { d: tailPath(xMin, -clampA), fill: "rgba(12,166,120,0.40)" }));
          svg.appendChild(svgEl("path", { d: tailPath(clampA, xMax), fill: "rgba(12,166,120,0.40)" }));
          svg.appendChild(svgEl("path", { d: dCurve, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.2 }));

          const tc = Math.max(xMin, Math.min(xMax, tVal));
          svg.appendChild(svgEl("line", { x1: sx(tc), y1: 24, x2: sx(tc), y2: base, stroke: "#E8590C", "stroke-width": 2.2, "stroke-dasharray": "4 3" }));
          const tag = svgEl("text", { x: sx(tc), y: 18, "text-anchor": "middle", fill: "#E8590C", "font-size": 10.5, "font-weight": 700 });
          tag.textContent = "t = " + tVal.toFixed(2);
          svg.appendChild(tag);

          [-6, -4, -2, 0, 2, 4, 6].forEach((tk) => {
            const tt = svgEl("text", { x: sx(tk), y: base + 14, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
            tt.textContent = String(tk);
            svg.appendChild(tt);
          });
          const cap = svgEl("text", { x: 180, y: 179, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
          cap.textContent = t("Shaded area in both tails = two-tailed p = " + pStr, "左右两块阴影面积之和 = 双侧 p 值 = " + pStr);
          svg.appendChild(cap);

          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [
            el("span", { className: "k", text: "t (df = 3)" }),
            el("span", { className: "v", text: tVal.toFixed(2) }),
          ]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [
            el("span", { className: "k", text: t("Two-tailed p-value", "双侧 p 值") }),
            el("span", { className: "v", text: pStr + " (" + pctStr + ")" }),
          ]));
        }

        input.addEventListener("input", () => { tVal = setStepState("w1_inf_s8_t", parseFloat(input.value)); render(); });
        btnReset.addEventListener("click", () => { tVal = setStepState("w1_inf_s8_t", 5.20); input.value = "5.20"; render(); });
        render();
      },
    },

    // ── STEP 13: Making the Decision — Compare p with α = 0.05 (+ Misconception) ──
    {
      badge: t("Step 9 · The α = 0.05 Decision Rule", "第 9 步 · 用 α = 0.05 做决策"),
      title: t("Compare p with α = 0.05 — and avoid the classic p-value trap", "拿 p 值跟 α = 0.05 比大小（附经典误区排雷）"),
      body: t("Loading...", "加载中..."),
      mount({ stageHost, extraHost, bodyEl }) {
        let caseId = getStepState("w1_inf_s9_case", "ours");
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 115" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group" });
        const bOurs = el("button", { className: "toggle-btn" + (caseId === "ours" ? " active" : ""), text: t("Our 5 students (p = 0.0138)", "我们的 5 人 (p = 0.0138)") });
        const bHigh = el("button", { className: "toggle-btn" + (caseId === "high" ? " active" : ""), text: t("Noisy sample (p = 0.1200)", "普通波动样本 (p = 0.1200)") });
        toggle.appendChild(bOurs); toggle.appendChild(bHigh);

        const trap = el("div", {
          className: "feedback-box bad",
          style: "margin-top:10px;",
          html: t(
            "<strong>Classic trap to avoid:</strong> <code>p = 0.0138</code> is <strong>NOT</strong> “a 1.38% probability that H₀ is true.” It is the probability of seeing data at least this extreme <em>if H₀ were true</em>.",
            "<strong>常见误区：</strong><code>p = 0.0138</code> <strong>绝不是</strong>“H₀ 为真的概率只有 1.38%”！它的准确含义是：<em>假如 H₀ 为真</em>，抽到至少这么极端数据的概率只有 1.38%。"
          ),
        });
        extraHost.appendChild(toggle);
        extraHost.appendChild(trap);

        function render() {
          const pVal = caseId === "ours" ? 0.0138 : 0.12;
          const sig = pVal < 0.05;
          if (bodyEl) {
            bodyEl.innerHTML = sig
              ? t(
                  "To turn a p-value into a clear yes/no call, we compare it against the standard cutoff <strong>α = 0.05</strong> (5%). For our 5 students, <strong>p = 0.0138 &lt; 0.05</strong>—too rare to blame on luck! So we <strong>reject H₀: β₁ = 0</strong> and conclude study hours have a statistically significant linear relationship with exam scores.",
                  "为了把 p 值变成明确的结论，我们拿它跟常用门槛 <strong>α = 0.05</strong>（5%）比大小。对我们的 5 名同学，<strong>p = 0.0138 &lt; 0.05</strong>——靠纯运气太难发生！所以我们<strong>拒绝 H₀: β₁ = 0</strong>，认为复习时长与分数存在统计显著的线性关系。"
                )
              : t(
                  "Now compare a noisier sample with <strong>p = 0.1200 ≥ 0.05</strong>: a 12% chance under H₀ is well within ordinary luck! So we <strong>fail to reject H₀</strong> (not enough evidence to rule out β₁ = 0).",
                  "换一个波动更大的样本：<strong>p = 0.1200 ≥ 0.05</strong>，在 H₀ 下有 12% 的概率碰巧出现，并不算稀奇！所以我们<strong>不拒绝 H₀</strong>（没有足够证据否定 β₁ = 0）。"
                );
          }

          svg.innerHTML = "";
          const sx = (v) => 30 + (Math.min(0.16, v) / 0.16) * 300;
          // Bar track
          svg.appendChild(svgEl("rect", { x: 30, y: 48, width: 300, height: 22, rx: 6, fill: "#F1EFEA" }));
          // Reject zone (0 to 0.05)
          svg.appendChild(svgEl("rect", { x: 30, y: 48, width: sx(0.05) - 30, height: 22, rx: 6, fill: "rgba(12,166,120,0.22)" }));
          // Alpha = 0.05 line
          svg.appendChild(svgEl("line", { x1: sx(0.05), y1: 30, x2: sx(0.05), y2: 80, stroke: "#0CA678", "stroke-width": 2.2, "stroke-dasharray": "4 3" }));
          const aLbl = svgEl("text", { x: sx(0.05), y: 22, "text-anchor": "middle", fill: "#0CA678", "font-size": 10.5, "font-weight": 700 });
          aLbl.textContent = "α = 0.05";
          svg.appendChild(aLbl);
          // Current p marker
          const col = sig ? "#0CA678" : "#E8590C";
          svg.appendChild(svgEl("circle", { cx: sx(pVal), cy: 59, r: 7, fill: col, stroke: "#FFF", "stroke-width": 2 }));
          const pLbl = svgEl("text", { x: sx(pVal), y: 98, "text-anchor": "middle", fill: col, "font-size": 11, "font-weight": 700 });
          pLbl.textContent = "p = " + pVal.toFixed(4) + " → " + (sig ? t("Reject H₀", "拒绝 H₀") : t("Fail to reject H₀", "不拒绝 H₀"));
          svg.appendChild(pLbl);
        }

        bOurs.addEventListener("click", () => { caseId = setStepState("w1_inf_s9_case", "ours"); bOurs.classList.add("active"); bHigh.classList.remove("active"); render(); });
        bHigh.addEventListener("click", () => { caseId = setStepState("w1_inf_s9_case", "high"); bHigh.classList.add("active"); bOurs.classList.remove("active"); render(); });
        render();
      },
    },

    // ── STEP 14: Another Way to Decide — Critical Value ±3.182 (Bridges into 95% CI!) ──
    {
      badge: t("Step 10 · Critical Value (±3.182)", "第 10 步 · 另一种判法：临界值 ±3.182"),
      title: t("Another way to decide: compare |t| with ±3.182 (same verdict!)", "另一种等价判法：直接拿 |t| 和 ±3.182 比（结论完全相同）"),
      body: t(
        "In Step 9 we compared <strong>areas</strong> (<code>p &lt; 0.05</code>). You can also compare <strong>t values directly</strong>: on the df = 3 curve, the exact cutoffs that leave <strong>2.5% in each tail</strong> (5% total = α) are <span class='term-pill'>±t_crit = ±3.182</span>. Because our <strong>t = 5.20 &gt; 3.182</strong>, it lands well inside the rejection zone—giving the exact same verdict: <strong>reject H₀</strong>! And we’ll reuse <code>t_crit = 3.182</code> on the very next page to build our 95% confidence interval.",
        "第 9 步我们比的是<strong>面积</strong>（<code>p &lt; 0.05</code>）。其实也可以直接比 <strong>t 值</strong>：在 df = 3 的 t 分布上，左右各切出 <strong>2.5% 尾巴</strong>（合起来刚好 5% = α）的临界线正好在 <span class='term-pill'>±t_crit = ±3.182</span>。因为我们的 <strong>t = 5.20 &gt; 3.182</strong>，稳稳落进拒绝域，结论一模一样：<strong>拒绝 H₀</strong>！而且下一页我们立刻会用 <code>t_crit = 3.182</code> 来搭建 95% 置信区间！"
      ),
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 185" });
        stageHost.appendChild(svg);

        const xMin = -6.8, xMax = 6.8, base = 146;
        const sx = (z) => 22 + ((z - xMin) / (xMax - xMin)) * 316;
        const sy = (d) => base - (d / 0.40) * 112;
        svg.appendChild(svgEl("line", { x1: 22, y1: base, x2: 338, y2: base, stroke: "#94A3B8" }));

        let dCurve = "";
        for (let i = 0; i <= 140; i++) {
          const z = xMin + (i / 140) * (xMax - xMin);
          dCurve += (i === 0 ? "M " : "L ") + sx(z).toFixed(1) + " " + sy(tPdfDf3(z)).toFixed(1) + " ";
        }
        function tailPath(from, to) {
          let d = "M " + sx(from).toFixed(1) + " " + base + " ";
          for (let i = 0; i <= 32; i++) {
            const z = from + (i / 32) * (to - from);
            d += "L " + sx(z).toFixed(1) + " " + sy(tPdfDf3(z)).toFixed(1) + " ";
          }
          d += "L " + sx(to).toFixed(1) + " " + base + " Z";
          return d;
        }
        svg.appendChild(svgEl("path", { d: tailPath(xMin, -TCRIT_95_DF3), fill: "rgba(224,49,49,0.22)" }));
        svg.appendChild(svgEl("path", { d: tailPath(TCRIT_95_DF3, xMax), fill: "rgba(224,49,49,0.22)" }));
        svg.appendChild(svgEl("path", { d: dCurve, fill: "none", stroke: "#3B5BDB", "stroke-width": 2.2 }));

        [-TCRIT_95_DF3, TCRIT_95_DF3].forEach((c) => {
          svg.appendChild(svgEl("line", { x1: sx(c), y1: 30, x2: sx(c), y2: base, stroke: "#E03131", "stroke-width": 1.8, "stroke-dasharray": "4 3" }));
          const cl = svgEl("text", { x: sx(c), y: 24, "text-anchor": "middle", fill: "#E03131", "font-size": 10, "font-weight": 700 });
          cl.textContent = (c > 0 ? "+" : "−") + "3.182";
          svg.appendChild(cl);
        });
        // Our t = 5.20 marker
        svg.appendChild(svgEl("line", { x1: sx(T_FIVE), y1: 42, x2: sx(T_FIVE), y2: base, stroke: "#0CA678", "stroke-width": 2.4 }));
        svg.appendChild(svgEl("circle", { cx: sx(T_FIVE), cy: base, r: 5, fill: "#0CA678" }));
        const tl = svgEl("text", { x: sx(T_FIVE), y: 38, "text-anchor": "middle", fill: "#0CA678", "font-size": 10.5, "font-weight": 700 });
        tl.textContent = "t = 5.20";
        svg.appendChild(tl);

        const mid = svgEl("text", { x: sx(0), y: 122, "text-anchor": "middle", fill: "#3B5BDB", "font-size": 10.5, "font-weight": 700 });
        mid.textContent = t("Middle 95%", "中间 95%");
        svg.appendChild(mid);
        const cap = svgEl("text", { x: 180, y: 176, "text-anchor": "middle", fill: "#5F6660", "font-size": 9.5 });
        cap.textContent = t("Red tails = 2.5% each (α = 0.05 total) · Our t = 5.20 > 3.182 → Reject H₀", "红色两尾各 2.5%（共 α = 0.05）· 我们的 t = 5.20 > 3.182 → 拒绝 H₀");
        svg.appendChild(cap);

        extraHost.innerHTML = "<div class='calc-table-wrap'><table class='calc-table'><thead><tr>"
          + "<th>" + t("Method", "判断方法") + "</th><th>" + t("Rule (α = 0.05)", "门槛 (α = 0.05)") + "</th><th>" + t("Our 5 students", "我们的 5 人") + "</th></tr></thead><tbody>"
          + "<tr><td>" + t("p-value", "p 值法") + "</td><td>p &lt; 0.05</td><td>0.0138 &lt; 0.05 ✓</td></tr>"
          + "<tr><td>" + t("Critical t", "临界值法") + "</td><td>|t| &gt; 3.182</td><td>5.20 &gt; 3.182 ✓</td></tr>"
          + "</tbody></table></div>";
      },
    },
    // ── STEP 7: 95% Confidence Interval, Golden Rule & Precision ──
    {
      badge: t("Step 11 · 95% Confidence Interval", "第 11 步 · 95% 置信区间与精度"),
      title: t("Not just “not zero”: our 95% CI is [2.33, 9.67]", "不只看“是不是 0”：我们的 95% CI 是 [2.33, 9.67]"),
      body: t(
        "Rejecting H₀ tells us β₁ is probably not 0, but a p-value alone doesn’t say <em>how large</em> the effect might be. A <strong>95% Confidence Interval</strong> gives a plausible range: <span class='term-pill teal'>β̂₁ ± t_crit(df=3) × SE</span>. For df = 3, <code>t_crit = 3.182</code>, so <strong>6 ± 3.182 × 1.1547 = [2.33, 9.67]</strong>. <strong>Golden rule:</strong> 0 is outside the 95% CI ⇔ two-tailed p &lt; 0.05! A <strong>narrower CI</strong> means higher precision (smaller SE), and raising confidence to 99% (<code>t_crit = 5.841</code>) widens it to <strong>[−0.74, 12.74]</strong>—which contains 0 (matching p = 0.014 &gt; 0.01). So a CI tells you more than a p-value alone. <strong>Careful:</strong> this means a CI is more <em>informative</em>, because it also shows the size and precision of the estimate. It does <strong>not</strong> mean that a CI gives <em>stronger</em> inferences than a p-value: both are built from the same estimate and SE, and a 95% CI and a two-tailed test at α = 0.05 always give the same yes/no decision about H₀.",
        "拒绝 H₀ 只说明 β₁ 很可能不是 0，但单看 p 值并不知道效应大概有多大。<strong>95% 置信区间 (CI)</strong> 给出合理范围：<span class='term-pill teal'>β̂₁ ± t_crit(df=3) × SE</span>。对 df = 3，临界值 <code>t_crit = 3.182</code>，所以 <strong>6 ± 3.182 × 1.1547 = [2.33, 9.67]</strong>。<strong>黄金等价：</strong>0 落在 95% CI 外 ⇔ 双侧 p &lt; 0.05！<strong>CI 越窄代表精度越高（SE 越小）</strong>；若把置信度提高到 99%（<code>t_crit = 5.841</code>），区间会变宽成 <strong>[−0.74, 12.74]</strong>，刚好包住 0（对应 p = 0.014 &gt; 0.01）。所以 CI 提供的信息比单看 p 值更丰富。<strong>注意：</strong>这是说 CI 提供的信息<em>更丰富</em>，因为它还显示了估计值的大小和精度。这<strong>并不</strong>意味着 CI 能做出比 p 值<em>更强</em>的推断：两者都由同一个估计值和 SE 得出，95% CI 与 α = 0.05 的双侧检验对 H₀ 总是给出相同的是/否结论。"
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
      badge: t("Step 12 · When SE Goes Wrong", "第 12 步 · SE 算错的连锁反应"),
      title: t("If SE is inaccurate, which numbers break downstream?", "如果标准误 SE 算不准，后面哪些指标会跟着全错？"),
      body: t(
        "Look back at Steps 6–11: <strong>t</strong>, <strong>p</strong>, and the <strong>95% CI</strong> all rely directly on <strong>SE(β̂₁)</strong>. Later (in Chapter 6) you’ll see that broken regression assumptions—like uneven error spread or non-independent data—make the ordinary SE formula inaccurate. When SE is wrong, <strong>t, p, and the CI all become wrong</strong>, whereas the OLS slope point estimate <strong>β̂₁ = 6 does not use SE at all and stays unaffected</strong>! So getting SE right is essential for valid inference.",
        "回头看第 6–11 步：<strong>t 值</strong>、<strong>p 值</strong>和 <strong>95% CI</strong> 全都直接用到了 <strong>SE(β̂₁)</strong>。后面第 6 章你会见到，一旦违背某些回归假设（比如异方差或观测不独立），普通 SE 就会算不准。此时 <strong>t 值、p 值和 CI 会连环出错</strong>，而 OLS 斜率点估计 <strong>β̂₁ = 6 压根不用 SE，完全不受影响</strong>！所以 SE 准不准，直接决定整个统计推断靠不靠谱。"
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
      badge: t("Step 13 · Real R Output", "第 13 步 · 读懂真实 R 输出"),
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
      badge: t("Step 14 · Quick Check (1 / 2)", "第 14 步 · 过关小测 (1 / 2)"),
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
              "Check Step 6: subtract the hypothesized value β₁,₀ = 2 first, then divide by the SE ruler: (6 − 2) / 1.1547 ≈ 3.46!",
              "回头看第 6 步：先减去假设值 β₁,₀ = 2，再除以 SE 这把尺子：(6 − 2) / 1.1547 ≈ 3.46！"
            ),
            onPass: unlock,
          })
        );
      },
    },

    // ── STEP 11: Quick Check 2 / 2 — p-value decision, 95% CI & SE inaccuracy ──
    {
      badge: t("Step 15 · Quick Check (2 / 2)", "第 15 步 · 过关小测 (2 / 2)"),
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
