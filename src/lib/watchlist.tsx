import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Coin } from "./coingecko";

const KEY = "mp-watchlist";

type StoredWatchlist = { ids: string[]; cache: Record<string, Coin> };

const WatchCtx = createContext<{
  ids: string[];
  snapshots: Record<string, Coin>;
  has: (id: string) => boolean;
  toggle: (id: string, coin?: Coin) => void;
}>({ ids: [], snapshots: {}, has: () => false, toggle: () => {} });

function readStored(): StoredWatchlist {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ids: [], cache: {} };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return { ids: parsed, cache: {} };
    return { ids: parsed.ids ?? [], cache: parsed.cache ?? {} };
  } catch {
    return { ids: [], cache: {} };
  }
}

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [cache, setCache] = useState<Record<string, Coin>>({});

  useEffect(() => {
    const stored = readStored();
    setIds(stored.ids);
    setCache(stored.cache);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ids, cache }));
    } catch {}
  }, [ids, cache]);

  const toggle = (id: string, coin?: Coin) => {
    setIds((prev) => {
      if (prev.includes(id)) {
        setCache((c) => {
          const next = { ...c };
          delete next[id];
          return next;
        });
        return prev.filter((x) => x !== id);
      }
      if (coin) setCache((c) => ({ ...c, [id]: coin }));
      return [...prev, id];
    });
  };

  const has = (id: string) => ids.includes(id);

  return (
    <WatchCtx.Provider value={{ ids, snapshots: cache, has, toggle }}>{children}</WatchCtx.Provider>
  );
}

export const useWatchlist = () => useContext(WatchCtx);
