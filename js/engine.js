// Core helpers, i18n (EN/ZH, default EN), math engine, and step player

const LANG_KEY = "stat_studio_lang";
let currentLang = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "zh" ? "zh" : "en";
  } catch {
    return "en";
  }
})();
const langListeners = new Set();

export function getLang() {
  return currentLang;
}
export function isZh() {
  return currentLang === "zh";
}
export function isEn() {
  return currentLang === "en";
}
export function setLang(lang) {
  const next = lang === "zh" ? "zh" : "en";
  if (next === currentLang) return;
  currentLang = next;
  try { localStorage.setItem(LANG_KEY, next); } catch {}
  try {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
    }
  } catch {}
  langListeners.forEach((fn) => {
    try { fn(next); } catch {}
  });
}
export function onLangChange(fn) {
  langListeners.add(fn);
  return () => langListeners.delete(fn);
}
export function t(enOrObj, zh) {
  if (enOrObj && typeof enOrObj === "object") {
    return currentLang === "zh" ? (enOrObj.zh ?? enOrObj.en ?? "") : (enOrObj.en ?? enOrObj.zh ?? "");
  }
  return currentLang === "zh" ? (zh ?? enOrObj ?? "") : (enOrObj ?? zh ?? "");
}

// Track active step index so toggling language keeps the user on the same frame
let activeStepIdx = 0;
let pendingInitialStep = null;
export function getActiveStepIdx() {
  return activeStepIdx;
}
const stepStateStore = new Map();
export function getStepState(key, fallback) { return stepStateStore.has(key) ? stepStateStore.get(key) : fallback; }
export function setStepState(key, val) { stepStateStore.set(key, val); return val; }

export function setPendingStepIdx(n) {
  pendingInitialStep = typeof n === "number" && n >= 0 ? n : null;
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === "className") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.appendChild(typeof ch === "string" ? document.createTextNode(ch) : ch);
  }
  return node;
}

export function svgEl(tag, attrs = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) node.setAttribute(k, String(v));
  }
  return node;
}

export function computeOLS(points) {
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0, sxy = 0, sstot = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    sstot += dy * dy;
  }
  const b1 = sxy / sxx;
  const b0 = meanY - b1 * meanX;
  let ssres = 0;
  for (const p of points) {
    const e = p.y - (b0 + b1 * p.x);
    ssres += e * e;
  }
  const ssreg = Math.max(0, sstot - ssres);
  const r2 = sstot > 0 ? ssreg / sstot : 0;
  const df = Math.max(1, n - 2);
  const rse = Math.sqrt(ssres / df);
  const seB1 = rse / Math.sqrt(sxx);
  const seB0 = rse * Math.sqrt(1 / n + (meanX * meanX) / sxx);
  return { n, df, meanX, meanY, sxx, sxy, sstot, ssreg, ssres, b0, b1, r2, rse, seB1, seB0 };
}

export function ssResForLine(points, b0, b1) {
  let ss = 0;
  for (const p of points) {
    const e = p.y - (b0 + b1 * p.x);
    ss += e * e;
  }
  return ss;
}

// Reusable SVG coordinate mapper
export function makePlot(svg, { width = 360, height = 225, pad = { l: 42, r: 16, t: 16, b: 34 }, xDomain, yDomain, xLabel = "X", yLabel = "Y" }) {
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = "";
  const sx = (x) => pad.l + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * (width - pad.l - pad.r);
  const sy = (y) => height - pad.b - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * (height - pad.t - pad.b);

  const gGrid = svgEl("g", { class: "grid" });
  const xTicks = 5;
  for (let i = 0; i <= xTicks; i++) {
    const xv = xDomain[0] + (i / xTicks) * (xDomain[1] - xDomain[0]);
    const px = sx(xv);
    gGrid.appendChild(svgEl("line", { x1: px, y1: pad.t, x2: px, y2: height - pad.b, stroke: "#ECE9E2", "stroke-width": 1 }));
    const lbl = svgEl("text", { x: px, y: height - pad.b + 14, "text-anchor": "middle", fill: "#8C928C", "font-size": 10, "font-family": "ui-monospace, monospace" });
    lbl.textContent = Number.isInteger(xv) ? String(xv) : xv.toFixed(0);
    gGrid.appendChild(lbl);
  }
  const yTicks = 4;
  for (let i = 0; i <= yTicks; i++) {
    const yv = yDomain[0] + (i / yTicks) * (yDomain[1] - yDomain[0]);
    const py = sy(yv);
    gGrid.appendChild(svgEl("line", { x1: pad.l, y1: py, x2: width - pad.r, y2: py, stroke: "#ECE9E2", "stroke-width": 1 }));
    const lbl = svgEl("text", { x: pad.l - 7, y: py + 3.5, "text-anchor": "end", fill: "#8C928C", "font-size": 10, "font-family": "ui-monospace, monospace" });
    lbl.textContent = Number.isInteger(yv) ? String(yv) : yv.toFixed(0);
    gGrid.appendChild(lbl);
  }
  gGrid.appendChild(svgEl("line", { x1: pad.l, y1: height - pad.b, x2: width - pad.r, y2: height - pad.b, stroke: "#BDB9AE", "stroke-width": 1.3 }));
  gGrid.appendChild(svgEl("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: height - pad.b, stroke: "#BDB9AE", "stroke-width": 1.3 }));

  const xLbl = svgEl("text", { x: (pad.l + width - pad.r) / 2, y: height - 4, "text-anchor": "middle", fill: "#5F6660", "font-size": 11, "font-weight": 600 });
  xLbl.textContent = xLabel;
  gGrid.appendChild(xLbl);

  const yLbl = svgEl("text", { x: 12, y: (pad.t + height - pad.b) / 2, "text-anchor": "middle", fill: "#5F6660", "font-size": 11, "font-weight": 600, transform: `rotate(-90 12 ${(pad.t + height - pad.b) / 2})` });
  yLbl.textContent = yLabel;
  gGrid.appendChild(yLbl);

  svg.appendChild(gGrid);
  const layer = svgEl("g", { class: "plot-layer" });
  svg.appendChild(layer);
  return { sx, sy, layer, width, height, pad };
}

export function createQuizBlock({ options, correctIndex, okText, badText, onPass }) {
  const wrap = el("div", { className: "quiz-block" });
  const list = el("div", { className: "choice-list" });
  const fb = el("div", { className: "feedback-box hidden" });
  let solved = false;

  const btns = options.map((opt, idx) => {
    const b = el("button", {
      className: "choice-btn",
      html: typeof opt === "object" ? t(opt) : opt,
      onClick: () => {
        if (solved) return;
        btns.forEach((x) => x.classList.remove("wrong"));
        if (idx === correctIndex) {
          solved = true;
          b.classList.add("correct");
          btns.forEach((x) => (x.disabled = true));
          fb.className = "feedback-box ok";
          fb.innerHTML = typeof okText === "object" ? t(okText) : okText;
          if (onPass) onPass();
        } else {
          b.classList.add("wrong");
          fb.className = "feedback-box bad";
          const msg = typeof badText === "function" ? badText(idx) : badText;
          fb.innerHTML = typeof msg === "object" ? t(msg) : msg;
        }
      },
    });
    list.appendChild(b);
    return b;
  });

  wrap.appendChild(list);
  wrap.appendChild(fb);
  return wrap;
}

export function createStepPlayer({ container, steps, finishLabel, onComplete }) {
  let idx = pendingInitialStep !== null ? Math.min(pendingInitialStep, steps.length - 1) : 0;
  pendingInitialStep = null;
  activeStepIdx = idx;
  let cleanup = null;

  const resolvedFinish = finishLabel
    ? (typeof finishLabel === "object" ? t(finishLabel) : finishLabel)
    : t("Finish & return to chapter", "完成本节，返回目录");

  function render() {
    if (typeof cleanup === "function") {
      cleanup();
      cleanup = null;
    }
    activeStepIdx = idx;
    container.innerHTML = "";
    const step = steps[idx];
    const player = el("div", { className: "frame-player" });

    const dots = el("div", { className: "step-dots" }, steps.map((_, i) => {
      const cls = i < idx ? "step-dot done" : i === idx ? "step-dot active" : "step-dot";
      return el("div", { className: cls });
    }));
    player.appendChild(dots);

    const canvasCard = el("div", { className: "canvas-card" });
    const badgeTxt = step.badge ? (typeof step.badge === "object" ? t(step.badge) : step.badge) : t("Visual Intuition", "直觉演示");
    const head = el("div", { className: "canvas-header" }, [
      el("span", { className: `canvas-badge ${step.badgeTone || ""}`, text: badgeTxt }),
      el("span", { className: "step-counter", text: `${idx + 1} / ${steps.length}` }),
    ]);
    canvasCard.appendChild(head);
    const stageHost = el("div", { className: "stage-host" });
    canvasCard.appendChild(stageHost);
    player.appendChild(canvasCard);

    const narCard = el("div", { className: "narrative-card" });
    if (step.title) narCard.appendChild(el("h2", { className: "narrative-title", text: typeof step.title === "object" ? t(step.title) : step.title }));
    let bodyEl = null;
    if (step.body) { bodyEl = el("p", { className: "narrative-body", html: typeof step.body === "object" ? t(step.body) : step.body }); narCard.appendChild(bodyEl); }
    if (step.formula) narCard.appendChild(el("div", { className: "formula-box", html: typeof step.formula === "object" ? t(step.formula) : step.formula }));
    const extraHost = el("div");
    narCard.appendChild(extraHost);
    player.appendChild(narCard);

    const btnPrev = el("button", {
      className: "btn btn-secondary",
      text: t("Back", "上一步"),
      disabled: idx === 0 ? "true" : null,
      onClick: () => {
        if (idx > 0) {
          idx--;
          render();
          if (typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
    });
    if (idx === 0) btnPrev.disabled = true;

    const isLast = idx === steps.length - 1;
    const nextLbl = step.nextLabel ? (typeof step.nextLabel === "object" ? t(step.nextLabel) : step.nextLabel) : t("Next", "下一步");
    const btnNext = el("button", {
      className: isLast ? "btn btn-teal" : "btn btn-primary",
      text: isLast ? resolvedFinish : nextLbl,
      onClick: () => {
        if (isLast) {
          if (onComplete) onComplete();
        } else {
          idx++;
          render();
          if (typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
    });
    if (step.requireUnlock) btnNext.disabled = true;

    const unlock = () => {
      btnNext.disabled = false;
    };

    player.appendChild(el("div", { className: "btn-row" }, [btnPrev, btnNext]));
    container.appendChild(player);

    if (typeof step.mount === "function") {
      cleanup = step.mount({ stageHost, extraHost, bodyEl, unlock });
    }
  }

  render();
  return () => {
    if (typeof cleanup === "function") cleanup();
  };
}
