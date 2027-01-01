import { useEffect, useState } from "react";
import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";

/** 시장의 폭: 오른 종목·내린 종목 수와 상승 종목 비율. 지수와 방향이 다르면 "쏠림"을 알려 줍니다. */
type Day = { date: string; index: number | null; changePct: number | null; rise: number; fall: number; steady: number; upper: number; lower: number; riseRatio: number; final: boolean };
type M = { name: string; marketStatus: string; tradedAt: string | null; today: Day; history: Day[] };
type D = { source: string; markets: Record<string, M>; updatedAt: string };

function verdict(d: Day) {
  const c = d.changePct ?? 0;
  if (c > 0.3 && d.riseRatio < 45) return { t: "⚠️ 지수는 올랐지만 내린 종목이 더 많아요 → 소수 대형주 쏠림. 상승의 폭이 좁아요.", cls: "text-amber-800 bg-amber-50 border-amber-300" };
  if (c < -0.3 && d.riseRatio > 55) return { t: "ℹ️ 지수는 내렸지만 오른 종목이 더 많아요 → 대형주 몇 개가 지수를 끌어내렸어요.", cls: "text-sky-800 bg-sky-50 border-sky-300" };
  if (c > 0.3 && d.riseRatio >= 60) return { t: "✅ 지수와 함께 많은 종목이 올랐어요 → 상승이 넓게 퍼졌어요.", cls: "text-emerald-800 bg-emerald-50 border-emerald-300" };
  if (c < -0.3 && d.riseRatio <= 40) return { t: "🔻 지수와 함께 많은 종목이 내렸어요 → 하락이 넓게 퍼졌어요.", cls: "text-red-800 bg-red-50 border-red-300" };
  return { t: "지수와 종목 흐름이 크게 엇갈리지 않아요.", cls: "text-slate-700 bg-slate-50 border-slate-300" };
}

export function BreadthCard() {
  const [d, setD] = useState<D | null>(null);
  useEffect(() => { fetch("/api/stocks/breadth").then((r) => (r.ok ? r.json() : null)).then((j) => j && j.markets && setD(j)).catch(() => {}); }, []);
  if (!d) return null;
  return (
    <div className="rounded-xl border-2 border-slate-300 bg-white/70 p-4 space-y-4">
      <div>
        <div className="font-black text-base">🌊 시장의 폭: 오른 종목 vs 내린 종목</div>
        <div className="text-xs text-muted-foreground mt-1">출처 {d.source} · 지수만 보면 놓치는 "대형주 쏠림"을 확인해요</div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {Object.entries(d.markets).map(([code, m]) => {
          const t = m.today, v = verdict(t);
          const hist = m.history.slice(-30).map((h) => ({ ...h, d: h.date.slice(5) }));
          return (
            <div key={code} className="space-y-2">
              <div className="flex items-baseline justify-between">
                <div className="font-black">{m.name} <span className="text-xs font-medium text-muted-foreground">{t.date} · {t.final ? "장 마감 값" : "장중 중간 값"}</span></div>
                <div className={`font-black ${(t.changePct ?? 0) >= 0 ? "text-red-600" : "text-blue-600"}`}>{t.index?.toLocaleString("ko-KR")} ({(t.changePct ?? 0) > 0 ? "+" : ""}{t.changePct}%)</div>
              </div>
              <div className="flex h-6 rounded overflow-hidden text-[11px] font-bold text-white">
                <div className="bg-red-500 flex items-center justify-center" style={{ width: `${t.riseRatio}%` }}>오름 {t.rise}</div>
                <div className="bg-slate-400 flex items-center justify-center" style={{ width: `${(t.steady / (t.rise + t.fall + t.steady)) * 100}%` }}>{t.steady / (t.rise + t.fall + t.steady) > 0.08 ? `보합 ${t.steady}` : ""}</div>
                <div className="bg-blue-500 flex items-center justify-center flex-1">내림 {t.fall}</div>
              </div>
              <div className="text-sm">상승 종목 비율 <b>{t.riseRatio}%</b>{t.upper || t.lower ? ` · 상한가 ${t.upper} · 하한가 ${t.lower}` : ""}</div>
              <div className={`text-sm border rounded-md px-2 py-1.5 ${v.cls}`}>{v.t}</div>
              {hist.length >= 3 ? (
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={hist} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="d" fontSize={9} />
                      <YAxis yAxisId="r" domain={[0, 100]} fontSize={9} />
                      <YAxis yAxisId="c" orientation="right" fontSize={9} hide />
                      <Tooltip />
                      <ReferenceLine yAxisId="r" y={50} stroke="#94a3b8" strokeDasharray="4 3" />
                      <Bar yAxisId="r" dataKey="riseRatio" name="상승 종목 비율(%)" fill="#f87171" />
                      <Line yAxisId="c" dataKey="changePct" name="지수 등락(%)" stroke="#1e3a8a" dot={false} strokeWidth={2} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">날마다 기록을 쌓는 중이에요 (지금 {hist.length}일). 3일이 넘으면 추이 그래프가 나와요.</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
