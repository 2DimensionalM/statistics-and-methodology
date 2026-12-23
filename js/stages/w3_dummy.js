// Stage 3.3: Dummy Coding (G-1), Numeric Prediction & 3-Case Categorical Testing Rule
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

const MEANS = { Front: 17.5, Rear: 28.9, "4WD": 17.6 };

export function mountW3Dummy(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Dummy Coding Intuition", "第 1 步 · 虚拟变量直觉"),
      title: t("With G groups, always use G − 1 dummy variables!", "G 个组，永远只放 G − 1 个 0/1 虚拟变量！"),
      body:
        t("<span class='term-pill'>DriveTrain</span> has 3 groups (Front / Rear / 4WD). R picks one as the <strong>Reference Group</strong> and turns the other 2 into 0/1 dummies. <strong>Switch the reference group below</strong>: the intercept and dummy slopes change, yet <strong>every group's predicted price stays identical!</strong><br/><em>Direction check:</em> if <code>sex</code> is coded <code>0 = male, 1 = female</code> and its slope is positive, <strong>female (1) is higher than male (0)</strong>.", "驱动形式 <span class='term-pill'>DriveTrain</span> 有 3 组（Front / Rear / 4WD），R 会挑一个做<strong>参考组 (Reference Group)</strong>，剩下 2 组变成 0/1 列。<strong>点下面切换参考组</strong>，看截距和斜率怎么变——但<strong>每组的最终预测车价完全不变！</strong><br/><em>防反陷阱：</em>若 <code>sex</code> 编码为 <code>0 = male, 1 = female</code> 且斜率为正，说明 <strong>female（1 组）比 male（0 组）高</strong>，千万别说反！"),
      mount({ stageHost, extraHost }) {
        let ref = "Front";
        const box = el("div");
        stageHost.appendChild(box);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bF = el("button", { className: "toggle-btn active", text: t("Ref = Front", "参考组 = Front") });
        const bR = el("button", { className: "toggle-btn", text: t("Ref = Rear", "参考组 = Rear") });
        const b4 = el("button", { className: "toggle-btn", text: t("Ref = 4WD", "参考组 = 4WD") });
        toggle.appendChild(bF); toggle.appendChild(bR); toggle.appendChild(b4);
        extraHost.appendChild(toggle);

        function draw() {
          const others = Object.keys(MEANS).filter((k) => k !== ref);
          const b0 = MEANS[ref];
          const d1 = MEANS[others[0]] - b0;
          const d2 = MEANS[others[1]] - b0;
          box.innerHTML = `
            <div class="formula-box" style="margin:0 0 10px;text-align:left;font-size:12.5px;">
              ŷ(Price) = <strong>${b0.toFixed(1)}</strong> + (<strong>${d1 >= 0 ? "+" : ""}${d1.toFixed(1)}</strong>)·D_${others[0]} + (<strong>${d2 >= 0 ? "+" : ""}${d2.toFixed(1)}</strong>)·D_${others[1]}
            </div>
            <div class="stat-strip">
              <div class="stat-pill highlight"><span class="k">${t(`Ref: ${ref}`, `参考组 ${ref}`)}</span><span class="v">ŷ = ${b0.toFixed(1)}</span></div>
              <div class="stat-pill"><span class="k">${t(`${others[0]} group`, `${others[0]} 组`)}</span><span class="v">ŷ = ${MEANS[others[0]].toFixed(1)}</span></div>
              <div class="stat-pill"><span class="k">${t(`${others[1]} group`, `${others[1]} 组`)}</span><span class="v">ŷ = ${MEANS[others[1]].toFixed(1)}</span></div>
            </div>
          `;
        }
        const bs = [bF, bR, b4], ks = ["Front", "Rear", "4WD"];
        bs.forEach((b, i) => b.onclick = () => { ref = ks[i]; bs.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        draw();
      },
    },
    {
      badge: t("Step 2 · Plugging in 0 and 1", "第 2 步 · 核心计算"),
      badgeTone: "teal",
      title: t("Predicting group values: just plug 0 and 1 into the equation!", "考试填空题套路：把 0 和 1 代回方程算预测值！"),
      body:
        t("Now plug 0 and 1 into a mixed <strong>R equation</strong>: <code>ŷ = 6.20 + 0.90·D_Eng − 1.10·D_Mkt + 0.25·Exp</code> (reference = Sales). To predict <strong>Marketing</strong> at Exp = 0, set <strong>D_Mkt = 1 and all other dummies = 0</strong> → <code>6.20 + 0 − 1.10 = 5.10</code>!", "理解了 G − 1 原则后，下一步就是把 0 和 1 代回方程算预测值！看一段 <strong>R 软件输出的</strong>混合方程（例如 <code>ŷ = 6.20 + 0.90·D_Eng − 1.10·D_Mkt + 0.25·Exp</code>，参考组是 Sales）。算 <strong>Marketing 组（Exp = 0 或控制工龄时截距）</strong>的预测值：只需把 <strong>D_Mkt = 1，其他所有 Dummy = 0</strong> 代入 → <code>6.20 + 0 − 1.10 = 5.10</code>！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div class="formula-box" style="margin:0;font-size:12.5px;">ŷ = 6.20 + 0.90·D_Eng − 1.10·D_Mkt + 0.25·Exp</div>
          <div class="stat-strip" style="margin-top:8px;">
            <div class="stat-pill"><span class="k">${t("Sales (Ref)", "Sales (参考组)")}</span><span class="v">6.20</span></div>
            <div class="stat-pill good"><span class="k">Engineering</span><span class="v">5.60+0.85=7.10</span></div>
            <div class="stat-pill warn"><span class="k">Marketing</span><span class="v">5.60−1.30=5.10</span></div>
          </div>
        `;
      },
    },
    {
      badge: t("Step 3 · 3 Rules for Testing Categories", "第 3 步 · 分类变量检验三法则"),
      badgeTone: "coral",
      title: t("Testing whether a categorical predictor matters overall: 3 cases", "检验分类变量整体是否显著：看这 3 种情况！"),
      body:
        t("How do you test whether a categorical predictor is significant overall? Follow these 3 cases:<br/>1. <strong>2 groups</strong> (1 dummy): read that dummy's <strong>t-test p-value</strong>.<br/>2. <strong>3+ groups, sole predictor</strong>: read the bottom <strong>Omnibus F-test</strong>.<br/>3. <strong>3+ groups, with other predictors</strong>: <strong>never rely on one dummy's p-value</strong>—drop all G − 1 dummies together and run <span class='term-pill teal'>anova(m_reduced, m_full)</span>!", "会算每组预测值之后，最后一个问题：怎么检验一个分类变量「整体上」到底显不显著？按情况看这张决策表：<br/>1. <strong>只有 2 组</strong>（只有 1 个 dummy）：直接看这 1 列的 <strong>t 检验 p 值</strong>。<br/>2. <strong>3 组以上，且它是模型里唯一变量</strong>：直接看最底部的<strong>整体 Omnibus F 检验</strong>。<br/>3. <strong>3 组以上，且模型里还有其他变量</strong>：<strong>绝不能只看某 1 个 dummy 的 p 值</strong>！必须把整组 G−1 个 dummy 一起拿掉，跑嵌套 <span class='term-pill teal'>anova(m_reduced, m_full)</span>！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
            <thead><tr style="border-bottom:1.5px solid var(--border);color:var(--text-subtle);">
              ${t(`<th style="text-align:left;padding:6px;">Situation</th><th style="text-align:left;padding:6px;">Which test?</th>`, `<th style="text-align:left;padding:6px;">场景</th><th style="text-align:left;padding:6px;">看哪个检验？</th>`)}
            </tr></thead>
            <tbody>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;">${t("2 groups</td><td style='padding:6px;font-weight:700;'>That dummy's own t-test p-value", "2 组分类变量</td><td style='padding:6px;font-weight:700;'>该 dummy 自己的 t 检验 p 值")}</td></tr>
              <tr style="border-bottom:1px solid #F1EFEA;"><td style="padding:6px;">${t("≥3 groups, sole X</td><td style='padding:6px;font-weight:700;'>Omnibus F-test", "≥3 组，且是唯一 X</td><td style='padding:6px;font-weight:700;'>整体 Omnibus F 检验")}</td></tr>
              <tr><td style="padding:6px;">${t("≥3 groups + other X</td><td style='padding:6px;font-weight:700;color:#0CA678;'>Drop all G−1 dummies: anova(m_reduced, m_full)", "≥3 组，且还有其他 X</td><td style='padding:6px;font-weight:700;color:#0CA678;'>拿掉整组跑 anova(m_reduced, m_full)")}</td></tr>
            </tbody>
          </table>
        `;
      },
    },
    {
      badge: t("Step 4 · Quick Check", "第 4 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Testing a multi-level categorical predictor", "过关小测：为多组分类变量选出正确检验"),
      body:
        t("In <span class='term-pill'>lm(Price ~ Horsepower + DriveTrain)</span> (3 DriveTrain groups), how do you test whether <strong>DriveTrain overall significantly affects Price after controlling for Horsepower</strong>?", "模型 <span class='term-pill'>lm(Price ~ Horsepower + DriveTrain)</span>（DriveTrain 有 3 组）。想检验<strong>「控制马力后，DriveTrain 整体上对车价有没有显著影响」</strong>，该用什么检验？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">m_full: Price ~ Horsepower + DriveTrain &nbsp;|&nbsp; m_reduced: Price ~ Horsepower</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Checking one dummy's t-test p-value in summary(m_full) is enough.", "A. 只看 summary(m_full) 里某一个 dummy 的 t 检验 p 值就够了。"),
              t("B. Drop <strong>both DriveTrain dummies together</strong> and run a nested <span class='term-pill teal'>anova(m_reduced, m_full)</span> ΔF test.", "B. 把 DriveTrain 的<strong>整组 2 个 dummy 一起拿掉</strong>，跑嵌套模型比较 <span class='term-pill teal'>anova(m_reduced, m_full)</span>（增量 F 检验）。"),
              t("C. Check the bottom Omnibus F-test of summary(m_full).", "C. 看 summary(m_full) 最底部的整体 Omnibus F 检验。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> Multi-level category + covariates → always drop the full dummy block and run <code>anova(m_reduced, m_full)</code>!", "<strong>考场必拿分！</strong> 多组分类变量 + 协变量 → 永远是拿掉整组跑 <code>anova(m_reduced, m_full)</code>！"),
            badText: t("Check Step 3: with 3+ groups alongside Horsepower, you must drop the entire block and run <code>anova(m_reduced, m_full)</code>!", "回顾第 3 步的决策表：3 组以上且模型里还有 Horsepower，必须拿掉整组跑 <code>anova(m_reduced, m_full)</code>！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 3.3 & go to Error Clinic", "完成 3.3，进入 第 3 章 错题诊所"), onComplete });
}
