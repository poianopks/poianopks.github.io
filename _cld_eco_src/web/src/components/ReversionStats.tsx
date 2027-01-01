import { useEffect, useState } from "react";

/** KOSPI 200일선 이격도 구간별 실제 과거 성과 (1997년~, Yahoo Finance 일봉). "확률" 대신 실제로 센 비율과 표본 수를 보여 줍니다. */
type H = { name: string; n: number; avg: number | null; positive: number | null; lossRate: number | null };
type Row = { label: string; days: number; episodes: number; horizons: H[]; maxDrawdownAvg: number | null; maxDrawdownWorst: number | null };
export type ReversionData = { from: string; to: string; source: string; note: string; current: { dev200d: number; date: string }; rows: Row[] };

const BOUNDS: [number, number][] = [[-1e9, -20], [-20, -15], [-15, -10], [-10, 0], [0, 10], [10, 20], [20, 30], [30, 40], [40, 1e9]];
export function rowIndexFor(dev: number | null | undefined) {
  if (dev == null || Number.isNaN(dev)) return -1;
  return BOUNDS.findIndex(([lo, hi]) => dev > lo && dev <= hi);
}

export function useReversionStats() {
  const [d, setD] = useState<ReversionData | null>(null);
  useEffect(() => {
    fetch("/api/stocks/reversion-stats").then((r) => (r.ok ? r.json() : null)).then((j) => j && !j.error && setD(j)).catch(() => {});
  }, []);
  return d;
}

/** 머리글에 넣는 한 줄 요약 */
export function ReversionHint({ dev }: { dev: number | null | undefined }) {
  const d = useReversionStats();
  const i = rowIndexFor(dev);
  const row = d && i >= 0 ? d.rows[i] : null;
  const y = row?.horizons.find((h) => h.name === "1년");
  if (!row || !y || y.positive == null) return <span className="text-slate-500 font-bold">과거 이격도 통계는 대시보드에서</span>;
  return (
    <span className="text-amber-500 font-bold" title={`${d!.from}~${d!.to} KOSPI 일봉, 같은 구간 ${row.days}일(묶음 ${row.episodes}번)`}>
      이 구간 과거 1년 뒤 오른 비율 {y.positive}% · 그사이 평균 추가 하락 {row.maxDrawdownAvg}% (표본 {row.episodes}번)
    </span>
  );
}

const pct = (v: number | null) => (v == null ? "-" : `${v > 0 ? "+" : ""}${v}%`);

export function ReversionStatsCard({ dev }: { dev: number | null | undefined }) {
  const d = useReversionStats();
  if (!d) return null;
  const cur = rowIndexFor(dev ?? d.current.dev200d);
  return (
    <div className="rounded-xl border-2 border-slate-300 bg-white/70 p-4 space-y-3">
      <div>
        <div className="font-black text-base">📊 200일선 이격도별 과거 성과 (KOSPI 실제 자료)</div>
        <div className="text-xs text-muted-foreground mt-1">
          {d.from} ~ {d.to} · {d.source} · 지금 이격도 {pct(d.current.dev200d)} ({d.current.date} 종가)
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="p-1.5 text-left">200일 이격도</th>
              <th className="p-1.5">표본(날 / 묶음)</th>
              <th className="p-1.5">1개월 뒤 평균</th>
              <th className="p-1.5">3개월 뒤 평균</th>
              <th className="p-1.5">6개월 뒤 평균</th>
              <th className="p-1.5">1년 뒤 평균</th>
              <th className="p-1.5">1년 뒤 손실 비율</th>
              <th className="p-1.5">1년 안 최대 추가 하락 (평균 / 최악)</th>
            </tr>
          </thead>
          <tbody>
            {d.rows.map((r, i) => {
              const y = r.horizons.find((h) => h.name === "1년");
              return (
                <tr key={r.label} className={i === cur ? "bg-amber-100 font-bold" : "border-t border-slate-200"}>
                  <td className="p-1.5 whitespace-nowrap">{i === cur ? "👉 " : ""}{r.label}</td>
                  <td className="p-1.5 text-center">{r.days.toLocaleString()} / {r.episodes}</td>
                  {r.horizons.map((h) => <td key={h.name} className="p-1.5 text-center">{pct(h.avg)}</td>)}
                  <td className="p-1.5 text-center">{y?.lossRate == null ? "-" : `${y.lossRate}%`}</td>
                  <td className="p-1.5 text-center">{pct(r.maxDrawdownAvg)} / {pct(r.maxDrawdownWorst)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        ℹ️ {d.note} 크게 떨어진 구간은 1년 뒤 평균이 좋았지만, 그사이 평균 15~20% 더 떨어진 적도 많았어요. 이격도만으로는 단순 조정인지 실적 악화인지 알 수 없으니 실적·수급·재무를 함께 확인하세요.
      </p>
    </div>
  );
}
