// Stage 3.4: Week 3 Clinic (2 interactive repair cases)
import { el, createStepPlayer, createQuizBlock } from "../engine.js";

export function mountW3Clinic(container, onComplete) {
  const steps = [
    {
      badge: "急诊 1 / 2 · Dummy 组间预测值算错",
      badgeTone: "coral",
      title: "同学把 Dummy 斜率当成了该组自己的平均分！",
      body:
        "模型 <code>lm(Price ~ DriveTrain)</code>（参考组为 <code>4WD</code>）输出：<code>(Intercept) = 17.6</code>，<code>DriveTrainFront = −0.1</code>，<code>DriveTrainRear = +11.3</code>。同学说：<em>「Rear 组的预测平均车价就是 11.3 千美元！」</em> 帮他修好：",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: "<strong>病灶：</strong>把与参考组的「差值」误当成了该组的「绝对预测值」！" });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. Rear 组的预测平均车价 = 截距 + 斜率 = <strong>17.6 + 11.3 = 28.9</strong> 千美元；11.3 只是 Rear 比参考组 4WD <strong>多出</strong>的部分。",
              "B. Rear 组预测车价 = 17.6 − 0.1 + 11.3 = 28.8 千美元。",
              "C. 同学说得对，11.3 就是 Rear 组的预测车价。",
            ],
            correctIndex: 0,
            okText: "<strong>修复成功！</strong> 预测 Rear 组时，<code>D_Rear = 1, D_Front = 0</code>，代入方程得 <code>17.6 + 0 + 11.3 = 28.9</code>。",
            badText: "代入 0/1 试试！属于 Rear 组时，<code>D_Front = 0</code> 且 <code>D_Rear = 1</code>，绝不会把两个 dummy 同时设为 1！",
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>Rear 组预测均值 = 17.6 + 11.3 = 28.9。";
              unlock();
            },
          })
        );
      },
    },
    {
      badge: "急诊 2 / 2 · 拿 R² 选复杂模型",
      badgeTone: "coral",
      title: "修复「谁 R² 大就选谁」的选模错误",
      body:
        "队友往模型里新塞了 4 个变量，看到 <code>Multiple R-squared</code> 从 0.580 涨到了 0.592，但 <code>Adjusted R-squared</code> 从 0.565 跌到了 0.541，且 <code>anova(m1, m2)</code> 的 p = 0.42。他说：<em>「R² 涨了，说明这 4 个变量必须保留！」</em>",
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: "<strong>病灶：</strong>盲信只升不降的 Multiple R²，忽略了 Adjusted R² 下降与 ΔF 不显著！" });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              "A. 只要 Multiple R² 涨了一点点，就一定要保留新变量。",
              "B. <strong>不应该保留：</strong>普通 R² 加任何变量都会涨；这里 Adjusted R² 反而下降且增量 F 检验 p = 0.42 不显著，说明这 4 个变量没有提供有效增量信息。",
              "C. 应该再多塞 10 个变量把 R² 拉到 0.90。",
            ],
            correctIndex: 1,
            okText: "<strong>精准排雷！</strong> 比较不同复杂度的模型，绝不能只看普通 R²，要看 <strong>Adjusted R²</strong>、嵌套 <strong>ΔF (anova)</strong> 或 Week 4 要学的 <strong>交叉验证测试误差</strong>。",
            badText: "普通 R² 哪怕加纯随机数都会涨，所以绝不能用它直接奖励复杂模型！",
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = "<strong>已修复：</strong>拒绝冗余变量，以 Adjusted R² 与嵌套 anova 检验为准。";
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: "急诊通关，解锁 Week 3 工具卡", onComplete });
}
