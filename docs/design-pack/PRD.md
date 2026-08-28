# Product Requirements Document

**Product:** Expense Tracker  
**Version:** 1.1 (international UI)  
**Date:** 28 August 2026  
**Status:** Draft for review  
**Platforms:** Android (primary), iOS layout-ready via Expo  

---

## 1. Summary

Expense Tracker is a personal finance app for people anywhere in the world. Users capture spending (manually or from bank SMS), see it in their own currency and date format, and get light AI help to categorize, flag unusual charges, and remind them of bills.

This release restyles the app and removes India-only assumptions (hardcoded rupees, `en-IN` dates, rupee-only copy) so the product works for an international audience.

---

## 2. Goals

| Goal | Success signal |
|------|----------------|
| Feel modern and consistent | Shared dark theme on all 8 screens |
| Work globally | Currency picker + locale-aware money and dates |
| Keep capture easy | Manual add, SpeakTrack text parse, Android SMS import |
| Stay trustworthy | Review queue + SpendGuard alerts |

**Non-goals (this release):** full translation into other languages, multi-currency conversion in totals, iOS SMS import, receipt OCR (stub only).

---

## 3. Audience

- Individuals tracking day-to-day spending in any country  
- People who bank in USD, EUR, GBP, INR, AED, and other major currencies  
- Android users who want optional bank-SMS import  
- English-speaking users (UI language is English; numbers/dates follow the device)

---

## 4. Design system

| Token | Value |
|-------|--------|
| Background | `#0A0E14` |
| Surface / header | `#0D1219` / `#111820` |
| Card | `#171E28` |
| Primary | `#2DD4BF` |
| Expense | `#FB7185` |
| Income | `#34D399` |
| Accent | `#7DD3FC` |
| Text | `#F4F7FB` |
| Muted text | `#8B9BB4` |

- 16px page padding, 12–16px corner radius, hairline borders  
- Amounts use `Intl.NumberFormat` (narrow currency symbol)  
- Dates use the device locale (e.g. 28 Aug 2026 / 8/28/2026)  

---

## 5. Screens

### 5.1 Dashboard `/`

Home snapshot for the current month.

- Period label (locale formatted)  
- Spent / Income / Net balance cards  
- MoneyMind insight card  
- Category bars  
- Last 5 transactions  
- FAB → Add transaction  

### 5.2 Analytics `/analytics`

- Pie: spending by category  
- Bar: daily spending  
- Monthly report (spent, income, net, top merchants)  

### 5.3 Transactions `/transactions`

- Search (merchant or category)  
- Category chips and type chips (Expense, Salary, Transfer, Refund, EMI, Investment)  
- List with avatar, merchant, date, type, category, signed amount  
- Tap → detail; long-press → delete  
- FAB → Add transaction  

### 5.4 Import `/import` (Android)

- Date range  
- Import & sync bank SMS using sender IDs from Settings  
- Progress: messages found / parsed / synced  
- Non-Android: explanation that SMS import is Android-only  

### 5.5 Review `/review`

- Low-confidence categories  
- SpendGuard unusual-amount alerts  
- Recategorize all  
- Empty state when nothing needs review  

### 5.6 Settings `/settings`

- **Currency** — 28 ISO codes; default from device region; applies immediately  
- API base URL + connection test  
- SMS sender IDs (comma-separated, any bank)  
- Reminders (title, optional amount, due date)  

### 5.7 Add transaction `/expense/add`

- SpeakTrack: type e.g. `Spent 25 on coffee`  
- Type: Expense / Income  
- Title, amount (selected currency), category, note, date  
- Save creates a manual transaction in the chosen currency  

### 5.8 Transaction detail `/transaction/[id]`

- Amount, merchant, datetime, classification, category, AI confidence  
- Override classification and category  
- Message excerpt when imported  
- Delete  

---

## 6. International behaviour

1. **Display currency** is a user setting (not hardcoded INR).  
2. **Default currency** is inferred from locale (US→USD, GB→GBP, IN→INR, DE/FR/…→EUR, else USD).  
3. **Manual entries** send the selected ISO currency to the API.  
4. **SMS parse** detects `$ € £ ₹ ¥` and codes like USD/EUR/GBP/INR; otherwise uses the selected currency.  
5. **SpeakTrack** accepts amounts with or without currency symbols.  
6. UI copy stays in English; examples are locale-neutral.

Supported picker codes: USD, EUR, GBP, INR, AED, SGD, AUD, CAD, JPY, CNY, CHF, HKD, NZD, BRL, MXN, ZAR, NGN, KES, SAR, KRW, THB, MYR, PHP, IDR, SEK, NOK, PLN, TRY.

**Limitation:** summary totals are not FX-converted. Mixed-currency books display with the user’s format but do not convert.

---

## 7. Intelligent agents

| Agent | Role |
|-------|------|
| ExpenseBrain | Auto-categorize merchants |
| SpeakTrack | Parse natural-language spend text |
| MoneyMind | Period insights |
| SpendGuard | Unusual amount alerts |
| BudgetPredictor | Forecast / overspend risk |
| ReminderBot | Bill reminders |
| ReceiptVision | OCR stub |
| SyncMaster | Bulk sync wrapper |

---

## 8. Technical notes

- Mobile: Expo SDK 54, React Native 0.81, expo-router, React Native Paper  
- Backend: FastAPI + SQLite  
- API contract: `openapi/openapi.yaml`  
- Local SMS store: expo-sqlite; currency default `USD` for new local rows  

---

## 9. Preview pack

This folder includes UI mocks of the v1.1 screens (sample USD data):

| File | Screen |
|------|--------|
| `01-dashboard.png` | Dashboard |
| `02-analytics.png` | Analytics |
| `03-transactions.png` | Transactions |
| `04-import.png` | Import |
| `05-review.png` | Review |
| `06-settings.png` | Settings |
| `07-add-transaction.png` | Add transaction |
| `08-transaction-detail.png` | Transaction detail |

These are design mocks, not live device captures.

---

## 10. Open items

- Full i18n (non-English UI strings)  
- FX conversion for mixed-currency totals  
- iOS import path (files / email)  
- ReceiptVision production OCR  
- Light theme  
