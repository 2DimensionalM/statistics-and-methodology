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
      badge: t("Step 1 · The Data Science Cycle", "第 1 步 · 数据科学周期"),
      title: t("From a real-world problem back to the real world", "从现实问题出发，再回到现实世界"),
      body:
        t("Every project starts with a real-world question and follows a <strong>cycle</strong> (adapted from O’Neil &amp; Schutt, 2014). <strong>green-edged</strong> stages are always needed.", "每个项目都从一个现实问题开始，并沿着一个<strong>循环</strong>推进（改编自 O’Neil &amp; Schutt，2014）。<strong>绿色边框</strong>的阶段总是需要。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-flow'><button class='w3-node ' data-k='0'>${t("Real world", "现实世界")}</button><span class='w3-arrow'>→</span><button class='w3-node req' data-k='1'>${t("Define problem", "定义问题")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='2'>${t("Formulate hypotheses", "形成假设")}</button><span class='w3-arrow'>→</span><button class='w3-node req' data-k='3'>${t("Collect data", "收集数据")}</button><span class='w3-arrow'>→</span><button class='w3-node req' data-k='4'>${t("Process data", "处理数据")}</button><span class='w3-arrow'>→</span><button class='w3-node req' data-k='5'>${t("Clean data", "清理数据")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='6'>${t("EDA", "EDA")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='7'>${t("Well-understood data", "充分理解的数据")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='8'>${t("Modeling / Testing", "建模／检验")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='9'>${t("Evaluate results", "评估结果")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='10'>${t("Report findings", "报告发现")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='11'>${t("Build data product", "构建数据产品")}</button><span class='w3-arrow'>→</span><button class='w3-node ' data-k='12'>${t("Deploy", "部署")}</button></div><div class='w3-back'>${t("↺ back to earlier steps when EDA or evaluation finds a problem · Deploy returns to the real world", "↺ EDA 或评估发现问题，就回到前面的步骤 · 部署后回到现实世界")}</div><div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='w3-player'><button class='btn btn-secondary w3-prev'>${t("◀ Previous stage", "◀ 上一阶段")}</button><button class='btn btn-primary w3-next'>${t("Next stage ▶", "下一阶段 ▶")}</button></div><div class='w3-cap w3-count'></div><div class='recap-box' style='margin-top:8px;'>${t("<strong>Always needed:</strong> define the problem, collect, process and clean the data. “Collect” means <em>obtaining</em> data, which can be existing secondary data. Hypotheses only if possible; EDA, modeling, reporting, product and deploy depend on the goal.", "<strong>总是需要：</strong>定义问题、收集、处理和清理数据。“收集”指<strong>取得</strong>数据，而数据可以是已有的二手数据。假设若可能才提出；EDA、建模、报告、产品、部署视目标而定。")}</div>`;
        const D = {
          "0": t("<strong>Real world.</strong> A practical problem starts here, e.g. “How can we increase profits?”", "<strong>现实世界。</strong>实际问题从这里开始，例如“怎样提高利润？”"),
          "1": t("<strong>Define problem · always.</strong> Turn it into a clear research question. Without it, you cannot decide which data, which analysis, or how to judge the result.", "<strong>定义问题 · 总是需要。</strong>把它变成清楚的研究问题。没有它，就无法决定需要什么数据、用什么分析、怎样判断结果。"),
          "2": t("<strong>Formulate hypotheses · only if possible.</strong> Write down what you expect <em>before</em> seeing the data. A descriptive or exploratory analysis can have none.", "<strong>形成假设 · 若可能才做。</strong>在看数据<em>之前</em>写下你的预期。描述性或探索性分析可以没有假设。"),
          "3": t("<strong>Collect data · always.</strong> You need not collect <em>new</em> data yourself: existing (secondary) data can be used, but the data still have to be obtained.", "<strong>收集数据 · 总是需要。</strong>你不必亲自收集<em>新</em>数据：可以使用已有的（二手）数据，但数据仍然必须取得。"),
          "4": t("<strong>Process data · always.</strong> Put raw data into an analysable form, e.g. turn text “€2,200” into a number in a table.", "<strong>处理数据 · 总是需要。</strong>把原始数据变成可分析的形式，例如把文本“€2,200”转成表格里的数字。"),
          "5": t("<strong>Clean data · always.</strong> Missing or impossible values, e.g. 999 used as a missing code. Check and fix them.", "<strong>清理数据 · 总是需要。</strong>缺失或不可能的值，例如被当作缺失编码的 999，必须检查并修正。"),
          "6": t("<strong>EDA.</strong> Explore with plots and summaries. Problems found here send you back to fix the data.", "<strong>EDA。</strong>用图形和摘要探索。这里发现的问题会让你回去修正数据。"),
          "7": t("<strong>Well-understood data.</strong> Only now can you trust what a model says.", "<strong>充分理解的数据。</strong>到这一步，才可以相信模型的结果。"),
          "8": t("<strong>Modeling / Testing.</strong> Fit a model or test a hypothesis to answer the question.", "<strong>建模／检验。</strong>拟合模型或检验假设，回答研究问题。"),
          "9": t("<strong>Evaluate results.</strong> Do they answer the question? If not, go back: model building is iterative.", "<strong>评估结果。</strong>结果回答了问题吗？如果没有，就回去：建模是迭代的。"),
          "10": t("<strong>Report findings · depends on the goal.</strong> Explain the results to your audience. For example, a project may end with a report and never build a product.", "<strong>报告发现 · 视目标而定。</strong>向受众解释结果。例如，项目可能以报告结束，从不构建产品。"),
          "11": t("<strong>Build data product.</strong> Sometimes the result is a product, such as a dashboard or app.", "<strong>构建数据产品。</strong>有时结果是一个产品，例如仪表盘或应用。"),
          "12": t("<strong>Deploy.</strong> Use it in the real world, which can raise new problems and restart the cycle.", "<strong>部署。</strong>把它用到现实世界，这可能带来新问题，让周期重新开始。"),
        };
        const nodes = [...stageHost.querySelectorAll('.w3-node')];
        const detail = stageHost.querySelector('.w3-detail');
        let cur = 0;
        const show = () => { nodes.forEach((n, i) => { n.classList.toggle('cur', i === cur); n.classList.toggle('done', i < cur); n.classList.toggle('future', i > cur); }); detail.innerHTML = D[String(cur)]; extraHost.querySelector('.w3-count').textContent = (cur + 1) + ' / ' + nodes.length; };
        nodes.forEach((n, i) => n.onclick = () => { cur = i; show(); });
        extraHost.querySelector('.w3-prev').onclick = () => { cur = (cur + nodes.length - 1) % nodes.length; show(); };
        extraHost.querySelector('.w3-next').onclick = () => { cur = (cur + 1) % nodes.length; show(); };
        show();
      },
    },
    {
      badge: t("Step 2 · Research Design", "第 2 步 · 研究设计"),
      badgeTone: "teal",
      title: t("We rarely run experiments, yet research design still matters", "我们很少做实验，但研究设计仍然重要"),
      body:
        t("The cycle starts by defining the problem. To answer that question with data, you must <strong>design an appropriate analysis</strong>, and that has three parts. (In data science we <strong>rarely design experiments</strong> ourselves; <strong>A/B testing</strong> is an important exception.)", "循环从定义问题开始。要用数据回答这个问题，就必须<strong>设计一个合适的分析</strong>，它有三个部分。（在数据科学中，我们<strong>很少亲自设计实验</strong>；<strong>A/B 测试</strong>是一个重要例外。）"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-chips'><span class='w3-chip info'>A/B ${t("testing: random A vs B", "测试：随机分到 A 或 B")}</span></div>${t("<div class='w3-cards c1'><div class='w3-card info'><b>1 · Operationalize</b><span>Turn the question into something measurable</span></div><div class='w3-card info'><b>2 · Choose a model / test</b><span>Pick what can answer the question</span></div><div class='w3-card info'><b>3 · Data & sources</b><span>Know which data you need</span></div></div>", "<div class='w3-cards c1'><div class='w3-card info'><b>1 · 操作化</b><span>把问题变成可测量的东西</span></div><div class='w3-card info'><b>2 · 选择模型／检验</b><span>选出能回答问题的方法</span></div><div class='w3-card info'><b>3 · 数据与来源</b><span>弄清需要哪些数据</span></div></div>")}`;
        extraHost.innerHTML = `<div class='formula-box' style='margin-top:8px;'>${t("Research design decides what the data can tell us: who was measured, how, and whether causes were manipulated.", "研究设计决定数据能告诉我们什么：测量了谁、怎样测量、原因是否被操纵。")}</div>`;
      },
    },
    {
      badge: t("Step 3 · Three Moves", "第 3 步 · 三个动作"),
      badgeTone: "teal",
      title: t("When you receive a research question, do three things", "拿到研究问题时，做三件事"),
      body:
        t("Part 1 of that design is <strong>operationalizing</strong> the question. When you receive a question, do these three things; the next two steps show examples of move 2.", "设计的第 1 部分是把问题<strong>操作化</strong>。拿到问题时，做这三件事；接下来两步用例子说明第 2 个动作。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c1'><div class='w3-card info'><b>1 · Understand exactly what is asked</b><span>Never assume someone’s meaning. Ask for clarification, and explain the question back to the asker.</span></div><div class='w3-card info'><b>2 · Make every vague part quantifiable</b><span>Keep an open mind to alternatives. Compare how they change the complexity of modeling and data, and the quality of results.</span></div><div class='w3-card info'><b>3 · If possible, write hypotheses</b><span>Analyses with a priori hypotheses give stronger answers to the original question than analyses without them.</span></div></div>", "<div class='w3-cards c1'><div class='w3-card info'><b>1 · 完全理解对方在问什么</b><span>绝不猜测别人的意思。请对方澄清，并把问题复述给提问的人。</span></div><div class='w3-card info'><b>2 · 把每个模糊部分变成可量化的</b><span>对不同写法保持开放。比较它们会怎样改变建模和数据的复杂度，以及结果的质量。</span></div><div class='w3-card info'><b>3 · 若可能，写成假设</b><span>有先验假设的分析，对原始问题给出的答案比没有假设的分析更强。</span></div></div>")}`;
      },
    },
    {
      badge: t("Step 4 · Operationalizing", "第 4 步 · 操作化"),
      badgeTone: "teal",
      title: t("“How can we increase profits?” is not measurable yet", "“怎样提高利润？”还不能直接测量"),
      body:
        t("Move 2 means making each vague part precise and measurable: <strong>operationalizing</strong>. The same question can be sharpened in different ways, so switch between two versions of the advertising question.", "第 2 个动作就是把每个模糊的部分变得精确、可测量，这叫<strong>操作化 (operationalizing)</strong>。同一个问题可以有不同的清晰写法，切换看看广告问题的两种版本。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='toggle-group w3-toggle'><button class='toggle-btn active' data-k='c'>${t("Causal / intervention", "因果／干预")}</button><button class='toggle-btn' data-k='a'>${t("Association", "关联")}</button></div><div class='w3-op' style='margin-top:8px;'></div>`;
        extraHost.innerHTML = `${t("<div class='w3-cards c3'><div class='w3-card'><b>How difficult is the analysis?</b></div><div class='w3-card'><b>How good will the answer be?</b></div><div class='w3-card'><b>How long will it take?</b></div></div>", "<div class='w3-cards c3'><div class='w3-card'><b>分析有多难？</b></div><div class='w3-card'><b>答案会有多好？</b></div><div class='w3-card'><b>需要多长时间？</b></div></div>")}<div class='recap-box' style='margin-top:8px;'>${t("A causal question needs a stronger design, so it can be harder and slower, but its answer is stronger. Moving together in the past does not prove that an active change would do the same.", "因果问题需要更强的设计，所以可能更难、更慢，但答案更有力。过去一起变化，并不能证明主动改变之后也会这样。")}</div>`;
        const OP = {
          c: t("<div class='w3-card info'><b>Causal / intervention</b><span>“If we increase the quarterly TV, radio, or print advertising budgets by 10%, which will have the biggest effect on profits in the subsequent quarter?”</span></div><div class='w3-cap'>Asks what happens when we <strong>actively change</strong> the budget.</div>", "<div class='w3-card info'><b>因果／干预</b><span>“如果把每季度的电视、广播或平面广告预算增加 10%，哪一种对下一季度的利润影响最大？”</span></div><div class='w3-cap'>问的是我们<strong>主动改变</strong>预算之后会怎样。</div>"),
          a: t("<div class='w3-card'><b>Association</b><span>“Increased spending in which advertising medium is most strongly associated with increased profits in the following quarter?”</span></div><div class='w3-cap'>Asks what moved together in the past. Larger shops may spend more on ads <strong>and</strong> earn more, even if ads do not cause profit.</div>", "<div class='w3-card'><b>关联</b><span>“哪种广告媒介的支出增加，与下一季度利润的增加关联最强？”</span></div><div class='w3-cap'>问的是过去哪些东西一起变化。大商店可能广告花得多，<strong>同时</strong>赚得也多，即使广告并没有带来利润。</div>"),
        };
        const bs = [...stageHost.querySelectorAll('.toggle-btn')];
        const show = (k) => { stageHost.querySelector('.w3-op').innerHTML = OP[k]; bs.forEach((b) => b.classList.toggle('active', b.dataset.k === k)); };
        bs.forEach((b) => b.onclick = () => show(b.dataset.k));
        show('c');
      },
    },
    {
      badge: t("Step 5 · Pick the Outcome", "第 5 步 · 选定结果"),
      badgeTone: "teal",
      title: t("“Should our hospital hire more nurses?” — better at what?", "“医院该多聘护士吗？”——哪方面更好？"),
      body:
        t("Operationalizing also means choosing the outcome: <strong>we need to pick a dependent variable.</strong> Here “better” is vague, and each chip is one possible meaning.", "操作化还包括选定结果：<strong>我们需要选定一个因变量。</strong>这里的“更好”很模糊，每个标签是一种可能的含义。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-chips'><span class='w3-chip'>${t("Patient safety", "病人安全")}</span><span class='w3-chip'>${t("Hospital-acquired infections", "医院获得性感染")}</span><span class='w3-chip'>${t("Preventable medical errors", "可预防的医疗错误")}</span><span class='w3-chip'>${t("Patient satisfaction", "病人满意度")}</span><span class='w3-chip'>${t("Expenses", "费用")}</span></div><div class='w3-cards c1'><div class='w3-card warn'><b>${t("Nurse type", "护士类型")}</b><span>${t("The effect on medical errors may change with the type of nurses hired.", "对医疗错误的效果，可能随所聘护士的类型而变。")}</span></div></div>`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("Infections and medical errors are ways to <em>measure</em> the construct “patient safety”. Each choice of outcome needs different data and can give a different answer.", "感染和医疗错误是<em>测量</em>“病人安全”这个构念的方式。每选一种结果，就需要不同的数据，也可能得到不同的答案。")}</div>`;
      },
    },
    {
      badge: t("Step 6 · Designing the Analysis", "第 6 步 · 设计分析"),
      badgeTone: "teal",
      title: t("Match the model or test to the question", "让模型或检验与问题匹配"),
      body:
        t("Once the question is operationalized, it must become some type of <strong>model or test</strong>: part 2 of the design. Two questions guide that choice.", "问题操作化之后，必须变成某种<strong>模型或检验</strong>：这是设计的第 2 部分。两个问题指导这个选择。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-cap' style='text-align:left;font-weight:700;color:var(--text)'>${t("Supervised or unsupervised?", "监督还是非监督？")}</div>${t("<div class='w3-cards c2'><div class='w3-card'><b>Supervised</b><span>The data contain a recorded outcome to learn from, e.g. whether past customers left.</span></div><div class='w3-card'><b>Unsupervised</b><span>No given outcome; find groups or structure.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>监督学习</b><span>数据里有已记录的结果可以学习，例如过去客户是否流失。</span></div><div class='w3-card'><b>非监督学习</b><span>没有给定的结果；寻找群组或结构。</span></div></div>")}<div class='w3-cap' style='text-align:left;font-weight:700;color:var(--text)'>${t("Inference or prediction?", "推断还是预测？")}</div>${t("<div class='w3-cards c2'><div class='w3-card'><b>Inference</b><span>Explain relationships between variables, with uncertainty.</span></div><div class='w3-card'><b>Prediction</b><span>Give accurate outcomes for unseen cases.</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>推断</b><span>解释变量之间的关系，并给出不确定性。</span></div><div class='w3-card'><b>预测</b><span>对未见过的对象，准确给出结果。</span></div></div>")}`;
      },
    },
    {
      badge: t("Step 7 · Extrinsic Limits", "第 7 步 · 外在约束"),
      badgeTone: "teal",
      title: t("Outside limits can rule out the best analysis", "外部限制可能让最好的分析无法进行"),
      body:
        t("The statistically best analysis is not always possible, because the choice is also constrained by <strong>extrinsic limitations</strong>: things outside the statistics.", "统计上最好的分析不一定做得到，因为这个选择还受<strong>外在约束 (extrinsic limitations)</strong>影响，也就是统计之外的因素。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c2'><div class='w3-card'><b>Audience</b><span>Your audience needs to understand the results.</span></div><div class='w3-card'><b>Ethics or security</b><span>Would an experiment be ethical? May you discuss the analysis with outsiders?</span></div><div class='w3-card'><b>Technology, expertise, resources</b><span>Do you have access to a supercomputer?</span></div><div class='w3-card'><b>Deadlines</b><span>An acceptable analysis in 10 days, or one that takes a year?</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>受众</b><span>受众需要能理解结果。</span></div><div class='w3-card'><b>伦理或安全</b><span>做实验符合伦理吗？可以向外部人员谈论分析吗？</span></div><div class='w3-card'><b>技术、专业能力、资源</b><span>你能用上超级计算机吗？</span></div><div class='w3-card'><b>期限</b><span>选 10 天能完成、可以接受的分析，还是要一年的？</span></div></div>")}`;
      },
    },
    {
      badge: t("Step 8 · Thinking About Data", "第 8 步 · 思考数据"),
      badgeTone: "teal",
      title: t("Which data do you need?", "你需要哪些数据？"),
      body:
        t("With the question and the analysis chosen, part 3 asks which data you need, and whether you can get them. A <strong>construct</strong> is the idea you study, such as patient safety; a <strong>variable</strong> is how it is recorded, such as infection counts.", "问题和分析方法定下来以后，第 3 部分要问：需要哪些数据？能不能拿到？<strong>构念 (construct)</strong>是你研究的概念，例如病人安全；<strong>变量</strong>是记录它的方式，例如感染次数。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c2'><div class='w3-card'><b>Which variables?</b><span>Are they measurable, or must they be constructed?</span></div><div class='w3-card'><b>Rare construct?</b><span>Is there a more prevalent proxy?</span></div><div class='w3-card'><b>Experimental data?</b><span>What is the cost-benefit trade-off of collecting it?</span></div><div class='w3-card'><b>Sample size?</b><span>How many cases are required? Any a priori knowledge?</span></div><div class='w3-card'><b>Earlier limits?</b><span>Do deadlines or security rules also apply here?</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>哪些变量？</b><span>能直接测量，还是需要构造？</span></div><div class='w3-card'><b>构念很少见？</b><span>有没有更常见的代理变量？</span></div><div class='w3-card'><b>需要实验数据？</b><span>收集它的成本与收益如何权衡？</span></div><div class='w3-card'><b>样本量？</b><span>需要多少个案？有没有事先的了解？</span></div><div class='w3-card'><b>前面的限制？</b><span>期限或安全规定在这里也适用吗？</span></div></div>")}`;
        extraHost.innerHTML = `<div class='formula-box' style='margin-top:8px;'>${t("A <strong>proxy</strong> is another measured variable that stands in for a construct, but it is not the construct itself.", "<strong>代理变量 (proxy)</strong>是用来代表某个构念的另一个测量变量，但它并不等于构念本身。")}</div>`;
      },
    },
    {
      badge: t("Step 9 · Secondary Data", "第 9 步 · 二手数据"),
      badgeTone: "teal",
      title: t("Can existing data do the job instead?", "已有的数据能代替新收集的数据吗？"),
      body:
        t("Those data do not have to be new: often you can use existing <strong>secondary data</strong> instead.", "这些数据不一定要新收集：很多时候可以用已有的<strong>二手数据</strong>代替。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c2'><div class='w3-card'><b>Access</b><span>Do you have access, or connections to get it?</span></div><div class='w3-card'><b>Special processing</b><span>Do you have the skills, or someone who has them?</span></div><div class='w3-card'><b>Quality</b><span>How good is the available data?</span></div><div class='w3-card'><b>Merging</b><span>Can different sources be merged? Is there a source with better coverage?</span></div><div class='w3-card'><b>Plan B</b><span>Do you have a viable backup source?</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>获取</b><span>你能获得吗？有没有可以利用的途径或人脉？</span></div><div class='w3-card'><b>特殊处理</b><span>你有所需技能吗？或者能找到有技能的人吗？</span></div><div class='w3-card'><b>质量</b><span>现有数据的质量如何？</span></div><div class='w3-card'><b>合并</b><span>不同来源能合并吗？有没有覆盖更好的来源？</span></div><div class='w3-card'><b>Plan B</b><span>你有可行的备用数据来源吗？</span></div></div>")}`;
        extraHost.innerHTML = `<div class='recap-box' style='margin-top:8px;'>${t("<strong>Is own data always preferred over secondary data? No.</strong> Secondary data can be large, well measured, and cheaper, so compare the points above.", "<strong>自己的数据总是比二手数据好吗？不是。</strong>二手数据可能规模大、测量好、更便宜，所以要比较上面几点。")}</div>`;
      },
    },
    {
      badge: t("Step 10 · Experiment vs Observational", "第 10 步 · 实验 vs 观察"),
      title: t("Causation depends on randomization, not the formula", "能不能下因果结论，看研究设计有没有随机分组！"),
      body:
        t("How the data were collected also matters. In Step 4 we sharpened a question as causal or as association; whether the data can support a causal claim depends on the design. Only a <strong>randomized experiment</strong> breaks <strong>confounders</strong> through random assignment; an <strong>observational study</strong> shows association only. Switch the two designs.", "数据是怎样收集的也很重要。第 4 步里，我们把问题写成因果或关联两种版本；数据能不能支持因果结论，取决于设计。只有<strong>随机实验</strong>能通过随机分组切断<strong>混淆变量</strong>；<strong>观察性研究</strong>只能说明关联。切换两种设计看看。"),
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
      badge: t("Step 11 · What Is EDA?", "第 11 步 · 什么是 EDA？"),
      badgeTone: "teal",
      title: t("EDA is a mindset for exploring your data", "EDA 是一种探索数据的思维方式"),
      body:
        t("Once the data are in hand, the cycle moves on to <strong>EDA</strong> (exploratory data analysis, formalized by Tukey, 1977): <strong>interactively analyzing and exploring your data</strong>. It is <strong>more of a mindset than a set of steps</strong>, is often contrasted with strict hypothesis testing, and is very useful with <strong>strange new data</strong>.", "数据到手后，循环进入 <strong>EDA</strong>（探索性数据分析，由 Tukey 在 1977 年系统化）：<strong>交互式地分析和探索数据</strong>。它<strong>更多是一种思维方式，而不是固定的步骤</strong>，常与严格的假设检验相对照；面对<strong>陌生的新数据</strong>时非常有用。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `<div class='w3-cap' style='text-align:left;font-weight:700;color:var(--text)'>${t("Statistical graphics", "统计图形")}</div>${t("<div class='w3-cards c2'><div class='w3-card'><b>Histogram</b><span>Shape of one variable, e.g. skewness</span></div><div class='w3-card'><b>Boxplot</b><span>Median, quartiles, spread, extremes</span></div><div class='w3-card'><b>Scatterplot</b><span>Is the relation between two variables linear?</span></div><div class='w3-card'><b>Traceplot</b><span>Does a process stay stable or drift over order/time?</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>直方图</b><span>一个变量的分布形状，例如偏斜</span></div><div class='w3-card'><b>箱线图</b><span>中位数、四分位数、离散程度、极端值</span></div><div class='w3-card'><b>散点图</b><span>两个变量的关系是直线吗？</span></div><div class='w3-card'><b>轨迹图</b><span>过程沿顺序或时间是稳定还是漂移？</span></div></div>")}<div class='w3-cap' style='text-align:left;font-weight:700;color:var(--text)'>${t("Summary statistics", "汇总统计")}</div>${t("<div class='w3-cards c2'><div class='w3-card'><b>Central tendency</b><span>Mean, median: typical level</span></div><div class='w3-card'><b>Dispersion</b><span>SD, range: how spread out</span></div><div class='w3-card'><b>Order statistics</b><span>Values by position after sorting: min, quartiles, max</span></div><div class='w3-card'><b>Counts & cross tabulations</b><span>Cases per category or combination</span></div></div>", "<div class='w3-cards c2'><div class='w3-card'><b>集中趋势</b><span>平均数、中位数：典型水平</span></div><div class='w3-card'><b>离散程度</b><span>标准差、极差：分散程度</span></div><div class='w3-card'><b>顺序统计量</b><span>排序后某位置的值：最小值、四分位数、最大值</span></div><div class='w3-card'><b>计数与交叉表</b><span>每个类别或组合的个案数</span></div></div>")}`;
      },
    },
    {
      badge: t("Step 12 · Data Screening", "第 12 步 · 数据筛查"),
      badgeTone: "teal",
      title: t("Screening and cleaning are an equally important part of EDA", "筛查与清理是 EDA 同样重要的一部分"),
      body:
        t("Exploring starts with checking that the data make sense, so screening and cleaning are part of EDA. Three kinds of problems to look for:", "探索数据，先要检查数据是否合理，所以筛查与清理也是 EDA 的一部分。要找的三类问题："),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c3'><div class='w3-card warn'><b>Missing data</b><span>Empty cells, or codes like 999 or 88 that stand for missing</span></div><div class='w3-card warn'><b>Outliers</b><span>Values far from most others</span></div><div class='w3-card warn'><b>Invalid values</b><span>Impossible values, e.g. a score of 900 out of 100</span></div></div>", "<div class='w3-cards c3'><div class='w3-card warn'><b>缺失数据</b><span>空格，或代表缺失的 999、88 之类编码</span></div><div class='w3-card warn'><b>异常值</b><span>远离大多数其他数值的值</span></div><div class='w3-card warn'><b>无效值</b><span>不可能的值，例如满分 100 却得 900</span></div></div>")}<div class='w3-grid' style='grid-template-columns: repeat(8, 1fr); margin-top:10px;'><div class='c'>5.1</div><div class='c'>4.8</div><div class='c na'>999</div><div class='c'>5.3</div><div class='c na'>88</div><div class='c'>4.9</div><div class='c'>5.0</div><div class='c'>4.7</div></div><div class='w3-cap'>${t("Hospital blood values. 999 and 88 are missing-data codes, not real measurements.", "医院血液指标。999 和 88 是缺失编码，不是真实测量值。")}</div>`;
        extraHost.innerHTML = `<div class='formula-box' style='margin-top:8px;'>${t("<strong>A real lesson:</strong> hospital data often encode missing values as numbers. One analyst removed 999 but missed 88, and unfamiliar blood measures made it harder to spot. Use <strong>histograms to spot implausible values</strong>.", "<strong>真实教训：</strong>医院数据常把缺失值编码成数字。一位分析者删掉了 999，却漏掉了 88，而不熟悉的血液指标让问题更难发现。用<strong>直方图找出不合常理的值</strong>。")}</div>`;
      },
    },
    {
      badge: t("Step 13 · Why Plot First (EDA)", "第 13 步 · 为什么必须做 EDA"),
      badgeTone: "teal",
      title: t("Anscombe's Quartet: identical summary numbers, totally different data", "Anscombe 四重奏：相同的回归摘要，完全不同的数据！"),
      body:
        t("<strong>Anscombe's Quartet</strong> shows why plots matter too. Switch between the 3 datasets below: their <strong>means, slope (0.50), intercept (3.00), and R² (0.67) are practically identical</strong>! If you only read numbers without plotting (<span class='term-pill teal'>EDA</span>), curves and outliers will fool you. Note: the four sets are <strong>almost</strong> identical, not exactly identical (for example the intercepts are 3.0001, 3.001, 3.0025 and 3.0017).", "<strong>Anscombe's Quartet</strong> 说明为什么画图也很重要。切换下面 3 组数据：它们的<strong>均值、斜率 (0.50)、截距 (3.00)、R² (0.67) 几乎完全一模一样</strong>！如果只看回归表不画图做 <span class='term-pill teal'>EDA (探索性数据分析)</span>，就会被曲线和异常点骗惨。注意：四组是<strong>几乎</strong>一样，不是完全一样（例如截距分别是 3.0001、3.001、3.0025、3.0017）。"),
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
      badge: t("Step 14 · EDA and CDA", "第 14 步 · EDA 与 CDA 的配合"),
      badgeTone: "coral",
      title: t("How exploration and confirmation work together", "探索与验证怎样配合"),
      body:
        t("If plots can reveal surprises, can we test a hypothesis we found while exploring? No: <strong>CDA</strong> (confirmatory data analysis) tests hypotheses stated <em>before</em> seeing the data. <strong>EDA</strong> looks at what the data show. Tap a card.", "既然画图可能发现意外，能不能检验在探索中发现的假设？不能：<strong>CDA</strong>（验证性数据分析）检验在看数据<em>之前</em>提出的假设。<strong>EDA</strong> 看数据里有什么。点一张卡片。"),
      mount({ stageHost, extraHost, unlock }) {
        stageHost.innerHTML = `${t("<div class='w3-cards c3'><div class='w3-card btn'><b>Either can stand alone</b></div><div class='w3-card btn'><b>EDA can generate hypotheses</b></div><div class='w3-card btn'><b>EDA can sanity-check hypotheses</b></div></div>", "<div class='w3-cards c3'><div class='w3-card btn'><b>两者可单独进行</b></div><div class='w3-card btn'><b>EDA 可产生假设</b></div><div class='w3-card btn'><b>EDA 可做合理性检查</b></div></div>")}<div class='feedback-box ok w3-detail'></div>`;
        extraHost.innerHTML = `<div class='w3-card' style='margin-top:8px;'><b>${t("Example: the plot shows a curve", "例子：散点图显示曲线")}</b><span>${t("We hypothesized a straight line between income and life satisfaction, but the scatter plot clearly shows a curve. Best: report that the data contradict the hypothesis, and suggest future research on a nonlinear trend. Do not ignore the plot, and do not rewrite the hypothesis after seeing the data.", "我们假设收入与生活满意度是直线关系，但散点图清楚显示是曲线。最好的做法：报告数据与假设矛盾，并建议未来研究非线性趋势。不要忽略图形，也不要在看过数据后改写假设。")}</span></div>`;
        const W = [
          t("When the data are well understood, go directly to CDA. If you do not care about testing hypotheses, focus on EDA.", "数据已经充分理解时，可以直接做 CDA。如果不关心检验假设，可以只做 EDA。"),
          t("Hypotheses found in EDA must be <strong>tested on separate data</strong>.", "在 EDA 中发现的假设，必须<strong>在另一份数据上检验</strong>。"),
          t("A hypothesis that fails a sanity check should be <strong>treated as rejected</strong>. You cannot modify it after the check and still test the new version on the <strong>same data</strong>.", "没有通过合理性检查的假设，应当<strong>视为被拒绝</strong>。不能在检查之后修改它，再用<strong>同一份数据</strong>检验新版本。"),
        ];
        const cs = [...stageHost.querySelectorAll('.w3-card')];
        const det = stageHost.querySelector('.w3-detail');
        const pick = (i) => { cs.forEach((c, j) => c.classList.toggle('sel', i === j)); det.innerHTML = '<strong>' + cs[i].querySelector('b').textContent + ':</strong> ' + W[i]; };
        cs.forEach((c, i) => c.onclick = () => pick(i));
        pick(1);
      },
    },
    {
      badge: t("Step 15 · Quick Check", "第 15 步 · 过关小测"),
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
            badText: t("Check Steps 1 and 14: never explore and confirm on the same data, and you do not have to collect new data yourself when existing data work!", "回顾第 1 步和第 14 步：不能在同一份数据上既探索又验证，而且有现成数据可用时，不必亲自收集新数据！"),
            onPass: unlock,
          })
        );
      },
    },
  ];
  return createStepPlayer({ container, steps, finishLabel: t("Finish 2.1 & explore missing data", "完成 2.1，认识缺失值与描述指标"), onComplete });
}
