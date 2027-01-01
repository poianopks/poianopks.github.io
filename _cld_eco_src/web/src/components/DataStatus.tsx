import { useEffect, useState } from "react";

/** 맨 위 "데이터 기준" 줄: 언제 받은 자료인지, 늦거나 빠진 자료가 있는지 알려 줍니다. */
type Status = { builtAt: string; ok: number; reused: string[]; failed: string[] };

function kst(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" });
}

/** 한국 평일 장중(08~17시)에는 2시간, 그 밖에는 14시간(밤·주말 예약 간격)보다 오래되면 늦은 자료로 봅니다. */
function staleLimitHours(now: Date) {
  const k = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
  const d = k.getDay(), h = k.getHours();
  return d >= 1 && d <= 5 && h >= 8 && h < 17 ? 2 : 14;
}

export function DataStatus() {
  const [s, setS] = useState<Status | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () => fetch("/api/status").then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => alive && (setS(j), setErr(false))).catch(() => alive && setErr(true));
    load();
    const id = setInterval(load, 5 * 60 * 1000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  if (!s) {
    return err ? (
      <div className="border-t border-amber-300 bg-amber-50 text-amber-800 text-xs px-4 py-1.5">⚠️ 데이터 갱신 기록을 읽지 못했어요. 화면의 숫자가 오래된 것일 수 있어요.</div>
    ) : null;
  }
  const ageH = (Date.now() - new Date(s.builtAt).getTime()) / 3600000;
  const stale = ageH > staleLimitHours(new Date());
  const partial = s.reused.length + s.failed.length;
  const tone = stale ? "border-red-300 bg-red-50 text-red-800" : partial ? "border-amber-300 bg-amber-50 text-amber-900" : "border-border/30 bg-slate-50 text-slate-600";
  return (
    <div className={`border-t text-xs px-4 py-1.5 flex flex-wrap gap-x-3 gap-y-0.5 items-center ${tone}`}>
      <span className="font-bold">🕒 데이터 기준: {kst(s.builtAt)} (한국 시각)</span>
      <span>실시간 아님 · 보통 30분~1시간 늦음 · 출처 Yahoo Finance·네이버 증권 등 공개 시세</span>
      {stale && <span className="font-bold">⚠️ 마지막 갱신이 {Math.floor(ageH)}시간 전이에요. 지금 시장과 다를 수 있어요.</span>}
      {!stale && partial > 0 && (
        <span className="font-bold" title={[...s.reused, ...s.failed].join("\n")}>
          ⚠️ 이번 갱신에서 {partial}개 항목은 새로 받지 못해 이전 자료를 보여 줘요.
        </span>
      )}
    </div>
  );
}
