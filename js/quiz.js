// Chapter quizzes (x.6) and the final exam (7.3): one question per step,
// answers kept while moving between questions, score + breakdown at the end.
import { el, t, getStepState, setStepState, setActiveStepIdx } from "./engine.js";

let navigator = null;
export function setQuizNavigator(fn) { navigator = fn; }

function seeButton(see) {
  const label = t("See ", "回看 ") + see.num + " " + t("step ", "第 ") + see.step + t("", " 步") + " · " + t(see.name);
  return el("button", {
    type: "button",
    className: "see-link",
    text: label + " →",
    onClick: () => { if (navigator) navigator(see.stage, see.step - 1); },
  });
}

function codeBlock(text) {
  return el("pre", { className: "r-output quiz-code", text });
}

function dataTable(tb) {
  const table = el("table", { className: "quiz-data-table" });
  table.appendChild(el("thead", {}, [el("tr", {}, tb.headers.map((h) => el("th", { text: h })))]));
  table.appendChild(el("tbody", {}, tb.rows.map((r) => el("tr", {}, r.map((c) => el("td", { text: c, className: c === "." ? "miss" : "" }))))));
  return el("div", { className: "quiz-table-wrap" }, [table]);
}

function calcTable(rows) {
  const table = el("table", { className: "calc-table" });
  const body = el("tbody");
  rows.forEach((r) => {
    const tr = el("tr", { className: r.total ? "calc-total" : "" });
    r.cells.forEach((c) => tr.appendChild(el("td", { html: typeof c === "object" ? t(c) : String(c) })));
    body.appendChild(tr);
  });
  table.appendChild(body);
  return el("div", { className: "calc-table-wrap" }, [table]);
}

// Question text and answer options always stay in the original English, in both languages.
const en = (x) => (x && typeof x === "object" ? x.en : x);

// Escape text but keep a few simple formatting tags (underline, bold, code, sub/sup).
function escRich(s) {
  return esc(s).replace(/&lt;(\/?)(u|strong|em|code|sub|sup)&gt;/g, "<$1$2>");
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Is a stored answer correct for this question?
export function isCorrect(q, a) {
  if (a === undefined || a === null) return false;
  if (q.type === "single" || q.type === "tf") return a === q.answer;
  if (q.type === "numeric") {
    const v = parseFloat(String(a).replace(",", ".").replace("%", "").trim());
    if (!Number.isFinite(v)) return false;
    const ok = [q.answer].concat(q.alsoAccept || []);
    return ok.some((x) => Math.abs(v - x) <= (q.tol ?? 1e-9) + 1e-12);
  }
  if (q.type === "match") {
    return q.rows.every((r, i) => a[i] === r.correct);
  }
  return false;
}

function correctText(q) {
  if (q.type === "single") return en(q.options[q.answer]);
  if (q.type === "tf") return q.answer === "true" ? "True" : "False";
  if (q.type === "numeric") return [q.answer].concat(q.alsoAccept || []).join(t(" or ", " 或 "));
  if (q.type === "match") return q.rows.map((r) => r.prompt + " → " + en(q.cats.find((c) => c.id === r.correct).label)).join("; ");
  return "";
}

export function mountQuiz({ container, id, badge, questions, chapters, resultTitle, onComplete, jumpTo }) {
  const key = "__quiz__" + id;
  const state = getStepState(key, null) || setStepState(key, { idx: 0, answers: {}, checked: {}, finished: false });
  const N = questions.length;

  function dots(active) {
    return el("div", { className: "step-dots quiz-dots" }, Array.from({ length: N + 1 }, (_, i) => {
      let cls = "step-dot";
      if (i === active) cls += " active";
      else if (i < N && state.checked[i]) cls += " done";
      else if (i === N && state.finished) cls += " done";
      return el("div", { className: cls });
    }));
  }

  function go(i) {
    state.idx = i;
    render();
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function render() {
    container.innerHTML = "";
    const idx = Math.max(0, Math.min(state.idx, N));
    setActiveStepIdx(idx);
    if (idx >= N) renderResult();
    else renderQuestion(idx);
  }

  function renderQuestion(idx) {
    const q = questions[idx];
    const player = el("div", { className: "frame-player" });
    player.appendChild(dots(idx));

    const card = el("div", { className: "canvas-card" });
    card.appendChild(el("div", { className: "canvas-header" }, [
      el("span", { className: "canvas-badge amber", text: t(badge) + (q.ch ? " · " + t("Chapter ", "第 ") + q.ch + t("", " 章") : "") }),
      el("span", { className: "step-counter", text: (idx + 1) + " / " + N }),
    ]));
    card.appendChild(el("div", { className: "quiz-stem", html: en(q.stem) }));
    if (q.code) card.appendChild(codeBlock(q.code));
    if (q.table) card.appendChild(dataTable(q.table));
    if (q.image) {
      const img = el("img", { className: "quiz-figure", src: q.image, alt: q.alt ? en(q.alt) : "" });
      card.appendChild(img);
    }
    if (q.after) card.appendChild(el("div", { className: "quiz-stem quiz-after", html: en(q.after) }));
    if (q.note) card.appendChild(el("div", { className: "quiz-note", html: en(q.note) }));
    player.appendChild(card);

    const ansCard = el("div", { className: "narrative-card quiz-answer" });
    const checked = !!state.checked[idx];
    const fb = el("div", { className: "feedback-box hidden" });

    const btnPrev = el("button", { className: "btn btn-secondary", text: t("Back", "上一题"), disabled: idx === 0 ? "true" : null, onClick: () => { if (idx > 0) go(idx - 1); } });
    if (idx === 0) btnPrev.disabled = true;
    const btnNext = el("button", {
      className: "btn btn-primary",
      text: idx === N - 1 ? t("See results", "查看成绩") : t("Next question →", "下一题 →"),
      onClick: () => go(idx + 1),
    });
    const refreshNext = () => {
      btnNext.disabled = !state.checked[idx];
      if (idx === N - 1 && state.checked[idx]) {
        const all = questions.every((_, i) => state.checked[i]);
        btnNext.disabled = !all;
        if (!all) btnNext.textContent = t("Answer every question first", "请先答完所有题目");
      }
    };

    if (q.type === "single" || q.type === "tf") {
      const opts = q.type === "tf"
        ? [{ id: "true", label: { en: "True" } }, { id: "false", label: { en: "False" } }]
        : q.options.map((o, i) => ({ id: i, label: o }));
      const list = el("div", { className: "choice-list" + (q.type === "tf" ? " tf-list" : ""), style: "margin-top:0;" });
      const chosen = state.answers[idx];
      const btns = opts.map((o, j) => {
        const letter = q.type === "single" ? String.fromCharCode(65 + j) + ". " : "";
        const b = el("button", {
          type: "button",
          className: "choice-btn",
          html: letter + escRich(en(o.label)),
          onClick: () => {
            if (state.checked[idx]) return;
            state.answers[idx] = o.id;
            state.checked[idx] = true;
            paint();
            refreshNext();
          },
        });
        list.appendChild(b);
        return b;
      });
      function paint() {
        const a = state.answers[idx];
        btns.forEach((b, j) => {
          b.classList.remove("correct", "wrong");
          if (!state.checked[idx]) return;
          b.disabled = true;
          const oid = opts[j].id;
          const right = q.type === "tf" ? oid === q.answer : oid === q.answer;
          if (right) b.classList.add("correct");
          else if (oid === a) b.classList.add("wrong");
        });
        showFeedback();
      }
      ansCard.appendChild(list);
      ansCard.appendChild(fb);
      paint();
    } else if (q.type === "numeric") {
      const row = el("div", { className: "quiz-numeric" });
      const input = el("input", { type: "text", inputmode: "decimal", className: "quiz-input", placeholder: t("Type your answer", "输入你的答案"), "aria-label": t("Your answer", "你的答案") });
      if (state.answers[idx] !== undefined) input.value = state.answers[idx];
      const btn = el("button", { type: "button", className: "btn btn-primary quiz-check", text: t("Check", "检查") });
      const submit = () => {
        if (state.checked[idx]) return;
        if (input.value.trim() === "") { input.focus(); return; }
        state.answers[idx] = input.value.trim();
        state.checked[idx] = true;
        paintNum();
        refreshNext();
      };
      btn.addEventListener("click", submit);
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
      row.appendChild(input);
      row.appendChild(btn);
      function paintNum() {
        if (state.checked[idx]) {
          input.disabled = true;
          btn.disabled = true;
          input.classList.toggle("correct", isCorrect(q, state.answers[idx]));
          input.classList.toggle("wrong", !isCorrect(q, state.answers[idx]));
        }
        showFeedback();
      }
      ansCard.appendChild(row);
      ansCard.appendChild(fb);
      paintNum();
    } else if (q.type === "match") {
      const picks = Array.isArray(state.answers[idx]) ? state.answers[idx].slice() : q.rows.map(() => "");
      const table = el("div", { className: "quiz-match" });
      const sels = q.rows.map((r, i) => {
        const sel = el("select", { className: "quiz-select", "aria-label": r.prompt });
        sel.appendChild(el("option", { value: "", text: t("Choose…", "请选择…") }));
        q.cats.forEach((c) => sel.appendChild(el("option", { value: c.id, text: en(c.label) })));
        sel.value = picks[i] || "";
        sel.addEventListener("change", () => { picks[i] = sel.value; });
        table.appendChild(el("div", { className: "quiz-match-row" }, [
          el("div", { className: "quiz-match-prompt", text: r.prompt }),
          sel,
        ]));
        return sel;
      });
      const btn = el("button", { type: "button", className: "btn btn-primary quiz-check", text: t("Check", "检查") });
      const hint = el("div", { className: "quiz-note hidden" });
      btn.addEventListener("click", () => {
        if (state.checked[idx]) return;
        if (picks.some((p) => !p)) {
          hint.className = "quiz-note";
          hint.textContent = t("Choose an answer for every row first.", "请先为每一行选择答案。");
          return;
        }
        state.answers[idx] = picks.slice();
        state.checked[idx] = true;
        paintM();
        refreshNext();
      });
      function paintM() {
        if (state.checked[idx]) {
          const a = state.answers[idx];
          sels.forEach((s, i) => {
            s.disabled = true;
            s.value = a[i];
            s.classList.toggle("correct", a[i] === q.rows[i].correct);
            s.classList.toggle("wrong", a[i] !== q.rows[i].correct);
          });
          btn.disabled = true;
        }
        showFeedback();
      }
      ansCard.appendChild(table);
      ansCard.appendChild(hint);
      ansCard.appendChild(el("div", { className: "btn-row quiz-check-row" }, [btn]));
      ansCard.appendChild(fb);
      paintM();
    }

    function showFeedback() {
      if (!state.checked[idx]) { fb.className = "feedback-box hidden"; return; }
      const ok = isCorrect(q, state.answers[idx]);
      fb.className = ok ? "feedback-box ok" : "feedback-box bad";
      fb.innerHTML = "";
      fb.appendChild(el("div", { className: "quiz-verdict", html: "<strong>" + (ok ? t("Correct!", "答对了！") : t("Not quite.", "答错了。")) + "</strong> " + t("Correct answer: ", "正确答案：") + "<strong>" + escRich(correctText(q)) + "</strong>" }));
      fb.appendChild(el("div", { className: "quiz-expl", html: t(q.explain) }));
      if (q.calc) fb.appendChild(calcTable(q.calc));
      if (q.see && q.see.length) {
        const links = el("div", { className: "see-links" });
        q.see.forEach((s) => links.appendChild(seeButton(s)));
        fb.appendChild(links);
      }
    }

    player.appendChild(ansCard);
    player.appendChild(el("div", { className: "btn-row" }, [btnPrev, btnNext]));
    refreshNext();
    container.appendChild(player);
  }

  function renderResult() {
    state.finished = true;
    const player = el("div", { className: "frame-player" });
    player.appendChild(dots(N));
    const correct = questions.filter((q, i) => isCorrect(q, state.answers[i])).length;
    const pct = Math.round((correct / N) * 100);
    player.appendChild(el("section", { className: "hero quiz-result" }, [
      el("span", { className: "hero-eyebrow", text: t(resultTitle) }),
      el("h1", { text: t("Score: " + correct + " / " + N + " (" + pct + "%)", "得分：" + correct + " / " + N + "（" + pct + "%）") }),
      el("p", { text: correct === N
        ? t("All correct. Well done!", "全部答对，很棒！")
        : t("Review the questions you missed below, then retry if you like.", "下面列出答错的题，想再练可以重新做一遍。") }),
    ]));

    if (chapters && chapters.length) {
      const list = el("section", { className: "stage-list quiz-breakdown" });
      chapters.forEach((ch) => {
        const ids = questions.map((q, i) => i).filter((i) => questions[i].ch === ch);
        const ok = ids.filter((i) => isCorrect(questions[i], state.answers[i])).length;
        const good = ok === ids.length;
        list.appendChild(el("div", {
          className: "stage-item " + (good ? "done" : "clinic"),
          onClick: () => jumpTo && jumpTo("w" + ch),
        }, [
          el("div", { className: "stage-num", text: String(ch) }),
          el("div", { className: "stage-info" }, [
            el("div", { className: "stage-name", text: t("Chapter " + ch + ": " + ok + " / " + ids.length + " correct", "第 " + ch + " 章：答对 " + ok + " / " + ids.length) }),
            el("div", { className: "stage-desc", text: good ? t("All correct ✓", "全部答对 ✓") : t("Tap to go back to this chapter", "点此回到本章复习") }),
          ]),
          el("div", { className: "stage-status", text: good ? t("Good", "很好") : t("Review →", "去复习 →") }),
        ]));
      });
      player.appendChild(list);
    }

    const review = el("section", { className: "narrative-card quiz-review" });
    review.appendChild(el("div", { className: "quiz-review-title", text: t("Your answers", "你的作答") }));
    const grid = el("div", { className: "quiz-review-grid" });
    questions.forEach((q, i) => {
      const ok = isCorrect(q, state.answers[i]);
      grid.appendChild(el("button", {
        type: "button",
        className: "quiz-review-item " + (ok ? "ok" : "bad"),
        text: (ok ? "✓ " : "✗ ") + (i + 1),
        "aria-label": t("Question ", "第 ") + (i + 1) + t("", " 题"),
        onClick: () => go(i),
      }));
    });
    review.appendChild(grid);
    review.appendChild(el("div", { className: "quiz-note", text: t("Tap a number to reopen that question with its explanation.", "点题号可以重新打开那道题和它的解析。") }));
    player.appendChild(review);

    player.appendChild(el("div", { className: "btn-row" }, [
      el("button", { className: "btn btn-secondary", text: t("Retry", "重新做一遍"), onClick: () => {
        state.answers = {}; state.checked = {}; state.finished = false; go(0);
      } }),
      el("button", { className: "btn btn-teal", text: t("Finish", "完成"), onClick: () => onComplete && onComplete() }),
    ]));
    container.appendChild(player);
  }

  render();
  return null;
}
