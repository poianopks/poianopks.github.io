/* 소녀의 기도 · 뉴에이지 편곡 데이터 만들기 (윈도우10)
   node mk-newage.js [gh-site 폴더]
   출력: claude/js/prayer-newage-data.js, claude/media/prayer-newage/prayer-newage-notes.json
   원곡: 바다르제프스카 「소녀의 기도」 1856 (저작권 없음). 주제 8마디 계명·리듬은 그대로. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = process.argv[2] || "C:/Users/piano/ego/gh-site";
const D = { s: .25, e: .5, de: .75, q: 1, dq: 1.5, h: 2, dh: 3, w: 4 };
const NM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(n) { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) throw new Error("음이름 " + n); return 12 * (+m[3] + 1) + NM[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); }

const THEME = [
  "Eb4:e G4:e Bb4:e Eb5:e G5:dq F5:e",
  "F5:q Eb5:e Eb5:e D5:e C5:e C5:q",
  "Bb3:e D4:e F4:e Bb4:e D5:dq C5:e",
  "C5:q Bb4:e Ab4:e G4:e G4:dq",
  "C5:e Eb5:e Ab5:dq G5:e F5:e Eb5:e",
  "Eb5:q D5:e Eb5:e G5:e F5:e Eb5:q",
  "F5:q Ab5:q G5:e F5:e Eb5:e D5:q".replace("Ab5:q G5:e", "Ab5:e G5:e"),
  "Eb5:h r:h"];
THEME[6] = "F5:q Ab5:e G5:e F5:e Eb5:e D5:q";
const TF = ["1 2 3 1 3 2", "4 3 3 2 1 1", "1 2 3 1 3 2", "4 3 2 1 1", "1 2 5 4 3 2", "2 1 2 4 3 2", "3 5 4 3 2 1"];

/* 왼손 뉴에이지 펼친화음: 뿌리음-5도-9도-5도 (sus2·add9 울림), 페달로 길게 */
const P = { Eb: ["Eb2", "Bb2", "F3"], Ab: ["Ab2", "Eb3", "Bb3"], Bb: ["Bb2", "F3", "C4"], EbBb: ["Bb2", "Eb3", "G3"], Cm: ["C3", "G3", "D4"] };
const NAME = { Eb: "Eb(add9)", Ab: "Ab(add9)", Bb: "Bbsus2", EbBb: "Eb/Bb", Cm: "Cm(add9)" };
function arp8(c) { const [r, f, n] = P[c]; return `${r}:e ${f}:e ${n}:e ${f}:e ${r}:e ${f}:e ${n}:e ${f}:e`; }
function arp4(c) { const [r, f, n] = P[c]; return `${r}:q ${f}:q ${n}:q ${f}:q`; }
const L8 = "5 2 1 2 5 2 1 2", L4 = "5 2 1 2";
const CH = ["Eb", "Ab", "Bb", "Eb", "Ab", "EbBb", "Bb", "Eb"];

const G = [
  { id: "intro", name: "조용한 시작", en: "Intro", bars: [
    ["Eb", "r:h Bb5:q G5:q", "5 3", arp8("Eb"), L8, 1],
    ["Bb", "Ab5:h F5:q D5:q", "5 3 1", arp8("Bb"), L8, .97]] },
  { id: "a", name: "소녀의 기도", en: "Theme", bars: THEME.map((r, i) => i === 7
      ? ["Eb", "Eb5:h G5:q Bb5:q", "1 3 5", arp8("Eb"), L8, 1]
      : [CH[i], r, TF[i], arp8(CH[i]), L8, 1]) },
  { id: "b", name: "이어지는 노래", en: "Bridge", bars: [
    ["Cm", "G5:dq F5:e Eb5:h", "4 3 2", arp8("Cm"), L8, 1],
    ["Ab", "C5:dq Bb4:e Ab4:h", "3 2 1", arp8("Ab"), L8, 1],
    ["EbBb", "Bb4:q Eb5:q G5:q Bb5:q", "1 2 4 5", arp8("EbBb"), L8, 1],
    ["Bb", "Ab5:h G5:q F5:q", "5 4 3", arp8("Bb"), L8, .96]] },
  { id: "a2", name: "다시 한 번", en: "Again", bars: THEME.map((r, i) => i === 7
      ? ["Eb", "Eb5:w", "2", "Eb2:e Bb2:e F3:e Bb2:e G3:h", "5 2 1 2 1", .84]
      : [CH[i], r, TF[i], arp4(CH[i]), L4, i === 6 ? .92 : 1]) },
  { id: "coda", name: "조용한 끝", en: "Ending", bars: [
    ["Ab", "C6:h Bb5:h", "5 4", arp8("Ab"), L8, .78],
    ["Eb", "Eb5+G5+Bb5:w", "1+3+5", "Eb2+Bb2:w", "5+2", .7]] }
];
G.forEach(g => { g.sig = "4/4"; g.beatsPerBar = 4; g.bpm = 66; g.bars.forEach(b => { b[0] = NAME[b[0]]; }); });

/* 검사 */
let errs = 0;
G.forEach(g => g.bars.forEach((b, i) => [[b[1], b[2], "오른손"], [b[3], b[4], "왼손"]].forEach(([seq, fsq, hn]) => {
  const s = seq.split(" ").reduce((a, t) => a + D[t.split(":")[1]], 0);
  if (Math.abs(s - 4) > 1e-9) { errs++; console.log("박 수 틀림", g.id, i + 1, hn, s); }
  const nn = seq.split(" ").filter(t => !t.startsWith("r:")), ff = fsq.split(" ");
  if (nn.length !== ff.length) { errs++; console.log("손가락 개수 틀림", g.id, i + 1, hn, nn.length, ff.length); }
  nn.forEach((t, k) => { if (ff[k] && t.split(":")[0].split("+").length !== ff[k].split("+").length) { errs++; console.log("동시음 손가락", g.id, i + 1, hn); } });
  nn.forEach(t => t.split(":")[0].split("+").forEach(p => { const m = midi(p); if (m < 36 || m > 84) { errs++; console.log("건반 밖", g.id, i + 1, p); } }));
})));
if (errs) { console.log("오류", errs); process.exit(1); }

/* 시간표: 4분음표=66, 마디마다 빠르기 배율(끝에서 점점 느리게) */
const INTRO = 4.6, OUTRO = 5.5;
const notes = [], barsT = [], sections = []; let T = INTRO, barNo = 0;
G.forEach(g => {
  const t0 = T;
  g.bars.forEach((b, bi) => {
    const spb = 60 / g.bpm / b[5]; barNo++;
    barsT.push({ bar: barNo, g: g.id, t: +T.toFixed(4), chord: b[0], rh: b[1].split(" "), lh: b[3].split(" ") });
    const last = g.id === "coda" && bi === g.bars.length - 1;
    [[b[1], b[2], "R"], [b[3], b[4], "L"]].forEach(([seq, fsq, hand]) => {
      const fl = fsq.split(" ")[Symbol.iterator](); let bb = 0;
      seq.split(" ").forEach(tok => {
        const [p, d] = tok.split(":"), L = D[d];
        if (p !== "r") {
          const f = String(fl.next().value).split("+");
          p.split("+").forEach((n, j) => notes.push({ t: +(T + bb * spb).toFixed(4), d: +(L * spb * (last ? 1.5 : 1)).toFixed(4), m: midi(n), n, h: hand, f: +f[j], g: g.id, bar: barNo, beat: bb, len: d, ped: true }));
        }
        bb += L;
      });
    });
    T += 4 * spb;
  });
  sections.push({ id: g.id, name: g.name, en: g.en, bpm: g.bpm, sig: g.sig, t0: +t0.toFixed(3), t1: +T.toFixed(3) });
});
const END = +(T + OUTRO).toFixed(3);
const out = { title: "소녀의 기도 · 뉴에이지", composer: "T. Badarzewska (1856, public domain)", key: "Eb major", intro: INTRO, end: END,
  wet: .2, base: { intro: [60, 40], a: [72, 44], b: [74, 46], a2: [66, 40], coda: [58, 38] }, rel: { intro: .35, a: .3, b: .3, a2: .35, coda: .5 },
  range: [Math.min(...notes.map(n => n.m)), Math.max(...notes.map(n => n.m))], sections, bars: barsT, notes };
fs.mkdirSync(path.join(ROOT, "claude/media/prayer-newage"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "claude/media/prayer-newage/prayer-newage-notes.json"), JSON.stringify(out));
fs.writeFileSync(path.join(ROOT, "claude/js/prayer-newage-data.js"),
  "/* 소녀의 기도 · 뉴에이지 편곡 데이터. 원곡 바다르제프스카 1856 (저작권 없음), 내림마장조, 4분음표=66\n" +
  " 마디 = [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락, 빠르기 배율] */\n" +
  "window.PRAYER_NEWAGE=" + JSON.stringify(G) + ";\n");
console.log(sections.map(s => `${s.name} ${s.t0}~${s.t1}`).join(" | "), "음", notes.length, "끝", END, "음역", out.range);
