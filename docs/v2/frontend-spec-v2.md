# IDKitty v2 — Frontend Spec

Two separate frontends ship with IDKitty v2:

- **A. Developer Dashboard** — Next.js 15 web app for tenants integrating IDKitty into their products
- **B. Mobile Authenticator** — Expo React Native app for end-users to manage identity and approve auth requests

---

# Part A: Developer Dashboard (Next.js 15)

## Stack

| Layer            | Choice                               | Version  |
|------------------|--------------------------------------|----------|
| Framework        | Next.js (App Router)                 | 15.x     |
| Language         | TypeScript                           | 5.x      |
| Styling          | Tailwind CSS + global CSS            | 3.x      |
| Component Lib    | shadcn/ui (unstyled, overridden)     | latest   |
| State            | Zustand                              | 4.x      |
| Data Fetching    | TanStack React Query                 | 5.x      |
| Charts           | Recharts                             | 2.x      |
| Auth (dashboard) | NextAuth.js                          | 5.x (beta) |
| Forms            | React Hook Form + Zod                | 7.x / 3.x |
| Icons            | lucide-react                         | latest   |
| HTTP             | Axios (in React Query fetchers)      | 1.x      |
| Deployment       | Vercel                               | —        |

## Design System Extension

The IDKitty neobrutalism design system from v1 is extended for dashboard use:

```css
/* globals.css */
:root {
  --white:       #F5F3E7;
  --black:       #030404;
  --grey:        #21242B;
  --grey-mid:    #3A3F4A;
  --accent-blue: #25CFE6;
  --success:     #5EC374;
  --error:       #E74B4A;
  --warning:     #F5A623;

  /* Dashboard-specific additions */
  --surface:     #FDFCF5;   /* slightly off-white for nested cards */
  --border:      #030404;
  --shadow-sm:   2px 2px 0px #030404;
  --shadow-md:   4px 4px 0px #030404;
  --shadow-lg:   6px 6px 0px #030404;

  /* Sidebar */
  --sidebar-bg:  #030404;
  --sidebar-text:#F5F3E7;
  --sidebar-active: #25CFE6;
}

* { border-radius: 0 !important; }

/* Dashboard card */
.dash-card {
  background:  var(--white);
  border:      2px solid var(--black);
  box-shadow:  var(--shadow-md);
  padding:     1.25rem;
}

/* Table */
.data-table th {
  background:  var(--black);
  color:       var(--white);
  font-family: 'JetBrains Mono', monospace;
  font-size:   0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding:     0.5rem 1rem;
}
.data-table td {
  border-bottom: 1px solid #030404;
  padding: 0.75rem 1rem;
  font-family: 'Pixelify Sans', sans-serif;
}
.data-table tr:hover td { background: rgba(37, 207, 230, 0.05); }

/* Sidebar nav item */
.nav-item {
  display:     flex;
  align-items: center;
  gap:         0.75rem;
  padding:     0.625rem 1rem;
  font-family: 'JetBrains Mono', monospace;
  font-size:   0.8rem;
  color:       rgba(245, 243, 231, 0.6);
  transition:  background 0.1s;
}
.nav-item:hover        { background: rgba(245, 243, 231, 0.08); color: #F5F3E7; }
.nav-item.active       { background: rgba(37, 207, 230, 0.15); color: #25CFE6;
                         border-left: 3px solid #25CFE6; }
```

---

## Folder Structure

```
IDkitty-dashboard/
├── app/
│   ├── layout.tsx                       ← root layout, fonts, providers
│   ├── page.tsx                         ← marketing landing (/)
│   ├── docs/
│   │   └── page.tsx                     ← integration docs (/docs)
│   ├── identity/
│   │   └── page.tsx                     ← public DID resolver (/identity)
│   ├── create/
│   │   └── page.tsx                     ← identity creation wizard (/create)
│   ├── login/
│   │   └── page.tsx                     ← IDKitty-powered login (/login)
│   └── dashboard/
│       ├── layout.tsx                   ← protected dashboard layout (sidebar + topbar)
│       ├── page.tsx                     ← dashboard home (/dashboard)
│       ├── settings/
│       │   └── page.tsx                 ← tenant settings (/dashboard/settings)
│       └── audit/
│           └── page.tsx                 ← audit log (/dashboard/audit)
├── components/
│   ├── ui/                              ← shadcn base components (unstyled, overridden)
│   ├── dashboard/
│   │   ├── ApiKeyCard.tsx
│   │   ├── UsageChart.tsx
│   │   ├── AuditLogTable.tsx
│   │   ├── WebhookTester.tsx
│   │   ├── TenantOnboarding.tsx
│   │   ├── StatCard.tsx
│   │   ├── SidebarNav.tsx
│   │   └── TopBar.tsx
│   ├── identity/
│   │   ├── DIDResolver.tsx
│   │   ├── IdentityCard.tsx             ← updated v1 component
│   │   └── ChallengeModal.tsx           ← updated v1 component
│   ├── marketing/
│   │   ├── Hero.tsx
│   │   ├── HowItWorks.tsx
│   │   ├── PricingTable.tsx
│   │   └── IntegrationExample.tsx
│   └── shared/
│       ├── NavBar.tsx
│       ├── PixelCat.tsx
│       ├── StatusBadge.tsx
│       ├── Loader.tsx
│       └── ConfirmModal.tsx
├── lib/
│   ├── api.ts                           ← axios instance + API helpers
│   ├── auth.ts                          ← NextAuth config
│   └── utils.ts
├── store/
│   ├── tenant.store.ts                  ← Zustand: tenant session + config
│   └── identity.store.ts                ← Zustand: user identity + JWT
├── hooks/
│   ├── useTenantStats.ts                ← React Query hook
│   ├── useAuditLog.ts
│   ├── useIdentity.ts
│   └── useWebhookTest.ts
├── types/
│   └── index.ts
├── public/
│   ├── cursor.png
│   ├── cursor-hover.png
│   └── pfp/
├── styles/
│   ├── globals.css
│   └── animations.css
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## Routes

| Route                   | Protection    | Description                                    |
|-------------------------|---------------|------------------------------------------------|
| `/`                     | Public        | Marketing landing — stats, pricing, how AaaS works |
| `/docs`                 | Public        | Integration docs + live SDK code examples      |
| `/identity`             | Public        | Public DID resolver widget                     |
| `/create`               | Public        | Identity creation wizard (v1 updated)          |
| `/login`                | Public        | IDKitty challenge-based dashboard login        |
| `/dashboard`            | Tenant auth   | API keys, usage chart, recent events           |
| `/dashboard/settings`   | Tenant auth   | Webhook config, origins, rotate secret         |
| `/dashboard/audit`      | Tenant auth   | Audit log table                                |

---

## Pages

### `/` — Marketing Landing

Sections:
1. **Hero**: Headline `"AUTH THAT YOU OWN."`, subtext about decentralized AaaS, two CTAs: `[GET YOUR API KEY]` (→ /dashboard) and `[READ THE DOCS]` (→ /docs).
2. **Live Stats Strip**: `totalTenants`, `totalIdentities`, `totalAuthentications` — fetched from `/api/stats`, polled every 60s.
3. **How AaaS Works**: Three-step process cards — "Register your app → Integrate the SDK → Users authenticate".
4. **Integration Example**: Live code block showing `@idkitty/sdk` usage with copy button and syntax highlighting.
5. **Pricing Table**: Free / Pro / Enterprise tiers.
6. **CTA Footer**: Join waitlist / sign up.

---

### `/docs` — Integration Docs

Tabbed layout:
- **Quickstart**: Install SDK, `IDKitty.init()`, `IDKitty.authenticate()` with copy buttons
- **API Reference**: All endpoints with request/response examples (expandable sections)
- **Webhooks**: How to verify HMAC signatures, event types, payload schemas
- **React Example**: Full working React component using `@idkitty/sdk`
- **Security Guide**: Key storage recommendations, token handling

Code blocks use Prism/Shiki syntax highlighting. All examples are copy-paste ready.

---

### `/identity` — DID Resolver

Contains the `DIDResolver` component. User types a DID, hits enter, sees the identity card + DID Document JSON.

---

### `/login` — IDKitty-powered Dashboard Login

Uses the same challenge-response flow as v1, but the "service" being authenticated into is the IDKitty dashboard itself. On success, NextAuth creates a session using the verified JWT's claims.

---

### `/dashboard` — Dashboard Home

**Layout**: Fixed left sidebar (`SidebarNav`) + top bar (`TopBar`) + main content area.

Main content:
1. **Stat row**: 4 `StatCard` components — Total Auths This Month, Success Rate, Active Sessions, API Calls Today.
2. **Usage Chart**: `UsageChart` — last 30 days auth events.
3. **API Key Card**: `ApiKeyCard` — shows masked key, copy, rotate.
4. **Recent Auth Events**: Last 10 events from `AuditLog`, linked to `/dashboard/audit`.
5. **Webhook Status**: Inline webhook health indicator — last delivery time, fail count.

---

### `/dashboard/settings` — Settings

Sections:
1. **Tenant Profile**: name, contactEmail, description — inline edit.
2. **API Credentials**: `ApiKeyCard` — rotate secret with confirm modal.
3. **Allowed Origins**: List of origin URLs with add/remove. Input validates URL format.
4. **Webhook Config**: URL input, event checkboxes, `WebhookTester`.
5. **Plan**: Shows current plan + usage. Upgrade CTA for free tier.
6. **Danger Zone**: Delete tenant account (with typed-confirmation modal).

---

### `/dashboard/audit` — Audit Log

Full-page `AuditLogTable` with:
- Filter by: event type (multi-select), date range (calendar picker), DID (text search)
- Pagination (25 rows per page)
- Export to CSV button
- Color-coded rows by event type

---

## Components

### `ApiKeyCard.tsx`

```tsx
interface ApiKeyCardProps {
  clientId:     string;
  maskedSecret: string;   // "cs_***...***" — only last 4 chars shown
  onRotate:     () => Promise<void>;
  onCopy:       (value: string) => void;
}

// State:
// - isCopied: boolean (reset after 1.5s)
// - isRotating: boolean
// - showConfirm: boolean (rotation confirm modal)

// Behavior:
// - clientId shown in full (it's public)
// - secret shown masked; "REVEAL" button not available (security)
// - COPY button copies clientId to clipboard
// - ROTATE SECRET button opens ConfirmModal
//   - ConfirmModal asks user to type "ROTATE" to confirm
//   - On confirm: calls onRotate(), shows new secret once in a special display modal
//     with "COPY NOW — this will not be shown again" warning
//   - After modal closes, maskedSecret updates
```

**Rendered layout:**
```
┌─────────────────────────────────────────────────────┐
│  CLIENT ID                                          │
│  client_4a7b9c2d1e3f5a6b  [COPY]                   │
│                                                     │
│  CLIENT SECRET                                      │
│  cs_•••••••••••••••••••••••••••••f3a2              │
│                                          [ROTATE ↻] │
└─────────────────────────────────────────────────────┘
```

---

### `UsageChart.tsx`

```tsx
interface UsageChartProps {
  data:   DailyUsage[];
  period: '7d' | '30d' | '90d';
  onPeriodChange: (period: '7d' | '30d' | '90d') => void;
}

interface DailyUsage {
  date:    string;    // "2025-01-15"
  success: number;
  failed:  number;
}
```

Recharts `AreaChart` with two data series:
- `success` → filled area, `#5EC374` (green)
- `failed` → filled area, `#E74B4A` (red), stacked below success

Axis labels: JetBrains Mono, 11px. Grid lines: `rgba(3, 4, 4, 0.1)`.

Period selector: three buttons `[7D] [30D] [90D]` styled as `.btn-ghost` with active state.

Custom tooltip: black background, cream text, shows date + success/failed counts.

---

### `AuditLogTable.tsx`

```tsx
interface AuditLogTableProps {
  tenantId:  string;
  pageSize?: number;   // default 25
}

// Internal state:
// - filters: { events: string[], dateFrom: Date | null, dateTo: Date | null, didSearch: string }
// - page: number
// - data: fetched via useAuditLog hook (React Query)
```

**Columns:**
| Column     | Width  | Notes |
|------------|--------|-------|
| Timestamp  | 180px  | `YYYY-MM-DD HH:mm:ss` in JetBrains Mono |
| Event      | 160px  | Color-coded badge |
| DID        | 280px  | Truncated with ellipsis, hover shows full |
| IP         | 130px  | Plain text |
| User Agent | auto   | Truncated, hover tooltip |

**Event badge colors:**
```
AUTH_SUCCESS    → green bg  (#5EC374), black text
AUTH_FAILED     → red bg    (#E74B4A), white text
REGISTERED      → cyan bg   (#25CFE6), black text
KEY_ROTATED     → yellow bg (#F5A623), black text
SESSION_REVOKED → grey bg   (#21242B), white text
IDENTITY_REVOKED→ red bg    (#E74B4A), white text, bold
```

**Filter bar:**
- Event type: multi-select dropdown (checkboxes per event type)
- Date range: `from` and `to` date inputs
- DID search: text input with 300ms debounce
- `[CLEAR FILTERS]` button
- `[EXPORT CSV]` button — downloads current filtered result

---

### `WebhookTester.tsx`

```tsx
interface WebhookTesterProps {
  webhookUrl:     string | null;
  onSend:         () => Promise<WebhookTestResult>;
}

interface WebhookTestResult {
  delivered:    boolean;
  statusCode:   number;
  responseTime: number;
  error?:       string;
}

// State:
// - isSending: boolean
// - lastResult: WebhookTestResult | null

// Behavior:
// - Shows webhook URL (read-only display)
// - "SEND TEST WEBHOOK" button → calls onSend()
// - Result display:
//   - Success: green box, "✓ DELIVERED  200  142ms"
//   - Failure: red box, "✗ FAILED  500  or  TIMEOUT  error message"
// - Disabled if no webhookUrl configured
```

---

### `TenantOnboarding.tsx`

Multi-step wizard shown to new tenants on first dashboard login.

**Steps:**
1. **Welcome**: App name, contact email, description
2. **Allowed Origins**: Add at least one origin URL
3. **Get Your Keys**: Shows clientId + one-time secret display
4. **Install SDK**: Copy-paste `npm install @idkitty/sdk` + init code snippet
5. **Done**: Link to `/docs` and dashboard

State: `currentStep: number`, `formData: Partial<TenantSetupData>`.

Reuses `ConfirmModal` for the "keys generated" step to force user to acknowledge key storage.

---

### `DIDResolver.tsx`

```tsx
interface DIDResolverProps {
  initialDid?: string;  // pre-fill from URL query param
}

// State:
// - inputDid: string
// - identity: Identity | null
// - loading: boolean
// - error: string | null

// Behavior:
// - Input: "did:idkitty:..." with [RESOLVE] button
// - On resolve: fetches GET /api/sdk/identity/:did
// - Shows IdentityCard if found
// - Shows DID Document JSON in collapsible terminal block
// - Shows Polygonscan link
// - Shows "REVOKED" banner if revokedAt != null
```

---

### `IdentityCard.tsx` (updated from v1)

Same two-panel layout as v1. Changes for v2:
- Shows `keyVersion` badge (`KEY V2`)
- Shows `blockchainStatus` indicator (`● CONFIRMED` / `⟳ PENDING` / `✗ FAILED`)
- Shows chain badge (`POLYGON AMOY` / `BASE`)
- QR encodes full DID Document URL (`https://idkitty.io/identity?did=...`)

---

### `ChallengeModal.tsx` (updated from v1)

Same as v1 but:
- Uses the new `/api/sdk/challenge/:did` endpoint
- Countdown based on server-returned `expiresIn` (not hardcoded 60s)
- Shows requesting app name (`tenantName`) at top — "Signing in to: **My App**"
- Private key input replaced with "Use Mobile App" option (shows QR for mobile flow) OR manual key entry

---

## State Management

### `store/tenant.store.ts`

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TenantState {
  clientId:        string | null;
  tenantName:      string | null;
  plan:            'free' | 'pro' | 'enterprise' | null;
  isAuthenticated: boolean;
  setTenant:       (data: Partial<TenantState>) => void;
  clearTenant:     () => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set) => ({
      clientId:        null,
      tenantName:      null,
      plan:            null,
      isAuthenticated: false,
      setTenant:       (data) => set((s) => ({ ...s, ...data })),
      clearTenant:     () => set({ clientId: null, tenantName: null, plan: null, isAuthenticated: false }),
    }),
    { name: 'idkitty-tenant' }
  )
);
```

### `store/identity.store.ts`

```ts
import { create } from 'zustand';

interface IdentityState {
  did:         string | null;
  publicKey:   string | null;
  privateKey:  string | null;     // stored in memory only — not persisted
  claims:      Record<string, string>;
  accessToken: string | null;     // sessionStorage
  sessionId:   string | null;

  setIdentity: (identity: Partial<IdentityState>) => void;
  setTokens:   (accessToken: string, sessionId: string) => void;
  clearAll:    () => void;
}

export const useIdentityStore = create<IdentityState>()((set) => ({
  did:         null,
  publicKey:   null,
  privateKey:  null,
  claims:      {},
  accessToken: typeof window !== 'undefined' ? sessionStorage.getItem('idkitty_at') : null,
  sessionId:   typeof window !== 'undefined' ? sessionStorage.getItem('idkitty_sid') : null,

  setIdentity: (identity) => set((s) => ({ ...s, ...identity })),
  setTokens:   (accessToken, sessionId) => {
    sessionStorage.setItem('idkitty_at',  accessToken);
    sessionStorage.setItem('idkitty_sid', sessionId);
    set({ accessToken, sessionId });
  },
  clearAll: () => {
    sessionStorage.removeItem('idkitty_at');
    sessionStorage.removeItem('idkitty_sid');
    set({ did: null, publicKey: null, privateKey: null, claims: {}, accessToken: null, sessionId: null });
  },
}));
```

---

## React Query Hooks

### `hooks/useTenantStats.ts`

```ts
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useTenantStats = (period: '7d' | '30d' | '90d' = '30d') =>
  useQuery({
    queryKey: ['tenant-stats', period],
    queryFn:  () => api.get(`/api/tenants/stats?period=${period}`).then(r => r.data),
    refetchInterval: 30_000,
    staleTime:       60_000,
  });
```

### `hooks/useAuditLog.ts`

```ts
import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface AuditFilters {
  events?:   string[];
  dateFrom?: string;
  dateTo?:   string;
  did?:      string;
  page?:     number;
  limit?:    number;
}

export const useAuditLog = (filters: AuditFilters) =>
  useInfiniteQuery({
    queryKey:        ['audit-log', filters],
    queryFn:         ({ pageParam = 1 }) =>
      api.get('/api/tenants/audit', { params: { ...filters, page: pageParam } }).then(r => r.data),
    initialPageParam: 1,
    getNextPageParam: (last, _, lastPageParam) =>
      last.hasMore ? (lastPageParam as number) + 1 : undefined,
  });
```

---

# Part B: Mobile Authenticator App (React Native / Expo)

## Stack

| Layer            | Choice                              | Version  |
|------------------|-------------------------------------|----------|
| Framework        | Expo                                | SDK 52   |
| Language         | TypeScript                          | 5.x      |
| Navigation       | React Navigation (native stack)     | 6.x      |
| Styling          | NativeWind                          | 4.x      |
| Animations       | Reanimated                          | 3.x      |
| State            | Zustand + MMKV                      | 4.x / 2.x |
| Secure Storage   | expo-secure-store                   | 14.x     |
| Biometrics       | expo-local-authentication           | 14.x     |
| Camera / QR      | expo-camera + expo-barcode-scanner  | 15.x     |
| Crypto           | expo-crypto                         | 13.x     |
| Fonts            | expo-google-fonts/jetbrains-mono    | latest   |
| Push (stretch)   | expo-notifications + FCM/APNs       | 0.29.x   |
| Data Fetching    | TanStack React Query                | 5.x      |
| HTTP             | Axios                               | 1.x      |

---

## Design System (NativeWind + Custom)

```js
// tailwind.config.js (for NativeWind)
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cream:   '#F5F3E7',
        black:   '#030404',
        grey:    '#21242B',
        cyan:    '#25CFE6',
        success: '#5EC374',
        error:   '#E74B4A',
        warning: '#F5A623',
        terminal:'#030404',
      },
      fontFamily: {
        mono:  ['JetBrainsMono_400Regular'],
        monoBold: ['JetBrainsMono_700Bold'],
      },
    },
  },
};
```

**UI rules:**
- Background: cream `#F5F3E7` on all screens
- Cards: `border-2 border-black shadow-[4px_4px_0px_#030404]`
- Buttons: `border-2 border-black font-monoBold uppercase tracking-widest`
- Zero `borderRadius` on all elements
- Pixel cat mascot appears as animated section header across multiple screens

---

## Folder Structure

```
IDkitty-mobile/
├── app/
│   ├── _layout.tsx                      ← NavigationContainer + providers
│   ├── (onboarding)/
│   │   ├── _layout.tsx                  ← onboarding stack navigator
│   │   ├── index.tsx                    ← WelcomeScreen
│   │   ├── create.tsx                   ← CreateIdentityScreen
│   │   └── import.tsx                   ← ImportIdentityScreen
│   └── (main)/
│       ├── _layout.tsx                  ← tab navigator (Home, Scan, Activity, Settings)
│       ├── home.tsx                     ← HomeScreen
│       ├── scan.tsx                     ← ScanScreen
│       ├── activity.tsx                 ← ActivityScreen
│       └── settings.tsx                 ← SettingsScreen
├── components/
│   ├── identity/
│   │   ├── MobileIdentityCard.tsx
│   │   └── KeyDisplay.tsx
│   ├── auth/
│   │   └── ApproveScreen.tsx            ← modal screen overlaying main tabs
│   ├── shared/
│   │   ├── PixelCatAnimated.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── PressableButton.tsx          ← haptic + animated button
│   │   ├── SecureInput.tsx
│   │   └── ConfirmSheet.tsx             ← bottom sheet confirm
├── store/
│   ├── identity.store.ts                ← Zustand + MMKV (non-sensitive)
│   └── auth.store.ts                    ← recent auth requests, activity feed
├── services/
│   ├── crypto.service.ts                ← expo-crypto based key ops
│   ├── api.service.ts
│   ├── biometric.service.ts
│   └── secureStore.service.ts           ← secure key storage abstraction
├── hooks/
│   ├── useBiometric.ts
│   ├── useDeepLink.ts
│   └── useAuthActivity.ts
├── types/
│   └── index.ts
├── constants/
│   └── chains.ts
├── app.json
└── tsconfig.json
```

---

## Navigation Structure

```
NavigationContainer
└── RootStack
    ├── OnboardingStack         ← shown if no identity in SecureStore
    │   ├── WelcomeScreen
    │   ├── CreateIdentityScreen
    │   └── ImportIdentityScreen
    └── MainTabs                ← shown if identity exists
        ├── HomeTab             → HomeScreen
        ├── ScanTab             → ScanScreen
        ├── ActivityTab         → ActivityScreen
        └── SettingsTab         → SettingsScreen

        [Modal Stack — overlays MainTabs]
        └── ApproveScreen       ← launched from scan or deep link
```

---

## Screens

### `WelcomeScreen`

**Path:** `app/(onboarding)/index.tsx`

```
┌──────────────────────────────────┐
│                                  │
│         [PixelCatAnimated]       │
│         (blinking, 96×96)        │
│                                  │
│   IDKITTY                        │
│   Your identity.                 │
│   No passwords.                  │
│                                  │
│   [CREATE IDENTITY →]            │
│   (cyan bg, black border)        │
│                                  │
│   [IMPORT EXISTING →]            │
│   (ghost button)                 │
│                                  │
└──────────────────────────────────┘
```

---

### `CreateIdentityScreen`

**Path:** `app/(onboarding)/create.tsx`

3-step flow:

**Step 1 — GENERATE**
- Button `[GENERATE KEYPAIR]` → calls `cryptoService.generateKeyPair()` using `expo-crypto`
- Shows DID in cream terminal box
- Shows public key (truncated)
- Shows masked private key with `[REVEAL]` toggle
- Warning: "Screenshot this screen. Store your private key safely."

**Step 2 — CLAIMS** (optional)
- Name input, email input
- `[SKIP]` and `[CONTINUE]` buttons

**Step 3 — SAVE**
- Biometric prompt: "Authenticate to save your identity"
- On biometric success: saves private key to SecureStore, other data to MMKV
- Calls `POST /api/identity/register` with chain selection
- Shows success state with DID card

---

### `ImportIdentityScreen`

**Path:** `app/(onboarding)/import.tsx`

- DID input
- Private key input (masked, paste-friendly)
- `[VERIFY & IMPORT]` → fetches DID from backend to validate public key matches
- On success: saves to SecureStore, navigates to MainTabs

---

### `HomeScreen`

**Path:** `app/(main)/home.tsx`

```
┌──────────────────────────────────┐
│  IDKITTY          [⚙ Settings]  │
├──────────────────────────────────┤
│  [MobileIdentityCard]            │
│  • DID (truncated)               │
│  • Name / email claims           │
│  • ● ACTIVE    KEY V1            │
│  • Chain badge: POLYGON AMOY     │
├──────────────────────────────────┤
│  RECENT ACTIVITY                 │
│  ┌────────────────────────────┐  │
│  │ ✓ PurrBank       2 min ago │  │
│  │ ✓ DevPortal      1 hr ago  │  │
│  │ ✗ Unknown        3 hr ago  │  │
│  └────────────────────────────┘  │
│  [VIEW ALL ACTIVITY →]           │
├──────────────────────────────────┤
│  [SCAN QR TO LOGIN]              │
│  (large cyan button)             │
└──────────────────────────────────┘
```

---

### `ScanScreen`

**Path:** `app/(main)/scan.tsx`

Full-screen QR scanner using `expo-camera`.

- Camera permission request on first open
- QR viewfinder with IDKitty corner brackets
- Parses scanned QR: expects `{ tenantId, did, challenge, appName, appIcon? }`
- On valid QR: navigates to `ApproveScreen` (modal) passing parsed data
- On invalid QR: shows error toast

---

### `ApproveScreen`

**Path:** `components/auth/ApproveScreen.tsx` (modal)

This is the most security-critical screen. Launched from either:
1. QR scan result
2. Deep link `idkitty://auth?...`
3. (Stretch) Push notification tap

```
┌──────────────────────────────────┐
│  AUTHENTICATION REQUEST          │
├──────────────────────────────────┤
│  App requesting access:          │
│  ┌────────────────────────────┐  │
│  │  [App Icon]   PurrBank     │  │
│  │  purrbank.io               │  │
│  └────────────────────────────┘  │
│                                  │
│  Signing in as:                  │
│  did:idkitty:poly:0x1a2b3c...   │
│                                  │
│  Challenge:                      │
│  ┌────────────────────────────┐  │
│  │ a3f9c2...7b1d  [EXPIRES 58s]│  │
│  └────────────────────────────┘  │
│                                  │
│  [DENY]          [APPROVE ✓]    │
│  (ghost/red)     (cyan/bold)     │
│                                  │
│  Biometric required to approve.  │
└──────────────────────────────────┘
```

**Approve flow:**
1. Screen shown with challenge + app info.
2. `[APPROVE]` button triggers `LocalAuthentication.authenticateAsync()`.
3. On biometric success: `cryptoService.signChallenge(challenge, privateKeyHex)` (loaded from SecureStore).
4. POST to `/api/auth/verify` with `{ did, signature, tenantId }`.
5. On success: show success animation + "Authenticated with PurrBank". Add to activity log.
6. If deep link flow: open `callbackUrl` with JWT as query param.

**Security requirements for this screen:**
- Screen capture disabled: `expo-screen-capture` `preventScreenCapture()` called on mount
- Biometric is mandatory — cannot be bypassed
- 60-second countdown; auto-dismiss on expire

---

### `SettingsScreen`

**Path:** `app/(main)/settings.tsx`

Sections:
1. **Identity**: Name, email, avatar — edit and re-register claims
2. **Security**: Biometric toggle, rotate key (biometric required)
3. **Devices**: List of registered devices (from identity.devices[])
4. **Export Identity**: Shows masked private key with biometric reveal
5. **Danger Zone**: Revoke identity (double-confirm)
6. **About**: Version, licenses, contact

---

### `ActivityScreen`

**Path:** `app/(main)/activity.tsx`

Full auth history from local MMKV store + backend `/api/auth/sessions`.

Each item:
- App name + icon
- `✓ SUCCESS` or `✗ FAILED` with event time
- "X active session" chip on recent entries
- Tap to expand: full DID, challenge, IP, user agent

---

## Secure Storage Schema

```ts
// services/secureStore.service.ts
import * as SecureStore from 'expo-secure-store';

const KEYS = {
  PRIVATE_KEY: 'idkitty.identity.privateKey',
  DID:         'idkitty.identity.did',
} as const;

export const savePrivateKey = (key: string) =>
  SecureStore.setItemAsync(KEYS.PRIVATE_KEY, key, {
    requireAuthentication: true,     // biometric required on every read
    authenticationPrompt:  'Authenticate to access your IDKitty identity',
    keychainAccessible:    SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
  });

export const loadPrivateKey = () =>
  SecureStore.getItemAsync(KEYS.PRIVATE_KEY, {
    requireAuthentication: true,
    authenticationPrompt:  'Authenticate to sign authentication request',
  });

export const saveDID = (did: string) =>
  SecureStore.setItemAsync(KEYS.DID, did);

export const loadDID = () =>
  SecureStore.getItemAsync(KEYS.DID);

export const clearIdentity = async () => {
  await SecureStore.deleteItemAsync(KEYS.PRIVATE_KEY);
  await SecureStore.deleteItemAsync(KEYS.DID);
};
```

**Storage tiers:**
| Data | Storage | Reason |
|---|---|---|
| Private key | `expo-secure-store` with `requireAuthentication: true` | Hardware-backed, biometric gate |
| DID | `expo-secure-store` | Sensitive but no biometric needed |
| Claims (name, email) | MMKV encrypted store | Fast read, not cryptographic secrets |
| Auth activity feed | MMKV | Local cache, rebuilt from API |
| JWT / access token | Memory only (Zustand, no persistence) | Cleared on app close |

---

## Crypto Service (Expo)

```ts
// services/crypto.service.ts
import * as ExpoRandom from 'expo-random';
import { loadPrivateKey } from './secureStore.service';

// Key generation using expo-crypto (wraps Web Crypto on RN)
export const generateKeyPair = async (chain = 'polygon-amoy') => {
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const pubRaw   = await crypto.subtle.exportKey('raw',   kp.publicKey);
  const privPkcs = await crypto.subtle.exportKey('pkcs8', kp.privateKey);

  const bufToHex = (buf: ArrayBuffer) =>
    Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');

  const pubHex = bufToHex(pubRaw);
  return {
    did:        `did:idkitty:${chain}:${pubHex.slice(2, 22)}`,
    publicKey:  pubHex,
    privateKey: bufToHex(privPkcs),
  };
};

// Sign a challenge — loads private key from SecureStore (triggers biometric)
export const signChallenge = async (challenge: string): Promise<string> => {
  const privateKeyHex = await loadPrivateKey(); // biometric gate here
  if (!privateKeyHex) throw new Error('PRIVATE_KEY_NOT_FOUND');

  const hexToBuf = (hex: string) =>
    new Uint8Array(hex.match(/.{1,2}/g)!.map(b => parseInt(b, 16))).buffer;

  const privateKey = await crypto.subtle.importKey(
    'pkcs8',
    hexToBuf(privateKeyHex),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    new TextEncoder().encode(challenge)
  );
  return Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2,'0')).join('');
};
```

---

## Auth Flows

### 1. QR-Based Auth Flow

```
[Integrated App Login Page]
  ↓ App backend generates challenge via GET /api/auth/challenge/:did
  ↓ App renders QR containing: { tenantId, did, challenge, appName }

[IDKitty Mobile App]
  ↓ User opens ScanScreen → scans QR
  ↓ ApproveScreen shown with app name, challenge, 60s countdown
  ↓ User taps [APPROVE]
  ↓ Biometric prompt (Face ID / fingerprint)
  ↓ On success: loadPrivateKey() from SecureStore
  ↓ signChallenge(challenge) → hex signature
  ↓ POST /api/auth/verify { did, signature, tenantId }
  ↓ Backend verifies → issues JWT → calls tenant webhook with token
  ↓ Tenant app receives JWT via webhook
  ↓ Mobile app shows "✓ Authenticated with PurrBank"

[Integrated App]
  ↓ Webhook received: { event: 'auth.success', data: { did, accessToken, sessionId } }
  ↓ User is now logged in
```

### 2. Deep Link Flow

```
[Integrated App Login Page]
  ↓ User taps "Login with IDKitty"
  ↓ App opens deep link:
    idkitty://auth?
      challenge=a3f9c2...
      &tenantId=client_xxx
      &appName=PurrBank
      &callbackUrl=https://purrbank.io/auth/callback

[iOS/Android]
  ↓ Opens IDKitty app (or prompts install)
  ↓ useDeepLink hook parses URL params
  ↓ Navigates to ApproveScreen with parsed data

[IDKitty App — same as QR flow from ApproveScreen onward]
  ↓ On success: open callbackUrl with ?token=eyJ...&sessionId=sess_xxx
  ↓ Browser returns to PurrBank with JWT in query string

[PurrBank]
  ↓ Reads token from query string
  ↓ Verifies via GET /.well-known/jwks.json or backend validation
  ↓ User logged in
```

### 3. Push Notification Flow (Stretch Goal)

```
[Tenant Backend]
  ↓ User initiates login on web → tenant calls POST /api/auth/challenge/:did
  ↓ Backend enqueues FCM/APNs notification to device registered for this DID

[IDKitty Mobile App]
  ↓ Push notification arrives: "PurrBank wants to log you in — APPROVE or DENY"
  ↓ User taps notification → app opens to ApproveScreen
  ↓ Flow continues same as QR flow
```

---

## Deep Link URL Scheme

**`app.json` configuration:**
```json
{
  "expo": {
    "scheme": "idkitty",
    "intentFilters": [{
      "action": "VIEW",
      "data": [{ "scheme": "idkitty" }],
      "category": ["BROWSABLE", "DEFAULT"]
    }]
  }
}
```

**Supported deep link formats:**

| URL | Action |
|---|---|
| `idkitty://auth?challenge=X&tenantId=Y&appName=Z&callbackUrl=U` | Open ApproveScreen |
| `idkitty://identity/did:idkitty:...` | Open identity viewer for given DID |
| `idkitty://import?did=X` | Pre-fill ImportIdentityScreen |

---

## `hooks/useDeepLink.ts`

```ts
import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { useNavigation } from '@react-navigation/native';

export const useDeepLink = () => {
  const navigation = useNavigation<any>();

  useEffect(() => {
    const handleUrl = ({ url }: { url: string }) => {
      const parsed = Linking.parse(url);
      if (parsed.path === 'auth' && parsed.queryParams?.challenge) {
        navigation.navigate('Approve', {
          challenge:   String(parsed.queryParams.challenge),
          tenantId:    String(parsed.queryParams.tenantId),
          appName:     String(parsed.queryParams.appName ?? 'Unknown App'),
          callbackUrl: parsed.queryParams.callbackUrl
            ? String(parsed.queryParams.callbackUrl) : undefined,
        });
      }
    };

    const sub = Linking.addEventListener('url', handleUrl);
    Linking.getInitialURL().then(url => { if (url) handleUrl({ url }); });
    return () => sub.remove();
  }, [navigation]);
};
```

---

## Security Requirements

| Requirement | Implementation |
|---|---|
| Private key hardware-backed | `expo-secure-store` with `WHEN_PASSCODE_SET_THIS_DEVICE_ONLY` |
| Biometric required for signing | `requireAuthentication: true` on SecureStore read |
| Screen capture prevention | `expo-screen-capture` `preventScreenCapture()` on ApproveScreen and KeyDisplay |
| Jailbreak/root detection | `expo-device` `isRootedExperimentalAsync()` → show warning banner |
| No key transmission | Private key never sent over network — all signing on-device |
| JWT in memory only | Access token stored in Zustand (not MMKV/SecureStore) — cleared on app close |
| Certificate pinning (stretch) | Pin to `api.idkitty.io` cert hash in Axios interceptor |
| Timeout on approve screen | Auto-dismiss at challenge expiry (60s countdown) |
