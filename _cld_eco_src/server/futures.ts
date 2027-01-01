/**
 * 코스피200 선물 (근월물) — 네이버 증권 공개 자료.
 * 가격·등락률·거래량·투자자별 선물 순매수·베이시스(선물 - 코스피200 현물).
 * 미결제약정은 공개 자료에서 안정적으로 받지 못해 추정하지 않고 "미제공"으로 둡니다.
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
const ymd = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
const r2 = (v: number) => Math.round(v * 100) / 100;
function kstNow() {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

export type FutRow = {
  date: string;
  close: number | null; spot: number | null; basis: number | null; volume: number | null;
  foreign: number | null; institution: number | null; individual: number | null; // 억 원
  final: boolean;
};

export async function collectFutures(prev: any) {
  const now = kstNow();
  const [basic, integ, spotB, futChart, spotChart] = await Promise.all([
    getJson("https://m.stock.naver.com/api/index/FUT/basic"),
    getJson("https://m.stock.naver.com/api/index/FUT/integration"),
    getJson("https://m.stock.naver.com/api/index/KPI200/basic"),
    getJson("https://api.stock.naver.com/chart/domestic/index/FUT?periodType=dayCandle").then((j) => j?.priceInfos ?? []).catch(() => []),
    getJson("https://api.stock.naver.com/chart/domestic/index/KPI200?periodType=dayCandle").then((j) => j?.priceInfos ?? []).catch(() => []),
  ]);
  const price = num(basic?.closePrice);
  if (price == null) throw new Error("선물 가격 없음");
  const tradedAt: string | null = basic?.localTradedAt ?? null;
  const spotAt: string | null = spotB?.localTradedAt ?? null;
  const spot = num(spotB?.closePrice);
  const info = (code: string) => num((integ?.totalInfos ?? []).find((x: any) => x.code === code)?.value);
  const tDate = tradedAt ? tradedAt.slice(0, 10) : null;
  const status = basic?.marketStatus ?? "UNKNOWN";
  // 가격 종류: 장중 현재가 / 오늘 장 마감값 / 지난 거래일 최종 체결가
  const priceKind = status === "OPEN" ? "현재가 (장중 · 잠정)" : tDate === now.date ? "장 마감값" : "최종 체결가 (지난 거래일 장 마감값)";
  const t = integ?.dealTrendInfo;
  const flowDate = t?.bizdate ? ymd(String(t.bizdate)) : null;

  // 일별 기록: 선물·현물 종가, 베이시스(장 마감값끼리), 거래량
  const spotMap = new Map<string, number>();
  for (const p of spotChart) { const c = num(p.closePrice); if (p.localDate && c) spotMap.set(ymd(String(p.localDate)), c); }
  const map = new Map<string, FutRow>();
  for (const r of (prev?.rows ?? []) as FutRow[]) map.set(r.date, r);
  for (const p of futChart.slice(-130)) {
    const d = ymd(String(p.localDate)), c = num(p.closePrice), s = spotMap.get(d) ?? null;
    const old = map.get(d);
    map.set(d, {
      date: d, close: c, spot: s, basis: c != null && s != null ? r2(c - s) : null, volume: num(p.accumulatedTradingVolume),
      foreign: old?.foreign ?? null, institution: old?.institution ?? null, individual: old?.individual ?? null,
      final: d < now.date || now.min >= 18 * 60,
    });
  }
  if (flowDate) {
    const old = map.get(flowDate) ?? { date: flowDate, close: null, spot: null, basis: null, volume: null, foreign: null, institution: null, individual: null, final: false };
    map.set(flowDate, { ...old, foreign: num(t.foreignValue), institution: num(t.institutionalValue), individual: num(t.personalValue), final: flowDate < now.date || now.min >= 18 * 60 });
  }
  const rows = [...map.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-130);

  // 수급 누적 (5·20일): 거래일 달력(선물 일봉)과 맞춰 빠진 날이 있으면 계산 안 함
  const cal = rows.filter((r) => r.close != null).map((r) => r.date);
  const firstFlow = rows.find((r) => r.foreign != null)?.date ?? "9999";
  const cum: any = {};
  for (const who of ["foreign", "institution", "individual"] as const) {
    cum[who] = [5, 20].map((n) => {
      const days = cal.slice(-n);
      const vals = days.map((d) => map.get(d)?.[who] ?? null);
      const have = vals.filter((v) => v != null).length;
      const missing = days.filter((d, i) => d >= firstFlow && vals[i] == null).length;
      if (days.length < n || have < n) return { days: n, complete: false, have, missing };
      return { days: n, complete: true, have, net: Math.round((vals as number[]).reduce((a, b) => a + b, 0)), from: days[0], to: days[days.length - 1] };
    });
  }

  return {
    source: "네이버 증권 (코스피200 선물·코스피200 지수·투자자별 선물 매매동향)",
    name: "코스피200 선물",
    contract: { month: (() => { const m = String(integ?.month ?? basic?.month ?? "").match(/^(\d{2})\.(\d{2})/); return m ? `20${m[1]}년 ${+m[2]}월물` : null; })(), kind: "근월물 (연결선물 아님)" },
    session: "주간 거래 (정규장 08:45~15:45) · 야간 거래는 미제공",
    marketStatus: status,
    priceKind,
    tradedAt, spotAt,
    delay: basic?.delayTimeName ?? "지연 시간 정보 없음",
    price, change: num(basic?.compareToPreviousClosePrice), changePct: num(basic?.fluctuationsRatio),
    prevClose: info("lastClosePrice"), open: info("openPrice"), high: info("highPrice"), low: info("lowPrice"),
    volume: info("accumulatedTradingVolume"), volumeUnit: "계약",
    spot,
    basis: spot != null && tDate && spotAt && spotAt.slice(0, 10) === tDate ? r2(price - spot) : null,
    basisFormula: "베이시스 = 선물 가격 - 코스피200 현물 지수",
    flows: flowDate ? { date: flowDate, foreign: num(t.foreignValue), institution: num(t.institutionalValue), individual: num(t.personalValue), final: flowDate < now.date || now.min >= 18 * 60, unit: "억 원" } : null,
    cum,
    openInterest: { status: "미제공", note: "공개 자료에서 안정적으로 받지 못해 비워 둬요. 추정하거나 다른 자료로 대신하지 않아요." },
    rows,
    updatedAt: new Date().toISOString(),
  };
}
