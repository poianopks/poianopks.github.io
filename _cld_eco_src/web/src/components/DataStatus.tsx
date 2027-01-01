import { useEffect, useState } from "react";

/**
 * 맨 위 계기판 줄: 데이터 기준 시각, 한국·미국 시장 상태, 실시간·지연·마감 여부,
 * 추정값·확정값 수, 이전 자료 재사용·갱신 실패 경고를 크게 보여 줍니다.
 */
type Status = { builtAt: string; ok: number; reused: string[]; failed: string[] };

const get = (u: string) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);

function parts(d: Date, tz: string) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" });
  const o: Record<string, string> = {};
  for (const p of f.formatToParts(d)) o[p.type] = p.value;
  return { date: `${o.year}-${o.month}-${o.day}`, min: +o.hour * 60 + +o.minute, wd: o.weekday };
}

function kstText(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" });
}

type Mk = { text: string; cls: string };
/** 시계 + 마지막 거래 시각 + 자료를 받은 시각으로 시장 상태를 가늠합니다 (휴장일 목록 없이). */
function marketState(tz: string, open: number, close: number, lastTrade: string | null, builtAt: string | null): Mk {
  const now = parts(new Date(), tz);
  if (now.wd === "Sat" || now.wd === "Sun") return { text: "휴장 (주말)", cls: "bg-slate-200 text-slate-700" };
  const tradedToday = lastTrade ? parts(new Date(lastTrade), tz).date === now.date : false;
  const builtAfterOpen = builtAt ? (() => { const b = parts(new Date(builtAt), tz); return b.date === now.date && b.min >= open + 20; })() : false;
  if (now.min < open) return { text: "개장 전", cls: "bg-slate-200 text-slate-700" };
  if (!tradedToday) return builtAfterOpen ? { text: "휴장 (오늘 거래 기록 없음)", cls: "bg-slate-200 text-slate-700" } : { text: "장 상태 확인 중", cls: "bg-slate-100 text-slate-600" };
  if (now.min < close) return { text: "장중 · 지연 시세", cls: "bg-amber-100 text-amber-800" };
  return { text: "장 마감 · 종가 기준", cls: "bg-blue-100 text-blue-800" };
}

export function DataStatus() {
  const [s, setS] = useState<Status | null>(null);
  const [extra, setExtra] = useState<{ kr: string | null; us: string | null; real: number; est: number } | null>(null);
  const [err, setErr] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const [st, br, q, pbr] = await Promise.all([get("/api/status"), get("/api/stocks/breadth"), get("/api/stocks/quotes"), get("/api/stocks/pbr")]);
      if (!alive) return;
      if (st) { setS(st); setErr(false); } else setErr(true);
      const items: any[] = pbr?.items ?? [];
      setExtra({
        kr: br?.markets?.KOSPI?.tradedAt ?? q?.quotes?.["^KS11"]?.marketTime ?? null,
        us: q?.quotes?.["^GSPC"]?.marketTime ?? null,
        real: items.filter((i) => !i.isEstimate).length,
        est: items.filter((i) => i.isEstimate).length,
      });
    };
    load();
    const id = setInterval(load, 5 * 60 * 1000);
    const id2 = setInterval(() => tick((x) => x + 1), 60 * 1000);
    return () => { alive = false; clearInterval(id); clearInterval(id2); };
  }, []);
  if (!s) {
    return err ? (
      <div className="border-t-2 border-amber-400 bg-amber-50 text-amber-900 text-sm md:text-base font-bold px-4 py-2">⚠️ 데이터 갱신 기록을 읽지 못했어요. 화면의 숫자가 오래된 것일 수 있어요.</div>
    ) : null;
  }
  const ageH = (Date.now() - new Date(s.builtAt).getTime()) / 3600000;
  const k = parts(new Date(), "Asia/Seoul");
  const limit = k.wd !== "Sat" && k.wd !== "Sun" && k.min >= 480 && k.min < 1020 ? 2 : 14;
  const stale = ageH > limit;
  const partial = s.reused.length + s.failed.length;
  const kr = marketState("Asia/Seoul", 540, 930, extra?.kr ?? null, s.builtAt);
  const us = marketState("America/New_York", 570, 960, extra?.us ?? null, s.builtAt);
  const tone = stale ? "border-red-400 bg-red-50" : partial ? "border-amber-400 bg-amber-50" : "border-slate-300 bg-slate-50";
  const chip = "inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold";
  return (
    <div className={`border-t-2 px-4 py-2 text-sm md:text-base text-slate-800 ${tone}`}>
      <div className="flex flex-wrap gap-x-3 gap-y-1 items-center">
        <span className="font-black">🕒 데이터 기준 {kstText(s.builtAt)}</span>
        <span className={`${chip} ${kr.cls}`}>🇰🇷 한국 {kr.text}</span>
        <span className={`${chip} ${us.cls}`}>🇺🇸 미국 {us.text}</span>
        {extra && <span className={`${chip} bg-white border border-slate-300`}>PBR 확정 {extra.real} · 추정 {extra.est}</span>}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 items-center mt-1 text-xs md:text-sm">
        <span>실시간 아님 · 보통 30분~1시간 늦음 · 출처 Yahoo Finance·네이버 증권 등 공개 시세 · 매수 신호가 아니라 시장 상태를 보는 계기판이에요</span>
        {stale && <span className="font-black text-red-700">⚠️ 마지막 갱신이 {Math.floor(ageH)}시간 전이에요. 지금 시장과 다를 수 있어요.</span>}
        {partial > 0 && (
          <span className="font-black text-amber-800" title={[...s.reused, ...s.failed].join("\n")}>
            ⚠️ 이번 갱신에서 {partial}개 항목은 새로 받지 못해 이전 자료를 보여 줘요.
          </span>
        )}
        {!stale && partial === 0 && <span className="text-emerald-700 font-bold">✅ 이번 갱신 {s.ok}개 모두 새로 받음</span>}
      </div>
    </div>
  );
}
