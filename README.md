# Astravyn / Expense Tracker

Android expense tracker with SMS import, manual entry, analytics charts, and intelligent agents (ExpenseBrain, SpeakTrack, MoneyMind, and more). The mobile UI is the **Astravyn** design system (Expo SDK 57, light/dark themes, custom tab bar).

## Architecture

- **Mobile**: Expo SDK 57 + Expo Router (`apps/mobile`) — React Native, TypeScript, StyleSheet design tokens
- **UI**: Dashboard, Transactions, Add Transaction, Analytics, Budget, Insights, Settings — see `docs/design-spec.md`
- **Backend**: FastAPI + SQLite (`backend/`)
- **Contract**: OpenAPI 3.1 (`openapi/openapi.yaml`) — run `npm run generate:api` in `apps/mobile` after changes

Expo Router uses `apps/mobile/app/` (SDK 57 convention). Shared UI lives in `apps/mobile/src/` with the `@/` alias.

### Intelligent agents

Invoke via `POST /v1/agents/invoke` with `{ "agent": "<id>", "payload": {} }`:

| Agent ID | Product name | Purpose |
|----------|--------------|---------|
| `expense_brain` | ExpenseBrain | Auto-categorize merchants (rules or OpenAI) |
| `speak_track` | SpeakTrack | Parse natural language: "Spent 250 for petrol" |
| `money_mind` | MoneyMind | Month-over-month insights and top merchants |
| `budget_predictor` | BudgetPredictor | Spending forecast and overspend risk |
| `spend_guard` | SpendGuard | Unusual amount detection |
| `reminder_bot` | ReminderBot | Upcoming bill reminders (`/v1/reminders` CRUD) |
| `receipt_vision` | ReceiptVision | OCR stub (wire vision API later) |
| `sync_master` | SyncMaster | Bulk transaction sync wrapper |

### Other API features

- `POST /v1/transactions/manual` — manual expense/income entry
- `DELETE /v1/transactions/{id}` — remove transaction
- `GET /v1/summary` — expenses, income, net balance, MoM change
- `GET /v1/summary/timeseries` — chart data (day/week)
- `GET /v1/reports/monthly` — monthly report with top merchants

## Quick start

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs

### Mobile (Android)

```bash
cd apps/mobile
npm install
npm run generate:api
npm run web              # Expo web (visual QA)
npm run start:go:tunnel  # Expo Go (scan QR)
# For SMS / native modules:
npx expo prebuild
npx expo run:android
```

Theme is toggled in **Settings** and persisted with AsyncStorage. Demo transactions are local (no backend required for the Astravyn UI).

Set API URL in **Settings** (emulator: `http://10.0.2.2:8000`).

Use the **+** FAB on Dashboard or Transactions to add manual entries. **SpeakTrack** on the add screen parses typed expense text.

### Environment

| Variable | Description |
|----------|-------------|
| `AI_PROVIDER` | `rules` (default) or `openai` |
| `OPENAI_API_KEY` | Required when `AI_PROVIDER=openai` |
| `DATABASE_URL` | Default `sqlite:///./data/expense.db` |
| `VISION_PROVIDER` | `stub` (default) — future ReceiptVision backend |
| `VOICE_PARSE_PROVIDER` | `rules` (default) — SpeakTrack parser |

## Tests

```bash
cd backend
pytest
```

## Project layout

```
openapi/openapi.yaml
backend/app/agents/     # Intelligent agent handlers
backend/app/api/v1/     # REST routes
apps/mobile/app/        # expo-router screens
apps/mobile/src/agents/ # Thin API clients for agents
docs/BUILD_APK.md
```

