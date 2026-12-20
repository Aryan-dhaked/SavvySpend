# SavvySpend

An AI-powered intelligent budgeting assistant designed to help you track expenses, analyze spending habits, and make smarter financial decisions.

## Project layout

```
backend/            FastAPI app
  app/
    api/expenses.py     Expense CRUD endpoints
    db/models.py        SQLAlchemy models
    core/config.py      Settings (env-driven)
  ml_models/
    predictors/budget_forecast.py  Linear-regression budget forecaster + /predict, /train
  main.py
  requirements.txt
frontend/            React (Create React App) + MUI dashboard
  src/
    components/Navbar.jsx
    pages/Dashboard.jsx
    services/api.js
docker-compose.yml
```

## Running locally

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # .venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
```

API docs available at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

App runs at `http://localhost:3000`.

### Tests

```bash
cd backend
pytest
```

### Docker

```bash
docker compose up --build
```

## Features

- **Auto-categorized expenses** — you only type a description and amount; the backend guesses a category (Food & Drink, Transport, Housing, etc.) from keywords in the description, so tagging isn't manual busywork. You can still pick a category explicitly from the dropdown to override it.
- **Multi-currency** — log an expense in any supported currency (INR, USD, EUR, GBP, JPY, AUD, CAD, SGD, AED, CNY). Totals, charts, and the forecast automatically convert everything into your chosen display currency using live exchange rates — no manual math.
- **Real navigation** — Dashboard, Reports, and Settings as separate pages, with a live monthly-budget indicator in the header once you set a budget.
- **Automatic ML forecasting** — Reports shows a next-month spending forecast trained automatically on your own logged expenses (aggregated by month, trend-fitted). No manual training step, no made-up numbers to type in — it just works once you have a couple of months of data, and says so plainly if you don't yet.
- **Quick-add chips** — one click logs a common recurring expense (coffee, lunch, groceries, fuel, transit fare) dated today, no form-filling required.
- **Search, filter, sort** — find an expense by description, filter the table to one category, or sort by date/amount.
- **CSV export** — download whatever's currently visible in the table (respects search/filter) as a `.csv`, including each row's original currency.
- **Summary tiles + charts** — this month's total, all-time total, transaction count, and average per expense at a glance, plus a category breakdown donut and a 6-month spend trend bar chart.
- **Light/dark mode** — toggle in the top bar, remembered across visits.

## Upgrading from an earlier local database

The `Expense` table gained `category` and, more recently, `currency` columns. SQLAlchemy's
`create_all` only creates *missing* tables, it won't add a column to one that already exists —
so if you already have a `savvyspend.db` from before, delete it once and let the backend
recreate it on next startup (you'll lose any expenses you'd already logged against the old schema):

```bash
rm backend/savvyspend.db
```

## Known limitations / roadmap

- No authentication yet — expenses are a single shared list (`user_id` is scaffolded but unused).
- `/api/ml/train` is unauthenticated and retrains the shared model in place; lock this down before any public deployment.
- `sync_transactions.py` is a placeholder for a future bank-sync integration.
- The forecasting model is a plain linear regression on raw numeric features; consider proper feature engineering (date-based features, category encoding) before relying on it.
- Auto-categorization is keyword-based, not ML — it covers common cases but won't catch everything; the category dropdown lets you correct it.
- The monthly forecast is a simple trend line (linear regression on monthly totals) — useful as a rough signal, not a sophisticated financial model. It needs at least 2 distinct months of expense history to produce a number at all.
- Currency conversion depends on a live, keyless third-party rate API (frankfurter.app); if that service or your internet connection is unavailable, conversions fall back to a cached rate or are skipped (flagged in the UI) rather than silently showing wrong numbers.
- Preferred currency and monthly budget are stored per-browser (`localStorage`), not per-account, since there's no login system yet.
