// Stage 1.4: Week 1 Clinic ("急诊室" — 3 interactive repair cases)
import { el, svgEl, makePlot, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW1Clinic(container, onComplete) {
  const steps = [
    {
      badge: "急诊 1 / 3 · 看图修残差",
      badgeTone: "coral",
      title: "同学把残差符号写反了，帮他修好！",
      body:
        "图中蓝色回归线预测「复习 6 小时」的分数是 <strong>ŷ = 78</strong>，但这位同学实际只考了 <strong>y = 72</strong>。他写下结论：<em>「残差 e = +6，说明我比模型预测高了 6 分」</em>。选出正确处方修复这张图：",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        let fixed = false;
        const banner = el("div", { className: "clinic-banner", html: "<strong>病灶：</strong>图中箭头画成了向上 +6（误算成 ŷ − y）" });
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(banner);
        stageHost.appendChild(svg);

        function draw() {
          const { sx, sy, layer } = makePlot(svg, {
            xDomain: [0, 9],
            yDomain: [45, 92],
            xLabel: "复习小时数 (X)",
            yLabel: "考试分数 (Y)",
          });
          // Regression line: y = 48 + 5*x -> at x=6, yhat=78
          layer.appendChild(svgEl("line", {
            x1: sx(0), y1: sy(48), x2: sx(9), y2: sy(93),
            stroke: "#3B5BDB", "stroke-width": 2.4,
          }));
          // Predicted point on line (6, 78)
          layer.appendChild(svgEl("circle", { cx: sx(6), cy: sy(78), r: 5, fill: "#3B5BDB" }));
          // Actual point (6, 72)
          layer.appendChild(svgEl("circle", { cx: sx(6), cy: sy(72), r: 6.5, fill: fixed ? "#0CA678" : "#E03131", stroke: "#fff", "stroke-width": 2 }));

          if (!fixed) {
            // Wrong upward bar from 78 to 84
            layer.appendChild(svgEl("line", { x1: sx(6), y1: sy(78), x2: sx(6), y2: sy(84), stroke: "#E03131", "stroke-width": 3, "stroke-dasharray": "4 2" }));
            const t = svgEl("text", { x: sx(6) + 8, y: sy(81), fill: "#E03131", "font-size": 11, "font-weight": 700 });
            t.textContent = "误写：+6 (?)";
            layer.appendChild(t);
          } else {
            // Correct downward residual from yhat=78 to y=72
            layer.appendChild(svgEl("line", { x1: sx(6), y1: sy(78), x2: sx(6), y2: sy(72), stroke: "#0CA678", "stroke-width": 3.2 }));
            const t = svgEl("text", { x: sx(6) + 8, y: sy(75), fill: "#0CA678", "font-size": 11, "font-weight": 700 });
            t.textContent = "已修复：e = 72 − 78 = −6";
            layer.appendChild(t);
          }
          const lblY = svgEl("text", { x: sx(6) - 8, y: sy(72) + 4, "text-anchor": "end", fill: "#1F2421", "font-size": 10.5, "font-weight": 600 });
          lblY.textContent = "实际 y = 72";
          const lblH = svgEl("text", { x: sx(6) - 8, y: sy(78) + 4, "text-anchor": "end", fill: "#3B5BDB", "font-size": 10.5, "font-weight": 600 });
          lblH.textContent = "预测 ŷ = 78";
          layer.appendChild(lblY);
          layer.appendChild(lblH);
        }

        draw();
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 残差永远是正数，所以把符号改成 |72 − 78| = 6 即可。",
              "B. 残差定义为 <strong>e = 真实值 y − 预测值 ŷ = 72 − 78 = −6</strong>，点在回归线下方，说明实际比预测低 6 分。",
              "C. 应该把回归线往下强行拉 6 分，让这个点刚好落在直线上。",
            ],
            correctIndex: 1,
            okText: "<strong>修复成功！</strong> 永远记住 <strong>Actual − Predicted (y − ŷ)</strong>：真实点在线下方就是负残差。",
            badText: "不对哦，残差是有正负方向的，公式固定是 <strong>eᵢ = yᵢ − ŷᵢ</strong>，再选一次！",
            onPass: () => {
              fixed = true;
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>负残差 e = −6（实际分数比预测低 6 分）";
              draw();
              unlock();
            },
          })
        );
      },
    },
    {
      badge: "急诊 2 / 3 · R 回归表排雷",
      badgeTone: "coral",
      title: "在 R 表里点出能戳破错误结论的那个数字",
      body:
        "队友看完下面这张 <strong>R 软件在真实 Cars93 数据上输出的回归表</strong>，说：<em>「(Intercept) 的 p 值是 0.474 大于 0.05，而且 Horsepower 斜率 0.145 看起来很小，所以 Horsepower 对 Price 没有显著影响！」</em><br/>先<strong>点击表格里最关键的那个数字</strong>来打脸他：",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        let tappedRight = false;
        const banner = el("div", { className: "clinic-banner", html: "<strong>任务：</strong>点击下面 R 表中证明 Horsepower 显著的关键数字" });
        const rBox = el("div", { className: "r-output" });
        const fb = el("div", { className: "feedback-box hidden" });
        stageHost.appendChild(banner);
        stageHost.appendChild(rBox);
        extraHost.appendChild(fb);

        function render(clickedKey = null) {
          const cls = (k) => {
            if (!clickedKey) return "";
            if (k === "hp_p" && clickedKey === "hp_p") return "ok";
            if (k === clickedKey) return "wrong";
            return "";
          };
          rBox.innerHTML = `
            <table>
              <thead>
                <tr><th></th><th>Estimate</th><th>Std. Error</th><th>t value</th><th>Pr(&gt;|t|)</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>(Intercept)</td>
                  <td><button class="r-cell-btn ${cls("int_est")}" data-k="int_est">-1.399</button></td>
                  <td>1.946</td>
                  <td>-0.72</td>
                  <td><button class="r-cell-btn ${cls("int_p")}" data-k="int_p">0.474</button></td>
                </tr>
                <tr>
                  <td>Horsepower</td>
                  <td><button class="r-cell-btn ${cls("hp_est")}" data-k="hp_est">0.145</button></td>
                  <td><button class="r-cell-btn ${cls("hp_se")}" data-k="hp_se">0.013</button></td>
                  <td><button class="r-cell-btn ${cls("hp_t")}" data-k="hp_t">11.49</button></td>
                  <td><button class="r-cell-btn ${cls("hp_p")}" data-k="hp_p">&lt;2e-16 ***</button></td>
                </tr>
              </tbody>
            </table>
          `;
          rBox.querySelectorAll("[data-k]").forEach((b) => {
            b.addEventListener("click", () => {
              if (tappedRight) return;
              const k = b.getAttribute("data-k");
              if (k === "hp_p") {
                tappedRight = true;
                banner.className = "clinic-banner fixed";
                banner.innerHTML = "<strong>已定位并修复：</strong>看斜率是否显著，只看 <code>Horsepower</code> 这一行的 <code>Pr(&gt;|t|)</code>！";
                fb.className = "feedback-box ok";
                fb.innerHTML =
                  "<strong>漂亮！</strong> 两个高频考坑一次排干净：① 检验 X 对 Y 有无线性关系，看的是<strong>预测变量 (Horsepower) 这一行的 p 值 (&lt;2e-16)</strong>，绝不是截距的 p 值；② 0.145 看起来小只是因为单位是「千美元/马力」，除以 SE 后 t = 11.49 非常显著！";
                render("hp_p");
                unlock();
              } else {
                fb.className = "feedback-box bad";
                fb.innerHTML =
                  k === "int_p"
                    ? "这是 <strong>Intercept（截距）</strong> 的 p 值，只检验 X=0 时截距是不是 0，跟 Horsepower 有没有关系无关！再去点 Horsepower 行的 p 值。"
                    : "再找找看！哪一格直接给出了 <strong>Horsepower 斜率检验的双侧 p 值</strong>？";
                render(k);
              }
            });
          });
        }
        render();
      },
    },
    {
      badge: "急诊 3 / 3 · CI 与 p 值排雷",
      badgeTone: "coral",
      title: "修复这条“听起来很顺、考场必扣分”的结论",
      body:
        "某回归斜率的估计值是 <strong>β̂₁ = 0.36</strong>，95% 置信区间是 <strong>[−0.12, 0.84]</strong>。报告里写着：<em>「因为区间大部分都在 0 右边，而且假设检验得到显著结果，说明有 95% 概率总体斜率落在这个区间里。」</em> 哪里出了问题？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        let fixed = false;
        const banner = el("div", { className: "clinic-banner", html: "<strong>病灶：</strong>95% CI = [−0.12, 0.84] 明显跨过了 0！" });
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 96" });
        stageHost.appendChild(banner);
        stageHost.appendChild(svg);

        function draw() {
          svg.innerHTML = "";
          const sx = (v) => 30 + ((v - -0.6) / 1.8) * 300;
          svg.appendChild(svgEl("line", { x1: 30, y1: 68, x2: 330, y2: 68, stroke: "#BDB9AE", "stroke-width": 1.2 }));
          [-0.5, 0, 0.5, 1.0].forEach((v) => {
            const tx = svgEl("text", { x: sx(v), y: 84, "text-anchor": "middle", fill: v === 0 ? "#E03131" : "#8C928C", "font-size": 10.5, "font-family": "ui-monospace, monospace" });
            tx.textContent = v.toFixed(1);
            svg.appendChild(tx);
          });
          svg.appendChild(svgEl("line", { x1: sx(0), y1: 12, x2: sx(0), y2: 68, stroke: "#E03131", "stroke-width": 1.8, "stroke-dasharray": "4 3" }));
          const col = fixed ? "#0CA678" : "#E8590C";
          svg.appendChild(svgEl("line", { x1: sx(-0.12), y1: 42, x2: sx(0.84), y2: 42, stroke: col, "stroke-width": 5, "stroke-linecap": "round" }));
          svg.appendChild(svgEl("circle", { cx: sx(0.36), cy: 42, r: 5.5, fill: "#3B5BDB", stroke: "#fff", "stroke-width": 2 }));
          const lbl = svgEl("text", { x: sx(0.36), y: 24, "text-anchor": "middle", fill: col, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" });
          lbl.textContent = fixed ? "包含 0 → 不拒绝 H₀ (p ≥ 0.05)" : "[−0.12, 0.84]";
          svg.appendChild(lbl);
        }
        draw();

        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 只要大部分在 0 右边就是显著的，只是不能说 95% 概率。",
              "B. <strong>两处都错了：</strong>① 95% CI <strong>包含了 0</strong>，说明在 α = 0.05 下<strong>不能拒绝 H₀（p ≥ 0.05，不显著）</strong>；② 95% 是重复抽样方法的长期覆盖率，而不是当前这一个固定区间包含真实参数的概率。",
              "C. 应该把显著性水平改小到 α = 0.01，这样区间就会变窄不包含 0。",
            ],
            correctIndex: 1,
            okText: "<strong>彻底修好！</strong> 这两条是 TestVision 选择题的常客：CI 含 0 ⇔ 不显著；且 99% CI 只会比 95% CI <strong>更宽</strong>而不是更窄。",
            badText: (i) =>
              i === 0
                ? "不行哦！不管区间有多偏右，只要<strong>包含 0</strong>，0 就是合理可能值之一，在 α = 0.05 下就不拒绝 H₀！"
                : "反啦！α 越小（对应 99% CI），区间反而会<strong>更宽</strong>，更不可能排除 0。",
            onPass: () => {
              fixed = true;
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>CI 包含 0 → 不拒绝 H₀，且 95% 指方法的长期覆盖率。";
              draw();
              unlock();
            },
          })
        );
      },
    },
  ];

  return createStepPlayer({
    container,
    steps,
    finishLabel: "急诊通关，解锁工具卡",
    onComplete,
  });
}
