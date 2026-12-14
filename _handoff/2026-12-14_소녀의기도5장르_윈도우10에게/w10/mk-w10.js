/* 소녀의 기도 5장르: 윈도우10 편곡 데이터 만들기
   node mk-w10.js <poianopks.github.io 폴더>
   출력: claude/js/prayer-genre5-w10-data.js, claude/media/prayer-genre5/prayer-genre5-w10-notes.json */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = process.argv[2] || "C:/Users/piano/ego/gh-site";
const D = { s: .25, e: .5, de: .75, q: 1, dq: 1.5, h: 2, dh: 3, w: 4 };
const NM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(n) { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) throw new Error("음이름 " + n); return 12 * (+m[3] + 1) + NM[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); }
const BLACK = new Set([1, 3, 6, 8, 10]);

/* ---------- 원곡 주제 8마디 (바다르제프스카 1856, 저작권 없음), 내림마장조 ---------- */
const THEME = [
  "Eb4:e G4:e Bb4:e Eb5:e G5:dq F5:e",
  "F5:q Eb5:e Eb5:e D5:e C5:e C5:q",
  "Bb3:e D4:e F4:e Bb4:e D5:dq C5:e",
  "C5:q Bb4:e Ab4:e G4:e G4:dq",
  "C5:e Eb5:e Ab5:dq G5:e F5:e Eb5:e",
  "Eb5:q D5:e Eb5:e G5:e F5:e Eb5:q",
  "F5:q Ab5:e G5:e F5:e Eb5:e D5:q",
  "Eb5:h r:h"];

/* ---------- 손가락 (동적 계획). 오른손 dir=1, 왼손 dir=-1 ---------- */
function cost(n1, f1, n2, f2, dir) {
  const d = (n2 - n1) * dir, fd = f2 - f1; let c = 0;
  if (fd === 0) c = d === 0 ? 0 : 6 + Math.abs(d);
  else if (d === 0) c = 1.5;
  else if ((d > 0) === (fd > 0)) { const sp = Math.abs(d), fs = Math.abs(fd); c = Math.abs(sp - 2 * fs) * .6 + (sp > 2 * fs + 4 ? 4 : 0) + (sp < fs ? 6 : 0); }
  else if (f1 === 1 || f2 === 1) { c = 3 + Math.abs(d) * .3; if (Math.abs(fd) > 3) c += 4; }
  else c = 25;
  if (f2 === 1) c += 1.2;
  if (f2 === 1 && BLACK.has(n2 % 12)) c += 2.5;
  if (f2 === 5 && BLACK.has(n2 % 12)) c += 1;
  return c;
}
function fingers(ms, dir, first) {
  if (!ms.length) return [];
  let best = [[0, 1, 2, 3, 4, 5].map(f => [f === 0 ? 1e9 : (first ? (f === first ? 0 : 50) : ([1, 2, 3].includes(f) ? 0 : 1)), null])];
  for (let i = 1; i < ms.length; i++) {
    const row = [[1e9, null]];
    for (let f2 = 1; f2 <= 5; f2++) { let bb = [1e9, null]; for (let f1 = 1; f1 <= 5; f1++) { const v = best[i - 1][f1][0] + cost(ms[i - 1], f1, ms[i], f2, dir); if (v < bb[0]) bb = [v, f1]; } row.push(bb); }
    best.push(row);
  }
  let f = 1; for (let k = 2; k <= 5; k++) if (best[ms.length - 1][k][0] < best[ms.length - 1][f][0]) f = k;
  const seq = [f]; for (let i = ms.length - 1; i > 0; i--) { f = best[i][f][1]; seq.push(f); }
  return seq.reverse();
}
/* 한 줄(여러 마디)의 손가락: 단음은 동적 계획, 동시음은 바깥 손가락 */
function fingerLine(bars, dir) {
  const singles = [];
  bars.forEach((s, bi) => s.split(" ").forEach((t, ti) => { const p = t.split(":")[0]; if (p !== "r" && !p.includes("+")) singles.push({ bi, ti, m: midi(p) }); }));
  const fs = fingers(singles.map(x => x.m), dir);
  const out = bars.map(s => s.split(" ").map(t => { const p = t.split(":")[0]; if (p === "r") return null; if (!p.includes("+")) return 0;
    const ns = p.split("+").map(midi); const lo = Math.min(...ns), hi = Math.max(...ns);
    return ns.map(m => { if (m === (dir > 0 ? lo : hi)) return 1; if (m === (dir > 0 ? hi : lo)) return (hi - lo) <= 4 ? 3 : 5; return (Math.abs(m - (dir > 0 ? lo : hi)) <= 4) ? 2 : 3; })
      .sort(() => 0).join("+"); }));
  singles.forEach((x, k) => { out[x.bi][x.ti] = fs[k]; });
  return out.map(a => a.filter(x => x !== null).join(" "));
}
/* 왼손 화음은 손가락을 위(엄지)부터: 낮은 음=5 */
function lhChordF(p) { const ns = p.split("+").map(midi); const lo = Math.min(...ns), hi = Math.max(...ns);
  return ns.map(m => m === lo ? (hi - lo <= 4 ? 3 : 5) : m === hi ? 1 : (hi - m <= 4 ? 2 : 3)).join("+"); }

/* ---------- 장르 ---------- */
const CH8 = ["Eb", "Ab", "Bb7", "Eb", "Ab", "Eb/Bb", "Bb7", "Eb"];
/* 왼손 음 재료: [낮은 뿌리음, 5도, 옥타브, 화음 윗음 2개] */
const LV = {
  Eb: ["Eb2", "Bb2", "Eb3", "G3+Bb3"], Ab: ["Ab2", "Eb3", "Ab3", "Ab3+C4"], Bb7: ["Bb2", "F3", "Bb3", "Ab3+D4"],
  "Eb/Bb": ["Bb2", "Eb3", "Bb3", "G3+Bb3"], Cm7: ["C3", "G3", "C4", "Eb3+G3"]
};
function bar(ch, rh, lh, rf, lf) { return [ch, rh, rf, lh, lf]; }

function tango() {
  const rh = THEME.slice();
  rh[3] = "C5:q Bb4:e Ab4:e G4:s Ab4:s G4:e r:e G4:e";             /* 탱고 꾸밈음 (돌림꾸밈) */
  rh[7] = "Eb5:e r:e Bb4:e r:e Eb5:q r:q";                            /* 끝: 빰 빠 빰! */
  const lh = CH8.map((c, i) => { const [r, f, o] = LV[c]; return i === 7 ? "Eb2+Eb3:e r:e Bb2:e r:e Eb2+Eb3:q r:q" : `${r}:de ${f}:s ${o}:e ${f}:e ${r}:de ${f}:s ${o}:e ${f}:e`; });
  const rf = fingerLine(rh, 1), lf = fingerLine(lh, -1);
  return { id: "tango", name: "탱고", en: "Tango", sig: "4/4", beatsPerBar: 4, bpm: 116, swing: false,
    note: "왼손 하바네라 '쿵-따 쿵 따'(뿌리음, 5도, 옥타브). 오른손은 짧게 끊고 첫 박에 힘. 4마디에 돌림꾸밈음, 끝은 '빰 빠 빰!'",
    bars: rh.map((r, i) => bar(CH8[i], r, lh[i], rf[i], lf[i])) };
}
function waltz() {
  const R = [
    "Eb4:q G4:q Bb4:q", "Eb5:q G5:q F5:q", "F5:q Eb5:q Eb5:q", "D5:q C5:h",
    "Bb3:q D4:q F4:q", "Bb4:q D5:q C5:q", "C5:q Bb4:q Ab4:q", "G4:dh",
    "C5:q Eb5:q Ab5:q", "G5:q F5:q Eb5:q", "Eb5:q D5:q Eb5:q", "G5:q F5:q Eb5:q",
    "F5:q Ab5:q G5:q", "F5:q Eb5:q D5:q", "Eb5:q Bb4:q G4:q", "Eb4:dh"];
  const C = ["Eb", "Eb", "Ab", "Ab", "Bb7", "Bb7", "Eb", "Eb", "Ab", "Ab", "Eb/Bb", "Eb/Bb", "Bb7", "Bb7", "Eb", "Eb"];
  const L = C.map((c, i) => { const [r, f, , ch] = LV[c]; if (i === 15) return "Eb2+Eb3:dh"; return `${i % 2 ? f : r}:q ${ch}:q ${ch}:q`; });
  const rf = fingerLine(R, 1), lf = fingerLine(L, -1);
  return { id: "waltz", name: "왈츠", en: "Waltz", sig: "3/4", beatsPerBar: 3, bpm: 160, swing: false,
    note: "3박자 '쿵 짝 짝'. 원곡 한 마디를 두 마디로. 왼손 '쿵'은 뿌리음과 5도를 번갈아(교대 베이스). 끝은 화음을 펼치며 내려와요.",
    bars: R.map((r, i) => bar(C[i], r, L[i], rf[i], lf[i])) };
}
function trotify(seq) {
  const t = seq.split(" "), o = []; let i = 0, pos = 0;
  while (i < t.length) {
    if (i + 1 < t.length && t[i].endsWith(":e") && t[i + 1].endsWith(":e") && Math.abs(pos - Math.round(pos)) < 1e-9) { o.push(t[i].slice(0, -2) + ":de", t[i + 1].slice(0, -2) + ":s"); pos += 1; i += 2; }
    else { o.push(t[i]); pos += D[t[i].split(":")[1]]; i++; }
  }
  return o.join(" ");
}
function trot() {
  const rh = THEME.map(trotify);
  rh[3] = "C5:q Bb4:de Ab4:s G4:s Ab4:s G4:dq";                       /* 트로트 꺾기 */
  rh[7] = "Eb5:q r:e Bb4:s C5:s Eb5:h";                                /* 끝 장식 */
  const lh = CH8.map((c, i) => { const [r, f, , ch] = LV[c]; return i === 7 ? "Eb2:q Bb2:q Eb2+Eb3:h" : `${r}:q ${ch}:q ${f}:q ${ch}:q`; });
  const rf = fingerLine(rh, 1), lf = fingerLine(lh, -1);
  return { id: "trot", name: "트로트", en: "Trot", sig: "4/4", beatsPerBar: 4, bpm: 124, swing: false,
    note: "'쿵짝 쿵짝' 2박 리듬(뿌리음, 화음, 5도, 화음). 오른손은 '따-안 따'(점8분+16분)로 흥겹게. 4마디에 '꺾기' 장식.",
    bars: rh.map((r, i) => bar(CH8[i], r, lh[i], rf[i], lf[i])) };
}
function jazz() {
  const C = ["Eb6", "Fm7", "Bb7", "Eb6", "Abmaj7", "Cm7", "Bb7", "Eb6"];
  const rh = THEME.slice(); rh[7] = "G5:e F5:e Eb5:e C5:e Eb5+G5:h";   /* 6도 음 넣은 재즈 끝맺음 */
  const lh = [
    "Eb2:q G2:q Bb2:q Gb2:q", "F2:q Ab2:q C3:q B2:q", "Bb2:q D3:q F3:q E3:q", "Eb3:q C3:q Bb2:q A2:q",
    "Ab2:q C3:q Eb3:q Db3:q", "C3:q Eb3:q C3:q B2:q", "Bb2:q Ab2:q F2:q E2:q", "C3:e r:e Bb2:q Eb2+Bb2:h"];
  const rf = fingerLine(rh, 1), lf = fingerLine(lh, -1);
  return { id: "jazz", name: "재즈 스윙", en: "Jazz Swing", sig: "4/4", beatsPerBar: 4, bpm: 128, swing: true,
    note: "8분음표를 '따-다 따-다' 튕기듯(스윙). 화음에 6도·7도 색깔(텐션). 왼손은 한 박에 한 음씩 걷는 베이스, 다음 화음 반음 옆에서 들어가요.",
    bars: rh.map((r, i) => bar(C[i], r, lh[i], rf[i], lf[i])) };
}
function ballad() {
  const C = ["Eb", "Ab", "Bb7", "Eb", "Ab", "Cm7", "Bb7", "Eb"];
  const rh = THEME.slice(); rh[7] = "Eb5:h G4+Bb4+Eb5:h";
  const lh = C.map((c, i) => { const [r, f, o] = LV[c]; return i === 7 ? "Eb2:e Bb2:e Eb3:e Bb2:e Eb2+Eb3:h" : `${r}:e ${f}:e ${o}:e ${f}:e ${r}:e ${f}:e ${o}:e ${f}:e`; });
  const rf = fingerLine(rh, 1), lf = fingerLine(lh, -1);
  return { id: "ballad", name: "발라드", en: "Ballad", sig: "4/4", beatsPerBar: 4, bpm: 72, swing: false,
    note: "느리고 부드럽게. 왼손은 '뿌리음-5도-옥타브-5도' 물결(아르페지오). 6마디는 다단조7 화음으로 살짝 슬프게. 페달을 마디마다 갈아 밟아요.",
    bars: rh.map((r, i) => bar(C[i], r, lh[i], rf[i], lf[i])) };
}
const G = [tango(), waltz(), trot(), jazz(), ballad()];
/* ---------- 손가락: 손으로 직접 정함 (엄지 넘기기 포함) ---------- */
const TF = ["1 2 3 1 3 2", "4 3 3 2 1 1", "1 2 3 1 3 2", "4 3 2 1 1", "1 2 5 4 3 2", "2 1 2 4 3 2", "3 5 4 3 2 1", "2"];
const FIX = {
  tango: { rh: [TF[0], TF[1], TF[2], "4 3 2 1 2 1 1", TF[4], TF[5], TF[6], "4 1 4"], lh: i => i === 7 ? "5+1 2 5+1" : "5 2 1 2 5 2 1 2" },
  waltz: { rh: ["1 2 3", "1 5 4", "4 3 3", "2 1", "1 2 3", "1 3 2", "4 3 2", "1", "1 2 5", "4 3 2", "2 1 2", "4 3 2", "3 5 4", "3 2 1", "5 3 2", "1"], lh: i => i === 15 ? "5+1" : "5 2+1 2+1" },
  trot: { rh: [TF[0], TF[1], TF[2], "4 3 2 1 2 1", TF[4], TF[5], TF[6], "4 1 2 4"], lh: i => i === 7 ? "5 2 5+1" : "5 2+1 3 2+1" },
  jazz: { rh: [TF[0], TF[1], TF[2], TF[3], TF[4], TF[5], TF[6], "5 4 3 1 3+5"], lh: i => ["5 3 1 3", "5 3 1 2", "5 3 1 2", "1 2 3 4", "5 3 1 2", "3 1 3 4", "1 2 4 5", "1 2 5+1"][i] },
  ballad: { rh: [TF[0], TF[1], TF[2], TF[3], TF[4], TF[5], TF[6], "2 1+2+5"], lh: i => i === 7 ? "5 2 1 2 5+1" : "5 2 1 2 5 2 1 2" }
};
G.forEach(g => g.bars.forEach((b, i) => { b[2] = FIX[g.id].rh[i]; b[4] = FIX[g.id].lh(i); }));

/* ---------- 검사: 박 수, 손가락 개수 ---------- */
let errs = 0;
G.forEach(g => g.bars.forEach((b, i) => [[b[1], b[2], "오른손"], [b[3], b[4], "왼손"]].forEach(([seq, fs, hn]) => {
  const s = seq.split(" ").reduce((a, t) => a + D[t.split(":")[1]], 0);
  if (Math.abs(s - g.beatsPerBar) > 1e-9) { errs++; console.log("박 수 틀림", g.id, i + 1, hn, s); }
  const nn = seq.split(" ").filter(t => !t.startsWith("r:")), ff = fs.split(" ").filter(x => x);
  if (nn.length !== ff.length) { errs++; console.log("손가락 개수 틀림", g.id, i + 1, hn); }
  nn.forEach((t, k) => { if (ff[k] && t.split(":")[0].split("+").length !== ff[k].split("+").length) { errs++; console.log("동시음 손가락 틀림", g.id, i + 1, hn, t, ff[k]); } });
  nn.forEach(t => t.split(":")[0].split("+").forEach(p => { const m = midi(p); if (m < 36 || m > 84) { errs++; console.log("건반 밖 (C2~C6)", g.id, i + 1, p); } }));
})));
if (errs) { console.log("오류", errs); process.exit(1); }

/* ---------- 시간표 ---------- */
const INTRO = 3.2, CARD = 1.8, OUTRO = 4.5;
const LEG = { tango: .55, waltz: .9, trot: .85, jazz: .8, ballad: 1.0 };
const notes = [], barsT = [], sections = []; let T = INTRO, barNo = 0;
G.forEach((g, gi) => {
  T += CARD; const spb = 60 / g.bpm, t0 = T;
  g.bars.forEach((b, bi) => {
    barNo++; barsT.push({ bar: barNo, g: g.id, t: +T.toFixed(4), chord: b[0], rh: b[1].split(" "), lh: b[3].split(" ") });
    [[b[1], b[2], "R"], [b[3], b[4], "L"]].forEach(([seq, fs, hand]) => {
      const fl = fs.split(" ").filter(x => x)[Symbol.iterator](); let bb = 0;
      seq.split(" ").forEach(tok => {
        const [p, d] = tok.split(":"), L = D[d]; let on = bb;
        if (g.swing && (d === "e") && Math.abs(bb - Math.floor(bb) - .5) < 1e-9) on = bb + 1 / 6;
        if (p !== "r") {
          const f = String(fl.next().value).split("+");
          const lastBar = bi === g.bars.length - 1;
          p.split("+").forEach((n, j) => notes.push({ t: +(T + on * spb).toFixed(4), d: +(L * spb * (lastBar ? 1.6 : LEG[g.id])).toFixed(4), m: midi(n), n, h: hand, f: +f[j], g: g.id, bar: barNo, beat: bb, len: d, ped: g.id === "ballad" || (g.id === "waltz" && hand === "L" && bb === 0) }));
        }
        bb += L;
      });
    });
    T += g.beatsPerBar * spb;
  });
  sections.push({ id: g.id, name: g.name, en: g.en, bpm: g.bpm, sig: g.sig, t0: +t0.toFixed(3), t1: +T.toFixed(3), card: +(t0 - CARD).toFixed(3) });
});
const END = +(T + OUTRO).toFixed(3);
const out = { title: "소녀의 기도 · 5장르 (윈도우10 편곡)", composer: "T. Badarzewska (1856, public domain)", key: "Eb major", intro: INTRO, end: END,
  range: [Math.min(...notes.map(n => n.m)), Math.max(...notes.map(n => n.m))], sections, bars: barsT, notes };
fs.mkdirSync(path.join(ROOT, "claude/media/prayer-genre5"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "claude/media/prayer-genre5/prayer-genre5-w10-notes.json"), JSON.stringify(out));
const js = "/* 소녀의 기도 · 5장르 (탱고 → 왈츠 → 트로트 → 재즈 스윙 → 발라드) 윈도우10 편곡 데이터. 원곡 바다르제프스카 1856 (저작권 없음), 주제 8마디, 내림마장조 (♭3)\n" +
  " 마디 = [화음, 오른손 음표, 오른손 손가락, 왼손 음표, 왼손 손가락]\n 음표 \"음이름:길이\" s=1/4박 e=1/2 de=3/4 q=1 dq=1.5 h=2 dh=3 (4분음표=1박), 쉼표 r, 동시에 누르기 A+B, 손가락 1=엄지~5=새끼\n" +
  " 건반 C2~C6 안에서만. 손가락은 동적 계획으로 정하고 마디마다 박 수와 손가락 개수를 검사했어요. */\n" +
  "window.PRAYER_GENRE5_W10=" + JSON.stringify(G) + ";\n";
fs.writeFileSync(path.join(ROOT, "claude/js/prayer-genre5-w10-data.js"), js);
console.log(sections.map(s => `${s.name} ${s.t0}~${s.t1}`).join(" | "), "음", notes.length, "끝", END, "음역", out.range);
