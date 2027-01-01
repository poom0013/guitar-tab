// Web Audio synthesizer supporting Slide, Hammer-on, Pull-off, Bend & Metronome
window.TapAudio = (function () {
  const OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // E2, A2, D3, G3, B3, E4 (string 6 -> 1)
  let ctx = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function playNote(stringIdx, fret, tech = "", prevFret = null) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const s = Math.max(0, Math.min(5, stringIdx));
    const targetFreq = midiToFreq(OPEN_MIDI[s] + (fret || 0));

    const osc = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();

    osc.type = "triangle";
    osc2.type = "sawtooth";
    osc2.detune.value = 4;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + 0.7);

    if ((tech === "/" || tech === "\\") && prevFret !== null) {
      const startFreq = midiToFreq(OPEN_MIDI[s] + prevFret);
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.14);
      osc2.frequency.setValueAtTime(startFreq, now);
      osc2.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.14);
    } else if (tech === "b") {
      osc.frequency.setValueAtTime(targetFreq, now);
      osc.frequency.exponentialRampToValueAtTime(targetFreq * 1.122, now + 0.22);
      osc2.frequency.setValueAtTime(targetFreq, now);
      osc2.frequency.exponentialRampToValueAtTime(targetFreq * 1.122, now + 0.22);
    } else {
      osc.frequency.setValueAtTime(targetFreq, now);
      osc2.frequency.setValueAtTime(targetFreq, now);
    }

    const peak = tech === "H" || tech === "P" ? 0.18 : 0.26;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    const mix2 = ac.createGain();
    mix2.gain.value = 0.22;

    osc.connect(filter);
    osc2.connect(mix2);
    mix2.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.9);
    osc2.stop(now + 0.9);
  }

  function playClick(accent = false) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(accent ? 1200 : 880, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  return { playNote, playClick };
})();
