// Separated song library module so data edits never break rendering
// String index: 0 = String 6 (Low E, top), 5 = String 1 (High e, bottom)
window.TAP_GUIDE_SONGS = [
  {
    id: "kuen-jan",
    title: "คืนจันทร์ (Intro + Solo)",
    artist: "LOSO / Sek Loso",
    bpm: 76,
    youtubeQuery: "คืนจันทร์ LOSO guitar tab",
    sections: [
      { name: "Intro", startIndex: 0 },
      { name: "Solo", startIndex: 16 }
    ],
    notes: [
      // Intro (Cmaj7 -> Fmaj7 -> Cmaj7 -> Fmaj7 -> Em7 -> Dm7 -> G)
      { s: 1, f: 3, finger: 3, chord: "Cmaj7", section: "Intro", tech: "" },
      { s: 4, f: 1, finger: 1, chord: "Cmaj7", section: "Intro", tech: "" },
      { s: 4, f: 0, finger: 0, chord: "Cmaj7", section: "Intro", tech: "P" },
      { s: 3, f: 2, finger: 2, chord: "Cmaj7", section: "Intro", tech: "" },
      { s: 2, f: 2, finger: 2, chord: "Fmaj7", section: "Intro", tech: "" },
      { s: 4, f: 1, finger: 1, chord: "Fmaj7", section: "Intro", tech: "" },
      { s: 4, f: 3, finger: 3, chord: "Fmaj7", section: "Intro", tech: "H" },
      { s: 4, f: 1, finger: 1, chord: "Fmaj7", section: "Intro", tech: "P" },
      { s: 3, f: 2, finger: 2, chord: "Em7", section: "Intro", tech: "" },
      { s: 4, f: 0, finger: 0, chord: "Em7", section: "Intro", tech: "" },
      { s: 5, f: 1, finger: 1, chord: "Em7", section: "Intro", tech: "" },
      { s: 5, f: 0, finger: 0, chord: "Em7", section: "Intro", tech: "P" },
      { s: 2, f: 0, finger: 0, chord: "Dm7", section: "Intro", tech: "" },
      { s: 4, f: 1, finger: 1, chord: "Dm7", section: "Intro", tech: "" },
      { s: 4, f: 3, finger: 3, chord: "G", section: "Intro", tech: "H" },
      { s: 5, f: 3, finger: 3, chord: "G", section: "Intro", tech: "" },

      // Solo (frets 4 - 15)
      { s: 3, f: 5, finger: 1, chord: "Fmaj7", section: "Solo", tech: "" },
      { s: 3, f: 7, finger: 3, chord: "Fmaj7", section: "Solo", tech: "H" },
      { s: 4, f: 5, finger: 1, chord: "Fmaj7", section: "Solo", tech: "" },
      { s: 4, f: 7, finger: 3, chord: "Em7", section: "Solo", tech: "/" },
      { s: 4, f: 9, finger: 4, chord: "Em7", section: "Solo", tech: "" },
      { s: 4, f: 7, finger: 2, chord: "Em7", section: "Solo", tech: "P" },
      { s: 4, f: 5, finger: 1, chord: "Dm7", section: "Solo", tech: "\\" },
      { s: 3, f: 4, finger: 1, chord: "Cmaj7", section: "Solo", tech: "" },
      { s: 3, f: 5, finger: 2, chord: "Cmaj7", section: "Solo", tech: "H" },
      { s: 3, f: 7, finger: 4, chord: "Fmaj7", section: "Solo", tech: "/" },
      { s: 4, f: 8, finger: 2, chord: "Fmaj7", section: "Solo", tech: "" },
      { s: 4, f: 10, finger: 4, chord: "Em7", section: "Solo", tech: "b" },
      { s: 5, f: 12, finger: 1, chord: "Am", section: "Solo", tech: "" },
      { s: 5, f: 15, finger: 4, chord: "Dm", section: "Solo", tech: "b" },
      { s: 5, f: 13, finger: 2, chord: "G", section: "Solo", tech: "P" },
      { s: 5, f: 12, finger: 1, chord: "C", section: "Solo", tech: "" }
    ]
  },
  {
    id: "jai-sang-ma",
    title: "ใจสั่งมา (Intro Riff)",
    artist: "LOSO",
    bpm: 108,
    youtubeQuery: "ใจสั่งมา LOSO guitar intro",
    sections: [{ name: "Intro", startIndex: 0 }],
    notes: [
      { s: 2, f: 0, finger: 0, chord: "Em", section: "Intro", tech: "" },
      { s: 2, f: 2, finger: 1, chord: "Em", section: "Intro", tech: "H" },
      { s: 2, f: 4, finger: 3, chord: "Em", section: "Intro", tech: "/" },
      { s: 2, f: 2, finger: 1, chord: "Em", section: "Intro", tech: "P" },
      { s: 2, f: 0, finger: 0, chord: "G", section: "Intro", tech: "" },
      { s: 3, f: 2, finger: 2, chord: "G", section: "Intro", tech: "" },
      { s: 3, f: 4, finger: 4, chord: "D", section: "Intro", tech: "/" },
      { s: 4, f: 3, finger: 2, chord: "D", section: "Intro", tech: "" }
    ]
  },
  {
    id: "som-san",
    title: "ซมซาน (ท่อนฮิต)",
    artist: "LOSO",
    bpm: 112,
    youtubeQuery: "ซมซาน LOSO guitar tab",
    sections: [
      { name: "Intro", startIndex: 0 },
      { name: "Riff", startIndex: 6 }
    ],
    notes: [
      { s: 0, f: 0, finger: 0, chord: "E", section: "Intro", tech: "" },
      { s: 1, f: 2, finger: 1, chord: "E", section: "Intro", tech: "" },
      { s: 2, f: 2, finger: 2, chord: "E", section: "Intro", tech: "" },
      { s: 3, f: 1, finger: 1, chord: "E", section: "Intro", tech: "" },
      { s: 4, f: 0, finger: 0, chord: "E", section: "Intro", tech: "" },
      { s: 5, f: 0, finger: 0, chord: "E", section: "Intro", tech: "" },
      { s: 3, f: 9, finger: 3, chord: "E", section: "Riff", tech: "/" },
      { s: 4, f: 9, finger: 3, chord: "A", section: "Riff", tech: "" },
      { s: 4, f: 10, finger: 4, chord: "A", section: "Riff", tech: "H" },
      { s: 4, f: 9, finger: 3, chord: "B", section: "Riff", tech: "P" },
      { s: 3, f: 11, finger: 4, chord: "B", section: "Riff", tech: "b" },
      { s: 3, f: 9, finger: 2, chord: "E", section: "Riff", tech: "" }
    ]
  },
  {
    id: "fon-tok",
    title: "ฝนตกที่หน้าต่าง",
    artist: "Sek Loso",
    bpm: 92,
    youtubeQuery: "ฝนตกที่หน้าต่าง เสก โลโซ guitar tab",
    sections: [{ name: "Intro", startIndex: 0 }],
    notes: [
      { s: 1, f: 3, finger: 3, chord: "C", section: "Intro", tech: "" },
      { s: 2, f: 2, finger: 2, chord: "C", section: "Intro", tech: "" },
      { s: 4, f: 1, finger: 1, chord: "C", section: "Intro", tech: "" },
      { s: 4, f: 3, finger: 3, chord: "C", section: "Intro", tech: "H" },
      { s: 5, f: 0, finger: 0, chord: "Em", section: "Intro", tech: "" },
      { s: 5, f: 3, finger: 3, chord: "G", section: "Intro", tech: "/" },
      { s: 5, f: 1, finger: 1, chord: "F", section: "Intro", tech: "\\" },
      { s: 5, f: 0, finger: 0, chord: "C", section: "Intro", tech: "" }
    ]
  },
  {
    id: "arai-kor-yom",
    title: "อะไรก็ยอม",
    artist: "LOSO",
    bpm: 84,
    youtubeQuery: "อะไรก็ยอม LOSO guitar intro",
    sections: [{ name: "Intro", startIndex: 0 }],
    notes: [
      { s: 2, f: 0, finger: 0, chord: "G", section: "Intro", tech: "" },
      { s: 3, f: 0, finger: 0, chord: "G", section: "Intro", tech: "" },
      { s: 4, f: 3, finger: 3, chord: "G", section: "Intro", tech: "" },
      { s: 4, f: 1, finger: 1, chord: "Em", section: "Intro", tech: "\\" },
      { s: 4, f: 0, finger: 0, chord: "Em", section: "Intro", tech: "P" },
      { s: 3, f: 2, finger: 2, chord: "C", section: "Intro", tech: "" },
      { s: 4, f: 1, finger: 1, chord: "D", section: "Intro", tech: "" },
      { s: 5, f: 2, finger: 2, chord: "D", section: "Intro", tech: "" }
    ]
  }
];
