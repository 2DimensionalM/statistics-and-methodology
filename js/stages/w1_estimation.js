// Stage 1.2: OLS, Centering, Step-by-Step Worked R² Tables, 5-Frame Motivation-First MSE/RSE Chain & R² Traps
import { el, svgEl, makePlot, computeOLS, ssResForLine, createStepPlayer, createQuizBlock } from "../engine.js";

// Exact same 5-student worked dataset as 1.1: meanX=3, meanY=58, OLS: yhat = 40 + 6X
// SS_tot = 400, SS_res = 40, SS_reg = 360, R² = 0.90 (90%), MSE = 40/5 = 8.0, RSE = sqrt(40/3) = 3.65
const PTS = [
  { id: 1, x: 1, y: 48 },
  { id: 2, x: 2, y: 48 },
  { id: 3, x: 3, y: 58 },
  { id: 4, x: 4, y: 68 },
  { id: 5, x: 5, y: 68 },
];
const OLS = computeOLS(PTS);

// Matching Low-R² 5-student dataset: SAME meanX=3, SAME meanY=58, SAME SS_tot=400!
// OLS: yhat = 52 + 2X, SS_reg = 40, SS_res = 360, R² = 0.10 (10%)
const LOW_PTS = [
  { id: 1, x: 1, y: 60 },
  { id: 2, x: 2, y: 44 },
  { id: 3, x: 3, y: 58 },
  { id: 4, x: 4, y: 72 },
  { id: 5, x: 5, y: 56 },
];
const LOW_OLS = computeOLS(LOW_PTS);

const CURVE_PTS = [
  { x: 1, y: 12 }, { x: 2, y: 29 }, { x: 3, y: 42 }, { x: 4, y: 51 },
  { x: 5, y: 57 }, { x: 6, y: 60 }, { x: 7, y: 61 }, { x: 8, y: 61.5 },
];
const CURVE_OLS = computeOLS(CURVE_PTS);

function makeCalcTable(headers, rows, footerHtml) {
  const tbl = el("table", { style: "width:100%;border-collapse:collapse;font-size:12px;margin-top:8px;" });
  const thead = el("thead");
  const hr = el("tr", { style: "border-bottom:1.5px solid var(--border);color:var(--text-subtle);" });
  headers.forEach((h) => hr.appendChild(el("th", { style: "padding:4px 3px;text-align:center;", text: h })));
  thead.appendChild(hr);
  tbl.appendChild(thead);
  const tbody = el("tbody");
  rows.forEach((r) => {
    const tr = el("tr", { style: "border-bottom:1px solid #F1EFEA;" });
    r.forEach((cell) => tr.appendChild(el("td", { style: "padding:4px 3px;text-align:center;", html: String(cell) })));
    tbody.appendChild(tr);
  });
  if (footerHtml) {
    const fr = el("tr", { style: "background:#F7F6F2;font-weight:700;" });
    fr.appendChild(el("td", { colspan: String(headers.length), style: "padding:6px 4px;text-align:center;", html: footerHtml }));
    tbody.appendChild(fr);
  }
  tbl.appendChild(tbody);
  return tbl;
}

export function mountW1Estimation(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · 为什么平方",
      title: "为什么不直接把残差加起来找最小？",
      body:
        "继续用 1.1 的这 5 位同学！看下面每人的残差 <code>eᵢ = [+2, −4, 0, +4, −2]</code>：直接相加 <span class='term-pill'>Σeᵢ = 0</span>（正负抵消了！）。所以必须先平方再加，算出 <span class='term-pill coral'>Σeᵢ² = 40</span>。",
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
        layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(40), x2: sx(6), y2: sy(76), stroke: "#3B5BDB", "stroke-width": 2.4 }));
        PTS.forEach((p) => {
          const yh = 40 + 6 * p.x, e = p.y - yh;
          layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(yh), x2: sx(p.x), y2: sy(p.y), stroke: e >= 0 ? "#0CA678" : "#E03131", "stroke-width": 2.6 }));
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" }));
        });
        stageHost.appendChild(svg);
        const rows = PTS.map((p) => { const yh = 40 + 6 * p.x, e = p.y - yh; return ["#" + p.id, p.y, yh, (e >= 0 ? "+" : "") + e, "<strong>" + (e * e) + "</strong>"]; });
        extraHost.appendChild(makeCalcTable(["同学", "Y", "ŷ", "e = Y−ŷ", "e²"], rows, "直接加 Σeᵢ = (+2−4+0+4−2) = <strong>0</strong> &nbsp;|&nbsp; 平方和 Σeᵢ² = 4+16+0+16+4 = <strong style='color:#E8590C;'>40</strong>"));
      },
    },
    {
      badge: "第 2 步 · 动手玩 OLS",
      title: "把橙色残差方块压到最小 (40)，就是 OLS！",
      body:
        "每个点到直线的残差平方 <code>eᵢ²</code> 就是一个正方形面积。<span class='term-pill'>OLS (Ordinary Least Squares)</span> 就是找让总面积 <code>Σeᵢ²</code> 最小的直线——试试调到 <strong>b₀ = 40, b₁ = 6</strong>！",
      mount({ stageHost, extraHost }) {
        let b0 = 48, b1 = 3.0;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const strip = el("div", { className: "stat-strip cols-2" });
        const v0 = el("span", { className: "slider-val" });
        const v1 = el("span", { className: "slider-val" });
        const r0 = el("input", { type: "range", min: "25", max: "55", step: "1", value: String(b0) });
        const r1 = el("input", { type: "range", min: "0", max: "10", step: "0.5", value: String(b1) });
        extraHost.appendChild(strip);
        extraHost.appendChild(el("div", { className: "controls-box" }, [
          el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "截距 b₀" }), v0]), r0]),
          el("div", { className: "slider-row" }, [el("div", { className: "slider-label" }, [el("span", { text: "斜率 b₁" }), v1]), r1]),
        ]));
        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
          PTS.forEach((p) => {
            const yh = b0 + b1 * p.x, px = sx(p.x), py = sy(p.y), pyh = sy(yh), side = Math.abs(py - pyh);
            layer.appendChild(svgEl("rect", { x: px, y: Math.min(py, pyh), width: Math.min(side, 50), height: side, fill: "rgba(232,89,12,0.22)", stroke: "#E8590C", "stroke-width": 1.2 }));
          });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(b0), x2: sx(6), y2: sy(b0 + b1 * 6), stroke: "#3B5BDB", "stroke-width": 2.6 }));
          PTS.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" })));
          const ss = ssResForLine(PTS, b0, b1);
          const isOpt = Math.abs(ss - 40) < 0.5;
          v0.textContent = b0.toFixed(0); v1.textContent = b1.toFixed(1);
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill " + (isOpt ? "good" : "warn") }, [el("span", { className: "k", text: "当前 Σeᵢ²" }), el("span", { className: "v", text: ss.toFixed(1) })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "OLS 最小值" }), el("span", { className: "v", text: "40.0" })]));
        }
        r0.oninput = (e) => { b0 = +e.target.value; draw(); };
        r1.oninput = (e) => { b1 = +e.target.value; draw(); };
        draw();
      },
    },
    {
      badge: "第 3 步 · 中心化",
      badgeTone: "teal",
      title: "中心化 (Centering)：把 0 移到平均复习时间 X̄ = 3",
      body:
        "5 位同学的平均复习时间是 <code>X̄ = (1+2+3+4+5)/5 = 3 小时</code>。做 <span class='term-pill teal'>X_c = X − 3</span> 后，点击切换看：<strong>截距从 40 变成 58（正好是均值 Ȳ！）</strong>，而斜率 <code>b₁ = 6</code> 和 <code>Σeᵢ² = 40</code> 纹丝不动！",
      mount({ stageHost, extraHost }) {
        let centered = false;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const strip = el("div", { className: "stat-strip cols-2" });
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bRaw = el("button", { className: "toggle-btn active", text: "原始 X (1~5)" });
        const bCen = el("button", { className: "toggle-btn", text: "中心化 X_c = X − 3" });
        toggle.appendChild(bRaw); toggle.appendChild(bCen);
        extraHost.appendChild(strip); extraHost.appendChild(toggle);
        function draw() {
          const dom = centered ? [-3, 3] : [0, 6];
          const b0 = centered ? 58 : 40;
          const { sx, sy, layer } = makePlot(svg, { xDomain: dom, yDomain: [35, 80], xLabel: centered ? "中心化复习时长 X_c = X − 3" : "原始复习时长 X", yLabel: "考试成绩 (Y)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(35), x2: sx(0), y2: sy(80), stroke: "#E8590C", "stroke-width": 1.6, "stroke-dasharray": "4 3" }));
          layer.appendChild(svgEl("line", { x1: sx(dom[0]), y1: sy(b0 + 6 * dom[0]), x2: sx(dom[1]), y2: sy(b0 + 6 * dom[1]), stroke: "#3B5BDB", "stroke-width": 2.6 }));
          PTS.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(centered ? p.x - 3 : p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" })));
          layer.appendChild(svgEl("circle", { cx: sx(0), cy: sy(b0), r: 6.5, fill: "#E8590C", stroke: "#fff", "stroke-width": 1.5 }));
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "截距 b₀" }), el("span", { className: "v", text: centered ? "58 (平均复习者)" : "40 (0小时外推)" })]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [el("span", { className: "k", text: "斜率 b₁ & Σeᵢ²" }), el("span", { className: "v", text: "b₁=6, Σeᵢ²=40 不变" })]));
        }
        bRaw.onclick = () => { centered = false; bRaw.classList.add("active"); bCen.classList.remove("active"); draw(); };
        bCen.onclick = () => { centered = true; bCen.classList.add("active"); bRaw.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: "第 4 步 · 算总波动 SS_tot",
      title: "完全不用 X 只猜平均分 Ȳ = 58，总误差平方和是多少？",
      body:
        "5 位同学的平均分 <code>Ȳ = (48+48+58+68+68)/5 = 58</code>（灰虚线）。点下面按钮，逐位把每人离 58 分的差距平方累加起来，就得到 <span class='term-pill'>SS_tot = 400</span>！",
      mount({ stageHost, extraHost }) {
        let shown = 5;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const tblHost = el("div");
        const btn = el("button", { className: "btn btn-ghost", style: "margin-top:8px;width:100%;", text: "▶ 逐位动画演示累加到 400" });
        extraHost.appendChild(tblHost);
        extraHost.appendChild(btn);
        function draw() {
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(58), x2: sx(6), y2: sy(58), stroke: "#8C928C", "stroke-width": 2, "stroke-dasharray": "5 4" }));
          PTS.forEach((p, i) => {
            if (i < shown) layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(58), x2: sx(p.x), y2: sy(p.y), stroke: "#E8590C", "stroke-width": 3 }));
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: i < shown ? "#1F2421" : "#BDB9AE" }));
          });
          let sum = 0;
          const rows = PTS.slice(0, shown).map((p) => { const d = p.y - 58; sum += d * d; return ["#" + p.id, p.y, 58, (d >= 0 ? "+" : "") + d, "<strong>" + (d * d) + "</strong>"]; });
          tblHost.innerHTML = "";
          tblHost.appendChild(makeCalcTable(["同学", "Y", "Ȳ", "Y − Ȳ", "(Y−Ȳ)²"], rows, "累计 SS_tot = Σ(Yᵢ − Ȳ)² = <strong style='color:#E8590C;'>" + sum + "</strong>" + (shown === 5 ? " （总波动！）" : " ...")));
        }
        btn.onclick = () => {
          shown = 1; draw();
          let k = 1;
          const timer = setInterval(() => { k++; shown = k; draw(); if (k >= 5) clearInterval(timer); }, 420);
        };
        draw();
      },
    },
    {
      badge: "第 5 步 · 算剩余误差 SS_res",
      badgeTone: "coral",
      title: "画上回归线 ŷ = 40 + 6X 后，还剩多少误差平方和？",
      body:
        "现在用回归线 <code>ŷ = 40 + 6X</code> 预测每人成绩。点到直线的短红线就是残差 <code>eᵢ = Yᵢ − ŷᵢ</code>，把 5 个残差平方加起来，就是 <span class='term-pill coral'>SS_res = 40</span>！",
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
        layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(40), x2: sx(6), y2: sy(76), stroke: "#3B5BDB", "stroke-width": 2.6 }));
        PTS.forEach((p) => {
          const yh = 40 + 6 * p.x;
          layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(yh), x2: sx(p.x), y2: sy(p.y), stroke: "#E03131", "stroke-width": 3.2 }));
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" }));
        });
        stageHost.appendChild(svg);
        const rows = PTS.map((p) => { const yh = 40 + 6 * p.x, e = p.y - yh; return ["#" + p.id, p.y, yh, (e >= 0 ? "+" : "") + e, "<strong>" + (e * e) + "</strong>"]; });
        extraHost.appendChild(makeCalcTable(["同学", "Y", "ŷ = 40+6X", "残差 e", "e²"], rows, "SS_res = Σeᵢ² = 4 + 16 + 0 + 16 + 4 = <strong style='color:#E03131;'>40</strong>"));
      },
    },
    {
      badge: "第 6 步 · 算解释部分 SS_reg",
      badgeTone: "teal",
      title: "总波动 400 − 剩余 40 = 直线解释掉的 SS_reg = 360！",
      body:
        "做减法立刻看出直线帮我们消掉了 <span class='term-pill teal'>SS_reg = 400 − 40 = 360</span>！下表还顺手验证了定义公式 <code>Σ(ŷᵢ − Ȳ)² = 144+36+0+36+144 = 360</code>，分毫不差：",
      formula: "SS_tot (400) = SS_reg (360) + SS_res (40)",
      mount({ stageHost, extraHost }) {
        stageHost.innerHTML = '<div style="height:28px;border-radius:8px;overflow:hidden;display:flex;font-size:12px;font-weight:700;color:#fff;"><div style="width:90%;background:#0CA678;display:flex;align-items:center;justify-content:center;">SS_reg = 360 (90%)</div><div style="width:10%;background:#E03131;display:flex;align-items:center;justify-content:center;">40</div></div><div class="stat-strip" style="margin-top:8px;"><div class="stat-pill"><span class="k">总波动 SS_tot</span><span class="v">400</span></div><div class="stat-pill good"><span class="k">已解释 SS_reg</span><span class="v">360</span></div><div class="stat-pill warn"><span class="k">未解释 SS_res</span><span class="v">40</span></div></div>';
        const rows = PTS.map((p) => { const yh = 40 + 6 * p.x, g = yh - 58; return ["#" + p.id, yh, 58, (g >= 0 ? "+" : "") + g, "<strong>" + (g * g) + "</strong>"]; });
        extraHost.appendChild(makeCalcTable(["同学", "ŷ", "Ȳ", "ŷ − Ȳ", "(ŷ−Ȳ)²"], rows, "验证 Σ(ŷᵢ − Ȳ)² = 144+36+0+36+144 = <strong style='color:#0CA678;'>360</strong>"));
      },
    },
    {
      badge: "第 7 步 · 认识 R²",
      badgeTone: "teal",
      title: "R² 的大白话：直线帮我们解释掉了「百分之几」？",
      body:
        "直接用刚才算出的数字相除：<span class='term-pill teal'>R² = SS_reg / SS_tot = 360 / 400 = 0.90 (90%)</span>！切换下面两组 5 人数据（两者 Ȳ = 58、SS_tot = 400 完全相同），对比高 R² (90%) 与低 R² (10%)：",
      mount({ stageHost, extraHost }) {
        let high = true;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const toggle = el("div", { className: "toggle-group", style: "margin-top:6px;" });
        const bH = el("button", { className: "toggle-btn active", text: "高 R² (360/400 = 90%)" });
        const bL = el("button", { className: "toggle-btn", text: "低 R² (40/400 = 10%)" });
        toggle.appendChild(bH); toggle.appendChild(bL);
        const tblHost = el("div");
        extraHost.appendChild(toggle); extraHost.appendChild(tblHost);
        function draw() {
          const pts = high ? PTS : LOW_PTS;
          const o = high ? OLS : LOW_OLS;
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(58), x2: sx(6), y2: sy(58), stroke: "#8C928C", "stroke-dasharray": "4 3" }));
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(o.b0), x2: sx(6), y2: sy(o.b0 + o.b1 * 6), stroke: "#3B5BDB", "stroke-width": 2.6 }));
          pts.forEach((p) => {
            const yh = o.b0 + o.b1 * p.x;
            layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(yh), x2: sx(p.x), y2: sy(p.y), stroke: "#E03131", "stroke-width": 2 }));
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" }));
          });
          const rows = pts.map((p) => { const yh = Math.round(o.b0 + o.b1 * p.x), e = p.y - yh; return ["#" + p.id, p.y, yh, (e >= 0 ? "+" : "") + e, e * e]; });
          tblHost.innerHTML = "";
          tblHost.appendChild(makeCalcTable(["同学", "Y", "ŷ", "e", "e²"], rows, "SS_tot = 400 &nbsp;|&nbsp; SS_res = " + Math.round(o.ssres) + " &nbsp;|&nbsp; R² = " + Math.round(o.ssreg) + "/400 = <strong style='color:#0CA678;'>" + Math.round(o.r2 * 100) + "%</strong>"));
        }
        bH.onclick = () => { high = true; bH.classList.add("active"); bL.classList.remove("active"); draw(); };
        bL.onclick = () => { high = false; bL.classList.add("active"); bH.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: "第 8 步 · 为什么 R² 还不够",
      badgeTone: "coral",
      title: "只有百分比 R² = 90%，你能回答「大概错几分」吗？",
      body:
        "看下面两个模型：<strong>两者 R² 都是 90%</strong>，但一个预测考试分数（平均偏 3 分），另一个预测房价（平均偏 30 万欧元）！因为 R² 是无单位百分比，我们还需要一个<strong>带原始单位的「典型误差大小」</strong>。",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill highlight"><span class="k">模型 A · 预测成绩</span><span class="v">R² = 90% · 偏 ~3 分</span></div><div class="stat-pill warn"><span class="k">模型 B · 预测房价</span><span class="v">R² = 90% · 偏 ~30 万€</span></div></div>';
      },
    },
    {
      badge: "第 9 步 · 均方误差 MSE",
      title: "第一步想法：把 5 人的平方误差求平均 → MSE",
      body:
        "刚才第 5 步算出 5 位同学的残差平方和 <code>SS_res = 40</code>。最自然的想法是除以人数 <code>n = 5</code>，算出每人平均平方误差：<span class='term-pill'>MSE = SS_res / n = 40 / 5 = 8.0</span>。<br/>但有个尴尬问题：它的单位是<strong>「平方分 (分²)」</strong>——没人会说「我预测错了 8 平方分」！",
      formula: "MSE = SS_res / n = 40 / 5 = 8.0 （单位：分²）",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill"><span class="k">总平方误差 SS_res</span><span class="v">40 分² (5 人)</span></div><div class="stat-pill warn"><span class="k">均方误差 MSE = 40/5</span><span class="v">8.0 分² (单位别扭!)</span></div></div>';
      },
    },
    {
      badge: "第 10 步 · 开平方回到原始单位",
      badgeTone: "teal",
      title: "给 8.0 分² 开平方根，终于变回「几分」！",
      body:
        "把 <code>MSE = 8.0 分²</code> 开平方根，单位立刻从「分²」变回<strong>「分」</strong>：<code>√8.0 ≈ 2.83 分</code>！<br/>大白话就是：在这 5 位同学身上，我们的回归直线平均大概偏了 <strong>2.83 分</strong>。不过，统计学上还有最后一步精修……",
      formula: "√MSE = √8.0 ≈ 2.83 分 （回到 Y 的原始单位！）",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill"><span class="k">平方单位 MSE</span><span class="v">8.0 分²</span></div><div class="stat-pill good"><span class="k">开根号 √MSE</span><span class="v">≈ 2.83 分</span></div></div>';
      },
    },
    {
      badge: "第 11 步 · 为什么除以 n−2 (RSE)",
      badgeTone: "coral",
      title: "为什么正式报告除以 n − 2 而不是 n？认识 RSE！",
      body:
        "想想只有 <strong>2 个点</strong>时（看图）：一条直线能 100% 穿过它们，残差永远是 0——因为我们用数据估了 <strong>2 个参数 (截距 b₀ 和斜率 b₁)</strong>，花掉了 2 份信息！<br/>所以 5 位同学只剩 <span class='term-pill'>df = n − 2 = 3</span> 份自由度来诚实衡量误差 → <span class='term-pill coral'>RSE = √(40 / 3) ≈ 3.65 分</span>（比 √MSE = 2.83 更诚实不乐观）。",
      formula: "RSE = √(SS_res / (n − 2)) = √(40 / 3) ≈ 3.65 分",
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 115" });
        svg.appendChild(svgEl("line", { x1: 30, y1: 88, x2: 330, y2: 26, stroke: "#3B5BDB", "stroke-width": 2.4 }));
        svg.appendChild(svgEl("circle", { cx: 95, cy: 74.5, r: 6.5, fill: "#E03131" }));
        svg.appendChild(svgEl("circle", { cx: 265, cy: 39.5, r: 6.5, fill: "#E03131" }));
        const lb = svgEl("text", { x: 180, y: 105, "text-anchor": "middle", fill: "#5F6660", "font-size": 11 });
        lb.textContent = "只有 n = 2 个点时直线必完美穿过，残差恒为 0 → 没剩自由度估误差 (df = 2−2 = 0)";
        svg.appendChild(lb);
        stageHost.appendChild(svg);
        extraHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill"><span class="k">√MSE = √(40/5)</span><span class="v">2.83 分 (偏乐观)</span></div><div class="stat-pill highlight"><span class="k">RSE = √(40/3)</span><span class="v">3.65 分 (诚实无偏)</span></div></div>';
      },
    },
    {
      badge: "第 12 步 · 预告 R 输出",
      badgeTone: "teal",
      title: "考场 R 输出表里，RSE 和 R² 长这样！",
      body:
        "下面就是把我们这 <strong>5 位同学</strong>喂给 R 跑 <code>summary(lm(Y ~ X))</code> 时最底部的两行——你会发现每个数字都和你刚才手算的一模一样！（下一关 1.3 我们会在真实 93 辆车数据上读完整 R 表。）",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="r-output" style="font-size:12px;"><div>Residual standard error: <strong style="color:#63E6BE;">3.651</strong> on <strong style="color:#63E6BE;">3</strong> degrees of freedom</div><div>Multiple R-squared: <strong style="color:#63E6BE;">0.9000</strong></div></div>';
      },
    },
    {
      badge: "第 13 步 · R² 陷阱一",
      badgeTone: "coral",
      title: "高 R² 陷阱一：R² 再高，也不能证明因果！",
      body:
        "假设某虚构研究用 R 拿「冰淇淋销量 (X)」预测「溺水人数 (Y)」，算出 <code>R² = 0.85</code> 非常高！难道是吃冰淇淋害人溺水？背后藏着第三个变量<strong>「夏天高温」</strong>同时推高了两者。<strong>高 R² ≠ 因果！</strong>",
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 155" });
        svg.appendChild(svgEl("rect", { x: 115, y: 12, width: 130, height: 34, rx: 10, fill: "#FFF4E6", stroke: "#E8590C", "stroke-width": 1.8 }));
        const tTop = svgEl("text", { x: 180, y: 34, "text-anchor": "middle", fill: "#C94A08", "font-size": 12.5, "font-weight": 700 }); tTop.textContent = "☀️ 夏天高温 (混淆)"; svg.appendChild(tTop);
        svg.appendChild(svgEl("rect", { x: 18, y: 104, width: 120, height: 36, rx: 10, fill: "#EEF2FF", stroke: "#3B5BDB", "stroke-width": 1.6 }));
        const tL = svgEl("text", { x: 78, y: 126, "text-anchor": "middle", fill: "#2B44B5", "font-size": 12, "font-weight": 700 }); tL.textContent = "🍦 冰淇淋销量 X"; svg.appendChild(tL);
        svg.appendChild(svgEl("rect", { x: 222, y: 104, width: 120, height: 36, rx: 10, fill: "#FFF5F5", stroke: "#E03131", "stroke-width": 1.6 }));
        const tR = svgEl("text", { x: 282, y: 126, "text-anchor": "middle", fill: "#C92A2A", "font-size": 12, "font-weight": 700 }); tR.textContent = "🌊 溺水人数 Y"; svg.appendChild(tR);
        svg.appendChild(svgEl("line", { x1: 150, y1: 46, x2: 88, y2: 100, stroke: "#E8590C", "stroke-width": 2.2 }));
        svg.appendChild(svgEl("line", { x1: 210, y1: 46, x2: 272, y2: 100, stroke: "#E8590C", "stroke-width": 2.2 }));
        svg.appendChild(svgEl("line", { x1: 142, y1: 122, x2: 218, y2: 122, stroke: "#8C928C", "stroke-width": 1.8, "stroke-dasharray": "4 3" }));
        const tX = svgEl("text", { x: 180, y: 116, "text-anchor": "middle", fill: "#E03131", "font-size": 11, "font-weight": 700 }); tX.textContent = "✗ 并非因果"; svg.appendChild(tX);
        stageHost.appendChild(svg);
      },
    },
    {
      badge: "第 14 步 · R² 陷阱二",
      badgeTone: "coral",
      title: "高 R² 陷阱二：R² 很高，也不代表关系真的是直线！",
      body:
        "看下面这组明显<strong>弯曲的弧线数据</strong>：强行套上一条蓝色直线，代码实时算出的 <strong>R² 居然高达 " + CURVE_OLS.r2.toFixed(2) + "</strong>！但两边都在直线下方、中间都在直线上方。<strong>高 R² 不能保证线性成立，必须画图！</strong>",
      mount({ stageHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 9], yDomain: [0, 72], xLabel: "X", yLabel: "Y (明显弯曲！)" });
        layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(CURVE_OLS.b0), x2: sx(9), y2: sy(CURVE_OLS.b0 + CURVE_OLS.b1 * 9), stroke: "#3B5BDB", "stroke-width": 2.4 }));
        CURVE_PTS.forEach((p) => layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#E8590C" })));
        stageHost.appendChild(svg);
      },
    },
    {
      badge: "第 15 步 · 过关小测",
      badgeTone: "amber",
      title: "检验刚才学到的：R² 的两大必考陷阱",
      body: "某虚构研究用「冰淇淋销量 X」预测「溺水人数 Y」的简单线性回归得到 <code>R² = 0.85</code>。以下哪项判断是<strong>正确</strong>的？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = '<div class="formula-box" style="margin:0;">简单线性回归：R² = 0.85（85% 的 Y 总波动被该直线解释）</div>';
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. R² 高达 0.85，说明吃冰淇淋直接导致了 85% 的溺水事故。",
              "B. 仅说明这条直线解释了 Y 总方差的 85%；它<strong>既不能证明因果关系，也不能保证两者真的是线性关系</strong>。",
              "C. 说明模型没有残差，每个点都精准落在回归线上。",
            ],
            correctIndex: 1,
            okText: "<strong>太稳了！</strong> 这两条陷阱在期末和 Quiz 1 里反复考，现在你完全不会上当了！",
            badText: "回顾第 13–14 步：高 R² 只说明方差解释比例高，绝不证明因果，也不能保证线性假设！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 1.2，进入统计推断与 R 表格", onComplete });
}