import { useEffect, useState } from "react";

/**
 * 외국인·기관 누적 수급 (5일·20일·60일), 코스피·코스닥 따로.
 * 매수 신호가 아니라 가격 움직임의 신뢰도를 확인하는 보조 자료입니다.
 */
type W = { days: number; complete: boolean; have: number; missing?: number; net?: number; ratio?: number | null; tvDays?: number; priceChg?: number | null; from?: string; to?: string };
type M = { name: string; asOf: string; final: boolean; rows: unknown[]; summary: { foreign: W[]; institution: W[] } };
type D = { source: string; unit: string; formula: string; delay: string; markets: Record<string, M>; updatedAt: string };

const WHO = { foreign: "외국인", institution: "기관" } as const;
const eok = (v: number) => `${v > 0 ? "+" : ""}${v.toLocaleString("ko-KR")}억`;

/** 5·20·60일 방향이 같은지를 중심으로 한 조건형 해석 */
function trendText(name: string, w: W[]) {
  const [a, b, c] = w;
  if (!a.complete) return null;
  const s = (x: W) => (x.complete ? Math.sign(x.net ?? 0) : null);
  const s5 = Math.sign(a.net ?? 0), s20 = s(b), s60 = s(c);
  if (s20 == null) return `${name}: 5일 ${s5 > 0 ? "순매수" : "순매도"}. 20일·60일 기록이 모이면 방향을 비교해요.`;
  if (s60 == null) {
    if (s5 === s20) return `${name}: 5일·20일 모두 ${s5 > 0 ? "순매수" : "순매도"} (60일은 기록 쌓는 중). 단기 방향은 같아요.`;
    return s5 > 0 ? `${name}: 5일만 순매수, 20일은 순매도 → 단기 반발 매수 가능성 (60일은 기록 쌓는 중)` : `${name}: 20일은 순매수지만 최근 5일은 순매도 → 차익 실현 또는 이탈 시작인지 확인 필요`;
  }
  if (s5 > 0 && s20 > 0 && s60 > 0) return `${name}: 5일·20일·60일 모두 순매수 → 수급 방향이 비교적 일관돼요.`;
  if (s5 < 0 && s20 < 0 && s60 < 0) return `${name}: 5일·20일·60일 모두 순매도 → 매도 방향이 비교적 일관돼요.`;
  if (s5 > 0 && s20 < 0 && s60 < 0) return `${name}: 5일만 순매수, 20일·60일은 순매도 → 단기 반발 매수 가능성 (긴 흐름은 아직 매도)`;
  if (s5 < 0 && s20 > 0 && s60 > 0) return `${name}: 20일·60일은 순매수인데 최근 5일은 순매도 → 차익 실현인지 방향 전환인지 확인 필요`;
  return `${name}: 기간마다 방향이 엇갈려요 → 한쪽으로 해석하기 어려워요.`;
}

function priceVsForeign(w: W[]) {
  const x = w[1]?.complete ? w[1] : w[0]?.complete ? w[0] : null;
  if (!x || x.priceChg == null || x.net == null) return null;
  if (x.priceChg > 1 && x.net < 0) return `최근 ${x.days}일 지수 +${x.priceChg}% 인데 외국인은 순매도 → 대형주 쏠림 또는 수급 불일치 가능성`;
  if (x.priceChg < -1 && x.net > 0) return `최근 ${x.days}일 지수 ${x.priceChg}% 인데 외국인은 순매수 → 저가 매수인지, 추가 하락 중 매수인지 확인 필요`;
  return null;
}

function Cell({ w }: { w: W }) {
  if (!w.complete) {
    return <td className="p-1.5 text-center text-xs text-slate-400">{w.missing ? `빠진 날 ${w.missing}일 · 계산 안 함` : `기록 쌓는 중 ${w.have}/${w.days}일`}</td>;
  }
  const net = w.net ?? 0;
  return (
    <td className="p-1.5 text-center">
      <div className={`font-bold ${net > 0 ? "text-red-600" : net < 0 ? "text-blue-600" : ""}`}>{eok(net)}</div>
      <div className="text-[11px] text-slate-500">{w.ratio != null ? `거래대금의 ${w.ratio > 0 ? "+" : ""}${w.ratio}%` : `비율: 거래대금 기록 ${w.tvDays ?? 0}/${w.days}일`}</div>
    </td>
  );
}

export function FlowsCard() {
  const [d, setD] = useState<D | null>(null);
  useEffect(() => { fetch("/api/stocks/flows").then((r) => (r.ok ? r.json() : null)).then((j) => j?.markets && setD(j)).catch(() => {}); }, []);
  if (!d) return null;
  return (
    <div className="rounded-xl border-2 border-slate-300 bg-white/70 p-4 space-y-4">
      <div>
        <div className="font-black text-base">🤝 외국인·기관 누적 수급 (5일·20일·60일)</div>
        <div className="text-sm text-slate-700 mt-1 font-bold">매수 신호가 아니에요. 가격 움직임을 얼마나 믿을 만한지 확인하는 보조 자료예요.</div>
        <div className="text-xs text-muted-foreground mt-1 leading-relaxed">
          단위 {d.unit} · 빨강 순매수, 파랑 순매도 · {d.formula} · 출처 {d.source} · {d.delay}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {Object.entries(d.markets).map(([code, m]) => {
          const lines = [trendText("외국인", m.summary.foreign), trendText("기관", m.summary.institution), priceVsForeign(m.summary.foreign)].filter(Boolean);
          return (
            <div key={code} className="space-y-2">
              <div className="font-black">
                {m.name}{" "}
                <span className="text-xs font-medium text-muted-foreground">기준일 {m.asOf} · {m.final ? "확정" : "잠정 (장중·장 마감 직후 집계)"} · 기록 {m.rows.length}거래일</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[300px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 text-xs">
                      <th className="p-1.5 text-left">누적 기간</th>
                      <th className="p-1.5">최근 5거래일</th>
                      <th className="p-1.5">최근 20거래일</th>
                      <th className="p-1.5">최근 60거래일</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Object.keys(WHO) as (keyof typeof WHO)[]).map((k) => (
                      <tr key={k} className="border-t border-slate-200">
                        <td className="p-1.5 font-bold whitespace-nowrap">{WHO[k]}</td>
                        {m.summary[k].map((w) => <Cell key={w.days} w={w} />)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {lines.length > 0 ? (
                <ul className="text-sm space-y-1 bg-slate-50 border border-slate-200 rounded-md p-2">
                  {lines.map((t) => <li key={t}>• {t}</li>)}
                </ul>
              ) : (
                <div className="text-xs text-muted-foreground">날마다 기록을 쌓는 중이에요. 5거래일이 모이면 해석이 나와요.</div>
              )}
            </div>
          );
        })}
      </div>
      <div className="text-xs text-muted-foreground leading-relaxed">
        ℹ️ 외국인·기관 합계는 성격이 달라 기본으로 쓰지 않아요. 금융투자·투신·연기금 세분화는 다음에 넣을 예정이에요.
        네이버는 그날 값만 주기 때문에 날마다 기록을 쌓아요. 코스피는 2026-10-26부터 모아 둔 기록이 있고, 코스닥과 거래대금은 2026-12-30부터 쌓고 있어요.
        거래일이 하루라도 빠진 기간은 합계를 내지 않아요.
      </div>
    </div>
  );
}
