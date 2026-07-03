# Market Pulse — Real-Time Crypto Dashboard

A single-page cryptocurrency dashboard built for **Task 1** from the Junior Developer assignment: fetch live market data, track assets in real time, and manage a personal watchlist.

## Live Demo

https://real-time-crypto-market-pulse-app-8-nu.vercel.app/

## Repository

https://github.com/Leonallr10/Real-Time-Crypto-Market-Pulse-APP/

## Features

| Requirement | Implementation |
| --- | --- |
| Live feed (top 10) | Price, 24h change (%), and market cap for the top 10 coins by market cap |
| Search & filter | Search by name or symbol across the top 50 fetched coins |
| Personal watchlist | Star assets to save them; persists across browser refreshes |
| Detail view | Modal with 24h high/low, market cap, volume, ATH/ATL, and description |
| Refresh | Manual refresh without a full page reload |
| Dark mode | Toggle with preference saved to `localStorage` |
| Error handling | API rate-limit (429) messages, retry button, and offline-aware banners |

## Tech Stack

| Library | Why |
| --- | --- |
| [React 19](https://react.dev/) | UI components and client-side interactivity |
| [TanStack Start](https://tanstack.com/start) + [TanStack Router](https://tanstack.com/router) | File-based routing and app shell with SSR support |
| [TanStack Query](https://tanstack.com/query) | Server-state caching, background refetch, and stale-while-revalidate for API data |
| React Context | Watchlist and theme state shared across the app |
| [Tailwind CSS 4](https://tailwindcss.com/) | Responsive layout and dark-mode styling |
| [Radix UI](https://www.radix-ui.com/) + shadcn/ui | Accessible primitives (dialog, tabs, buttons, inputs) |
| [Lucide React](https://lucide.dev/) | Icons |
| [CoinGecko API](https://www.coingecko.com/en/api) | Free public crypto market data (no API key required) |
| [Vite](https://vite.dev/) | Fast dev server and production builds |
| [TypeScript](https://www.typescriptlang.org/) | Type safety across the codebase |

## Project Structure

```
src/
├── routes/
│   ├── __root.tsx      # App shell, providers, theme/watchlist context
│   └── index.tsx       # Dashboard page (list, search, watchlist tabs)
├── components/
│   └── CoinDetailModal.tsx
├── lib/
│   ├── coingecko.ts    # API service (fetch, format helpers)
│   ├── watchlist.tsx   # Watchlist context + localStorage persistence
│   └── theme.tsx       # Dark/light theme context
└── styles.css
```

## Setup Instructions

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm (comes with Node.js)

### Install and run locally

```bash
# Clone the repository
git clone <your-repo-url>
cd "Documentation Navigator"

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

### Other scripts

```bash
npm run build    # Production build
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
npm run format   # Format code with Prettier
```

## How It Works

### Data fetching

Market data is loaded from the CoinGecko public API via `src/lib/coingecko.ts`. API calls are kept out of UI components so the dashboard stays easy to test and maintain.

- **Top coins:** Fetches the top 50 coins by market cap; the default view shows the first 10.
- **Search:** When a query is entered, search runs across all 50 fetched coins.
- **Watchlist:** Coins in the watchlist that are not in the top-50 response are fetched separately by ID. A local snapshot is saved when you star an asset so it can still appear offline.

### State & persistence

| Data | Storage |
| --- | --- |
| Watchlist IDs + coin snapshots | `localStorage` (`mp-watchlist`) |
| Theme preference | `localStorage` (`mp-theme`) |
| API responses | TanStack Query in-memory cache (60s stale time) |

### Error & offline behavior

- **Rate limit (HTTP 429):** Shows a clear message and a Retry button.
- **Offline with cached data:** Banner reads “Showing cached data. Reconnect to refresh.”
- **Offline with no cache:** Banner reads “Connect to the internet to load market data.” (no misleading cached-data message)

## Trade-offs & Future Improvements

**Shortcuts taken**

- **Task 1 only** — Task 2 (Wealth Tracker) was intentionally skipped; the brief asks for quality over completing both.
- **Search scope** — Search covers the top 50 fetched coins, not the full CoinGecko catalog. A dedicated search endpoint would be needed for global lookup.
- **Watchlist snapshots** — Offline watchlist data comes from the snapshot saved at star time; prices may be stale until the user is back online.
- **No API key** — The free CoinGecko tier has rate limits; a paid key and server-side proxy would improve reliability in production.
- **Single route** — The dashboard is one page (`/`), which matches the assignment’s single-page requirement.

**What I would improve with more time**

- Deploy with a server-side API proxy to avoid client-side rate limits and hide upstream errors.
- Add periodic auto-refresh with a visible countdown.
- Persist TanStack Query cache to `localStorage` or IndexedDB for stronger offline support.
- Add unit tests for filtering logic and API error handling.
- Add sparkline charts for 24h price movement in the list view.

## Assignment Reference

This project implements **Task 1: The "Real-Time Crypto & Market Pulse" Dashboard** from the Junior Developer task document, including:

- Live feed, search, watchlist, detail modal, and refresh
- CoinGecko API, React Context, and `localStorage` persistence
- Responsive layout, dark mode, error handling, and abstracted API layer

## License

Private — assignment submission.
