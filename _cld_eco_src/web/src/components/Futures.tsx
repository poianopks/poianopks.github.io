import { useEffect, useState } from "react";
import { ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";

/**
 * 코스피200 선물 카드. 확인할 수 있는 값만 보여 줍니다.
 * 미결제약정은 공개 자료가 안정적이지 않아 "미제공"으로 두고 추정하지 않습니다.
 */
type Cum = { days: number; complete: boolean; have: number; missing?: number; net?: number };
type Row = { date: string; close: number | null; spot: number | null; basis: number | null; volume: number | null; foreign: number | null };
type D = {
  source: string; name: string; contract: { month: string | null; kind: string }; session: string; marketStatus: string; priceKind: string;
  tradedAt: string | null; spotAt: string | null; delay: string; price: number; change: number | null; changePct: number | null;
  prevClose: number | null; open: number | null; high: number | null; low: number | null; volume: number | null; volumeUnit: string;
  spot: number | null; basis: number | null; basisFormula: string;
  flows: { date: string; foreign: number | null; institution: number | null; individual: number | null; final: boolean; unit: string } | null;
  cum: Record<"foreign" | "institution" | "individual", Cum[]>; openInterest: { status: string; note: string }; rows: Row[]; updatedAt: string;
};

const WHO = { foreign: "외국인", institution: "기관", individual: "개인" } as const;
const eok = (v: number | null | undefined) => (v == null ? "-" : `${v > 0 ? "+" : ""}${v.toLocaleString("ko-KR")}억`);
const kst = (iso: string | null) => (iso ? new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" }) : "-");
const tone = (v: number | null | undefined) => (v == null || v === 0 ? "" : v > 0 ? "text-red-600" : "text-blue-600");

function foreignNote(c: Cum[]) {
  const a = c[0], b = c[1];
  if (!a?.complete) return null;
  const s5 = Math.sign(a.net ?? 0), s20 = b?.complete ? Math.sign(b.net ?? 0) : null;
  const mix = "신규 매수·숏커버·현물 헤지·차익거래가 섞일 수 있어 방향을 확정하지 않아요.";
  if (s5 > 0 && s20 !== null && s20 > 0) return `외국인 선물 5일·20일 모두 순매수 → 상승 가능성을 뒷받침하는 보조 자료예요. ${mix}`;
  if (s5 < 0 && s20 !== null && s20 < 0) return `외국인 선물 5일·20일 모두 순매도 → 하락 압력 가능성을 보여 주는 보조 자료예요. ${mix}`;
  if (s5 > 0) return `외국인 선물 최근 5일 순매수, 20일은 ${s20 == null ? "기록 쌓는 중" : "순매도"} → 단기 변화일 수 있어요. ${mix}`;
  return `외국인 선물 최근 5일 순매도, 20일은 ${s20 == null ? "기록 쌓는 중" : "순매수"} → 단기 차익 실현 또는 헤지일 수 있어요. ${mix}`;
}

function basisNote(b: number | null) {
  if (b == null) return "선물과 현물의 기준 시각이 달라 지금은 베이시스를 계산하지 않아요.";
  if (Math.abs(b) < 0.5) return "선물과 현물 가격이 거의 같아요.";
  return b > 0
    ? `선물이 현물보다 ${b} 높아요 (콘탱고). 선물 쪽 매수가 강하거나 금리 요인일 수 있어요.`
    : `선물이 현물보다 ${Math.abs(b)} 낮아요 (백워데이션). 선물 쪽 매도·헤지가 많거나 배당 요인일 수 있어요.`;
}

export function FuturesCard() {
  const [d, setD] = useState<D | null>(null);
  useEffect(() => { fetch("/api/stocks/futures").then((r) => (r.ok ? r.json() : null)).then((j) => j?.price != null && setD(j)).catch(() => {}); }, []);
  if (!d) return null;
  const chip = "inline-flex items-center px-2 py-0.5 rounded-md font-bold";
  const hist = d.rows.filter((r) => r.basis != null).slice(-30).map((r) => ({ ...r, d: r.date.slice(5) }));
  const fNote = foreignNote(d.cum.foreign);
  return (
    <div className="rounded-xl border-2 border-slate-300 bg-white/70 p-4 space-y-4">
      <div>
        <div className="font-black text-base">📈 {d.name}</div>
        <div className="flex flex-wrap gap-2 mt-2 text-sm md:text-base">
          <span className={`${chip} bg-slate-800 text-white`}>{d.contract.month ?? "계약월 미제공"} · {d.contract.kind}</span>
          <span className={`${chip} bg-slate-200 text-slate-800`}>{d.session}</span>
          <span className={`${chip} ${d.marketStatus === "OPEN" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"}`}>{d.priceKind}</span>
          <span className={`${chip} bg-white border border-slate-300`}>🕒 기준 {kst(d.tradedAt)} · {d.delay}</span>
        </div>
        <div className="text-xs text-muted-foreground mt-1">출처 {d.source} · 실시간 아님 · 30분마다 받아요</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-lg border p-3"><div className="text-xs text-muted-foreground">① 선물 가격</div><div className="text-2xl font-black">{d.price.toLocaleString("ko-KR")}</div></div>
        <div className="rounded-lg border p-3"><div className="text-xs text-muted-foreground">② 전일 대비</div><div className={`text-2xl font-black ${tone(d.changePct)}`}>{(d.changePct ?? 0) > 0 ? "+" : ""}{d.changePct}%</div><div className="text-xs text-muted-foreground">{d.change != null ? `${d.change > 0 ? "+" : ""}${d.change}` : ""} (전일 {d.prevClose})</div></div>
        <div className="rounded-lg border p-3"><div className="text-xs text-muted-foreground">③ 거래량</div><div className="text-2xl font-black">{d.volume?.toLocaleString("ko-KR") ?? "-"}</div><div className="text-xs text-muted-foreground">{d.volumeUnit}</div></div>
        <div className="rounded-lg border p-3"><div className="text-xs text-muted-foreground">⑤ 베이시스</div><div className={`text-2xl font-black ${tone(d.basis)}`}>{d.basis == null ? "계산 안 함" : `${d.basis > 0 ? "+" : ""}${d.basis}`}</div><div className="text-xs text-muted-foreground">현물 {d.spot ?? "-"} ({d.marketStatus === "OPEN" ? kst(d.spotAt) : `${d.spotAt?.slice(5, 10).replace("-", ".") ?? "-"} 종가`})</div></div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="font-bold">④ 투자자별 선물 순매수 <span className="text-xs font-medium text-muted-foreground">{d.flows ? `기준일 ${d.flows.date} · ${d.flows.final ? "확정" : "잠정 (장중·장 마감 직후 집계)"} · 단위 ${d.flows.unit}` : "자료 확보 중"}</span></div>
          <table className="w-full text-sm border-collapse">
            <thead><tr className="bg-slate-100 text-xs text-slate-700"><th className="p-1.5 text-left">투자자</th><th className="p-1.5">그날</th><th className="p-1.5">최근 5거래일</th><th className="p-1.5">최근 20거래일</th></tr></thead>
            <tbody>
              {(Object.keys(WHO) as (keyof typeof WHO)[]).map((k) => (
                <tr key={k} className="border-t border-slate-200">
                  <td className="p-1.5 font-bold">{WHO[k]}</td>
                  <td className={`p-1.5 text-center font-bold ${tone(d.flows?.[k])}`}>{eok(d.flows?.[k])}</td>
                  {d.cum[k].map((c) => (
                    <td key={c.days} className={`p-1.5 text-center ${c.complete ? `font-bold ${tone(c.net)}` : "text-xs text-slate-400"}`}>
                      {c.complete ? eok(c.net) : c.missing ? `빠진 날 ${c.missing}일` : `기록 ${c.have}/${c.days}일`}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {fNote && <div className="text-sm bg-slate-50 border border-slate-200 rounded-md p-2">• {fNote}</div>}
          <div className="text-xs text-muted-foreground">외국인 선물 순매수는 「상승 확정」이 아니라 상승 가능성을 뒷받침하는 보조 자료예요.</div>
        </div>
        <div className="space-y-2">
          <div className="font-bold">⑤ 베이시스 추이 <span className="text-xs font-medium text-muted-foreground">{d.basisFormula} · 날마다 장 마감값끼리 (선물 15:45, 현물 15:30 마감 · 그날 근월물 기준)</span></div>
          <div className="text-sm bg-slate-50 border border-slate-200 rounded-md p-2">• {basisNote(d.basis)}</div>
          {hist.length >= 3 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={hist} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="d" fontSize={9} />
                  <YAxis fontSize={9} />
                  <Tooltip />
                  <ReferenceLine y={0} stroke="#64748b" />
                  <Bar dataKey="basis" name="베이시스" fill="#818cf8" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border-2 border-dashed border-slate-300 p-3 space-y-1">
        <div className="font-bold">⑨ 미결제약정: <span className="text-slate-500">{d.openInterest.status}</span></div>
        <div className="text-sm text-muted-foreground">{d.openInterest.note}</div>
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">자료가 들어오면 이렇게 읽어요 (가능성일 뿐, 확정 아님)</summary>
          <ul className="mt-1 space-y-0.5 list-disc pl-4">
            <li>가격 상승 + 미결제약정 증가: 신규 매수 가능성</li>
            <li>가격 상승 + 미결제약정 감소: 숏커버 가능성</li>
            <li>가격 하락 + 미결제약정 증가: 신규 매도 가능성</li>
            <li>가격 하락 + 미결제약정 감소: 롱 청산 가능성</li>
            <li>미결제약정만으로 신규 포지션과 청산 포지션을 확정할 수는 없어요.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
