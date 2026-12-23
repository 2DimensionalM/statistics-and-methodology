// Stage 1.2: OLS, Centering, Causal Narrative R² Buildup, 5-Frame MSE/RSE Chain & R² Traps
import { el, svgEl, makePlot, computeOLS, ssResForLine, createStepPlayer, createQuizBlock } from "../engine.js";

const PTS = [
  { id: 1, x: 1, y: 48 },
  { id: 2, x: 2, y: 48 },
  { id: 3, x: 3, y: 58 },
  { id: 4, x: 4, y: 68 },
  { id: 5, x: 5, y: 68 },
];
const OLS = computeOLS(PTS);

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
  const tbl = el("table", { style: "width:100%;border-collapse:collapse;font-size:12px;" });
  const thead = el("thead");
  const hr = el("tr", { style: "border-bottom:1.5px solid var(--border);color:var(--text-subtle);" });
  headers.forEach((h) => hr.appendChild(el("th", { style: "padding:5px 3px;text-align:center;", text: h })));
  thead.appendChild(hr); tbl.appendChild(thead);
  const tbody = el("tbody");
  rows.forEach((r) => {
    const tr = el("tr", { style: "border-bottom:1px solid #F1EFEA;" });
    r.forEach((cell) => tr.appendChild(el("td", { style: "padding:5px 3px;text-align:center;", html: String(cell) })));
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
      title: "怎么挑出「错得最少」的直线？先衡量总误差",
      body:
        "上一节我们学会了画直线，也知道了每个点离直线的差距叫残差 <code>eᵢ = yᵢ − ŷᵢ</code>。现在我们想从无数条直线里挑出<strong>「总体错得最少」</strong>的那一条——怎么衡量一条线的总误差？最自然的想法是把 5 个残差直接相加 <span class='term-pill'>Σeᵢ</span>，但你看图：<code>+2 − 4 + 0 + 4 − 2 = 0</code>，正残差和负残差互相抵消了！<strong>所以</strong>，我们把每个残差先平方再相加，算出总平方误差 <span class='term-pill coral'>Σeᵢ² = 4+16+0+16+4 = 40</span>。",
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage" });
        const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
        layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(40), x2: sx(6), y2: sy(76), stroke: "#3B5BDB", "stroke-width": 2.4 }));
        PTS.forEach((p) => {
          const yh = 40 + 6 * p.x, e = p.y - yh;
          layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(yh), x2: sx(p.x), y2: sy(p.y), stroke: e >= 0 ? "#0CA678" : "#E03131", "stroke-width": 2.8 }));
          layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" }));
          if (e !== 0) {
            const lb = svgEl("text", { x: sx(p.x) + 8, y: sy((p.y + yh) / 2) + 4, fill: e > 0 ? "#0CA678" : "#E03131", "font-size": 11, "font-weight": 700 });
            lb.textContent = (e > 0 ? "+" : "") + e;
            layer.appendChild(lb);
          }
        });
        stageHost.appendChild(svg);
        extraHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill"><span class="k">直接相加 Σeᵢ</span><span class="v">+2−4+0+4−2 = 0</span></div><div class="stat-pill warn"><span class="k">平方求和 Σeᵢ²</span><span class="v">4+16+0+16+4 = 40</span></div></div>';
      },
    },
    {
      badge: "第 2 步 · 动手玩 OLS",
      title: "把这些橙色方块压到最小 (40)，就是 OLS！",
      body:
        "既然要把每个残差先平方再求和，几何上 <code>eᵢ²</code> 就是一块正方形的面积。拖动滑块把这 5 块橙色方块的总面积压到最小——当你调到 <strong>b₀ = 40, b₁ = 6</strong> 时总面积触底 <code>40</code>。<strong>所以</strong>，这套找最小平方和的方法，就叫 <span class='term-pill'>OLS (Ordinary Least Squares)</span>。",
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
      title: "中心化 (Centering)：把 0 移到有意义的位置",
      body:
        "OLS 找到了最佳直线 <code>ŷ = 40 + 6X</code>，但截距 <code>40</code> 是 <code>X = 0</code> 小时的外推分。怎么让截距直接变得有现实含义？把每人复习时长减去平均时长 <code>X̄ = 3</code>，做成 <span class='term-pill teal'>X_c = X − 3</span>！切换看看：<strong>所以</strong>，纵轴平移到了平均复习者处，截距变成 <code>58 (= Ȳ)</code>，斜率 <code>6</code> 与 <code>Σeᵢ² = 40</code> 纹丝不动。",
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
          strip.appendChild(el("div", { className: "stat-pill good" }, [el("span", { className: "k", text: "斜率 & 残差平方和" }), el("span", { className: "v", text: "b₁=6, Σeᵢ²=40 不变" })]));
        }
        bRaw.onclick = () => { centered = false; bRaw.classList.add("active"); bCen.classList.remove("active"); draw(); };
        bCen.onclick = () => { centered = true; bCen.classList.add("active"); bRaw.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: "第 4 步 · 基准总波动 SS_tot",
      title: "直线找到后，怎么判断它「好不好」？先设最笨的基准！",
      body:
        "我们虽然把误差压到了 <code>40</code>，但 40 算大还是算小？好坏全靠对比！如果不看复习时间 X，最笨的猜法是所有人都猜平均分 <code>Ȳ = (48+48+58+68+68)/5 = 58</code>。点按钮逐位把每人离 58 分的差距平方累加：<strong>所以</strong>，盲猜均值会留下 <span class='term-pill'>SS_tot = 400</span> 的总波动。",
      mount({ stageHost, extraHost }) {
        let shown = 5;
        const tblHost = el("div");
        const comment = el("div", { className: "feedback-box ok", style: "margin-top:8px;" });
        const btn = el("button", { className: "btn btn-ghost", style: "margin-top:8px;width:100%;", text: "▶ 逐位演示累加过程 (1 → 5)" });
        stageHost.appendChild(tblHost);
        extraHost.appendChild(comment);
        extraHost.appendChild(btn);
        function draw() {
          let sum = 0;
          const rows = PTS.slice(0, shown).map((p) => { const d = p.y - 58; sum += d * d; return ["#" + p.id, p.y, 58, (d >= 0 ? "+" : "") + d, "<strong>" + (d * d) + "</strong>"]; });
          tblHost.innerHTML = "";
          tblHost.appendChild(makeCalcTable(["同学", "Y", "Ȳ", "Y − Ȳ", "(Y−Ȳ)²"], rows, "累计 SS_tot = Σ(Yᵢ − Ȳ)² = <strong style='color:#E8590C;'>" + sum + "</strong>"));
          const last = PTS[shown - 1], ld = last.y - 58;
          comment.innerHTML = shown < 5 ? ("第 " + shown + " 位同学考 " + last.y + " 分，离均值 58 差 " + (ld >= 0 ? "+" : "") + ld + "，平方贡献 <strong>" + (ld * ld) + "</strong>，目前累计 <strong>" + sum + "</strong>…") : "5 人全部加完：100 + 100 + 0 + 100 + 100 = <strong>SS_tot = 400</strong>，这就是我们要打败的基准！";
        }
        btn.onclick = () => {
          shown = 1; draw();
          let k = 1;
          const timer = setInterval(() => { k++; shown = k; draw(); if (k >= 5) clearInterval(timer); }, 480);
        };
        draw();
      },
    },
    {
      badge: "第 5 步 · 剩余误差 SS_res",
      badgeTone: "coral",
      title: "换成回归线 ŷ = 40 + 6X 后，误差从 400 降到了多少？",
      body:
        "刚才盲猜均值留下了 <code>SS_tot = 400</code> 的大误差。现在改用我们的 OLS 直线 <code>ŷ = 40 + 6X</code> 预测每人成绩，看看剩下的残差平方和是多少：<strong>所以</strong>，直线把误差从 400 一口气压到了 <span class='term-pill coral'>SS_res = 40</span>！",
      mount({ stageHost, extraHost }) {
        let shown = 5;
        const tblHost = el("div");
        const comment = el("div", { className: "feedback-box ok", style: "margin-top:8px;" });
        const btn = el("button", { className: "btn btn-ghost", style: "margin-top:8px;width:100%;", text: "▶ 逐位核对回归线残差 (1 → 5)" });
        stageHost.appendChild(tblHost);
        extraHost.appendChild(comment);
        extraHost.appendChild(btn);
        function draw() {
          let sum = 0;
          const rows = PTS.slice(0, shown).map((p) => { const yh = 40 + 6 * p.x, e = p.y - yh; sum += e * e; return ["#" + p.id, p.y, yh, (e >= 0 ? "+" : "") + e, "<strong>" + (e * e) + "</strong>"]; });
          tblHost.innerHTML = "";
          tblHost.appendChild(makeCalcTable(["同学", "Y", "ŷ = 40+6X", "残差 e", "e²"], rows, "累计 SS_res = Σeᵢ² = <strong style='color:#E03131;'>" + sum + "</strong>"));
          const last = PTS[shown - 1], lyh = 40 + 6 * last.x, le = last.y - lyh;
          comment.innerHTML = shown < 5 ? ("第 " + shown + " 位同学预测 " + lyh + "、实考 " + last.y + "，残差 " + (le >= 0 ? "+" : "") + le + "，平方 <strong>" + (le * le) + "</strong>，累计 <strong>" + sum + "</strong>…") : "5 人加完：4 + 16 + 0 + 16 + 4 = <strong>SS_res = 40</strong>（比盲猜的 400 小得多！）。";
        }
        btn.onclick = () => {
          shown = 1; draw();
          let k = 1;
          const timer = setInterval(() => { k++; shown = k; draw(); if (k >= 5) clearInterval(timer); }, 480);
        };
        draw();
      },
    },
    {
      badge: "第 6 步 · 解释部分 SS_reg",
      badgeTone: "teal",
      title: "总波动 400 − 剩余 40 = 直线解释掉的 SS_reg = 360！",
      body:
        "基准总波动是 <code>400</code>，画完直线只剩 <code>40</code>——消失的那 <code>360</code> 去哪了？正是回归线帮我们「解释掉」的 <span class='term-pill teal'>SS_reg = 400 − 40 = 360</span>（用定义公式 <code>Σ(ŷᵢ − Ȳ)² = 144+36+0+36+144 = 360</code> 验证分毫不差）。<strong>所以</strong>，总波动永远拆成两半：<code>SS_tot = SS_reg + SS_res</code>。",
      formula: "SS_tot (400) = SS_reg (360) + SS_res (40)",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div style="height:30px;border-radius:8px;overflow:hidden;display:flex;font-size:12px;font-weight:700;color:#fff;"><div style="width:90%;background:#0CA678;display:flex;align-items:center;justify-content:center;">SS_reg = 360 (90%)</div><div style="width:10%;background:#E03131;display:flex;align-items:center;justify-content:center;">40</div></div><div class="stat-strip" style="margin-top:10px;"><div class="stat-pill"><span class="k">总波动 SS_tot</span><span class="v">400</span></div><div class="stat-pill good"><span class="k">已解释 SS_reg</span><span class="v">360</span></div><div class="stat-pill warn"><span class="k">未解释 SS_res</span><span class="v">40</span></div></div><div class="feedback-box ok" style="margin-top:10px;">公式验证：Σ(ŷᵢ − Ȳ)² = (−12)² + (−6)² + 0² + 6² + 12² = 144 + 36 + 0 + 36 + 144 = <strong>360</strong> ✓</div>';
      },
    },
    {
      badge: "第 7 步 · 认识 R²",
      badgeTone: "teal",
      title: "用百分比给直线打分：R² = 360 / 400 = 90%",
      body:
        "知道了直线解释掉 <code>360</code>、总波动是 <code>400</code>，把两者一除就得到回归最著名的打分尺：<span class='term-pill teal'>R² = 360 / 400 = 0.90 (90%)</span>！切换下面两组 5 人数据（两者 Ȳ = 58、SS_tot = 400 完全相同），亲眼对比 90% 和 10% 的差距：",
      mount({ stageHost, extraHost }) {
        let high = true, showTbl = false;
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);
        const strip = el("div", { className: "stat-strip" });
        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bH = el("button", { className: "toggle-btn active", text: "高 R² (360/400 = 90%)" });
        const bL = el("button", { className: "toggle-btn", text: "低 R² (40/400 = 10%)" });
        toggle.appendChild(bH); toggle.appendChild(bL);
        const tblBtn = el("button", { className: "btn btn-ghost", style: "margin-top:8px;width:100%;font-size:12px;", text: "展开查看这 5 人的手算明细表" });
        const tblHost = el("div", { style: "margin-top:6px;display:none;" });
        extraHost.appendChild(strip); extraHost.appendChild(toggle); extraHost.appendChild(tblBtn); extraHost.appendChild(tblHost);
        function draw() {
          const pts = high ? PTS : LOW_PTS, o = high ? OLS : LOW_OLS;
          const { sx, sy, layer } = makePlot(svg, { xDomain: [0, 6], yDomain: [35, 80], xLabel: "复习小时数 (X)", yLabel: "考试成绩 (Y)" });
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(58), x2: sx(6), y2: sy(58), stroke: "#8C928C", "stroke-dasharray": "4 3" }));
          layer.appendChild(svgEl("line", { x1: sx(0), y1: sy(o.b0), x2: sx(6), y2: sy(o.b0 + o.b1 * 6), stroke: "#3B5BDB", "stroke-width": 2.6 }));
          pts.forEach((p) => {
            const yh = o.b0 + o.b1 * p.x;
            layer.appendChild(svgEl("line", { x1: sx(p.x), y1: sy(yh), x2: sx(p.x), y2: sy(p.y), stroke: "#E03131", "stroke-width": 2 }));
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, fill: "#1F2421" }));
          });
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill" }, [el("span", { className: "k", text: "SS_tot" }), el("span", { className: "v", text: "400" })]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [el("span", { className: "k", text: "SS_reg" }), el("span", { className: "v", text: String(Math.round(o.ssreg)) })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "R²" }), el("span", { className: "v", text: Math.round(o.r2 * 100) + "%" })]));
          const rows = pts.map((p) => { const yh = Math.round(o.b0 + o.b1 * p.x), e = p.y - yh; return ["#" + p.id, p.y, yh, (e >= 0 ? "+" : "") + e, e * e]; });
          tblHost.innerHTML = "";
          tblHost.appendChild(makeCalcTable(["同学", "Y", "ŷ", "e", "e²"], rows, "SS_res = " + Math.round(o.ssres) + " → R² = " + Math.round(o.ssreg) + "/400 = " + Math.round(o.r2 * 100) + "%"));
        }
        bH.onclick = () => { high = true; bH.classList.add("active"); bL.classList.remove("active"); draw(); };
        bL.onclick = () => { high = false; bL.classList.add("active"); bH.classList.remove("active"); draw(); };
        tblBtn.onclick = () => { showTbl = !showTbl; tblHost.style.display = showTbl ? "block" : "none"; tblBtn.textContent = showTbl ? "收起明细表" : "展开查看这 5 人的手算明细表"; };
        draw();
      },
    },
    {
      badge: "第 8 步 · 为什么 R² 还不够",
      badgeTone: "coral",
      title: "光有百分比 R² = 90%，你能回答「大概错几分」吗？",
      body:
        "我们刚算出了 <code>R² = 90%</code>，看起来很厉害——但如果同学问「拿这条线猜分数，平均会猜偏几分？」，<code>90%</code> 回答不了！看下面两个 <code>R²</code> 都是 90% 的模型，实际误差天差地别。<strong>所以</strong>，除了百分比，我们还需要一把<strong>带原始单位的误差尺子</strong>。",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill highlight"><span class="k">模型 A · 预测成绩</span><span class="v">R² = 90% · 偏 ~3 分</span></div><div class="stat-pill warn"><span class="k">模型 B · 预测房价</span><span class="v">R² = 90% · 偏 ~30 万€</span></div></div>';
      },
    },
    {
      badge: "第 9 步 · 均方误差 MSE",
      title: "第一步想法：把 5 人的平方误差求平均 → MSE",
      body:
        "既然要量「平均每人偏多少」，最自然的做法就是把第 5 步算好的 <code>SS_res = 40</code> 除以人数 <code>n = 5</code>，得到 <span class='term-pill'>MSE = 40 / 5 = 8.0</span>。<strong>但问题是</strong>：因为残差平方过，它的单位变成了别扭的<strong>「平方分 (分²)」</strong>！",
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
        "既然 <code>MSE = 8.0</code> 的毛病是带着平方单位，解药立刻就能想到——直接开平方根！<code>√8.0 ≈ 2.83 分</code>，单位瞬间变回熟悉的「分」。<strong>所以</strong>，在这 5 位同学身上，回归线平均大概偏了 2.83 分——不过统计学上还要修正一个小偏差……",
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
        "为什么 <code>√(40/5) = 2.83 分</code> 还是略偏乐观？看图想想只有 <strong>2 个点</strong>时：一条直线必完美穿过它们、残差恒为 0，因为估 <strong>2 个参数 (b₀, b₁)</strong> 花掉了 2 份信息！<strong>所以</strong>，5 位同学只剩 <span class='term-pill'>df = n − 2 = 3</span> 份自由度，正式报告用 <span class='term-pill coral'>RSE = √(40 / 3) ≈ 3.65 分</span>。",
      formula: "RSE = √(SS_res / (n − 2)) = √(40 / 3) ≈ 3.65 分",
      mount({ stageHost, extraHost }) {
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 110" });
        svg.appendChild(svgEl("line", { x1: 30, y1: 84, x2: 330, y2: 24, stroke: "#3B5BDB", "stroke-width": 2.4 }));
        svg.appendChild(svgEl("circle", { cx: 95, cy: 71, r: 6.5, fill: "#E03131" }));
        svg.appendChild(svgEl("circle", { cx: 265, cy: 37, r: 6.5, fill: "#E03131" }));
        const lb = svgEl("text", { x: 180, y: 101, "text-anchor": "middle", fill: "#5F6660", "font-size": 10.5 });
        lb.textContent = "n = 2 个点时直线必完美穿过，残差恒为 0 → 没剩自由度估误差 (df = 2−2 = 0)";
        svg.appendChild(lb);
        stageHost.appendChild(svg);
        extraHost.innerHTML = '<div class="stat-strip cols-2"><div class="stat-pill"><span class="k">√MSE = √(40/5)</span><span class="v">2.83 分 (偏乐观)</span></div><div class="stat-pill highlight"><span class="k">RSE = √(40/3)</span><span class="v">3.65 分 (诚实无偏)</span></div></div>';
      },
    },
    {
      badge: "第 12 步 · 预告 R 输出",
      badgeTone: "teal",
      title: "考场 R 输出表里，RSE 和 R² 就长这样！",
      body:
        "刚才你亲手算出的 <code>RSE = 3.65</code>、<code>df = 3</code> 和 <code>R² = 0.90</code>，放到 R 的 <code>summary(lm)</code> 表格里长什么样？就是下面这两行一模一样的数字！<strong>所以</strong>，下一节 1.3 你在真实 93 辆车 R 表里看到它们时，就能一眼认出每个数字的来历。",
      mount({ stageHost }) {
        stageHost.innerHTML = '<div class="r-output" style="font-size:12px;"><div>Residual standard error: <strong style="color:#63E6BE;">3.651</strong> on <strong style="color:#63E6BE;">3</strong> degrees of freedom</div><div>Multiple R-squared: <strong style="color:#63E6BE;">0.9000</strong></div></div>';
      },
    },
    {
      badge: "第 13 步 · R² 陷阱一",
      badgeTone: "coral",
      title: "学会算 R² 后，千万别掉进第一个坑：高 R² ≠ 因果！",
      body:
        "既然 <code>R²</code> 这么好用，很多新手一看到 <code>R² = 0.85</code> 就忍不住下因果结论——慢着！假设某虚构研究用 R 拿「冰淇淋销量 (X)」预测「溺水人数 (Y)」算出 <code>R² = 0.85</code>，背后其实是<strong>「夏天高温」</strong>同时推高了两者。<strong>所以</strong>，高 R² 只说明一起变动，绝不证明因果。",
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
      title: "第二个隐蔽坑：R² 很高，也不代表关系真的是直线！",
      body:
        "除了不能推因果，高 <code>R²</code> 还有第二个常见陷阱：看下面这组明显<strong>弯曲的弧线数据</strong>，强行套上一条蓝色直线，代码实时算出的 <strong>R² 居然高达 " + CURVE_OLS.r2.toFixed(2) + "</strong>！<strong>所以</strong>，永远不能只看 R² 数字，必须画图检查线性是否成立。",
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
      title: "把两条 R² 铁律放到考场题里检验一下",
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
            okText: "<strong>太稳了！</strong> 下一节我们来看看：既然样本斜率只是抽样估计，怎么判断它是不是纯属巧合？",
            badText: "回顾第 13–14 步：高 R² 只说明方差解释比例高，绝不证明因果，也不能保证线性假设！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 1.2，进入统计推断与 R 表格", onComplete });
}