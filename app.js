(function () {
  const $ = (id) => document.getElementById(id);
  const errorBanner = $("error-banner");
  const errorText = $("error-text");

  function reportError(msg) {
    if (!errorBanner || !errorText) return;
    errorText.textContent = "พบปัญหา: " + msg;
    errorBanner.classList.remove("hidden");
  }

  window.addEventListener("error", (e) => reportError(e.message || "Runtime error"));
  if ($("error-close")) {
    $("error-close").addEventListener("click", () => errorBanner.classList.add("hidden"));
  }

  const songs = Array.isArray(window.TAP_GUIDE_SONGS) && window.TAP_GUIDE_SONGS.length > 0
    ? window.TAP_GUIDE_SONGS
    : [{
        id: "fallback",
        title: "Fallback Riff",
        artist: "Tap Guide",
        bpm: 90,
        youtubeQuery: "LOSO guitar tab",
        sections: [{ name: "Intro", startIndex: 0 }],
        notes: [{ s: 0, f: 0, finger: 0, chord: "E", section: "Intro", tech: "", dt: 1, bar: 1, beat: 1 }]
      }];

  let currentSong = songs[0];
  let stepIndex = 0;
  let isPlaying = false;
  let isLoop = true;
  let useMetro = false;
  let showHand = true;
  let bpm = currentSong.bpm || 76;
  let speed = 1;
  let timerId = null;

  const BEATS_PER_BAR = 4;
  const fretboardSvg = $("fretboard-svg");
  const tabSvg = $("tab-svg");
  const songSelect = $("song-select");

  function clampString(s) {
    return Math.max(0, Math.min(5, Number.isFinite(s) ? s : 0));
  }

  function getBarBeat(idx, note) {
    if (note && Number.isFinite(note.bar) && Number.isFinite(note.beat)) {
      return { bar: note.bar, beat: note.beat };
    }
    const bar = Math.floor(idx / BEATS_PER_BAR) + 1;
    const beat = (idx % BEATS_PER_BAR) + 1;
    return { bar, beat };
  }

  function populateSongs() {
    songSelect.innerHTML = "";
    songs.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = `${s.title} — ${s.artist}`;
      songSelect.appendChild(opt);
    });
  }

  function renderSectionButtons() {
    const wrap = $("section-jumps");
    wrap.innerHTML = "";
    (currentSong.sections || []).forEach((sec) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pill-btn small sky";
      b.textContent = `⏭ ${sec.name}`;
      b.addEventListener("click", () => {
        stepIndex = Math.max(0, Math.min(currentSong.notes.length - 1, sec.startIndex || 0));
        applyCurrentNote(true);
      });
      wrap.appendChild(b);
    });
  }

  function loadSong(id) {
    const found = songs.find((s) => s.id === id) || songs[0];
    currentSong = found;
    stepIndex = 0;
    bpm = found.bpm || 76;
    $("song-title").textContent = found.title;
    $("song-artist").textContent = found.artist;
    $("bpm-slider").value = bpm;
    $("bpm-val").textContent = bpm;
    $("yt-link").href = `https://www.youtube.com/results?search_query=${encodeURIComponent(found.youtubeQuery || found.title)}`;
    renderSectionButtons();
    applyCurrentNote(false);
  }

  function applyCurrentNote(playSound) {
    const notes = currentSong.notes;
    if (!notes || notes.length === 0) return;
    const n = notes[stepIndex] || notes[0];
    const prev = stepIndex > 0 ? notes[stepIndex - 1] : null;
    const s = clampString(n.s);
    const { bar, beat } = getBarBeat(stepIndex, n);

    $("badge-section").textContent = n.section || "Intro";
    $("badge-chord").textContent = `คอร์ด: ${n.chord || "-"}`;
    if ($("badge-pos")) {
      $("badge-pos").textContent = `ห้อง ${bar} • จังหวะ ${beat}/${BEATS_PER_BAR} (สาย ${6 - s} เฟรต ${n.f})`;
    }
    $("step-indicator").textContent = `ห้อง ${bar} | ${stepIndex + 1} / ${notes.length}`;

    try {
      window.FretboardRenderer.setTarget({ ...n, s });
    } catch (err) {
      reportError("Fretboard target: " + err.message);
    }

    if (playSound) {
      try {
        window.TapAudio.playNote(s, n.f, n.tech || "", prev ? prev.f : null);
        if (useMetro) {
          window.TapAudio.playClick(beat === 1);
        }
      } catch (err) {
        reportError("Audio: " + err.message);
      }
    }

    try {
      renderTab();
    } catch (err) {
      reportError("Tab view: " + err.message);
    }
  }

  function renderTab() {
    const NS = "http://www.w3.org/2000/svg";
    while (tabSvg.firstChild) tabSvg.removeChild(tabSvg.firstChild);

    // Match hand3d.js: s = 0 is top (E), s = 5 is bottom (e)
    const names = ["E", "A", "D", "G", "B", "e"];
    const lineGap = 24;
    const topY = 34;
    const playheadX = 240;
    const stepW = 74;

    const add = (tag, attrs = {}) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      tabSvg.appendChild(el);
      return el;
    };

    for (let s = 0; s < 6; s++) {
      const y = topY + s * lineGap;
      add("line", { x1: 42, y1: y, x2: 1080, y2: y, stroke: "var(--tab-line)", "stroke-width": 1.6 });
      const lbl = add("text", {
        x: 24,
        y: y + 5,
        "font-size": 13,
        "font-weight": 700,
        "text-anchor": "middle",
        fill: "var(--text-sub)"
      });
      lbl.textContent = names[s];
    }

    const notes = currentSong.notes || [];

    // เส้นแบ่งห้อง (Bar lines) + เลขห้องด้านบน
    let lastBar = null;
    notes.forEach((n, idx) => {
      const { bar, beat } = getBarBeat(idx, n);
      const x = playheadX + (idx - stepIndex) * stepW;
      if (x < 46 || x > 1075) return;

      if (bar !== lastBar) {
        lastBar = bar;
        const barX = x - stepW * 0.45;
        if (barX >= 46 && barX <= 1075) {
          add("line", {
            x1: barX,
            y1: topY - 14,
            x2: barX,
            y2: topY + lineGap * 5 + 10,
            stroke: "var(--card-border)",
            "stroke-width": 1.8,
            opacity: 0.55
          });
          const bt = add("text", {
            x: barX + 6,
            y: topY - 18,
            "font-size": 11,
            "font-weight": 700,
            fill: "var(--text-sub)"
          });
          bt.textContent = `Bar ${bar}`;
        }
      }

      // จุดบอกจังหวะเล็กๆ ข้างล่าง
      const beatDot = add("text", {
        x,
        y: topY + lineGap * 5 + 22,
        "font-size": 10,
        "font-weight": idx === stepIndex ? 700 : 500,
        "text-anchor": "middle",
        fill: idx === stepIndex ? "var(--playhead)" : "var(--text-sub)"
      });
      beatDot.textContent = String(beat);
    });

    // Playhead
    add("line", {
      x1: playheadX,
      y1: 10,
      x2: playheadX,
      y2: 172,
      stroke: "var(--playhead)",
      "stroke-width": 4,
      "stroke-linecap": "round"
    });

    // Notes + technique connectors
    notes.forEach((n, idx) => {
      const s = clampString(n.s);
      const x = playheadX + (idx - stepIndex) * stepW;
      if (x < 46 || x > 1070) return;
      const y = topY + s * lineGap;
      const isActive = idx === stepIndex;
      const passed = idx < stepIndex;

      if (idx > 0 && n.tech) {
        const prevS = clampString(notes[idx - 1].s);
        const px = playheadX + (idx - 1 - stepIndex) * stepW;
        const py = topY + prevS * lineGap;
        add("line", { x1: px + 14, y1: py, x2: x - 14, y2: y, stroke: "#4aa3ff", "stroke-width": 2.5 });
        const tl = add("text", {
          x: (px + x) / 2,
          y: Math.min(py, y) - 10,
          "font-size": 11,
          "font-weight": 700,
          "text-anchor": "middle",
          fill: "#d97706"
        });
        tl.textContent = n.tech;
      }

      add("rect", {
        x: x - 14,
        y: y - 12,
        width: 28,
        height: 24,
        rx
