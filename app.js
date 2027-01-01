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
        notes: [{ s: 0, f: 0, finger: 0, chord: "E", section: "Intro", tech: "" }]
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

  const fretboardSvg = $("fretboard-svg");
  const tabSvg = $("tab-svg");
  const songSelect = $("song-select");

  function clampString(s) {
    return Math.max(0, Math.min(5, Number.isFinite(s) ? s : 0));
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
    const s = clampString(n.s);

    $("badge-section").textContent = n.section || "Intro";
    $("badge-chord").textContent = `คอร์ด: ${n.chord || "-"}`;
    $("step-indicator").textContent = `${stepIndex + 1} / ${notes.length}`;

    try {
      window.FretboardRenderer.setTarget({ ...n, s });
    } catch (err) {
      reportError("Fretboard target: " + err.message);
    }

    if (playSound) {
      try {
        window.TapAudio.playNote(s, n.f, n.tech || "", prev ? prev.f : null);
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

    // Match hand3d.js: s = 0 is top (E), s = 5 is bottom (e)
    const names = ["E", "A", "D", "G", "B", "e"];
    const lineGap = 24;
    const topY = 30;
    const playheadX = 240;
    const stepW = 68;

    const add = (tag, attrs = {}) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      tab
