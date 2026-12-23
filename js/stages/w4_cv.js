// Stage 4.2: K-Fold Cross-Validation & 2-Way vs 3-Way Split (1 concept per frame)
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW4Cv(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · K-Fold Cross-Validation", "第 1 步 · K 折交叉验证动画"),
      badgeTone: "teal",
      title: t("Tap to rotate: how 5-Fold CV uses every single row", "点一下轮转：5-Fold CV 怎么做到不浪费一格数据？"),
      body:
        t("A single 80/20 split depends on luck. <span class='term-pill teal'>K-Fold Cross-Validation</span> splits the data into K folds: <strong>each fold takes a turn as the held-out test fold</strong> while the other K − 1 folds train, and averaging all K test MSEs gives the <span class='term-pill'>CV MSE</span>!<br/><em>Count check:</em> comparing <strong>7 candidate models</strong> with 10-Fold CV outputs 1 averaged CV error per model → <strong>7 errors total</strong>.", "单次 80/20 切分全看运气。<span class='term-pill teal'>K-Fold Cross-Validation</span> 把数据切成 K 份，<strong>每份轮流当一次测试折 (Held-out Fold)</strong>，其余 K−1 份做训练，最后把 K 个测试 MSE 取平均作为 <span class='term-pill'>CV MSE</span>！<br/><em>注意输出个数：</em>用 10-Fold CV 比较 <strong>7 个候选模型</strong>，最终每个模型输出 1 个平均 CV 误差，一共输出 <strong>7 个</strong>！"),
      mount({ stageHost, extraHost }) {
        let fold = 0;
        const mses = [7.4, 8.1, 6.9, 7.8, 7.3];
        const wrap = el("div", { style: "padding:6px 0;" });
        stageHost.appendChild(wrap);
        const btn = el("button", { className: "btn btn-primary btn-sm", text: t("Rotate to next fold", "轮转到下一折 (Fold)"), style: "width:100%; margin-top:8px;" });
        const strip = el("div", { className: "stat-strip cols-2" });
        extraHost.appendChild(btn);
        extraHost.appendChild(strip);

        function draw() {
          wrap.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px;">
              ${[0,1,2,3,4].map(i => {
                const isVal = i === fold;
                return `<div style="padding:14px 4px;border-radius:10px;text-align:center;font-family:var(--font-mono);font-size:12px;font-weight:700;background:${isVal?"#FFF4E6":"#EDF2FF"};color:${isVal?"#E8590C":"#3B5BDB"};border:1.5px solid ${isVal?"#E8590C":"#C5D0FA"};">
                  Fold ${i+1}<br/><span style="font-size:10px;">${isVal?t("Test","测试折"):t("Train","训练")}</span>
                </div>`;
              }).join("")}
            </div>
            <div style="text-align:center;font-size:12.5px;color:var(--text-muted);">
              ${t(`Round ${fold+1}: train on the other 4 folds, test on <strong>Fold ${fold+1}</strong> → MSE = <strong>${mses[fold].toFixed(1)}</strong>`, `第 ${fold+1} 轮：用其余 4 折拟合，在 <strong>Fold ${fold+1}</strong> 上算测试误差 = <strong>${mses[fold].toFixed(1)}</strong>`)}
            </div>
          `;
          const avg = mses.reduce((a, b) => a + b, 0) / mses.length;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill warn" }, [el("span", { className: "k", text: t(`Fold ${fold+1} Test MSE`, `Fold ${fold+1} 测试 MSE`) }), el("span", { className: "v", text: mses[fold].toFixed(1) })]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [el("span", { className: "k", text: t("5-Fold Avg CV MSE", "5 折平均 CV MSE") }), el("span", { className: "v", text: avg.toFixed(2) })]));
        }
        btn.onclick = () => { fold = (fold + 1) % 5; draw(); };
        draw();
      },
    },
    {
      badge: t("Step 2 · 2-Way vs 3-Way Split", "第 2 步 · 二分法 vs 三分法"),
      badgeTone: "coral",
      title: t("Why you cannot pick the winner and score it on the same data", "为什么「选模型」和「报最终成绩」绝不能用同一份数据？"),
      body:
        t("Once you use CV to pick the best of 20 models, watch out: the winner won partly because it got lucky on that validation set! Reporting that same CV score as your final generalization error is <strong>too optimistic (biased low)</strong>.<br/>The fix is a <strong>three-way split</strong>: use <strong>Training + Validation/CV</strong> only to fit and select models, and lock away an untouched <strong>Final Test Set</strong> to score the winner once at the very end.", "学会用 K-Fold CV 挑出误差最低的模型后，一个很容易踩的坑来了：如果你在 CV 集上比了 20 个模型并挑出分数最低的冠军，这个冠军之所以赢，部分是因为它刚好在<strong>这份验证数据上运气好</strong>！如果直接拿验证分数当最终泛化成绩，就会<strong>偏乐观（低估真实误差）</strong>。<br/>正确做法是<strong>三分法 (Three-way split)</strong>：<strong>训练集+验证/CV</strong> 只用来训练和选模型；留出一份从头到尾都没碰过的 <strong>Final Test Set</strong>，最后只评一次用来报成绩！"),
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
            <div style="background:#EDF2FF;border:1px solid #C5D0FA;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#3B5BDB;font-size:12.5px;">① Training</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${t("Fit candidate models", "拟合各候选模型参数")}</div>
            </div>
            <div style="background:#FFF4E6;border:1px solid #FFD8A8;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#E8590C;font-size:12.5px;">② Validation / CV</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${t("Compare & pick winner", "比较候选、选出冠军")}</div>
            </div>
            <div style="background:#E6FCF5;border:1.5px solid #0CA678;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#087F5B;font-size:12.5px;">③ Final Test</div>
              <div style="font-size:11px;color:#087F5B;margin-top:3px;font-weight:700;">${t("Touch once for unbiased score", "最后碰一次报无偏成绩")}</div>
            </div>
          </div>
        `;
      },
    },
    {
      badge: t("Step 3 · Quick Check", "第 3 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Why a three-way split?", "过关小测：三分法的原因"),
      body: t("You compared 20 models with 5-Fold CV and picked the winner (CV MSE = 7.5). Why shouldn't you report 7.5 as an unbiased final test error?", "你在 5-Fold CV 上比较了 20 个候选模型，挑出了 CV MSE 最低的那个（7.5），为什么不能直接拿 7.5 当最终无偏泛化误差报告？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("Training + CV (select) → Final Test Set (evaluate once)", "Training + CV（选模） → Final Test Set（报成绩）")}</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. 7.5 is <strong>optimistically biased (too low)</strong> because you cherry-picked the model that scored best on that validation data; you need an untouched <strong>Final Test Set</strong> for an unbiased final score.", "A. 7.5 会<strong>过于乐观（偏低）</strong>，因为你从 20 个模型里专门挑了在这份验证数据上表现最好的那一个；必须另留一份从未参与选模的 <strong>Final Test Set</strong> 来报告最终表现。"),
              t("B. Nothing is wrong—7.5 is already an unbiased final error.", "B. 完全没问题，7.5 就是无偏的最终泛化误差。"),
              t("C. Report Training MSE instead because it is more stable.", "C. 应该用 Training MSE 来报告最终成绩，因为它更稳定。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Spot on!</strong> A three-way split keeps model selection from contaminating your final performance estimate.", "<strong>一针见血！</strong> 记住三分法的唯一核心目的：防止选模过程污染最终误差评估！"),
            badText: t("Check Step 2: the validation folds already helped pick the winner, so their error is optimistically low!", "回顾第 2 步：挑冠军用的那份验证数据已经参与了“选美”，所以它报出的误差会偏乐观！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 4.2 & learn Multiple Imputation", "完成 4.2，攻克多重插补 MI"), onComplete });
}
