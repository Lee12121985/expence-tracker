# Astravyn Finance App — Design Specification

Source of truth: `/design/reference-ui.png` (Midnight Mint / Mint Light mockups) plus the Astravyn brand palette. Layout, spacing, hierarchy, and component structure follow the reference. **Astravyn Purple `#6C5CE7` replaces mint for primary actions, selected nav, active tabs, FABs, CTAs, and links.** Mint remains for positive financial values; amber for expenses/warnings; cyan as a supporting accent.

## Screens in the reference

| Screen | Dark row | Light row | Notes |
|---|---|---|---|
| Dashboard | Logo header, balance, income/expense pair, spending chart, recent tx, tab bar | Same layout | Home / index |
| Transactions | Back title, search+filter, type chips, month group, list | Same | Inner screen |
| Add Transaction | Back title, Expense/Income, large amount, form fields, primary CTA | Same | Center FAB destination |
| Analytics | Back title, calendar, Overview/Categories/Trends, donut, comparison, top category | Same | |

Additional product screens (not in the 4-up, same system): **Budget**, **Insights**, **Settings**.

## Shared layout system

- **Canvas width target:** 360 / 375 / 390 / 412 dp. Horizontal padding **20px**. No fixed desktop widths.
- **Vertical rhythm:** 8px grid. Section gaps **16px**. Card internal padding **16px**.
- **Safe areas:** Status bar + top inset on every screen. Bottom nav sits above Android/iOS home indicator; content `paddingBottom` = tab bar + inset + 12.
- **Headers:**
  - Dashboard: logo mark + wordmark left; bell (40×40 hit) + avatar (36) right.
  - Inner: 40×40 back, centered 18px semibold title, 40×40 trailing action(s).
- **Bottom navigation:** 4 destinations + raised center FAB.
  - Destinations: Dashboard, Transactions, Analytics, Settings.
  - FAB: 56px circle, `#6C5CE7`, white plus, overlaps bar by ~12px.
  - Active: purple icon + label. Inactive: slate.
  - Bar height 64px + bottom inset. Surface matches theme. Hairline top border.
- **Cards:** radius 16–20px. Dark: slightly lighter navy than canvas, 1px soft border. Light: white, 1px `#E2E8F0`, very soft shadow.
- **Pills / chips / segmented controls:** fully rounded or 12–16px radius. Active fill = primary purple, label contrast white (or navy on purple if needed). Inactive = `surfaceMuted`.
- **List rows:** 56–64px tall. 44px circular category icon, 12px gap, merchant 15/600, category 12/400 slate, amount right-aligned numeric, date caption under amount. Hairline divider, no heavy cards around each row.
- **Touch targets:** ≥44px.

## Color tokens

### Brand palette (fixed)

| Token | Hex | Role |
|---|---|---|
| primary | `#6C5CE7` | Buttons, selected nav, active tabs, FAB, links, focus |
| secondary | `#885CF6` | Highlights, secondary accents |
| cyan | `#22D3EE` | Supporting accent, income card tint |
| mint / success | `#10B981` | Income, growth, positive deltas |
| amber / warning | `#FFAC5A` | Expenses, attention, month totals |
| slate | `#64748B` | Secondary text, inactive icons |
| lightGray | `#F1F5F9` | Light muted surfaces |
| darkNavy | `#0F172A` | Dark canvas, light-mode primary text |
| gradient | `#6C5CE7` → `#22D3EE` | Chart stroke/fill, logo mark |

### Semantic (theme)

| Token | Light | Dark |
|---|---|---|
| background | `#F8FAFC` | `#0F172A` |
| surface | `#FFFFFF` | `#1A2436` |
| surfaceMuted | `#F1F5F9` | `#243044` |
| text | `#0F172A` | `#FFFFFF` |
| textSecondary | `#64748B` | `#94A3B8` |
| border | `#E2E8F0` | `rgba(148,163,184,0.16)` |
| incomeSurface | `rgba(34,211,238,0.12)` | `rgba(16,185,129,0.12)` |
| expenseSurface | `rgba(255,172,90,0.14)` | `rgba(255,172,90,0.12)` |

Do **not** paint every component purple. Purple is for brand actions. Financial meaning stays mint/amber.

## Typography

- **Hanken Grotesk:** display, h1–h2, large financial figures.
- **Inter:** body, labels, captions, buttons, nav.
- Fallback: system UI (San Francisco / Roboto) with the same size/weight scale.

| Style | Size / line / weight |
|---|---|
| display | 32 / 38 / 700 |
| numericLarge | 34 / 40 / 700 |
| h1 | 22 / 28 / 700 |
| h2 | 18 / 24 / 600 |
| h3 | 16 / 22 / 600 |
| numericMedium | 18 / 24 / 700 |
| body | 14 / 20 / 400 |
| bodyMedium | 14 / 20 / 500 |
| button | 16 / 20 / 600 |
| caption | 12 / 16 / 400 |
| label | 11 / 14 / 500 |

Financial figures use tabular-style tracking and strong weight. Decimal portion of the balance may render slightly smaller than the integer.

## Spacing, radius, shadows

```
spacing: 4, 8, 12, 16, 20, 24, 32
screenGutter: 20
radius.sm 8 / md 12 / lg 16 / xl 20 / pill 999
```

Shadows: light mode only, low elevation (`0 4 16 rgba(15,23,42,0.06)`). Dark mode uses borders, not drop shadows.

## Icons

Single family: **Ionicons** (`@expo/vector-icons`). Outline by default, 20–22px in bars, 22px in category circles. No emoji as UI icons (merchant “note” fields may include product names only).

## Motion

Subtle only: 150–200ms press opacity, tab tint change, chart draw if `prefers-reduced-motion` is false. No glassmorphism, no extra gradients beyond chart area fill and logo mark.

## Navigation map

| Tab / route | File |
|---|---|
| Dashboard | `app/(tabs)/index.tsx` |
| Transactions | `app/(tabs)/transactions.tsx` |
| + FAB | `app/(tabs)/add-transaction.tsx` |
| Analytics | `app/(tabs)/analytics.tsx` |
| Settings | `app/(tabs)/settings.tsx` |
| Budget | `app/budget.tsx` (stack; from Dashboard, Analytics, Settings) |
| Insights | `app/insights.tsx` (stack; from Dashboard, Analytics, Settings) |

Expo Router uses `app/` at the **mobile package root** (`apps/mobile/app`) because SDK 57 + expo-router resolve the app directory next to `app.json`. Shared UI lives under `apps/mobile/src/*` with alias `@/`.

## Data

Local typed `Transaction` model, seeded so dashboard totals match the reference:

- Balance **₹1,45,680.50**
- Income **₹2,35,450** (+18.6%)
- Expenses **₹89,769** (dashboard card +8.3%; analytics MoM +12.4%)
- Demo “now”: **30 Apr 2025** so Today / This Month / axis labels match the mock.

Persistence: AsyncStorage for transactions, templates, and theme. No backend required for the UI loop. Existing SMS/API modules remain reachable from Settings (Import / Review).

## Accessibility

Every icon button has `accessibilityLabel`. Contrast follows the two themes. Switch, chip, and nav items are 44px hits. Charts expose a textual summary.
