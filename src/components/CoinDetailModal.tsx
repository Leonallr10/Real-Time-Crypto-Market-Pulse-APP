import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { fetchCoinDetail, formatCompact, formatCurrency, formatNumber } from "@/lib/coingecko";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDownRight, ArrowUpRight, ExternalLink } from "lucide-react";

export function CoinDetailModal({ coinId, onClose }: { coinId: string | null; onClose: () => void }) {
  const open = coinId !== null;
  const { data, isLoading, error } = useQuery({
    queryKey: ["coin", coinId],
    queryFn: () => fetchCoinDetail(coinId!),
    enabled: open,
    staleTime: 60_000,
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isLoading ? <Skeleton className="h-6 w-40" /> : data ? `${data.name} (${data.symbol.toUpperCase()})` : "Asset details"}
          </DialogTitle>
        </DialogHeader>

        {error && (
          <p className="text-sm text-destructive">{(error as Error).message}</p>
        )}

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        )}

        {data && !isLoading && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <img src={data.image} alt={data.name} className="h-14 w-14 rounded-full" />
              <div>
                <div className="text-3xl font-bold tracking-tight">{formatCurrency(data.current_price)}</div>
                {data.price_change_percentage_24h != null && (
                  <div
                    className={`flex items-center gap-1 text-sm font-medium ${
                      data.price_change_percentage_24h >= 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {data.price_change_percentage_24h >= 0 ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                    {data.price_change_percentage_24h.toFixed(2)}% (24h)
                  </div>
                )}
              </div>
              <span className="ml-auto rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                Rank #{data.market_cap_rank}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat label="24h High" value={formatCurrency(data.high_24h)} />
              <Stat label="24h Low" value={formatCurrency(data.low_24h)} />
              <Stat label="Market Cap" value={formatCompact(data.market_cap)} />
              <Stat label="24h Volume" value={formatCompact(data.total_volume)} />
              <Stat label="All-Time High" value={formatCurrency(data.ath)} />
              <Stat label="All-Time Low" value={formatCurrency(data.atl)} />
              <Stat label="Circulating Supply" value={`${formatNumber(data.circulating_supply)} ${data.symbol.toUpperCase()}`} />
            </div>

            {data.description && (
              <div>
                <h3 className="mb-2 text-sm font-semibold">About</h3>
                <p
                  className="text-sm text-muted-foreground [&_a]:text-primary [&_a]:underline line-clamp-6"
                  dangerouslySetInnerHTML={{ __html: data.description.split(". ").slice(0, 3).join(". ") + "." }}
                />
              </div>
            )}

            {data.homepage && (
              <a
                href={data.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Official site <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}