/**
 * 외국인·기관 누적 수급 — 네이버 증권 공개 자료 (투자자별 순매수, 거래대금).
 * 네이버는 그날 값만 주므로 날마다 이전 파일에 이어 붙여 기록을 쌓습니다 (최대 130거래일).
 * 누적 순매수 비율 = 기간 누적 순매수 금액 ÷ 기간 누적 거래대금 × 100.
 * 매수 신호가 아니라 가격 움직임의 신뢰도를 확인하는 보조 자료입니다.
 */
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
const H = { "User-Agent": UA, Referer: "https://m.stock.naver.com/" };
const num = (v: unknown) => {
  const n = parseFloat(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : null;
};
async function getJson(url: string) {
  const r = await fetch(url, { headers: H, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json() as Promise<any>;
}

export type FlowRow = {
  date: string;
  close: number | null; // 지수 종가
  foreign: number | null; // 억 원, 순매수(+) / 순매도(-)
  institution: number | null;
  individual: number | null;
  tradingValue: number | null; // 억 원 (그날 시장 전체 거래대금)
  final: boolean; // 확정(다음 날 또는 오후 6시 뒤 집계) / 잠정
};

export const WINDOWS = [5, 20, 60] as const;

function kstNow() {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

/** calendar: 지수 일봉에 있는 거래일 목록. 빠진 날이 있으면 그 기간은 계산하지 않음 */
export function summarize(rows: FlowRow[], calendar: string[] = []) {
  const out: any = {};
  const lastDate = rows[rows.length - 1]?.date;
  const cal = calendar.filter((d) => !lastDate || d <= lastDate);
  const byDate = new Map(rows.map((r) => [r.date, r]));
  for (const who of ["foreign", "institution"] as const) {
    out[who] = WINDOWS.map((n) => {
      const w = rows.slice(-n);
      const have = w.filter((r) => r[who] != null);
      const firstRec = rows[0]?.date ?? "";
      const expect = cal.length >= n ? cal.slice(-n) : null;
      const present = expect ? expect.filter((d) => byDate.get(d)?.[who] != null).length : have.length;
      // 기록을 모으기 시작한 뒤에 빠진 날 (모으기 전 날은 "아직 모자람"으로 봄)
      const missing = expect ? expect.filter((d) => d >= firstRec && byDate.get(d)?.[who] == null).length : 0;
      if (rows.length < n || have.length < n || present < n) return { days: n, complete: false, have: present, missing };
      const net = Math.round(have.reduce((a, r) => a + (r[who] as number), 0));
      const tv = w.every((r) => r.tradingValue != null) ? w.reduce((a, r) => a + (r.tradingValue as number), 0) : null;
      const first = rows[rows.length - n - 1]?.close ?? null, last = w[w.length - 1].close;
      return {
        days: n, complete: true, have: n, net,
        ratio: tv ? Math.round((net / tv) * 10000) / 100 : null,
        tradingValue: tv ? Math.round(tv) : null,
        tvDays: w.filter((r) => r.tradingValue != null).length,
        priceChg: first && last ? Math.round((last / first - 1) * 1000) / 10 : null,
        from: w[0].date, to: w[w.length - 1].date,
      };
    });
  }
  return out;
}

export async function collectFlows(prev: any) {
  const now = kstNow();
  const markets: any = {};
  for (const [code, name] of [["KOSPI", "코스피"], ["KOSDAQ", "코스닥"]] as const) {
    const [integ, basic, prices] = await Promise.all([
      getJson(`https://m.stock.naver.com/api/index/${code}/integration`),
      getJson(`https://m.stock.naver.com/api/index/${code}/basic`),
      getJson(`https://api.stock.naver.com/chart/domestic/index/${code}?periodType=dayCandle`).then((j) => j?.priceInfos ?? []).catch(() => []),
    ]);
    const t = integ?.dealTrendInfo;
    if (!t?.bizdate) throw new Error(`${code} 투자자별 매매 자료 없음`);
    const date = String(t.bizdate).replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3");
    const tvInfo = (integ?.totalInfos ?? []).find((x: any) => x.code === "accumulatedTradingValue");
    const tvMil = num(tvInfo?.value); // 백만 원
    const tradedDate = String(basic?.localTradedAt ?? "").slice(0, 10);
    const today: FlowRow = {
      date,
      close: num(basic?.closePrice),
      foreign: num(t.foreignValue), institution: num(t.institutionalValue), individual: num(t.personalValue),
      tradingValue: tvMil != null && tradedDate === date ? Math.round(tvMil / 100) : null,
      final: date < now.date || now.min >= 18 * 60,
    };
    const closes = new Map<string, number>(); // 거래일 달력 겸 종가
    for (const p of Array.isArray(prices) ? prices : []) {
      const c = num(p.closePrice), d = String(p.localDate ?? "");
      if (/^\d{8}$/.test(d) && c) closes.set(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, c);
    }
    const map = new Map<string, FlowRow>();
    for (const r of (prev?.markets?.[code]?.rows ?? []) as FlowRow[]) map.set(r.date, r);
    const old = map.get(date);
    map.set(date, { ...today, tradingValue: today.tradingValue ?? old?.tradingValue ?? null });
    const rows = [...map.values()]
      .map((r) => ({ ...r, close: closes.get(r.date) ?? r.close, final: r.date < now.date ? true : r.final }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-130);
    markets[code] = { name, marketStatus: basic?.marketStatus ?? "UNKNOWN", asOf: date, final: today.final, rows, summary: summarize(rows, [...closes.keys()].sort()) };
  }
  return {
    source: "네이버 증권 (투자자별 매매동향, 지수 거래대금)",
    unit: "억 원",
    formula: "누적 순매수 비율 = 기간 누적 순매수 금액 ÷ 기간 누적 거래대금 × 100",
    delay: "실시간 아님 · 30분마다 받아요 · 장중 값은 잠정, 오후 6시 뒤 또는 다음 날 확정으로 봐요",
    markets, updatedAt: new Date().toISOString(),
  };
}
