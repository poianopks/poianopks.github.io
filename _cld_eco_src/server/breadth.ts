/**
 * 시장의 폭(상승·하락 종목 수) — 네이버 증권 공개 자료.
 * 지수만 오르고 내린 종목이 더 많은 "대형주 쏠림"을 보여 주려고 모읍니다.
 * 날마다 마지막 값을 이전 파일에 이어 붙여 최근 기록(최대 90거래일)을 남깁니다.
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

export type BreadthDay = {
  date: string; // 거래일 YYYY-MM-DD
  index: number | null;
  changePct: number | null;
  rise: number; fall: number; steady: number; upper: number; lower: number;
  riseRatio: number; // 오른 종목 ÷ (오른+내린+보합) %
  final: boolean; // 장 마감 뒤 값이면 true
};

export type BreadthMarket = { name: string; marketStatus: string; tradedAt: string | null; today: BreadthDay; history: BreadthDay[] };

export function parseBreadth(basic: any, integ: any): BreadthDay {
  const u = integ?.upDownStockInfo ?? {};
  const rise = num(u.riseCount) ?? 0, fall = num(u.fallCount) ?? 0, steady = num(u.steadyCount) ?? 0;
  const total = rise + fall + steady;
  const tradedAt: string | null = basic?.localTradedAt ?? null;
  return {
    date: tradedAt ? tradedAt.slice(0, 10) : String(integ?.dealTrendInfo?.bizdate ?? "").replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3"),
    index: num(basic?.closePrice),
    changePct: num(basic?.fluctuationsRatio),
    rise, fall, steady,
    upper: num(u.upperCount) ?? 0,
    lower: num(u.lowerCount) ?? 0,
    riseRatio: total ? Math.round((rise / total) * 1000) / 10 : 0,
    final: basic?.marketStatus === "CLOSE",
  };
}

export async function collectBreadth(prev: any) {
  const out: Record<string, BreadthMarket> = {};
  for (const [code, name] of [["KOSPI", "코스피"], ["KOSDAQ", "코스닥"]] as const) {
    const [basic, integ] = await Promise.all([
      getJson(`https://m.stock.naver.com/api/index/${code}/basic`),
      getJson(`https://m.stock.naver.com/api/index/${code}/integration`),
    ]);
    const today = parseBreadth(basic, integ);
    if (!today.date || today.rise + today.fall === 0) throw new Error(`${code} 상승·하락 종목 수 없음`);
    const old: BreadthDay[] = (prev?.markets?.[code]?.history ?? []).filter((d: BreadthDay) => d.date !== today.date);
    const history = [...old, today].sort((a, b) => a.date.localeCompare(b.date)).slice(-90);
    out[code] = { name, marketStatus: basic?.marketStatus ?? "UNKNOWN", tradedAt: basic?.localTradedAt ?? null, today, history };
  }
  return { source: "네이버 증권 (유가증권·코스닥 상승·하락 종목 수)", markets: out, updatedAt: new Date().toISOString() };
}
