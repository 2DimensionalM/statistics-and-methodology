// Stage 3.4: 第 3 章 Clinic (2 interactive repair cases)
import { t, el, createStepPlayer, createQuizBlock  } from "../engine.js";

export function mountW3Clinic(container, onComplete) {
  const steps = [
    {
      badge: t("Case 1 / 2 · Dummy Prediction Error", "练习 1 / 2 · Dummy 组间预测值算错"),
      badgeTone: "coral",
      title: t("A student mistook the dummy slope for the group mean!", "同学把 Dummy 斜率当成了该组自己的平均分！"),
      body:
        t("The model <code>lm(Price ~ DriveTrain)</code> (reference = <code>4WD</code>) outputs: <code>(Intercept) = 17.6</code>, <code>DriveTrainFront = −0.1</code>, <code>DriveTrainRear = +11.3</code>. A student says: <em>“The predicted average price for Rear is $11,300!”</em> Fix this:", "模型 <code>lm(Price ~ DriveTrain)</code>（参考组为 <code>4WD</code>）输出：<code>(Intercept) = 17.6</code>，<code>DriveTrainFront = −0.1</code>，<code>DriveTrainRear = +11.3</code>。同学说：<em>「Rear 组的预测平均车价就是 11.3 千美元！」</em> 帮他修好："),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Bug:</strong> Confusing the difference from the reference group with the group's own predicted mean!", "<strong>病灶：</strong>把与参考组的「差值」误当成了该组的「绝对预测值」！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Predicted mean for Rear = intercept + slope = <strong>17.6 + 11.3 = 28.9</strong> ($28,900); 11.3 is only how much Rear exceeds the 4WD reference group.", "A. Rear 组的预测平均车价 = 截距 + 斜率 = <strong>17.6 + 11.3 = 28.9</strong> 千美元；11.3 只是 Rear 比参考组 4WD <strong>多出</strong>的部分。"),
              t("B. Predicted Rear price = 17.6 − 0.1 + 11.3 = 28.8.", "B. Rear 组预测车价 = 17.6 − 0.1 + 11.3 = 28.8 千美元。"),
              t("C. The student is right: 11.3 is the predicted Rear price.", "C. 同学说得对，11.3 就是 Rear 组的预测车价。"),
            ],
            correctIndex: 0,
            okText: t("<strong>Fixed!</strong> For Rear, set <code>D_Rear = 1, D_Front = 0</code> → <code>17.6 + 0 + 11.3 = 28.9</code>.", "<strong>修复成功！</strong> 预测 Rear 组时，<code>D_Rear = 1, D_Front = 0</code>，代入方程得 <code>17.6 + 0 + 11.3 = 28.9</code>。"),
            badText: t("Plug in 0 and 1: for Rear, <code>D_Front = 0</code> and <code>D_Rear = 1</code>—never set both dummies to 1!", "代入 0/1 试试！属于 Rear 组时，<code>D_Front = 0</code> 且 <code>D_Rear = 1</code>，绝不会把两个 dummy 同时设为 1！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Predicted Rear mean = 17.6 + 11.3 = 28.9.", "<strong>已修复：</strong>Rear 组预测均值 = 17.6 + 11.3 = 28.9。");
              unlock();
            },
          })
        );
      },
    },
    {
      badge: t("Case 2 / 2 · Picking Models by R²", "练习 2 / 2 · 拿 R² 选复杂模型"),
      badgeTone: "coral",
      title: t("Fix the mistake of picking whichever model has higher R²", "修复「谁 R² 大就选谁」的选模错误"),
      body:
        t("A teammate adds 4 predictors: <code>Multiple R-squared</code> ticks up from 0.580 to 0.592, but <code>Adjusted R-squared</code> drops from 0.565 to 0.541 and <code>anova(m1, m2)</code> has p = 0.42. They say: <em>“R² went up, so we must keep all 4!”</em>", "队友往模型里新塞了 4 个变量，看到 <code>Multiple R-squared</code> 从 0.580 涨到了 0.592，但 <code>Adjusted R-squared</code> 从 0.565 跌到了 0.541，且 <code>anova(m1, m2)</code> 的 p = 0.42。他说：<em>「R² 涨了，说明这 4 个变量必须保留！」</em>"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        const banner = el("div", { className: "clinic-banner", html: t("<strong>Bug:</strong> Trusting plain R² while ignoring the drop in Adjusted R² and non-significant ΔF!", "<strong>病灶：</strong>盲信只升不降的 Multiple R²，忽略了 Adjusted R² 下降与 ΔF 不显著！") });
        stageHost.appendChild(banner);
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. Keep any predictors that raise Multiple R² even slightly.", "A. 只要 Multiple R² 涨了一点点，就一定要保留新变量。"),
              t("B. <strong>Do not keep them:</strong> plain R² always rises when adding predictors; here Adjusted R² fell and ΔF p = 0.42 is not significant, so the 4 predictors add no real improvement.", "B. <strong>不应该保留：</strong>普通 R² 加任何变量都会涨；这里 Adjusted R² 反而下降且增量 F 检验 p = 0.42 不显著，说明这 4 个变量没有提供有效增量信息。"),
              t("C. Add 10 more predictors to push R² up to 0.90.", "C. 应该再多塞 10 个变量把 R² 拉到 0.90。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Fixed!</strong> Never compare models of different sizes using plain R²—use <strong>Adjusted R²</strong>, nested <strong>anova ΔF</strong>, or Chapter 4's <strong>cross-validated test error</strong>.", "<strong>精准排雷！</strong> 比较不同复杂度的模型，绝不能只看普通 R²，要看 <strong>Adjusted R²</strong>、嵌套 <strong>ΔF (anova)</strong> 或 第 4 章 要学的 <strong>交叉验证测试误差</strong>。"),
            badText: t("Plain R² rises even when you add pure random noise, so never use it to reward complexity!", "普通 R² 哪怕加纯随机数都会涨，所以绝不能用它直接奖励复杂模型！"),
            onPass: () => {
              banner.className = "clinic-banner fixed";
              banner.innerHTML = t("<strong>Fixed:</strong> Reject redundant predictors using Adjusted R² and nested anova.", "<strong>已修复：</strong>拒绝冗余变量，以 Adjusted R² 与嵌套 anova 检验为准。");
              unlock();
            },
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish clinic & open Chapter 3 cards", "急诊完成，解锁 第 3 章 工具卡"), onComplete });
}
