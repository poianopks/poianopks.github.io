/* 소녀의 기도 5장르 소리 만들기: Salamander Grand Piano V3 (야마하 C5, CC BY 3.0, Alexander Holm) 샘플을 음마다 붙여서 wav/mp3
   node render-audio.js <notes.json> <출력 이름(확장자 없이)> */
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const SAL = "C:/Users/piano/tools/salamander/SalamanderGrandPianoV3_44.1khz16bit";
const FF = "C:/Users/piano/tools/ffmpeg/ffmpeg.exe";
const SR = 44100;
const D = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const OUT = process.argv[3];
/* 다른 형식(클라우드 클로드 video.json)도 받기: 마디 번호, 박, 페달 채우기 */
D.bars.forEach((b, i) => { if (b.bar === undefined) b.bar = i; if (b.g === undefined) b.g = b.genre; });
D.notes.forEach(n => { if (n.beat === undefined) n.beat = n.pos || 0; if (n.ped === undefined) n.ped = n.g === "ballad" || (n.g === "waltz" && n.h === "L" && n.beat === 0); });

/* ---------- sfz 읽기 (본 음만, 해머 소리 제외) ---------- */
const REG = [];
fs.readFileSync(path.join(SAL, "SalamanderGrandPianoV3.sfz"), "utf8").split(/\r?\n/).forEach(l => {
  const m = /sample=44\.1khz16bit\\([A-G]#?\d+v\d+\.wav)\s+lokey=(\d+)\s+hikey=(\d+)\s+lovel=(\d+)\s+hivel=(\d+)\s+pitch_keycenter=(\d+)/.exec(l);
  if (m) REG.push({ f: m[1], lo: +m[2], hi: +m[3], lv: +m[4], hv: +m[5], c: +m[6] });
});
if (!REG.length) throw new Error("sfz 없음");
const CACHE = {};
function load(f) {
  if (CACHE[f]) return CACHE[f];
  const b = fs.readFileSync(path.join(SAL, "44.1khz16bit", f));
  let p = 12, ch = 2, data = null;
  while (p < b.length) { const id = b.toString("ascii", p, p + 4), sz = b.readUInt32LE(p + 4);
    if (id === "fmt ") ch = b.readUInt16LE(p + 10); if (id === "data") { data = b.subarray(p + 8, p + 8 + sz); break; } p += 8 + sz + (sz & 1); }
  const n = data.length / 2 / ch, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = data.readInt16LE(i * 2 * ch) / 32768; R[i] = ch > 1 ? data.readInt16LE(i * 2 * ch + 2) / 32768 : L[i]; }
  return CACHE[f] = { L, R, n };
}
function pick(m, v) { let best = null, bd = 1e9;
  REG.forEach(r => { if (v < r.lv || v > r.hv) return; const d = m < r.lo ? r.lo - m : m > r.hi ? m - r.hi : 0; if (d < bd) { bd = d; best = r; } });
  return best; }

/* ---------- 세기(벨로시티), 사람 손 느낌 ---------- */
let seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
const BASE = Object.assign({ tango: [90, 62], waltz: [82, 54], trot: [86, 58], jazz: [80, 60], ballad: [74, 44] }, D.base || {});
const REL = Object.assign({ tango: .07, waltz: .14, trot: .12, jazz: .12, ballad: .25 }, D.rel || {});
const secEnd = {}; D.sections.forEach(s => secEnd[s.id] = s.t1);
const barStart = {}; D.bars.forEach(b => barStart[b.bar] = b.t);
function barEnd(n) { const nb = D.bars.find(b => b.bar === n.bar + 1); return nb && nb.g === n.g ? nb.t : secEnd[n.g]; }
const lastBar = {}; D.bars.forEach(b => lastBar[b.g] = Math.max(lastBar[b.g] || 0, b.bar));
const firstBar = {}; D.bars.forEach(b => { if (!(b.g in firstBar)) firstBar[b.g] = b.bar; });
const simul = {}; D.notes.forEach(n => { const k = n.h + n.t.toFixed(3); simul[k] = (simul[k] || 0) + 1; });

const total = D.end + 1;
const N = Math.ceil(total * SR), OL = new Float32Array(N), OR = new Float32Array(N);
D.notes.forEach(n => {
  const g = n.g, [rb, lb] = BASE[g] || [80, 56], R = n.h === "R";
  let v = R ? rb : lb; const beat = n.beat || 0, fr = beat - Math.floor(beat);
  if (beat === 0) v += R ? 6 : 10; else if (fr < 1e-6) v += 2;
  if (g === "waltz" && !R) v += beat === 0 ? 8 : -10;
  if (g === "tango" && !R && (beat === 0 || beat === 2)) v += 8;
  if (g === "jazz" && R && fr > .4) v += 5;
  if (g === "trot" && !R && fr < 1e-6 && beat % 2 === 1) v -= 6;
  const rel = n.bar - firstBar[g] + 1; if (rel === 4 || rel === 8 || (g === "waltz" && (rel === 8 || rel === 16))) v -= 6;
  if (n.bar === lastBar[g]) v += g === "ballad" ? -4 : 6;
  if (simul[n.h + n.t.toFixed(3)] > 1) v -= 6;
  v = Math.round(Math.max(20, Math.min(118, v + (rnd() - .5) * 10)));
  const r = pick(n.m, v), s = load(r.f), rate = Math.pow(2, (n.m - r.c) / 12);
  const gain = Math.pow(v / 127, 2 * .73) * (R ? 1 : .9);
  const t0 = n.t + (rnd() - .5) * .02 + (g === "ballad" && !R ? .004 : 0);
  let off = n.t + n.d; if (n.ped) off = Math.max(off, barEnd(n) - .02);
  const relT = REL[g] || .12, dur = off - t0 + relT * 6;
  const st = Math.max(0, Math.round(t0 * SR)), len = Math.min(Math.round(dur * SR), N - st);
  const offS = Math.round((off - t0) * SR), pan = Math.max(-.35, Math.min(.35, (n.m - 60) / 60));
  const gl = gain * (1 - pan * .5), gr = gain * (1 + pan * .5);
  for (let i = 0; i < len; i++) {
    const x = i * rate; const i0 = x | 0; if (i0 + 1 >= s.n) break; const f = x - i0;
    let e = i < 64 ? i / 64 : 1; if (i > offS) e *= Math.exp(-(i - offS) / (relT * SR));
    if (i > offS && e < 1e-4) break;
    OL[st + i] += (s.L[i0] * (1 - f) + s.L[i0 + 1] * f) * e * gl;
    OR[st + i] += (s.R[i0] * (1 - f) + s.R[i0 + 1] * f) * e * gr;
  }
});

/* ---------- 작은 홀 잔향 (프리버브 방식) ---------- */
function comb(len, fb, damp) { const b = new Float32Array(len); let i = 0, st = 0; return x => { const y = b[i]; st = y * (1 - damp) + st * damp; b[i] = x + st * fb; i = (i + 1) % len; return y; }; }
function allp(len) { const b = new Float32Array(len); let i = 0; return x => { const y = b[i]; b[i] = x + y * .5; i = (i + 1) % len; return y - x; }; }
function verb(spread) { const C = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(l => comb(l + spread, .78, .35)), A = [556, 441, 341, 225].map(l => allp(l + spread));
  return x => { let s = 0; for (const c of C) s += c(x); for (const a of A) s = a(s); return s; }; }
const vL = verb(0), vR = verb(23), WET = D.wet || .085;
for (let i = 0; i < N; i++) { const m = (OL[i] + OR[i]) * .5; const wl = vL(m), wr = vR(m); OL[i] = OL[i] + wl * WET; OR[i] = OR[i] + wr * WET; }
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(OL[i]), Math.abs(OR[i]));
const fade = Math.round(1.5 * SR), buf = Buffer.alloc(N * 8);
for (let i = 0; i < N; i++) { const k = i > N - fade ? (N - i) / fade : 1; buf.writeFloatLE(OL[i] / pk * .9 * k, i * 8); buf.writeFloatLE(OR[i] / pk * .9 * k, i * 8 + 4); }
fs.writeFileSync(OUT + ".raw", buf);
execFileSync(FF, ["-loglevel", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", OUT + ".raw", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "pcm_s16le", OUT + ".wav"]);
execFileSync(FF, ["-loglevel", "error", "-y", "-i", OUT + ".wav", "-c:a", "libmp3lame", "-b:a", "160k", OUT + ".mp3"]);
fs.unlinkSync(OUT + ".raw");
console.log("소리 완료", OUT, "길이", total.toFixed(1), "초, 샘플 파일", Object.keys(CACHE).length, "개");
