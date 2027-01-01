// Dedicated SVG 3D fretboard & grounded left-hand renderer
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
    const w = BOARD.w / FRETS;
    return BOARD.x + clamped * w;
  }

  function fretCenterX(f) {
    if (f <= 0) return BOARD.x - 16;
    const w = BOARD.w / FRETS;
    return BOARD.x + (f - 0.5) * w;
  }

  function stringY(s) {
    const pad = 18;
    const span = BOARD.h - pad * 2;
    return BOARD.y + pad + (s / (STRINGS - 1)) * span;
  }

  let state = {
    handX: fretCenterX(3),
    handY: stringY(1),
    targetX: fretCenterX(3),
    targetY: stringY(1),
    finger: 1,
    activeString: 1,
    activeFret: 3,
    isSlide: false,
    showHand: true,
    pressAmt: 0
  };

  function setTarget(note) {
    if (!note) return;
    const isSlide = note.tech === "/" || note.tech === "\\";
    state.isSlide = isSlide;
    state.activeString = note.s;
    state.activeFret = note.f;
    state.finger = note.finger || Math.min(4, Math.max(1, (note.f % 4) || 1));
    state.targetX = fretCenterX(note.f);
    state.targetY = stringY(note.s);
    state.pressAmt = 1;
  }

  function setShowHand(flag) {
    state.showHand = flag;
  }

  function stepAnimation() {
    const ease = state.isSlide ? 0.24 : 0.16;
    state.handX += (state.targetX - state.handX) * ease;
    state.handY += (state.targetY - state.handY) * ease;
    state.pressAmt *= 0.92;
  }

  function drawDefs(svg) {
    const defs = el("defs", {}, svg);

    const wood = el("linearGradient", { id: "woodGrad", x1: "0%", y1: "0%", x2: "0%", y2: "100%" }, defs);
    el("stop", { offset: "0%", "stop-color": "var(--fret-wood-top)" }, wood);
    el("stop", { offset: "100%", "stop-color": "var(--fret-wood-bot)" }, wood);

    const skin = el("linearGradient", { id: "skinGrad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" }, defs);
    el("stop", { offset: "0%", "stop-color": "#ffe1cc" }, skin);
    el("stop", { offset: "60%", "stop-color": "#f4c2a3" }, skin);
    el("stop", { offset: "100%", "stop-color": "#df9f7e" }, skin);

    const cuff = el("linearGradient", { id: "cuffGrad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" }, defs);
    el("stop", { offset: "0%", "stop-color": "#3c3b4c" }, cuff);
    el("stop", { offset: "100%", "stop-color": "#23222e" }, cuff);

    const shadow = el("filter", { id: "softShadow", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
    el("feDropShadow", { dx: "0", dy: "6", stdDeviation: "5", "flood-color": "#2b1d2c", "flood-opacity": "0.24" }, shadow);
  }

  function drawBoard(svg, onPluck) {
    const g = el("g", {}, svg);
    // Drop shadow & main mint fretboard
    el("rect", {
      x: BOARD.x, y: BOARD.y + 8, width: BOARD.w, height: BOARD.h, rx: 14,
      fill: "rgba(45,31,46,0.18)"
    }, g);
    el("rect", {
      x: BOARD.x, y: BOARD.y, width: BOARD.w, height: BOARD.h, rx: 12,
      fill: "url(#woodGrad)", stroke: "#2d1f2e", "stroke-width": 2.5
    }, g);

    // Subtle wood grain
    for (let i = 0; i < 6; i++) {
      const gy = BOARD.y + 20 + i * 26;
      el("path", {
        d: `M ${BOARD.x + 12} ${gy} Q ${BOARD.x + BOARD.w * 0.5} ${gy + (i % 2 === 0 ? 5 : -5)} ${BOARD.x + BOARD.w - 12} ${gy}`,
        fill: "none", stroke: "rgba(255,255,255,0.16)", "stroke-width": 2
      }, g);
    }

    // Pearl inlays
    INLAYS.forEach((f) => {
      const cx = fretCenterX(f);
      if (f === 12) {
        el("circle", { cx, cy: BOARD.y + BOARD.h * 0.3, r: 8, fill: "#fffdf8", opacity: 0.92, stroke: "#b7cabf", "stroke-width": 1.2 }, g);
        el("circle", { cx, cy: BOARD.y + BOARD.h * 0.7, r: 8, fill: "#fffdf8", opacity: 0.92, stroke: "#b7cabf", "stroke-width": 1.2 }, g);
      } else {
        el("circle", { cx, cy: BOARD.y + BOARD.h * 0.5, r: 8.5, fill: "#fffdf8", opacity: 0.92, stroke: "#b7cabf", "stroke-width": 1.2 }, g);
      }
    });

    // Fret wire dividers 1-17
    for (let f = 1; f <= FRETS; f++) {
      const x = fretX(f);
      el("line", { x1: x + 2, y1: BOARD.y + 2, x2: x + 2, y2: BOARD.y + BOARD.h - 2, stroke: "rgba(35,28,35,0.38)", "stroke-width": 2.5 }, g);
      el("line", { x1: x, y1: BOARD.y + 2, x2: x, y2: BOARD.y + BOARD.h - 2, stroke: "#f8f4ea", "stroke-width": 3.2 }, g);
      el("line", { x1: x - 1, y1: BOARD.y + 2, x2: x - 1, y2: BOARD.y + BOARD.h - 2, stroke: "#ffffff", "stroke-width": 1.1 }, g);
    }

    // Thick ivory nut at fret 0
    el("rect", {
      x: BOARD.x - 10, y: BOARD.y - 2, width: 12, height: BOARD.h + 4, rx: 4,
      fill: "var(--nut-color)", stroke: "#2d1f2e", "stroke-width": 2
    }, g);

    // Fret numbers below neck
    for (let f = 1; f <= FRETS; f++) {
      const cx = fretCenterX(f);
      const isAct = f === state.activeFret;
      if (isAct) {
        el("rect", {
          x: cx - 16, y: BOARD.y + BOARD.h + 14, width: 32, height: 24, rx: 12,
          fill: "#ffbe5c", stroke: "#2d1f2e", "stroke-width": 1.8
        }, g);
      }
      const txt = el("text", {
        x: cx, y: BOARD.y + BOARD.h + 31,
        "text-anchor": "middle",
        "font-size": isAct ? "14" : "13",
        "font-weight": isAct ? "700" : "600",
        fill: isAct ? "#2d1f2e" : "var(--text-sub)"
      }, g);
      txt.textContent = String(f);
    }

    // Interactive invisible hit zones
    for (let s = 0; s < STRINGS; s++) {
      const y = stringY(s);
      for (let f = 0; f <= FRETS; f++) {
        const hitX = f === 0 ? BOARD.x - 28 : fretX(f - 1);
        const hitW = f === 0 ? 28 : BOARD.w / FRETS;
        const hit = el("rect", {
          x: hitX, y: y - 14, width: hitW, height: 28,
          fill: "transparent", cursor: "pointer"
        }, g);
        hit.addEventListener("pointerdown", () => {
          if (onPluck) onPluck(s, f);
        });
      }
    }
  }

  function drawStrings(svg) {
    const g = el("g", {}, svg);
    const names = ["E", "B", "G", "D", "A", "e"].reverse(); // top is low E (6)
    for (let s = 0; s < STRINGS; s++) {
      const y = stringY(s);
      const thick = 3.8 - s * 0.45;
      const isAct = s === state.activeString && state.activeFret > 0;
      const defl = isAct ? 3.5 + state.pressAmt * 2 : 0;

      // Shadow
      el("path", {
        d: `M ${BOARD.x - 8} ${y + 3} Q ${state.handX} ${y + 3 + defl} ${BOARD.x + BOARD.w} ${y + 3}`,
        fill: "none", stroke: "rgba(35,28,35,0.22)", "stroke-width": thick
      }, g);

      // Actual string
      el("path", {
        d: `M ${BOARD.x - 8} ${y} Q ${state.handX} ${y + defl} ${BOARD.x + BOARD.w} ${y}`,
        fill: "none",
        stroke: s === state.activeString ? "#fff8d6" : "#f5efe6",
        "stroke-width": thick
      }, g);

      // String name label on left
      const lbl = el("text", {
        x: 24, y: y + 5, "font-size": "14", "font-weight": "700",
        "text-anchor": "middle", fill: "var(--text-sub)"
      }, g);
      lbl.textContent = names[s];
    }
  }

  function drawActiveMarker(svg) {
    const g = el("g", {}, svg);
    const cx = fretCenterX(state.activeFret);
    const cy = stringY(state.activeString);
    const color = FINGER_COLORS[state.finger] || "#ffbe5c";

    // Slide glow trail
    if (state.isSlide) {
      el("line", {
        x1: state.handX, y1: cy, x2: cx, y2: cy,
        stroke: "#ffd166", "stroke-width": 8, "stroke-linecap": "round", opacity: 0.65
      }, g);
    }

    el("circle", { cx, cy, r: 16, fill: color, opacity: 0.28 }, g);
    el("circle", { cx, cy, r: 11, fill: color, stroke: "#2d1f2e", "stroke-width": 2 }, g);
    const txt = el("text", {
      x: cx, y: cy + 4.5, "text-anchor": "middle", "font-size": "12", "font-weight": "700", fill: "#261b26"
    }, g);
    txt.textContent = state.activeFret === 0 ? "0" : String(state.finger);
  }

  function drawLeftHand(svg) {
    if (!state.showHand) return;
    const g = el("g", { filter: "url(#softShadow)" }, svg);
    const hx = state.handX;
    const hy = state.handY;
    const liftY = state.isSlide ? 0 : -state.pressAmt * 4;

    // Angled forearm & cuff entering from upper-right
    const cuffBaseX = hx + 110;
    const cuffBaseY = 44;

    // Palm / Wrist
    el("path", {
      d: `M ${hx - 48} ${66} Q ${hx + 10} ${24} ${cuffBaseX + 18} ${cuffBaseY - 8} L ${cuffBaseX + 34} ${cuffBaseY + 34} Q ${hx + 18} ${96} ${hx - 34} ${94} Z`,
      fill: "url(#skinGrad)", stroke: "#9c6d56", "stroke-width": 1.6
    }, g);

    // Crisp white shirt cuff + dark sleeve
    el("polygon", {
      points: `${cuffBaseX + 8},${cuffBaseY - 12} ${cuffBaseX + 32},${cuffBaseY - 22} ${cuffBaseX + 48},${cuffBaseY + 28} ${cuffBaseX + 24},${cuffBaseY + 40}`,
      fill: "#ffffff", stroke: "#3a3540", "stroke-width": 1.5
    }, g);
    el("polygon", {
      points: `${cuffBaseX + 26},${cuffBaseY - 20} ${cuffBaseX + 140},${cuffBaseY - 65} ${cuffBaseX + 158},${cuffBaseY - 6} ${cuffBaseX + 42},${cuffBaseY + 30}`,
      fill: "url(#cuffGrad)", stroke: "#1c1b24", "stroke-width": 1.6
    }, g);

    // 4 curled articulated fingers grounded onto strings
    const offsets = [-34, -12, 12, 34];
    for (let i = 1; i <= 4; i++) {
      const isAct = i === state.finger;
      const fx = hx + offsets[i - 1];
      const fy = isAct ? hy + liftY : Math.min(BOARD.y + BOARD.h - 22, BOARD.y + 42 + (i % 2) * 14);
      const topY = 66 + Math.abs(i - 2.5) * 4;

      // Grounded contact shadow on fretboard
      el("ellipse", {
        cx: fx, cy: fy + 5, rx: isAct ? 12 : 9, ry: isAct ? 6 : 4,
        fill: "rgba(35,20,32,0.34)"
      }, g);

      // Finger body
      el("path", {
        d: `M ${fx - 10} ${topY} C ${fx - 12} ${(topY + fy) * 0.55}, ${fx - 9} ${fy - 6}, ${fx} ${fy + 2} C ${fx + 9} ${fy - 6}, ${fx + 12} ${(topY + fy) * 0.55}, ${fx + 10} ${topY} Z`,
        fill: "url(#skinGrad)", stroke: "#9c6d56", "stroke-width": 1.5
      }, g);

      // Knuckle crease
      el("path", {
        d: `M ${fx - 6} ${topY + 26} Q ${fx} ${topY + 30} ${fx + 6} ${topY + 26}`,
        fill: "none", stroke: "rgba(130,80,60,0.38)", "stroke-width": 1.4
      }, g);

      // Number badge on active fingertip
      if (isAct) {
        const badgeColor = FINGER_COLORS[i] || "#ffbe5c";
        el("circle", { cx: fx, cy: fy - 2, r: 9, fill: badgeColor, stroke: "#2d1f2e", "stroke-width": 1.5 }, g);
        const nt = el("text", {
          x: fx, y: fy + 2, "text-anchor": "middle", "font-size": "10", "font-weight": "700", fill: "#261b26"
        }, g);
        nt.textContent = String(i);
      }
    }
  }

  function render(svg, onPluck) {
    stepAnimation();
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    drawDefs(svg);
    drawBoard(svg, onPluck);
    drawStrings(svg);
    drawActiveMarker(svg);
    drawLeftHand(svg);
  }

  return { render, setTarget, setShowHand };
})();
