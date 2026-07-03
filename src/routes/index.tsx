import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Moon,
  RefreshCw,
  Search,
  Star,
  Sun,
  WifiOff,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCoinsByIds, fetchTopCoins, formatCompact, formatCurrency, type Coin } from "@/lib/coingecko";
import { useTheme } from "@/lib/theme";
import { useWatchlist } from "@/lib/watchlist";
import { CoinDetailModal } from "@/components/CoinDetailModal";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const { theme, toggle } = useTheme();
  const { ids: watchIds, snapshots, has, toggle: toggleWatch } = useWatchlist();

  const [query, setQuery] = useState("");
  const [view, setView] = useState<"top" | "watchlist">("top");
  const [selected, setSelected] = useState<string | null>(null);

  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

  const { data, isLoading, isFetching, refetch, error, dataUpdatedAt } = useQuery({
    queryKey: ["top-coins"],
    queryFn: () => fetchTopCoins(50),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const hasCachedData = data != null;

  const missingWatchIds = useMemo(() => {
    if (!watchIds.length) return [];
    const inData = new Set((data ?? []).map((c) => c.id));
    return watchIds.filter((id) => !inData.has(id));
  }, [watchIds, data]);

  const { data: extraWatchCoins, isLoading: extraWatchLoading } = useQuery({
    queryKey: ["watchlist-coins", missingWatchIds],
    queryFn: () => fetchCoinsByIds(missingWatchIds),
    enabled: missingWatchIds.length > 0 && !isOffline,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const top10 = useMemo(() => (data ? data.slice(0, 10) : []), [data]);

  const watchlistCoins = useMemo(() => {
    const byId = new Map<string, Coin>();
    for (const c of data ?? []) {
      if (watchIds.includes(c.id)) byId.set(c.id, c);
    }
    for (const c of extraWatchCoins ?? []) {
      byId.set(c.id, c);
    }
    for (const id of watchIds) {
      if (!byId.has(id) && snapshots[id]) byId.set(id, snapshots[id]);
    }
    return watchIds.map((id) => byId.get(id)).filter((c): c is Coin => c !== undefined);
  }, [data, extraWatchCoins, watchIds, snapshots]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (c: Coin) =>
      !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q);

    if (view === "watchlist") return watchlistCoins.filter(matches);

    const source = q ? (data ?? []) : top10;
    return source.filter(matches);
  }, [view, watchlistCoins, data, top10, query]);

  const listLoading =
    isLoading || (view === "watchlist" && missingWatchIds.length > 0 && extraWatchLoading && !isOffline);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg text-primary-foreground"
              style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-glow)" }}
            >
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">Market Pulse</h1>
              <p className="hidden text-xs text-muted-foreground sm:block">Real-time crypto dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
              className="gap-1.5"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button size="icon" variant="ghost" onClick={toggle} aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <section
          className="mb-8 overflow-hidden rounded-2xl p-6 text-primary-foreground sm:p-8"
          style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-card)" }}
        >
          <p className="text-xs font-medium uppercase tracking-widest opacity-80">Live market</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Track the pulse of crypto</h2>
          <p className="mt-2 max-w-lg text-sm opacity-90">
            Top 10 assets by market cap, with real-time prices, 24h changes, and a personal watchlist.
          </p>
          {dataUpdatedAt > 0 && (
            <p className="mt-4 text-xs opacity-75">
              Last updated {new Date(dataUpdatedAt).toLocaleTimeString()}
            </p>
          )}
        </section>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={view} onValueChange={(v) => setView(v as "top" | "watchlist")}>
            <TabsList>
              <TabsTrigger value="top">Top 10</TabsTrigger>
              <TabsTrigger value="watchlist" className="gap-1.5">
                <Star className="h-3.5 w-3.5" />
                Watchlist ({watchIds.length})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or symbol…"
              className="pl-9"
            />
          </div>
        </div>

        {isOffline && (
          <Banner
            icon={<WifiOff className="h-4 w-4" />}
            title="You're offline"
            body={
              hasCachedData
                ? "Showing cached data. Reconnect to refresh."
                : "Connect to the internet to load market data."
            }
            tone="warning"
          />
        )}

        {error && !(isOffline && !hasCachedData) && (
          <Banner
            title="Couldn't load market data"
            body={(error as Error).message}
            tone="destructive"
            action={
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            }
          />
        )}

        <div
          className="overflow-hidden rounded-xl border bg-card"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="hidden border-b bg-muted/40 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid sm:grid-cols-12 sm:gap-4">
            <div className="col-span-1">#</div>
            <div className="col-span-4">Asset</div>
            <div className="col-span-3 text-right">Price</div>
            <div className="col-span-2 text-right">24h</div>
            <div className="col-span-2 text-right">Market Cap</div>
          </div>

          {listLoading && (
            <div className="divide-y">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="px-4 py-4">
                  <Skeleton className="h-6 w-full" />
                </div>
              ))}
            </div>
          )}

          {!listLoading && filtered.length === 0 && (
            <div className="px-4 py-16 text-center">
              <p className="text-sm font-medium text-foreground">
                {view === "watchlist" && watchIds.length === 0
                  ? "Your watchlist is empty"
                  : "No assets match your search"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {view === "watchlist" && watchIds.length === 0
                  ? "Star any asset from the Top 10 to save it here."
                  : "Try a different name or symbol."}
              </p>
            </div>
          )}

          {!listLoading && filtered.length > 0 && (
            <ul className="divide-y">
              {filtered.map((coin) => (
                <CoinRow
                  key={coin.id}
                  coin={coin}
                  starred={has(coin.id)}
                  onStar={() => toggleWatch(coin.id, coin)}
                  onSelect={() => setSelected(coin.id)}
                />
              ))}
            </ul>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Data by{" "}
          <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
            CoinGecko
          </a>
        </p>
      </main>

      <CoinDetailModal coinId={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function CoinRow({
  coin,
  starred,
  onStar,
  onSelect,
}: {
  coin: Coin;
  starred: boolean;
  onStar: () => void;
  onSelect: () => void;
}) {
  const change = coin.price_change_percentage_24h ?? 0;
  const positive = change >= 0;

  return (
    <li>
      <div className="grid grid-cols-12 items-center gap-2 px-4 py-3 transition-colors hover:bg-muted/40 sm:gap-4 sm:py-4">
        <button
          onClick={onStar}
          aria-label={starred ? "Remove from watchlist" : "Add to watchlist"}
          className="col-span-1 flex items-center justify-start text-muted-foreground transition-colors hover:text-warning"
        >
          <Star
            className={`h-4 w-4 ${starred ? "fill-warning text-warning" : ""}`}
          />
          <span className="ml-2 hidden text-xs tabular-nums sm:inline">{coin.market_cap_rank}</span>
        </button>

        <button onClick={onSelect} className="col-span-7 flex items-center gap-3 text-left sm:col-span-4">
          <img src={coin.image} alt="" className="h-8 w-8 rounded-full" loading="lazy" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{coin.name}</div>
            <div className="text-xs uppercase text-muted-foreground">{coin.symbol}</div>
          </div>
        </button>

        <button onClick={onSelect} className="col-span-4 text-right text-sm font-semibold tabular-nums sm:col-span-3">
          {formatCurrency(coin.current_price)}
        </button>

        <button
          onClick={onSelect}
          className={`col-span-6 col-start-2 flex items-center justify-start gap-0.5 text-xs font-medium tabular-nums sm:col-span-2 sm:col-start-auto sm:justify-end sm:text-sm ${
            positive ? "text-success" : "text-destructive"
          }`}
        >
          {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          {Math.abs(change).toFixed(2)}%
        </button>

        <button onClick={onSelect} className="col-span-6 text-right text-xs text-muted-foreground tabular-nums sm:col-span-2 sm:text-sm sm:text-foreground">
          {formatCompact(coin.market_cap)}
        </button>
      </div>
    </li>
  );
}

function Banner({
  icon,
  title,
  body,
  tone,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  body: string;
  tone: "warning" | "destructive";
  action?: React.ReactNode;
}) {
  const toneClass =
    tone === "destructive"
      ? "border-destructive/30 bg-destructive/10 text-destructive"
      : "border-warning/40 bg-warning/10 text-foreground";
  return (
    <div className={`mb-4 flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${toneClass}`}>
      <div className="flex items-start gap-2">
        {icon}
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-xs opacity-90">{body}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
