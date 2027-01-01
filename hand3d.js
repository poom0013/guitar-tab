// Dedicated SVG 3D fretboard & smooth articulated left-hand renderer
window.FretboardRenderer = (function () {
  const NS = "http://www.w3.org/2000/svg";
  const FRETS = 17;
  const STRINGS = 6;
  const BOARD = { x: 56, y: 108, w: 1048, h: 176 };
  const INLAYS = [3, 5, 7, 9, 12, 15, 17];
  const FINGER_COLORS = {
    1: "#7ec8ff",
    2: "#73d6a3",
    3: "#ffb36b",
    4: "#ff99b8"
  };

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function fretX(f) {
    const clamped = Math.max(0, Math.min(FRETS, f));
    if (clamped === 0) return BOARD.x;
    return BOARD.x + (clamped / FRETS) * BOARD.w;
  }

  function fretCenterX(f) {
    if (f <= 0) return BOARD.x - 16;
    return BOARD.x + ((f - 0.5) / FRETS) * BOARD.w;
  }

  function stringY(s) {
    const pad = 18;
    const span = BOARD.h - pad * 2;
    return BOARD.y + pad + (s / (STRINGS - 1)) * span;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  const initX = fretCenterX(3);
  const initY = stringY(3);
  const fretW = BOARD.w / FRETS;

  let lastTime = 0;
  let state = {
    handX: initX,
    handY: initY,
    targetHandX: initX,
    targetHandY: initY,
    activeString: 3,
    activeFret: 3,
    finger: 1,
    tech: "",
    isSlide: false,
    isHammerPull: false,
    isBend: false,
    showHand: true,
    bendOffset: 0,
    targetBend: 0,
    fingers: [1, 2, 3, 4].map((idx) => ({
      id: idx,
      x: initX + (idx - 1) * fretW * 0.86,
      y: initY - 22,
      targetX: initX + (idx - 1) * fretW * 0.86,
      targetY: initY - 22,
      press: 0,
      targetPress: 0
    }))
  };

  function computeFingerTargets(fret, stringIdx, fingerNum, tech) {
    const cx = fretCenterX(fret);
    const cy = stringY(stringIdx);
    const actFinger = fingerNum > 0 ? clamp(fingerNum, 1, 4) : 1;
    const anchorFret = fret > 0 ? fret : 1;

    // Anchor palm slightly behind the active fret so fingers curl forward naturally
    const targetHandX = clamp(
      fretCenterX(anchorFret) + (2.5 - actFinger) * fretW * 0.45,
      BOARD.x + 28,
      BOARD.x + BOARD.w - 40
    );
    const targetHandY = clamp(cy - 10, BOARD.y + 20, BOARD.y + BOARD.h - 20);

    state.fingers.forEach((fState) => {
      const delta = fState.id - actFinger;
      const estFret = clamp(anchorFret + delta, 0, FRETS);
      const isActive = fret > 0 && fState.id === actFinger;

      if (isActive) {
        fState.targetX = cx;
        fState.targetY = cy;
        fState.targetPress = tech === "H" || tech === "P" ? 1.15 : 1;
      } else {
        // Resting fingers stay near adjacent frets and hover smoothly off the strings
        const hoverString = clamp(stringIdx - 1.1 + Math.abs(delta) * 0.35, 0, STRINGS - 1);
        fState.targetX = clamp(
          fretCenterX(estFret) + delta * 4,
          BOARD.x - 10,
          BOARD.x + BOARD.w - 8
        );
        fState.targetY = stringY(hoverString) - (tech === "H" && delta === 0 ? 18 : 6);
        fState.targetPress = 0.12;
      }
    });

    return { targetHandX, targetHandY };
  }

  function setTarget(note) {
    if (!note) return;
    const s = clamp(note.s ?? 0, 0, STRINGS - 1);
    const f = clamp(note.f ?? 0, 0, FRETS);
    const tech = note.tech || "";
    const finger = note.finger || (f === 0 ? 0 : clamp((f % 4) || 1, 1, 4));

    state.activeString = s;
    state.activeFret = f;
    state.finger = finger;
    state.tech = tech;
    state.isSlide = tech === "/" || tech === "\\";
    state.isHammerPull = tech === "H" || tech === "P";
    state.isBend = tech === "b";

    const { targetHandX, targetHandY } = computeFingerTargets(f, s, finger, tech);
    state.targetHandX = targetHandX;
    state.targetHandY = targetHandY;
    state.targetBend = state.isBend ? -11 : 0;
  }

  function setShowHand(flag) {
    state.showHand = Boolean(flag);
  }

  function stepAnimation(nowMs) {
    if (!lastTime) lastTime = nowMs;
    const dt = clamp((nowMs - lastTime) / 1000, 0.001, 0.05);
    lastTime = nowMs;

    const handRate = state.isSlide ? 16 : 9.5;
    const handAlpha = 1 - Math.exp(-handRate * dt);
    state.handX += (state.targetHandX - state.handX) * handAlpha;
    state.handY += (state.targetHandY - state.handY) * handAlpha;

    const bendAlpha = 1 - Math.exp(-10 * dt);
    state.bendOffset += (state.targetBend - state.bendOffset) * bendAlpha;
    if (Math.abs(state.targetBend) > 0 && Math.abs(state.bendOffset - state.targetBend) < 1.2) {
      state.targetBend = 0;
    }

    state.fingers.forEach((fState) => {
      const isAct = state.activeFret > 0 && fState.id === state.finger;
      const posRate = state.isSlide ? 18 : (isAct ? 14 : 7.5);
      const pressRate = state.isHammerPull ? 19 : 11;
      const posAlpha = 1 - Math.exp(-posRate * dt);
      const pressAlpha = 1 - Math.exp(-pressRate * dt);

      fState.x += (fState.targetX - fState.x) * posAlpha;
      fState.y += (fState.targetY - fState.y) * posAlpha;
      fState.press += (fState.targetPress - fState.press) * pressAlpha;
    });
  }

  function drawDefs(svg) {
    const defs = el("defs", {}, svg);

    const wood = el("linearGradient", { id: "woodGrad", x1: "0%", y1: "0%", x2: "0%", y2: "100%" }, defs);
    el("stop", { offset: "0%", "stop-color": "var(--fret-wood-top)" }, wood);
    el("stop", { offset: "100%", "stop-color": "var(--fret-wood-bot)" }, wood);

    const skin = el("linearGradient", { id: "skinGrad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" }, defs);
    el("stop", { offset: "0%", "stop-color": "#ffe5d2" }, skin);
    el("stop", { offset: "55%", "stop-color": "#f3c1a2" }, skin);
    el("stop", { offset: "100%", "stop-color": "#d69473" }, skin);

    const fingerGrad = el("linearGradient", { id: "fingerGrad", x1: "0%", y1: "0%", x2: "0%", y2: "100%" }, defs);
    el("
