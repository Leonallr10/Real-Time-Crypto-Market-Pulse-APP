// CoinGecko API service — abstracted so components stay clean.
// Public endpoints, no key required.

const BASE = "https://api.coingecko.com/api/v3";

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number | null;
  high_24h: number | null;
  low_24h: number | null;
  total_volume: number;
  circulating_supply: number;
}

export interface CoinDetail extends Coin {
  description: string;
  homepage: string | null;
  ath: number;
  ath_date: string;
  atl: number;
  atl_date: string;
}

async function req<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { accept: "application/json" },
  });
  if (!res.ok) {
    if (res.status === 429) {
      throw new Error("API rate limit reached. Please wait a moment and try again.");
    }
    throw new Error(`Request failed (${res.status}). Please try again.`);
  }
  return res.json() as Promise<T>;
}

export async function fetchTopCoins(limit = 50): Promise<Coin[]> {
  return req<Coin[]>(
    `/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h`,
  );
}

export async function fetchCoinsByIds(ids: string[]): Promise<Coin[]> {
  if (ids.length === 0) return [];
  const qs = ids.map(encodeURIComponent).join(",");
  return req<Coin[]>(
    `/coins/markets?vs_currency=usd&ids=${qs}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`,
  );
}

export async function fetchCoinDetail(id: string): Promise<CoinDetail> {
  const raw = await req<any>(
    `/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
  );
  const md = raw.market_data ?? {};
  return {
    id: raw.id,
    symbol: raw.symbol,
    name: raw.name,
    image: raw.image?.large ?? raw.image?.small ?? "",
    current_price: md.current_price?.usd ?? 0,
    market_cap: md.market_cap?.usd ?? 0,
    market_cap_rank: raw.market_cap_rank ?? 0,
    price_change_percentage_24h: md.price_change_percentage_24h ?? null,
    high_24h: md.high_24h?.usd ?? null,
    low_24h: md.low_24h?.usd ?? null,
    total_volume: md.total_volume?.usd ?? 0,
    circulating_supply: md.circulating_supply ?? 0,
    description: raw.description?.en ?? "",
    homepage: raw.links?.homepage?.[0] || null,
    ath: md.ath?.usd ?? 0,
    ath_date: md.ath_date?.usd ?? "",
    atl: md.atl?.usd ?? 0,
    atl_date: md.atl_date?.usd ?? "",
  };
}

export function formatCurrency(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  if (n >= 1) {
    return n.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    });
  }
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 6,
  });
}

export function formatCompact(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return "$" + new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n);
}

export function formatNumber(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}