// Stage 4.2: K-Fold Cross-Validation & 2-Way vs 3-Way Split (1 concept per frame)
import { el, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW4Cv(container, onComplete) {
  const steps = [
    {
      badge: "第 1 步 · K 折交叉验证动画",
      badgeTone: "teal",
      title: "点一下轮转：5-Fold CV 怎么做到不浪费一格数据？",
      body:
        "单次 80/20 切分全看运气。<span class='term-pill teal'>K-Fold Cross-Validation</span> 把数据切成 K 份，<strong>每份轮流当一次测试折 (Held-out Fold)</strong>，其余 K−1 份做训练，最后把 K 个测试 MSE 取平均作为 <span class='term-pill'>CV MSE</span>！<br/><em>注意输出个数：</em>用 10-Fold CV 比较 <strong>7 个候选模型</strong>，最终每个模型输出 1 个平均 CV 误差，一共输出 <strong>7 个</strong>！",
      mount({ stageHost, extraHost }) {
        let fold = 0;
        const mses = [7.4, 8.1, 6.9, 7.8, 7.3];
        const wrap = el("div", { style: "padding:6px 0;" });
        stageHost.appendChild(wrap);
        const btn = el("button", { className: "btn btn-primary btn-sm", text: "轮转到下一折 (Fold)", style: "width:100%; margin-top:8px;" });
        const strip = el("div", { className: "stat-strip cols-2" });
        extraHost.appendChild(btn);
        extraHost.appendChild(strip);

        function draw() {
          wrap.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px;">
              ${[0,1,2,3,4].map(i => {
                const isVal = i === fold;
                return `<div style="padding:14px 4px;border-radius:10px;text-align:center;font-family:var(--font-mono);font-size:12px;font-weight:700;background:${isVal?"#FFF4E6":"#EDF2FF"};color:${isVal?"#E8590C":"#3B5BDB"};border:1.5px solid ${isVal?"#E8590C":"#C5D0FA"};">
                  Fold ${i+1}<br/><span style="font-size:10px;">${isVal?"测试折":"训练"}</span>
                </div>`;
              }).join("")}
            </div>
            <div style="text-align:center;font-size:12.5px;color:var(--text-muted);">
              第 ${fold+1} 轮：用其余 4 折拟合，在 <strong>Fold ${fold+1}</strong> 上算测试误差 = <strong>${mses[fold].toFixed(1)}</strong>
            </div>
          `;
          const avg = mses.reduce((a, b) => a + b, 0) / mses.length;
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill warn" }, [el("span", { className: "k", text: `Fold ${fold+1} 测试 MSE` }), el("span", { className: "v", text: mses[fold].toFixed(1) })]));
          strip.appendChild(el("div", { className: "stat-pill good" }, [el("span", { className: "k", text: "5 折平均 CV MSE" }), el("span", { className: "v", text: avg.toFixed(2) })]));
        }
        btn.onclick = () => { fold = (fold + 1) % 5; draw(); };
        draw();
      },
    },
    {
      badge: "第 2 步 · 二分法 vs 三分法",
      badgeTone: "coral",
      title: "为什么「选模型」和「报最终成绩」绝不能用同一份数据？",
      body:
        "学会用 K-Fold CV 挑出误差最低的模型后，一个很容易踩的坑来了：如果你在 CV 集上比了 20 个模型并挑出分数最低的冠军，这个冠军之所以赢，部分是因为它刚好在<strong>这份验证数据上运气好</strong>！如果直接拿验证分数当最终泛化成绩，就会<strong>偏乐观（低估真实误差）</strong>。<br/>正确做法是<strong>三分法 (Three-way split)</strong>：<strong>训练集+验证/CV</strong> 只用来训练和选模型；留出一份从头到尾都没碰过的 <strong>Final Test Set</strong>，最后只评一次用来报成绩！",
      mount({ stageHost }) {
        stageHost.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
            <div style="background:#EDF2FF;border:1px solid #C5D0FA;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#3B5BDB;font-size:12.5px;">① Training</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">拟合各候选模型参数</div>
            </div>
            <div style="background:#FFF4E6;border:1px solid #FFD8A8;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#E8590C;font-size:12.5px;">② Validation / CV</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">比较候选、选出冠军</div>
            </div>
            <div style="background:#E6FCF5;border:1.5px solid #0CA678;border-radius:10px;padding:10px 6px;">
              <div style="font-weight:700;color:#087F5B;font-size:12.5px;">③ Final Test</div>
              <div style="font-size:11px;color:#087F5B;margin-top:3px;font-weight:700;">最后碰一次报无偏成绩</div>
            </div>
          </div>
        `;
      },
    },
    {
      badge: "第 3 步 · 过关小测",
      badgeTone: "amber",
      title: "考场真题风：三分法的原因",
      body: "你在 5-Fold CV 上比较了 20 个候选模型，挑出了 CV MSE 最低的那个（7.5），为什么不能直接拿 7.5 当最终无偏泛化误差报告？",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">Training + CV（选模） → Final Test Set（报成绩）</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 7.5 会<strong>过于乐观（偏低）</strong>，因为你从 20 个模型里专门挑了在这份验证数据上表现最好的那一个；必须另留一份从未参与选模的 <strong>Final Test Set</strong> 来报告最终表现。",
              "B. 完全没问题，7.5 就是无偏的最终泛化误差。",
              "C. 应该用 Training MSE 来报告最终成绩，因为它更稳定。",
            ],
            correctIndex: 0,
            okText: "<strong>一针见血！</strong> 记住三分法的唯一核心目的：防止选模过程污染最终误差评估！",
            badText: "回顾第 2 步：挑冠军用的那份验证数据已经参与了“选美”，所以它报出的误差会偏乐观！",
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "完成 4.2，攻克多重插补 MI", onComplete });
}
