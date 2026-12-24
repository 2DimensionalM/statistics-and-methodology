// Stage 2.1: Data Science Cycle, Research Design (operationalization, analysis design, data sources), EDA, Anscombe, EDA vs CDA
import { t, el, svgEl, makePlot, createStepPlayer, createQuizBlock  } from "../engine.js";

const ANSCOMBE = {
  linear: [
    { x: 4, y: 4.26 }, { x: 5, y: 5.68 }, { x: 6, y: 7.24 }, { x: 7, y: 4.82 }, { x: 8, y: 6.95 },
    { x: 9, y: 8.81 }, { x: 10, y: 8.04 }, { x: 11, y: 8.33 }, { x: 12, y: 10.84 }, { x: 13, y: 7.58 }, { x: 14, y: 9.96 },
  ],
  curve: [
    { x: 4, y: 3.10 }, { x: 5, y: 4.74 }, { x: 6, y: 6.13 }, { x: 7, y: 7.26 }, { x: 8, y: 8.14 },
    { x: 9, y: 8.77 }, { x: 10, y: 9.14 }, { x: 11, y: 9.26 }, { x: 12, y: 9.13 }, { x: 13, y: 8.74 }, { x: 14, y: 8.10 },
  ],
  outlier: [
    { x: 4, y: 5.39 }, { x: 5, y: 5.73 }, { x: 6, y: 6.08 }, { x: 7, y: 6.42 }, { x: 8, y: 6.77 },
    { x: 9, y: 7.11 }, { x: 10, y: 7.46 }, { x: 11, y: 7.81 }, { x: 12, y: 8.15 }, { x: 13, y: 12.74 }, { x: 14, y: 8.84 },
  ],
};

export function mountW2Design(container, onComplete) {
  const steps = [
    {
      badge: t("Step 1 · Data Science Cycle", "第 1 步 · 数据科学周期"),
      title: t("The full Data Science Cycle, and which steps are always needed", "完整的 Data Science Cycle，以及哪几步永远必须做"),
      body:
        t("A data science project starts from a practical problem in the <strong>real world</strong> and goes back to the real world with an answer. The diagram below shows the whole <strong>Data Science Cycle</strong> (adapted from O’Neil &amp; Schutt, 2014). It is <strong>iterative</strong>: if a later step finds a problem, you go back to an earlier step instead of only changing the final model. Tap a step in the diagram to read what it does.<br/>The course conclusion is: <em>“In data science projects, we must always define the problem, collect data, process data, and clean the data.”</em>", "数据科学项目从<strong>现实世界 (real world)</strong> 里的实际问题出发，最后带着答案回到现实世界。下图是完整的<strong>数据科学周期 (Data Science Cycle)</strong>（改编自 O’Neil &amp; Schutt, 2014）。它是<strong>迭代循环</strong>的：后面某一步发现问题，就要回到前面相应的步骤去修正，而不是只改最后的模型。点图中的某一步，可以看它做什么。<br/>课程的结论是：<em>“在数据科学项目里，我们必须总是定义问题、收集数据、处理数据、清理数据。”</em>"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w2-flow'>
  <button class='w2-node start' data-k='0'>${t("Real world", "现实世界")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node req' data-k='1'>${t("Define problem", "定义问题")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node opt' data-k='2'>${t("Formulate hypotheses", "形成假设")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node req' data-k='3'>${t("Collect data", "收集数据")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node req' data-k='4'>${t("Process data", "处理数据")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node req' data-k='5'>${t("Clean data", "清理数据")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node mid' data-k='6'>${t("EDA", "EDA 探索性分析")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node mid' data-k='7'>${t("Well-understood data", "充分理解的数据")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node mid' data-k='8'>${t("Modeling / Testing", "建模／检验")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node mid' data-k='9'>${t("Evaluate results", "评估结果")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node mid' data-k='10'>${t("Report findings", "报告发现")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node mid' data-k='11'>${t("Build data product", "构建数据产品")}</button><span class='w2-arrow'>→</span>
  <button class='w2-node mid' data-k='12'>${t("Deploy", "部署")}</button>
</div>
<div class='w2-legend'><span><i class='w2-dot req'></i>${t("Always needed", "总是需要")}</span><span><i class='w2-dot opt'></i>${t("Only if possible", "若可能才做")}</span><span><i class='w2-dot mid'></i>${t("Depends on the goal", "视目标而定")}</span></div>
<div class='feedback-box ok w2-detail' style='margin-top:8px;'></div>`;
        const DETAIL = {
          "0": t("<strong>Real world</strong>: practical problems come from the real world, for example “How can we increase profits?”. The cycle starts here and ends here.", "<strong>现实世界</strong>：实际问题来自现实世界，例如“怎样提高利润？”。周期从这里开始，也回到这里。"),
          "1": t("<strong>Define problem</strong> (always needed): turn the practical problem into a clear research question. Without it you cannot decide which data you need, which analysis to use, or how to judge the result.", "<strong>定义问题</strong>（总是需要）：把实际问题变成清楚的研究问题。没有它，就无法决定需要什么数据、用什么分析、怎样判断结果。"),
          "2": t("<strong>Formulate hypotheses</strong> (if possible): write down the relationships you want to check <em>before</em> looking at the data. Not every analysis tests hypotheses; a purely descriptive or exploratory analysis can skip this step.", "<strong>形成假设</strong>（若可能才做）：在看数据<em>之前</em>写下要检验的关系。不是每个分析都检验假设；纯描述或纯探索的分析可以跳过这一步。"),
          "3": t("<strong>Collect data</strong> (always needed): get the data that this analysis will use. “Collect” here means <em>obtaining</em> data, and the data can be existing (secondary) data. You do not have to gather new data yourself, but an analysis can never happen without data.", "<strong>收集数据</strong>（总是需要）：拿到这次分析要用的数据。这里的“收集”指<strong>取得</strong>数据，而数据可以是已有的（二手）数据。你不必亲自重新采集新数据，但任何分析都不可能没有数据。"),
          "4": t("<strong>Process data</strong> (always needed): put the data into a form that can be analysed. For example, turn files into a table, join different sources, or convert a text column such as “€2,200” into a number.", "<strong>处理数据</strong>（总是需要）：把数据变成可以分析的形式。例如把文件整理成表格、合并不同来源，或把“€2,200”这样的文本列转成数字。"),
          "5": t("<strong>Clean data</strong> (always needed): check and fix problems in the records, such as missing values, impossible values, or codes like 999 that stand for missing.", "<strong>清理数据</strong>（总是需要）：检查并修正记录中的问题，例如缺失值、不可能的取值，或代表缺失的 999 之类的编码。"),
          "6": t("<strong>EDA</strong> (exploratory data analysis): use plots and summaries to understand the data. If EDA finds problems, go back and fix them in the processing or cleaning step (“Fix problems found in EDA”).", "<strong>EDA</strong>（探索性数据分析）：用图形和摘要理解数据。如果 EDA 发现问题，就回到处理或清理数据那一步去修正（图中的“Fix problems found in EDA”，即修正 EDA 发现的问题）。"),
          "7": t("<strong>Well-understood data</strong>: the data after EDA and cleaning. Only now can you trust what a model tells you.", "<strong>充分理解的数据</strong>：经过 EDA 和清理之后的数据。到这一步，才可以相信模型给出的结果。"),
          "8": t("<strong>Modeling / Testing</strong>: fit a model or test a hypothesis to answer the question defined at the start.", "<strong>建模／检验</strong>：拟合模型或检验假设，回答开始时定义的问题。"),
          "9": t("<strong>Evaluate results</strong>: check whether the results answer the question and make sense. Model building is <em>iterative</em>: if the evaluation is not good enough, go back and improve the model or the data.", "<strong>评估结果</strong>：检查结果是否回答了问题、是否合理。建模是<strong>迭代</strong>的：如果评估结果不够好，就回去改进模型或数据。"),
          "10": t("<strong>Report findings</strong>: explain the results to the audience.", "<strong>报告发现</strong>：向受众解释结果。"),
          "11": t("<strong>Build data product</strong>: sometimes the result is a product, such as a dashboard or an app, instead of or in addition to a report.", "<strong>构建数据产品</strong>：有时结果是一个产品，例如仪表盘或应用，用来代替报告或作为报告的补充。"),
          "12": t("<strong>Deploy</strong>: put the product or the findings to use in the real world. This can create new practical problems, and then the cycle starts again.", "<strong>部署</strong>：把产品或发现用到现实世界中。这可能带来新的实际问题，于是周期再次开始。"),
        };
        const detail = stageHost.querySelector(".w2-detail");
        const nodes = [...stageHost.querySelectorAll(".w2-node")];
        const show = (k) => { detail.innerHTML = DETAIL[k]; nodes.forEach((n) => n.classList.toggle("active", n.dataset.k === k)); };
        nodes.forEach((n) => n.onclick = () => show(n.dataset.k));
        show("1");
        extraHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Cycle step</th><th>Always needed?</th><th>Why</th></tr></thead><tbody><tr><td>Define problem</td><td><strong>Yes</strong></td><td>Every analysis needs a clear question.</td></tr><tr><td>Collect data</td><td><strong>Yes</strong></td><td>Data must be obtained, but it can be existing (secondary) data.</td></tr><tr><td>Process data</td><td><strong>Yes</strong></td><td>Data must be put into an analysable form.</td></tr><tr><td>Clean data</td><td><strong>Yes</strong></td><td>Problems in the records must be checked and fixed.</td></tr><tr><td>Formulate hypotheses</td><td>No, only if possible</td><td>Descriptive or exploratory analysis may have no hypotheses.</td></tr><tr><td>EDA, modeling, evaluation, reporting, product, deploy</td><td>Depends on the goal</td><td>For example, a project may end with a report and never build a product.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>周期步骤</th><th>总是需要吗？</th><th>为什么</th></tr></thead><tbody><tr><td>定义问题</td><td><strong>是</strong></td><td>每个分析都需要清楚的问题。</td></tr><tr><td>收集数据</td><td><strong>是</strong></td><td>数据必须取得，但可以是已有的（二手）数据。</td></tr><tr><td>处理数据</td><td><strong>是</strong></td><td>数据必须变成可分析的形式。</td></tr><tr><td>清理数据</td><td><strong>是</strong></td><td>记录中的问题必须检查和修正。</td></tr><tr><td>形成假设</td><td>否，若可能才做</td><td>描述性或探索性分析可以没有假设。</td></tr><tr><td>EDA、建模、评估、报告、产品、部署</td><td>视目标而定</td><td>例如，一个项目可能以报告结束，从不构建产品。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Quiz wording:</strong> Quiz 2 asks whether “Collect data” must be included in any data analysis, and the answer is <strong>False</strong>. Read it as: you do not have to collect <em>new</em> data yourself, because existing secondary data can be used. It does <strong>not</strong> mean that an analysis can run without data: the data still have to be obtained.", "<strong>测验措辞：</strong>Quiz 2 问“Collect data”是否必须包含在任何数据分析中，答案是 <strong>False（错）</strong>。要这样理解：你不必亲自收集<strong>新</strong>数据，因为可以使用已有的二手数据。这<strong>不</strong>表示分析可以没有数据：数据仍然必须取得。")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Short recap:</strong> always define the problem, collect (obtain) data, process data and clean data. Formulating hypotheses is optional. Collecting your own new data is not always preferred over secondary data (Step 5).", "<strong>小结：</strong>总是要定义问题、收集（取得）数据、处理数据、清理数据。形成假设是可选的。自己收集新数据并不总是比二手数据好（见第 5 步）。")}</div>`;
      },
    },
    {
      badge: t("Step 2 · Research Design in Data Science", "第 2 步 · 数据科学中的研究设计"),
      badgeTone: "teal",
      title: t("We rarely run experiments, but research design still matters", "我们很少亲自做实验，但研究设计仍然关键"),
      body:
        t("After the problem is defined, the next question is how to answer it. In data science, we <strong>rarely design experiments or empirical studies</strong> ourselves. We usually work with data that already exist or that someone else collected. <strong>A/B testing</strong> is an important exception: people are randomly assigned to version A or version B, and the outcomes are compared.<br/>Even without an experiment, <strong>research design is still crucial</strong>, because when you are asked to use data to answer a question, you must <strong>design an appropriate analysis</strong>. This has three parts, and the next three steps explain each one.", "定义问题之后，下一个问题是怎样回答它。在数据科学中，我们<strong>很少亲自设计实验或实证研究</strong>。我们通常使用已经存在的数据，或别人收集的数据。<strong>A/B 测试</strong>是一个重要例外：把人随机分配到 A 版本或 B 版本，然后比较结果。<br/>即使不做实验，<strong>研究设计仍然至关重要</strong>，因为当你被要求用数据回答一个问题时，你必须<strong>设计一个合适的分析</strong>。它包括三个部分，接下来三步分别讲解。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Part of designing the analysis</th><th>The question it answers</th></tr></thead><tbody><tr><td>1. Operationalize the research question</td><td>How do I turn a vague question into a rigorous, measurable one?</td></tr><tr><td>2. Choose a model, test, or algorithm</td><td>Which statistical model, statistical test, or machine learning algorithm can answer the well-operationalized question?</td></tr><tr><td>3. Think about data and data sources</td><td>What types of data and data sources will I need?</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>设计分析的部分</th><th>它回答的问题</th></tr></thead><tbody><tr><td>1. 操作化研究问题</td><td>怎样把模糊的问题变成严谨、可测量的问题？</td></tr><tr><td>2. 选择模型、检验或算法</td><td>哪个统计模型、统计检验或机器学习算法能回答这个已经操作化好的问题？</td></tr><tr><td>3. 思考数据与数据来源</td><td>我需要什么类型的数据和数据来源？</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("Research design decides what the data can tell us: who was measured, how variables were measured, and whether causes were manipulated. This matters for experiments and for observational studies alike. So the final exam statement “The research design is always crucial to data science whether you conduct an experiment or not” is correct.", "研究设计决定了数据能告诉我们什么：测量了谁、变量是怎么测量的、原因是否被操纵过。无论是实验研究还是观察研究，这一点都重要。所以期末题“无论是否做实验，研究设计对数据科学来说总是至关重要的”是正确的。")}</div>`;
      },
    },
    {
      badge: t("Step 3 · Operationalizing Questions", "第 3 步 · 操作化研究问题"),
      badgeTone: "teal",
      title: t("Turn a vague question into something measurable", "把模糊的问题变成可测量的问题"),
      body:
        t("A question such as <em>“How can we increase profits?”</em> cannot be analysed yet, because “increase” and “profits” are not precise. Making each vague part precise and measurable is called <strong>operationalizing</strong> the question. Tap an example below.", "像<em>“怎样提高利润？”</em>这样的问题还不能直接分析，因为“提高”和“利润”都不够精确。把每个模糊的部分变得精确、可测量，就叫<strong>操作化 (operationalizing)</strong>问题。点下面的例子看看。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='toggle-group'><button class='toggle-btn active' data-k='profit'>${t("Profits and advertising", "利润与广告")}</button><button class='toggle-btn' data-k='nurse'>${t("Hiring more nurses", "增聘护士")}</button></div><div class='w2-op' style='margin-top:8px;'></div>`;
        const OPS = {
          profit: `<div class='formula-box' style='margin-top:8px;'>${t("<strong>Starting question:</strong> “Will our profit increase if we spend more on advertising?”<br/>Two operationalized versions:<br/>1. <strong>Causal / intervention:</strong> “If we increase the quarterly TV, radio, or print advertising budgets by 10%, which will have the biggest effect on profits in the subsequent quarter?”<br/>2. <strong>Association:</strong> “Increased spending in which advertising medium is most strongly associated with increased profits in the following quarter?”", "<strong>起始问题：</strong>“如果我们在广告上花更多钱，利润会增加吗？”<br/>两种操作化写法：<br/>1. <strong>因果／干预：</strong>“如果把每季度的电视、广播或平面广告预算增加 10%，哪一种对下一季度的利润影响最大？”<br/>2. <strong>关联：</strong>“哪种广告媒介的支出增加，与下一季度利润的增加关联最强？”")}</div><div class='formula-box' style='margin-top:8px;'>${t("The causal version asks what happens when we <em>actively change</em> the budget. The association version only asks what moved together in the past. Moving together does not automatically tell us what an active change would do, because a third factor can raise both. For example, larger shops may spend more on advertising <em>and</em> have higher profits, even if advertising itself does not cause the profit.", "因果版本问的是我们<strong>主动改变</strong>预算之后会怎样。关联版本只问过去哪些东西一起变化。一起变化并不自动说明主动改变之后会怎样，因为第三个因素可能同时推高两者。例如，大商店可能广告花得多，<strong>同时</strong>利润也高，即使广告本身并没有带来利润。")}</div><div class='formula-box' style='margin-top:8px;'>${t("When you formulate a research question, you decide: <strong>How difficult will the analysis be? How good will the answer be? How long will it take?</strong> A causal question usually needs a stronger design, such as an A/B test, so it can be harder and slower, but its answer is stronger.", "提出研究问题时，你要决定：<strong>分析会有多难？答案会有多好？需要多长时间？</strong>因果问题通常需要更强的设计，例如 A/B 测试，所以可能更难、更慢，但它的答案更有力。")}</div>`,
          nurse: `<div class='formula-box' style='margin-top:8px;'>${t("<strong>Starting question:</strong> “Should our hospital hire more nurses?”<br/>We have to clarify the outcome. <strong>We need to pick a dependent variable!</strong> For example, “better” could mean:<br/>• Will increasing the number of nurses improve <strong>patient safety</strong>?<br/>&nbsp;&nbsp;◦ reduce the number of <strong>hospital-acquired infections</strong>?<br/>&nbsp;&nbsp;◦ reduce the number of <strong>preventable medical errors</strong>? (Does this effect change with the <strong>type of nurses</strong> we hire?)<br/>• Will it improve <strong>patient satisfaction</strong>?<br/>• Will it reduce <strong>expenses</strong>?", "<strong>起始问题：</strong>“我们医院应该多聘护士吗？”<br/>我们必须澄清结果。<strong>我们需要选定一个因变量！</strong>例如，“更好”可以指：<br/>• 增加护士人数会改善<strong>病人安全</strong>吗？<br/>&nbsp;&nbsp;◦ 会减少<strong>医院获得性感染</strong>的数量吗？<br/>&nbsp;&nbsp;◦ 会减少<strong>可预防的医疗错误</strong>吗？（这个效果会随所聘<strong>护士类型</strong>而变吗？）<br/>• 会提高<strong>病人满意度</strong>吗？<br/>• 会降低<strong>费用</strong>吗？")}</div><div class='formula-box' style='margin-top:8px;'>${t("Each choice of outcome leads to different data and possibly a different answer. So the outcome must be chosen and written down before the analysis starts.", "每选一种结果，就需要不同的数据，也可能得到不同的答案。所以必须在分析开始之前选定结果并写下来。")}</div>`,
        };
        const op = stageHost.querySelector(".w2-op");
        const bs = [...stageHost.querySelectorAll(".toggle-btn")];
        const show = (k) => { op.innerHTML = OPS[k]; bs.forEach((b) => b.classList.toggle("active", b.dataset.k === k)); };
        bs.forEach((b) => b.onclick = () => show(b.dataset.k));
        show("profit");
        extraHost.innerHTML = `<div style='font-weight:700;margin-top:6px;'>${t("When you are given a research question, you must:", "拿到一个研究问题时，你必须：")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>#</th><th>What to do</th><th>Details</th></tr></thead><tbody><tr><td>1</td><td><strong>Understand exactly what is being asked.</strong></td><td>Never assume someone’s meaning. Ask for clarification, and explain the research question back to the asker.</td></tr><tr><td>2</td><td><strong>Convert each ambiguous aspect into something rigorous and quantifiable.</strong></td><td>Keep an open mind to alternative operationalizations. Consider how different operationalizations affect the complexity of the modeling and data, and the quality of your results.</td></tr><tr><td>3</td><td><strong>If possible, code the question into a set of hypotheses.</strong></td><td>Analyses with <strong>a priori hypotheses</strong> (stated before seeing the data) provide <strong>stronger</strong> answers to the original research question than analyses without hypotheses.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>#</th><th>做什么</th><th>细节</th></tr></thead><tbody><tr><td>1</td><td><strong>确保完全理解对方在问什么。</strong></td><td>绝不要猜测别人的意思。要请对方澄清，并把研究问题复述给提问的人。</td></tr><tr><td>2</td><td><strong>把每个模糊的方面变成严谨、可量化的东西。</strong></td><td>对不同的操作化方式保持开放态度。考虑不同的操作化会怎样影响建模和数据的复杂度，以及结果的质量。</td></tr><tr><td>3</td><td><strong>若可能，把问题写成一组假设。</strong></td><td>有<strong>先验假设</strong>（在看数据之前提出）的分析，对原始研究问题给出的答案比没有假设的分析<strong>更强</strong>。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Short recap:</strong> understand the question, make every vague part measurable, compare alternative versions, and if possible write a-priori hypotheses, because they give stronger answers.", "<strong>小结：</strong>先理解问题，把每个模糊部分变成可测量的量，比较不同写法，并在可能时写下先验假设，因为它们给出的答案更强。")}</div>`;
      },
    },
    {
      badge: t("Step 4 · Designing the Analysis", "第 4 步 · 设计分析"),
      badgeTone: "teal",
      title: t("Choose a model or test that matches the question", "选择与问题匹配的模型或检验"),
      body:
        t("Once the research question is well operationalized, you convert it into some type of <strong>model or test</strong>. Two questions guide this choice: <strong>Is the problem supervised or unsupervised?</strong> and <strong>Is the question inference-related or prediction-related?</strong> Practical limits outside the statistics, called <strong>extrinsic limitations</strong>, also shape the choice.", "研究问题操作化好之后，你要把它转化成某种<strong>模型或检验</strong>。两个问题指导这个选择：<strong>这是监督问题还是非监督问题？</strong>以及<strong>这是推断问题还是预测问题？</strong>统计之外的实际限制，叫<strong>外在约束 (extrinsic limitations)</strong>，也会影响选择。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Decision</th><th>One side</th><th>Other side</th></tr></thead><tbody><tr><td>Supervised or unsupervised?</td><td><strong>Supervised</strong>: the data contain a recorded outcome (label) to learn from, for example past customer records that say whether each customer left.</td><td><strong>Unsupervised</strong>: there is no given outcome; the goal is to find groups or structure in the data.</td></tr><tr><td>Inference or prediction?</td><td><strong>Inference</strong>: explain the relationships between variables, with uncertainty.</td><td><strong>Prediction</strong>: give the most accurate possible outcome for cases we have not seen.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>要决定的事</th><th>一边</th><th>另一边</th></tr></thead><tbody><tr><td>监督还是非监督？</td><td><strong>监督学习</strong>：数据里有已记录的结果（标签）可以学习，例如过去的客户记录里写着每位客户是否流失。</td><td><strong>非监督学习</strong>：没有给定的结果；目标是在数据中寻找群组或结构。</td></tr><tr><td>推断还是预测？</td><td><strong>推断</strong>：解释变量之间的关系，并给出不确定性。</td><td><strong>预测</strong>：对未见过的对象，尽可能准确地给出结果。</td></tr></tbody></table></div>")}
<div style='font-weight:700;margin-top:10px;'>${t("Extrinsic limitations that can constrain the analysis", "可能限制分析的外在约束")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Limitation</th><th>Question to ask</th></tr></thead><tbody><tr><td>Characteristics of your audience</td><td>Can your audience understand the results of your analysis?</td></tr><tr><td>Ethical issues or security concerns</td><td>Would it be ethical to conduct an experiment? Are you allowed to talk about the analyses to external parties?</td></tr><tr><td>Limited technology, expertise, or other resources</td><td>Do you have access to a supercomputer? Do you have the needed expertise?</td></tr><tr><td>Deadlines</td><td>Do you choose an acceptable analysis that takes 10 days over an analysis that takes a year?</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>约束</th><th>要问的问题</th></tr></thead><tbody><tr><td>受众的特点</td><td>你的受众能理解你的分析结果吗？</td></tr><tr><td>伦理问题或安全顾虑</td><td>做这个实验符合伦理吗？你可以向外部人员谈论这些分析吗？</td></tr><tr><td>技术、专业能力或其他资源有限</td><td>你能用上超级计算机吗？你有所需的专业能力吗？</td></tr><tr><td>期限</td><td>你会选择 10 天能完成、可以接受的分析，而不是要花一年的分析吗？</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Short recap:</strong> match the model or test to the question (supervised vs unsupervised, inference vs prediction), and check the audience, ethics and security, resources, and deadlines.", "<strong>小结：</strong>让模型或检验与问题匹配（监督 vs 非监督，推断 vs 预测），并检查受众、伦理与安全、资源和期限。")}</div>`;
      },
    },
    {
      badge: t("Step 5 · Data & Data Sources", "第 5 步 · 数据与数据来源"),
      badgeTone: "teal",
      title: t("What data do you need, and can secondary data do the job?", "需要什么数据？二手数据能胜任吗？"),
      body:
        t("After you know which analysis you want to do, you need to collect the necessary data. The data must measure the <strong>key constructs</strong> in your question. A construct is the idea you want to study, such as patient safety. A <strong>variable</strong> is how that idea is recorded, such as the number of infections. If a construct is very rare, a more common <strong>proxy</strong> (another measured variable that stands in for it) may be needed, but a proxy is not the construct itself.", "知道想做哪种分析之后，就需要收集必要的数据。数据必须测量问题中的<strong>关键构念 (constructs)</strong>。构念是你想研究的概念，例如病人安全。<strong>变量</strong>是记录这个概念的方式，例如感染次数。如果某个构念非常少见，可能需要更常见的<strong>代理变量 (proxy)</strong>（用另一个测到的变量来代表它），但代理变量并不等于构念本身。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div style='font-weight:700;'>${t("Questions about the data you need", "关于所需数据的问题")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Question</th><th>Why it matters</th></tr></thead><tbody><tr><td>What variables are required to quantify the key constructs? Are they measurable, or do they need to be constructed?</td><td>The data must record the constructs in the question.</td></tr><tr><td>Are any key constructs very rare? Are there more prevalent proxies?</td><td>A rare construct may give too few cases to analyse.</td></tr><tr><td>Do you need experimental data? What is the cost-benefit trade-off of collecting it?</td><td>Experimental data can answer causal questions, but it costs time and money.</td></tr><tr><td>What sample size is required? Do you have a priori knowledge about it?</td><td>Too few cases give imprecise answers.</td></tr><tr><td>Do the earlier limitations also apply here (deadlines, security, …)?</td><td>Deadlines or security rules can limit which data you can get.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>问题</th><th>为什么重要</th></tr></thead><tbody><tr><td>量化关键构念需要哪些变量？它们可以直接测量，还是需要构造？</td><td>数据必须记录问题中的构念。</td></tr><tr><td>有没有关键构念非常少见？有没有更常见的代理变量？</td><td>少见的构念可能只有太少的个案可供分析。</td></tr><tr><td>需要实验数据吗？收集实验数据的成本与收益如何权衡？</td><td>实验数据能回答因果问题，但要花时间和金钱。</td></tr><tr><td>需要多大的样本量？对此有没有事先的了解？</td><td>个案太少，答案就不精确。</td></tr><tr><td>前面的限制在这里也适用吗（期限、安全……）？</td><td>期限或安全规定可能限制你能拿到哪些数据。</td></tr></tbody></table></div>")}
<div style='font-weight:700;margin-top:10px;'>${t("Can you use secondary data instead of collecting new data?", "能用二手数据代替收集新数据吗？")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Question</th><th>What to check</th></tr></thead><tbody><tr><td>Do you have access to the necessary secondary data?</td><td>Are there avenues or connections you can use to get access?</td></tr><tr><td>Does the data require special processing?</td><td>Do you have the skills to do it, or access to someone who has them?</td></tr><tr><td>What is the quality of the available data?</td><td>Poor measurement or many errors weaken the answer.</td></tr><tr><td>How well can different data sources be merged?</td><td>Are there alternative sources that provide better coverage?</td></tr><tr><td>Do you have a viable “Plan B” data source?</td><td>If the first source fails, you still need data.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>问题</th><th>要检查什么</th></tr></thead><tbody><tr><td>你能获得所需的二手数据吗？</td><td>有没有可以利用的途径或人脉来获得访问权限？</td></tr><tr><td>数据需要特殊处理吗？</td><td>你有处理它的技能吗？或者能找到有这些技能的人吗？</td></tr><tr><td>现有数据的质量如何？</td><td>测量差或错误多，会削弱答案。</td></tr><tr><td>不同数据来源能多好地合并？</td><td>有没有覆盖更好的替代来源？</td></tr><tr><td>你有可行的“Plan B”数据来源吗？</td><td>如果第一个来源不行，你仍然需要数据。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Lecture question:</strong> “Collecting own data is always preferred over secondary data.” This is <strong>False</strong>. Secondary data can be large, well measured, and cheaper, so own data is not always better. You compare access, processing, quality, merging, coverage, and a Plan B.", "<strong>课堂提问：</strong>“自己收集的数据总是比二手数据好。”这是<strong>错的 (False)</strong>。二手数据可能规模大、测量好、更便宜，所以自己的数据并不总是更好。你要比较获取途径、处理、质量、合并、覆盖范围和 Plan B。")}</div>`;
      },
    },
    {
      badge: t("Step 6 · Experiment vs Observational", "第 6 步 · 实验 vs 观察"),
      title: t("Causation depends on randomization, not the formula", "能不能下因果结论，看研究设计有没有随机分组！"),
      body:
        t("In Chapter 1 we fit lines to clean data. In the real world, <strong>Research Design</strong> decides whether you can claim causation: only a <strong>randomized experiment</strong> breaks <strong>confounders</strong> through random assignment, while an <strong>observational study</strong> shows association only! In data science we rarely design experiments ourselves; <strong>A/B testing</strong> is an important exception (Step 2).", "第 1 章我们直接拿着干净数据画直线。但真实世界里，<strong>研究设计 (Research Design)</strong> 决定你能不能下因果结论：只有<strong>随机对照实验 (Experiment)</strong> 才能通过随机分组排除<strong>混淆变量 (Confounder)</strong>；<strong>观察性研究 (Observational Study)</strong> 只能看关联！数据科学中我们很少亲自设计实验；<strong>A/B 测试</strong>是一个重要例外（见第 2 步）。"),
      mount({ stageHost, extraHost }) {
        let mode = "obs";
        const svg = svgEl("svg", { class: "svg-stage", viewBox: "0 0 360 165" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const bObs = el("button", { className: "toggle-btn active", text: t("Observational (confounded)", "观察性研究（有混淆）") });
        const bExp = el("button", { className: "toggle-btn", text: t("Randomized Experiment (causal)", "随机实验（可推因果）") });
        toggle.appendChild(bObs); toggle.appendChild(bExp);
        extraHost.appendChild(toggle);

        function box(x, y, w, h, label, fill, stroke, tc = "#1F2421") {
          const g = svgEl("g");
          g.appendChild(svgEl("rect", { x, y, width: w, height: h, rx: 10, fill, stroke, "stroke-width": 1.6 }));
          const t = svgEl("text", { x: x + w / 2, y: y + h / 2 + 4, "text-anchor": "middle", fill: tc, "font-size": 12, "font-weight": 700 });
          t.textContent = label;
          g.appendChild(t);
          return g;
        }
        function draw() {
          svg.innerHTML = "";
          if (mode === "obs") {
            svg.appendChild(box(120, 12, 120, 36, t("Confounder Z (e.g., Heat)", "混淆 Z (如气温)"), "#FFF4E6", "#E8590C", "#9C3608"));
            svg.appendChild(box(24, 106, 112, 38, t("X (Ice Cream)", "X (冰淇淋销量)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(box(224, 106, 112, 38, t("Y (Drownings)", "Y (溺水人数)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(svgEl("line", { x1: 155, y1: 48, x2: 88, y2: 106, stroke: "#E8590C", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 205, y1: 48, x2: 272, y2: 106, stroke: "#E8590C", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 136, y1: 125, x2: 224, y2: 125, stroke: "#8C928C", "stroke-width": 2, "stroke-dasharray": "5 3" }));
            const lbl = svgEl("text", { x: 180, y: 118, "text-anchor": "middle", fill: "#E03131", "font-size": 10.5, "font-weight": 700 });
            lbl.textContent = t("Spurious link ≠ causation", "虚假相关 ≠ 因果");
            svg.appendChild(lbl);
          } else {
            svg.appendChild(box(106, 12, 148, 36, t("Randomization", "随机分组 (Randomization)"), "#E6FCF5", "#0CA678", "#087F5B"));
            svg.appendChild(box(24, 106, 112, 38, t("X (Treatment)", "X (主动干预)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(box(224, 106, 112, 38, t("Y (Outcome)", "Y (结果指标)"), "#EDF2FF", "#3B5BDB", "#3B5BDB"));
            svg.appendChild(svgEl("line", { x1: 155, y1: 48, x2: 88, y2: 106, stroke: "#0CA678", "stroke-width": 2.2 }));
            svg.appendChild(svgEl("line", { x1: 136, y1: 125, x2: 224, y2: 125, stroke: "#0CA678", "stroke-width": 2.2 }));
            const lbl = svgEl("text", { x: 180, y: 118, "text-anchor": "middle", fill: "#0CA678", "font-size": 10.5, "font-weight": 700 });
            lbl.textContent = t("Confounders broken → causal", "切断混淆 → 可推因果");
            svg.appendChild(lbl);
          }
        }
        bObs.onclick = () => { mode = "obs"; bObs.classList.add("active"); bExp.classList.remove("active"); draw(); };
        bExp.onclick = () => { mode = "exp"; bExp.classList.add("active"); bObs.classList.remove("active"); draw(); };
        draw();
      },
    },
    {
      badge: t("Step 7 · What Is EDA?", "第 7 步 · 什么是 EDA？"),
      badgeTone: "teal",
      title: t("EDA: a mindset for exploring data, with its toolbox and data screening", "EDA：一种探索数据的思维方式，以及它的工具箱和数据筛查"),
      body:
        t("<strong>Exploratory data analysis (EDA)</strong> is a way to <strong>interactively analyze and explore your data</strong>. It was introduced and formalized in the book <em>Exploratory Data Analysis</em> by <strong>Tukey (1977)</strong>. EDA is <strong>more of a mindset than a specific set of techniques or steps</strong>. It is often contrasted with strict hypothesis testing, and it is very useful, even necessary, when you face <strong>strange new data</strong>. If you naively throw a model at your data, you cannot trust the results (next step).", "<strong>探索性数据分析 (exploratory data analysis, EDA)</strong> 是一种<strong>交互式地分析和探索数据</strong>的方式。它由 <strong>Tukey（1977）</strong> 的著作《Exploratory Data Analysis》引入并系统化。EDA <strong>更多是一种思维方式，而不是固定的一套技术或步骤</strong>。它常与严格的假设检验相对照；当你面对<strong>陌生、奇怪的新数据</strong>时，它非常有用，甚至必不可少。如果不管三七二十一就把模型套到数据上，就不能相信结果（见下一步）。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div style='font-weight:700;'>${t("The EDA toolbox", "EDA 工具箱")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Statistical graphics</th><th>What it shows</th></tr></thead><tbody><tr><td>Histogram</td><td>How often values of one numeric variable fall in each interval; shows the shape, for example skewness.</td></tr><tr><td>Boxplot</td><td>The median, quartiles, spread, and extreme values.</td></tr><tr><td>Scatterplot</td><td>Pairs of values of two variables; shows whether the relationship is roughly linear.</td></tr><tr><td>Traceplot</td><td>How a quantity moves along an order or over time; shows whether a process is stable or drifting.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>统计图形</th><th>它显示什么</th></tr></thead><tbody><tr><td>直方图 (Histogram)</td><td>一个数值变量的值落在各区间的频数；显示分布形状，例如是否偏斜。</td></tr><tr><td>箱线图 (Boxplot)</td><td>中位数、四分位数、离散程度和极端值。</td></tr><tr><td>散点图 (Scatterplot)</td><td>两个变量配对的点；显示关系是否大致是直线。</td></tr><tr><td>轨迹图 (Traceplot)</td><td>一个量沿某种顺序或随时间的变化；显示过程是否稳定或在漂移。</td></tr></tbody></table></div>")}
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Summary statistics</th><th>Examples</th></tr></thead><tbody><tr><td>Measures of central tendency</td><td>Mean, median: the typical level.</td></tr><tr><td>Measures of dispersion</td><td>Standard deviation, range: how spread out the values are.</td></tr><tr><td>Order statistics</td><td>Values by position after sorting from small to large, such as the minimum, quartiles, and maximum.</td></tr><tr><td>Counts and cross tabulations</td><td>How many cases are in each category, and in each combination of two categories.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>汇总统计</th><th>例子</th></tr></thead><tbody><tr><td>集中趋势量数</td><td>平均数、中位数：典型水平。</td></tr><tr><td>离散量数</td><td>标准差、极差：数值分散的程度。</td></tr><tr><td>顺序统计量 (Order statistics)</td><td>把数值从小到大排序后，某个位置上的值，例如最小值、四分位数、最大值。</td></tr><tr><td>计数与交叉表</td><td>每个类别有多少个案，以及两个类别的每种组合有多少个案。</td></tr></tbody></table></div>")}
<div style='font-weight:700;margin-top:10px;'>${t("Data screening and cleaning: an equally important part of EDA", "数据筛查与清理：EDA 同样重要的一部分")}</div>
${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>Problem</th><th>Example</th></tr></thead><tbody><tr><td><strong>Missing data</strong></td><td>Empty cells, or codes such as 999 or 88 that stand for missing.</td></tr><tr><td><strong>Outliers</strong></td><td>Values far away from most other values.</td></tr><tr><td><strong>Invalid values</strong></td><td>Impossible values, such as an exam score of 900 out of 100.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>问题</th><th>例子</th></tr></thead><tbody><tr><td><strong>缺失数据</strong></td><td>空格，或代表缺失的 999、88 之类的编码。</td></tr><tr><td><strong>异常值 (Outliers)</strong></td><td>远离大多数其他数值的值。</td></tr><tr><td><strong>无效值 (Invalid values)</strong></td><td>不可能的值，例如满分 100 的考试得了 900 分。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>A real lesson from the recap lecture:</strong> hospital data often encode missing values as numbers. Analysts must know the plausible range of each variable. The lecturer once removed 999 but missed 88 as a missing-data code, and unfamiliar blood measures made the problem harder to spot. The fix: use <strong>histograms to spot implausible values</strong>, and always check whether the data make sense before analysis.", "<strong>复盘课里的真实教训：</strong>医院数据常常把缺失值编码成数字。分析者必须知道每个变量的合理取值范围。讲者曾删掉了 999，却漏掉了作为缺失编码的 88，而不熟悉的血液指标让问题更难发现。对策：用<strong>直方图找出不合常理的值</strong>，并在分析前始终检查数据是否合理。")}</div>`;
      },
    },
    {
      badge: t("Step 8 · Why Plot First (EDA)", "第 8 步 · 为什么必须做 EDA"),
      badgeTone: "teal",
      title: t("Anscombe's Quartet: identical summary numbers, totally different data", "Anscombe 四重奏：相同的回归摘要，完全不同的数据！"),
      body:
        t("Meet <strong>Anscombe's Quartet</strong>. Switch between the 3 datasets below: their <strong>means, slope (0.50), intercept (3.00), and R² (0.67) are practically identical</strong>! If you only read numbers without plotting (<span class='term-pill teal'>EDA</span>), curves and outliers will fool you. Note: the four sets are <strong>almost</strong> identical, not exactly identical (for example the intercepts are 3.0001, 3.001, 3.0025 and 3.0017).", "这就是著名的 <strong>Anscombe's Quartet</strong>。切换下面 3 组数据：它们的<strong>均值、斜率 (0.50)、截距 (3.00)、R² (0.67) 几乎完全一模一样</strong>！如果只看回归表不画图做 <span class='term-pill teal'>EDA (探索性数据分析)</span>，就会被曲线和异常点骗惨。注意：四组是<strong>几乎</strong>一样，不是完全一样（例如截距分别是 3.0001、3.001、3.0025、3.0017）。"),
      mount({ stageHost, extraHost }) {
        let key = "linear";
        const svg = svgEl("svg", { class: "svg-stage" });
        stageHost.appendChild(svg);

        const toggle = el("div", { className: "toggle-group", style: "margin-top:8px;" });
        const b1 = el("button", { className: "toggle-btn active", text: t("Clean linear", "正常直线") });
        const b2 = el("button", { className: "toggle-btn", text: t("Hidden curve", "隐藏弧线") });
        const b3 = el("button", { className: "toggle-btn", text: t("Single outlier", "单个异常点") });
        toggle.appendChild(b1); toggle.appendChild(b2); toggle.appendChild(b3);
        const strip = el("div", { className: "stat-strip" });
        extraHost.appendChild(toggle);
        extraHost.appendChild(strip);

        function draw() {
          const pts = ANSCOMBE[key];
          const { sx, sy, layer } = makePlot(svg, { xDomain: [2, 16], yDomain: [2, 14], xLabel: "X", yLabel: "Y" });
          layer.appendChild(svgEl("line", { x1: sx(2), y1: sy(3 + 0.5 * 2), x2: sx(16), y2: sy(3 + 0.5 * 16), stroke: "#3B5BDB", "stroke-width": 2.3 }));
          pts.forEach((p) => {
            const isOut = key === "outlier" && p.y > 12;
            layer.appendChild(svgEl("circle", { cx: sx(p.x), cy: sy(p.y), r: isOut ? 6.5 : 4.8, fill: isOut ? "#E03131" : "#1F2421", stroke: "#fff", "stroke-width": 1.2 }));
          });
          strip.innerHTML = "";
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("Intercept b₀", "截距 b₀") }), el("span", { className: "v", text: "3.00" })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: t("Slope b₁", "斜率 b₁") }), el("span", { className: "v", text: "0.50" })]));
          strip.appendChild(el("div", { className: "stat-pill highlight" }, [el("span", { className: "k", text: "R²" }), el("span", { className: "v", text: "0.67" })]));
        }
        const btns = [b1, b2, b3], keys = ["linear", "curve", "outlier"];
        btns.forEach((b, i) => b.onclick = () => { key = keys[i]; btns.forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(); });
        draw();
      },
    },
    {
      badge: t("Step 9 · EDA and CDA", "第 9 步 · EDA 与 CDA 的配合"),
      badgeTone: "coral",
      title: t("How EDA and CDA work together", "EDA 与 CDA 怎样配合"),
      body:
        t("<strong>Confirmatory data analysis (CDA)</strong> tests hypotheses that were stated <em>before</em> looking at the data. <strong>EDA</strong> looks at what the data show. The two can work together in several ways, and the rules below decide when a result can count as confirmation.", "<strong>验证性数据分析 (confirmatory data analysis, CDA)</strong> 检验在看数据<em>之前</em>就提出的假设。<strong>EDA</strong> 看数据里有什么。两者可以以几种方式配合，下面的规则决定一个结果什么时候能算作验证。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>How they relate</th><th>Rule</th></tr></thead><tbody><tr><td><strong>Either can stand alone.</strong></td><td>When the data are well understood, you can go directly to CDA. If you do not care about testing hypotheses, you can focus on EDA.</td></tr><tr><td><strong>EDA can generate hypotheses for CDA.</strong></td><td>But hypotheses must be <strong>generated and tested on separate data</strong>.</td></tr><tr><td><strong>EDA can sanity-check hypotheses.</strong></td><td>A hypothesis that <strong>fails a sanity check should be treated as rejected</strong>. You <strong>cannot modify hypotheses</strong> based on these checks and still test the new hypotheses with the <strong>same data</strong>.</td></tr></tbody></table></div>", "<div class='w2-tblwrap'><table class='w2-tbl left'><thead><tr><th>两者的关系</th><th>规则</th></tr></thead><tbody><tr><td><strong>两者都可以单独进行。</strong></td><td>当数据已经充分理解时，可以直接做 CDA。如果不关心检验假设，可以只做 EDA。</td></tr><tr><td><strong>EDA 可以为 CDA 产生假设。</strong></td><td>但假设必须<strong>在不同的数据上产生和检验</strong>。</td></tr><tr><td><strong>EDA 可以对假设做合理性检查。</strong></td><td><strong>没有通过合理性检查的假设，应当视为被拒绝。</strong>你<strong>不能</strong>根据这些检查修改假设，再用<strong>同一份数据</strong>检验新的假设。</td></tr></tbody></table></div>")}
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Quiz 2 example:</strong> we hypothesize a linear relationship between income and life satisfaction, but the scatter plot clearly shows a curve. The best action is to <strong>report that the data contradict the hypothesis</strong> by showing a nonlinear trend, and to suggest that future research explore a nonlinear trend. Ignoring the plot keeps a wrong model. Changing the hypothesis to “we expected a curve” and then using the nonlinear model changes the hypothesis <em>after</em> seeing the data, so it is not a confirmation.", "<strong>Quiz 2 例子：</strong>我们假设收入与生活满意度之间是线性关系，但散点图清楚地显示是曲线。最好的做法是<strong>报告数据与假设矛盾</strong>，指出存在非线性趋势，并建议未来研究探索非线性趋势。忽略图形会保留错误的模型。把假设改成“我们预期是曲线”，再用非线性模型，是在看过数据<em>之后</em>改假设，所以这不算验证。")}</div>
<div class='formula-box' style='margin-top:8px;'>${t("<strong>Short recap:</strong> EDA generates and checks ideas; CDA confirms hypotheses on separate data. A failed sanity check means the hypothesis is rejected.", "<strong>小结：</strong>EDA 产生并检查想法；CDA 在另一份数据上验证假设。没有通过合理性检查，就意味着假设被拒绝。")}</div>`;
      },
    },
    {
      badge: t("Step 10 · Quick Check", "第 10 步 · 过关小测"),
      badgeTone: "amber",
      title: t("Quick Check: Data Science Cycle & EDA/CDA", "过关小测：Data Science Cycle 与 EDA/CDA"),
      body:
        t("During <strong>EDA</strong>, you notice coffee cups correlate with Wednesday grades, so you immediately run a p-value on the <strong>same dataset</strong> and claim you confirmed a new hypothesis. Meanwhile someone says every analysis must collect brand-new data. Which is right?", "你在做 <strong>EDA</strong> 时意外发现「喝咖啡杯数」和「周三成绩」相关性很高，于是立刻用<strong>同一份数据</strong>跑了 p 值检验并宣称「严格验证了新假设」。同时有人说「每次分析都必须亲自重新收集新数据」。哪项判断正确？"),
      requireUnlock: true,
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class="formula-box" style="margin:0;">${t("EDA (generate) ≠ CDA (confirm independently) &nbsp;|&nbsp; Define Problem always required", "EDA（产生假设） ≠ CDA（独立验证） &nbsp;|&nbsp; Define Problem 永远必须")}</div>`;
        extraHost.appendChild(
          createQuizBlock({
            options: [
              t("A. As long as p < 0.05, the hypothesis is confirmed; and you must always collect new data.", "A. 只要 p < 0.05 就算严格验证了假设；且每次分析都必须自己重新 Collect data。"),
              t("B. Both claims are wrong: (1) you cannot explore and confirm on the same data (mixing <strong>EDA and CDA</strong>—confirm on independent data); (2) <strong>Define problem</strong> is always required, but you do not have to collect <em>new</em> data yourself, because existing secondary data can be used (data still have to be obtained).", "B. 两者都错了：① 不能在同一批数据里先探索再验证（混淆了 <strong>EDA 与 CDA</strong>，应另用独立数据做 CDA）；② Data Science Cycle 中 <strong>Define problem</strong> 必须做，但不必亲自收集<em>新</em>数据，因为可以使用已有的二手数据（数据仍然必须取得）。"),
              t("C. Test 50 more variables and publish whichever has the smallest p-value.", "C. 应该多试 50 个变量，挑 p 值最小的那个直接发表。"),
            ],
            correctIndex: 1,
            okText: t("<strong>Spot on!</strong> You kept EDA and CDA separate and nailed what is required vs optional in the Data Science Cycle.", "<strong>全部答对！</strong> 既防住了 EDA/CDA 混淆，也记牢了 Data Science Cycle 的必选与可选步骤！"),
            badText: t("Check Steps 1 and 9: never explore and confirm on the same data, and you do not have to collect new data yourself when existing data work!", "回顾第 1 步和第 9 步：不能在同一份数据上既探索又验证，而且有现成数据可用时，不必亲自收集新数据！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.1 & explore missing data", "完成 2.1，认识缺失值与描述指标"), onComplete });
}

