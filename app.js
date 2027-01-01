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
  if ($("error-close")) $("error-close").addEventListener("click", () => errorBanner.classList.add("hidden"));

  const songs = Array.isArray(window.TAP_GUIDE_SONGS) && window.TAP_GUIDE_SONGS.length > 0
    ? window.TAP_GUIDE_SONGS
    : [{
        id: "fallback",
        title: "Fallback Riff",
        artist: "Tap Guide",
        bpm: 90,
        youtubeQuery: "LOSO guitar tab",
        sections: [{ name: "Intro", startIndex: 0 }],
        notes: [{ s: 0, f: 0, finger: 0, chord: "E", section: "Intro", tech: "" }]
      }];

  let currentSong = songs[0];
  let stepIndex = 0;
  let isPlaying = false;
  let isLoop = true;
  let useMetro = false;
  let showHand = true;
  let bpm = currentSong.bpm;
  let speed = 1;
  let timerId = null;

  const fretboardSvg = $("fretboard-svg");
  const tabSvg = $("tab-svg");
  const songSelect = $("song-select");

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
        stepIndex = Math.max(0, Math.min(currentSong.notes.length - 1, sec.startIndex));
        applyCurrentNote(true);
      });
      wrap.appendChild(b);
    });
  }

  function loadSong(id) {
    const found = songs.find((s) => s.id === id) || songs[0];
    currentSong = found;
    stepIndex = 0;
    bpm = found.bpm || 90;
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
    $("badge-section").textContent = n.section || "Intro";
    $("badge-chord").textContent = `คอร์ด: ${n.chord || "-"}`;
    $("step-indicator").textContent = `${stepIndex + 1} / ${notes.length}`;

    try {
      window.FretboardRenderer.setTarget(n);
    } catch (err) {
      reportError("Fretboard target: " + err.message);
    }

    if (playSound) {
      try {
        window.TapAudio.playNote(n.s, n.f, n.tech || "", prev ? prev.f : null);
        if (useMetro) window.TapAudio.playClick(stepIndex % 4 === 0);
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

    const names = ["E", "A", "D", "G", "B", "e"];
    const lineGap = 24;
    const topY = 30;
    const playheadX = 240;
    const stepW = 68;

    const add = (tag, attrs = {}) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      tabSvg.appendChild(el);
      return el;
    };

    // 6 horizontal tab lines
    for (let s = 0; s < 6; s++) {
      const y = topY + (5 - s) * lineGap;
      add("line", { x1: 42, y1: y, x2: 1080, y2: y, stroke: "var(--tab-line)", "stroke-width": 1.6 });
      const lbl = add("text", {
        x: 24, y: y + 5, "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: "var(--text-sub)"
      });
      lbl.textContent = names[s];
    }

    // Playhead
    add("line", { x1: playheadX, y1: 12, x2: playheadX, y2: 168, stroke: "var(--playhead)", "stroke-width": 4, "stroke-linecap": "round" });

    // Notes + technique connectors
    const notes = currentSong.notes || [];
    notes.forEach((n, idx) => {
      const x = playheadX + (idx - stepIndex) * stepW;
      if (x < 46 || x > 1070) return;
      const y = topY + (5 - n.s) * lineGap;
      const isActive = idx === stepIndex;
      const passed = idx < stepIndex;

      if (idx > 0 && n.tech) {
        const px = playheadX + (idx - 1 - stepIndex) * stepW;
        const py = topY + (5 - notes[idx - 1].s) * lineGap;
        add("line", { x1: px + 14, y1: py, x2: x - 14, y2: y, stroke: "#4aa3ff", "stroke-width": 2.5 });
        const tl = add("text", {
          x: (px + x) / 2, y: Math.min(py, y) - 10, "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: "#d97706"
        });
        tl.textContent = n.tech;
      }

      add("rect", {
        x: x - 14, y: y - 12, width: 28, height: 24, rx: 10,
        fill: isActive ? "#ffbe5c" : (passed ? "#d5ced6" : "#2d1f2e"),
        stroke: isActive ? "#2d1f2e" : "none", "stroke-width": 2,
        opacity: passed ? 0.55 : 1
      });
      const txt = add("text", {
        x, y: y + 5, "font-size": 13, "font-weight": 700, "text-anchor": "middle",
        fill: isActive || passed ? "#2d1f2e" : "#ffffff"
      });
      txt.textContent = String(n.f);
    });
  }

  function tick() {
    if (!isPlaying) return;
    const notes = currentSong.notes;
    if (stepIndex + 1 < notes.length) {
      stepIndex++;
      applyCurrentNote(true);
    } else if (isLoop) {
      stepIndex = 0;
      applyCurrentNote(true);
    } else {
      stopPlayback();
      return;
    }
    const ms = Math.max(120, Math.round((60000 / (bpm * speed)) * 0.5));
    timerId = setTimeout(tick, ms);
  }

  function startPlayback() {
    if (isPlaying) return;
    isPlaying = true;
    $("play-btn").textContent = "⏸ หยุด";
    applyCurrentNote(true);
    const ms = Math.max(120, Math.round((60000 / (bpm * speed)) * 0.5));
    timerId = setTimeout(tick, ms);
  }

  function stopPlayback() {
    isPlaying = false;
    clearTimeout(timerId);
    $("play-btn").textContent = "▶ เล่น";
  }

  function parseAsciiTab(raw, title) {
  const allLines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.includes("|") || /^[-0-9hp\/\\bB\s]+$/.test(l));

  // แบ่งเป็นบล็อกละ 6 สาย เพื่อรองรับแท็บยาวๆ หลายบรรทัด/หลายห้อง
  const blocks = [];
  for (let i = 0; i + 5 < allLines.length; ) {
    const chunk = allLines.slice(i, i + 6);
    if (chunk.every((l) => l.includes("|") || l.includes("-"))) {
      blocks.push(chunk);
      i += 6;
    } else {
      i += 1;
    }
  }

  if (blocks.length === 0) return null;

  const parsed = [];
  blocks.forEach((six) => {
    const maxLen = Math.max(...six.map((l) => l.length));
    for (let col = 0; col < maxLen; col++) {
      for (let row = 0; row < 6; row++) {
        const line = six[row];
        const ch = line[col];
        if (!ch || !/\d/.test(ch)) continue;

        // ข้ามหลักที่ 2 ของเลข 2 หลัก (เช่น 12, 15, 17)
        if (col > 0 && /\d/.test(line[col - 1])) continue;

        let num = ch;
        if (col + 1 < line.length && /\d/.test(line[col + 1])) {
          num += line[col + 1];
        }

        const prevChar = col > 0 ? line[col - 1] : "";
        let tech = "";
        if (/[hH]/.test(prevChar)) tech = "H";
        else if (/[pP]/.test(prevChar)) tech = "P";
        else if (prevChar === "/") tech = "/";
        else if (prevChar === "\\") tech = "\\";
        else if (/[bB]/.test(prevChar)) tech = "b";

        const s = 5 - row; // แถว 0 = สาย 1 (e), แถว 5 = สาย 6 (E)
        const f = parseInt(num, 10);
        parsed.push({
          s,
          f,
          finger: f === 0 ? 0 : Math.min(4, Math.max(1, (f % 4) || 1)),
          chord: "-",
          section: "Imported",
          tech
        });
      }
    }
  });

  if (parsed.length === 0) return null;
  return {
    id: "custom-" + Date.now(),
    title: title || "แท็บที่นำเข้า",
    artist: "Custom ASCII Tab",
    bpm: 84,
    youtubeQuery: title || "guitar tab",
    sections: [{ name: "Imported", startIndex: 0 }],
    notes: parsed
  };
}

  function animateLoop() {
    try {
      window.FretboardRenderer.render(fretboardSvg, (s, f) => {
        window.TapAudio.playNote(s, f);
        window.FretboardRenderer.setTarget({ s, f, finger: f === 0 ? 0 : 1, tech: "" });
      });
    } catch (err) {
      reportError("Render loop: " + err.message);
    }
    requestAnimationFrame(animateLoop);
  }

  function bindEvents() {
    songSelect.addEventListener("change", (e) => {
      stopPlayback();
      loadSong(e.target.value);
    });

    $("play-btn").addEventListener("click", () => (isPlaying ? stopPlayback() : startPlayback()));
    $("reset-btn").addEventListener("click", () => {
      stopPlayback();
      stepIndex = 0;
      applyCurrentNote(false);
    });
    $("loop-btn").addEventListener("click", (e) => {
      isLoop = !isLoop;
      e.target.textContent = `🔁 ลูป: ${isLoop ? "เปิด" : "ปิด"}`;
    });
    $("metro-btn").addEventListener("click", (e) => {
      useMetro = !useMetro;
      e.target.textContent = `🥁 เมโทรนอม: ${useMetro ? "เปิด" : "ปิด"}`;
    });
    $("toggle-hand").addEventListener("click", (e) => {
      showHand = !showHand;
      window.FretboardRenderer.setShowHand(showHand);
      e.target.textContent = `✋ มือซ้าย 3D: ${showHand ? "เปิด" : "ปิด"}`;
    });
    $("theme-toggle").addEventListener("click", (e) => {
      const dark = document.body.classList.toggle("theme-dark");
      e.target.textContent = dark ? "Pastel Cartoon" : "Dark Studio";
    });
    $("bpm-slider").addEventListener("input", (e) => {
      bpm = parseInt(e.target.value, 10);
      $("bpm-val").textContent = bpm;
    });
    document.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        speed = parseFloat(btn.dataset.speed);
        const audio = $("real-audio");
        if (audio) audio.playbackRate = speed;
      });
    });

    $("audio-upload").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const audio = $("real-audio");
      audio.src = url;
      audio.playbackRate = speed;
      audio.volume = parseFloat($("audio-vol").value);
      $("audio-name").textContent = file.name;
      $("audio-bar").classList.remove("hidden");
    });

    $("audio-vol").addEventListener("input", (e) => {
      $("real-audio").volume = parseFloat(e.target.value);
    });

    $("open-import").addEventListener("click", () => $("import-modal").classList.remove("hidden"));
    $("import-cancel").addEventListener("click", () => $("import-modal").classList.add("hidden"));
    $("import-confirm").addEventListener("click", () => {
      const song = parseAsciiTab($("import-textarea").value, $("import-title").value.trim());
      if (!song) {
        reportError("ไม่สามารถแปลงแท็บได้ กรุณาวางแท็บครบ 6 สาย");
        return;
      }
      songs.push(song);
      populateSongs();
      songSelect.value = song.id;
      loadSong(song.id);
      $("import-modal").classList.add("hidden");
    });
  }

  function init() {
    populateSongs();
    bindEvents();
    loadSong(songs[0].id);
    requestAnimationFrame(animateLoop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
