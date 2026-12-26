# Family Poultry

A mobile-first Progressive Web App (PWA) for tracking family chicken and egg sales, credit balances, expenses, and monthly profit in South African Rand (ZAR).

Built for **Eddie, Mom, Dad, Queen, and Nobuhle** with real-time Firebase Firestore sync, offline caching, and zero-password family member switching.

## Features

- **Quick Sale (`Sell`):** Tap `+` / `−` or quick-add pills to log **Broilers** (R130 default), **Chickens** (R90 default), and **Eggs** (R2 default). Record sales as **PAID** or **OWING** (credit), with optional customer name and note.
- **Live Activity (`Live`):** Real-time combined feed of sales and expenses with filters (`All`, `Sales`, `Owing`, `Expenses`), search, one-tap **Mark as Paid**, **Undo Paid**, and delete confirmation.
- **Credit Tracker (`Owing`):** Total outstanding balance, grouped by customer or flat list view, oldest debt first, with search and one-tap **Mark Paid**.
- **Expenses (`Expenses`):** Log expenses across `Feed`, `Chicks`, `Transport`, `Electricity / Gas`, `Packaging / Trays`, and `Other`, with a running monthly total.
- **Monthly Analytics (`Analytics`):** Month-by-month net profit (`Paid − Expenses`), potential profit (including `Owing`), unit totals, daily breakdown bar chart (`Cash (R)`, `Birds`, `Eggs`), daily table, and per-member breakdown.
- **Configurable Prices:** Tap the gear icon in the top bar to update unit prices for Broiler, Chicken, and Egg. Changes sync across devices and only affect **new** sales—past sales keep their recorded unit prices.
- **Installable PWA & Offline Support:** Configured with `vite-plugin-pwa` (`registerType: 'autoUpdate'`) and Firestore persistent local cache for mobile home-screen installation and offline resilience.
- **Automatic Demo Mode:** If Firebase environment variables are omitted, the app runs in `DEMO_MODE` with seeded sample data stored in `localStorage` (plus reload/clear controls inside Settings).

## Tech Stack

- **UI:** React 18, TypeScript 5, Tailwind CSS 3, Lucide React
- **Charts:** Recharts 2
- **Data & Sync:** Firebase 11 (Firestore with `persistentLocalCache` and `persistentMultipleTabManager`)
- **Build & PWA:** Vite 6, `vite-plugin-pwa` (Workbox)

## Getting Started

### Prerequisites

- Node.js (LTS recommended) and npm

### Local Development

```bash
npm install
npm run dev
```

Without a `.env.local` file, the app automatically starts in `DEMO_MODE` using `localStorage`.

### Connect to Firebase (Optional Locally, Required for Sync)

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in the 6 Firebase Web App config values:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
3. Publish [`firestore.rules`](./firestore.rules) in your Firebase Console (**Build → Firestore Database → Rules**).

> Full step-by-step Firebase, Cloudflare Pages, and phone installation instructions are in [`DEPLOY.md`](./DEPLOY.md).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the built `dist/` bundle locally |

## Project Structure

```text
├── public/                 # PWA icons, favicon, Cloudflare SPA _redirects
├── src/
│   ├── components/         # Screen & UI components (Sell, Live, Owing, Expenses, Analytics, Settings, etc.)
│   ├── hooks/
│   │   ├── useBusinessData.ts  # Firestore real-time listeners, CRUD, and DEMO_MODE localStorage fallback
│   │   └── useUser.ts          # Active family member stored in localStorage
│   ├── lib/
│   │   ├── analytics.ts    # Monthly & per-member aggregation logic
│   │   ├── demoData.ts     # Sample seed data for DEMO_MODE
│   │   ├── firebase.ts     # Firebase initialization & persistent cache setup
│   │   └── format.ts       # ZAR currency and date formatting helpers
│   ├── constants.ts        # Family members, default prices, categories, storage/collection keys
│   ├── types.ts            # Shared TypeScript interfaces and types
│   ├── App.tsx             # Root shell, navigation, toasts, and modal state
│   └── main.tsx            # App entry point and service worker registration
├── firestore.rules         # Starter Firestore security/validation rules
├── firestore.indexes.json  # Firestore indexes configuration
├── DEPLOY.md               # Firebase + Cloudflare Pages + mobile install guide
└── vite.config.ts          # Vite, manual chunks, and PWA manifest/Workbox config
```

## Firestore Schema

| Collection / Doc | Purpose |
| --- | --- |
| `sales/{saleId}` | Sale records (`timestamp`, `dateKey`, `monthKey`, `sellerName`, `items`, `totalAmount`, `status`, `customerName`, `note`, optional `settledBy`/`settledAt`) |
| `expenses/{expenseId}` | Expense records (`timestamp`, `dateKey`, `monthKey`, `amount`, `category`, `description`, `loggedBy`) |
| `settings/config` | Shared unit prices (`prices: { broiler, chicken, egg }`, `updatedAt`) |

## Security Note

Because the app uses a frictionless family name picker (no user accounts), [`firestore.rules`](./firestore.rules) validates document shapes, allowed family member names, date/month formats, payment statuses, and positive amounts—it does not authenticate callers. For stronger access control, enable Firebase Authentication and require `request.auth != null` in `firestore.rules`.

## Deployment

See [`DEPLOY.md`](./DEPLOY.md) for instructions on deploying to **Cloudflare Pages** (free HTTPS, required for PWA install and offline caching) and adding the app to Android and iPhone home screens.
