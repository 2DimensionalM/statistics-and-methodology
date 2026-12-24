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
export function setActiveStepIdx(n) { activeStepIdx = n; }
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

let activeStageId = null;
let activeStageCompleted = false;
export function setActiveStageContext(stageId, isCompleted) {
  activeStageId = stageId || null;
  activeStageCompleted = !!isCompleted;
}

export function createStepPlayer({ container, steps, finishLabel, onComplete }) {
  const stageId = activeStageId;
  const stageDone = activeStageCompleted;
  const posKey = stageId ? ("__pos__" + stageId) : null;
  const unlockKey = stageId ? ("__unlock__" + stageId) : null;

  let idx = 0;
  if (pendingInitialStep !== null) {
    idx = Math.max(0, Math.min(pendingInitialStep, steps.length - 1));
  } else if (posKey && stepStateStore.has(posKey)) {
    idx = Math.max(0, Math.min(stepStateStore.get(posKey), steps.length - 1));
  }
  pendingInitialStep = null;
  activeStepIdx = idx;
  let maxUnlocked = unlockKey && stepStateStore.has(unlockKey) ? stepStateStore.get(unlockKey) : 0;
  let cleanup = null;
  let isScrubbing = false;

  function maxReachableIdx() {
    if (stageDone) return steps.length - 1;
    for (let k = 0; k < steps.length; k++) {
      if ((steps[k].requireUnlock || steps[k].locked) && k >= maxUnlocked) return k;
    }
    return steps.length - 1;
  }

  const resolvedFinish = finishLabel
    ? (typeof finishLabel === "object" ? t(finishLabel) : finishLabel)
    : t("Finish & return to chapter", "完成本节，返回目录");

  // Persistent outer frame so scrubbing does not destroy the pointer-captured bar
  container.innerHTML = "";
  const player = el("div", { className: "frame-player" });
  const dotsWrap = el("div", { className: "step-dots" });
  const bubble = el("div", { className: "scrub-bubble", style: "display:none;" });
  const dotEls = steps.map(() => el("div", { className: "step-dot" }));
  dotEls.forEach((d) => dotsWrap.appendChild(d));
  dotsWrap.appendChild(bubble);

  const bodySlot = el("div");
  player.appendChild(dotsWrap);
  player.appendChild(bodySlot);
  container.appendChild(player);

  function updateDots(hoverIdx = null) {
    const limit = maxReachableIdx();
    dotEls.forEach((d, i) => {
      let cls = "step-dot";
      if (i < idx) cls += " done";
      else if (i === idx) cls += " active";
      if (hoverIdx === i) cls += " scrub-hover";
      if (i > limit) cls += " locked-seg";
      d.className = cls;
    });
    if (hoverIdx !== null) {
      bubble.style.display = "block";
      const pct = ((hoverIdx + 0.5) / steps.length) * 100;
      bubble.style.left = Math.max(8, Math.min(92, pct)).toFixed(1) + "%";
      bubble.textContent = (hoverIdx + 1) + " / " + steps.length;
    } else {
      bubble.style.display = "none";
    }
  }

  function indexFromClientX(clientX) {
    const rect = dotsWrap.getBoundingClientRect ? dotsWrap.getBoundingClientRect() : { left: 0, width: 320 };
    const w = rect.width > 0 ? rect.width : 320;
    const frac = Math.max(0, Math.min(0.9999, (clientX - rect.left) / w));
    const raw = Math.floor(frac * steps.length);
    return Math.max(0, Math.min(maxReachableIdx(), raw));
  }

  function jumpTo(target, showBubble) {
    const clamped = Math.max(0, Math.min(maxReachableIdx(), target));
    if (clamped !== idx) {
      idx = clamped;
      renderStep();
    }
    updateDots(showBubble ? clamped : null);
  }

  dotsWrap.addEventListener("pointerdown", (e) => {
    isScrubbing = true;
    if (dotsWrap.setPointerCapture && e && e.pointerId !== undefined) {
      try { dotsWrap.setPointerCapture(e.pointerId); } catch {}
    }
    const target = indexFromClientX(e ? e.clientX : 0);
    jumpTo(target, true);
  });
  dotsWrap.addEventListener("pointermove", (e) => {
    if (!isScrubbing) return;
    const target = indexFromClientX(e ? e.clientX : 0);
    jumpTo(target, true);
  });
  function endScrub(e) {
    if (!isScrubbing) return;
    isScrubbing = false;
    if (dotsWrap.releasePointerCapture && e && e.pointerId !== undefined) {
      try { dotsWrap.releasePointerCapture(e.pointerId); } catch {}
    }
    updateDots(null);
  }
  dotsWrap.addEventListener("pointerup", endScrub);
  dotsWrap.addEventListener("pointercancel", endScrub);

  function renderStep() {
    if (typeof cleanup === "function") {
      cleanup();
      cleanup = null;
    }
    activeStepIdx = idx;
    if (posKey) stepStateStore.set(posKey, idx);
    bodySlot.innerHTML = "";
    const step = steps[idx];

    const canvasCard = el("div", { className: "canvas-card" });
    const badgeTxt = step.badge ? (typeof step.badge === "object" ? t(step.badge) : step.badge) : t("Visual Intuition", "直觉演示");
    const head = el("div", { className: "canvas-header" }, [
      el("span", { className: "canvas-badge " + (step.badgeTone || ""), text: badgeTxt }),
      el("span", { className: "step-counter", text: (idx + 1) + " / " + steps.length }),
    ]);
    canvasCard.appendChild(head);
    const stageHost = el("div", { className: "stage-host" });
    canvasCard.appendChild(stageHost);
    bodySlot.appendChild(canvasCard);

    const narCard = el("div", { className: "narrative-card" });
    if (step.title) narCard.appendChild(el("h2", { className: "narrative-title", text: typeof step.title === "object" ? t(step.title) : step.title }));
    let bodyEl = null;
    if (step.body) {
      bodyEl = el("p", { className: "narrative-body", html: typeof step.body === "object" ? t(step.body) : step.body });
      narCard.appendChild(bodyEl);
    }
    if (step.formula) narCard.appendChild(el("div", { className: "formula-box", html: typeof step.formula === "object" ? t(step.formula) : step.formula }));
    const extraHost = el("div");
    narCard.appendChild(extraHost);
    bodySlot.appendChild(narCard);

    const btnPrev = el("button", {
      className: "btn btn-secondary",
      text: t("Back", "上一步"),
      disabled: idx === 0 ? "true" : null,
      onClick: () => {
        if (idx > 0) {
          idx--;
          renderStep();
          updateDots(null);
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
          renderStep();
          updateDots(null);
          if (typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
    });
    const needsLock = (step.requireUnlock || step.locked) && !stageDone && idx >= maxUnlocked;
    if (needsLock) btnNext.disabled = true;

    const unlock = () => {
      btnNext.disabled = false;
      if (idx + 1 > maxUnlocked) {
        maxUnlocked = idx + 1;
        if (unlockKey) stepStateStore.set(unlockKey, maxUnlocked);
      }
      updateDots(isScrubbing ? idx : null);
    };

    bodySlot.appendChild(el("div", { className: "btn-row" }, [btnPrev, btnNext]));
    updateDots(isScrubbing ? idx : null);

    if (typeof step.mount === "function") {
      cleanup = step.mount({ stageHost, extraHost, bodyEl, unlock });
    }
  }

  renderStep();
  return () => {
    if (typeof cleanup === "function") cleanup();
  };
}
