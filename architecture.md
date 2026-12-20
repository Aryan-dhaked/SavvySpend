# Architecture

## Overview

SavvySpend is a two-tier app: a FastAPI backend (expense CRUD + a small ML budget-forecasting
service) and a React/MUI single-page frontend.

```
 ┌──────────────┐        HTTP/JSON        ┌───────────────────┐
 │   Frontend   │  ───────────────────►   │     Backend        │
 │  React + MUI │  ◄───────────────────   │     FastAPI         │
 └──────────────┘                         │  ├─ /api/expenses   │
                                           │  └─ /api/ml         │
                                           │        │            │
                                           │        ▼            │
                                           │  SQLite (SQLAlchemy) │
                                           └───────────────────┘
```

## Backend

- `app/api/expenses.py` — CRUD endpoints for expenses, backed by SQLAlchemy + SQLite.
  Supports `?category=` filtering and exposes `GET /categories`. Each expense carries its
  own `currency`.
- `app/db/models.py` — the `Expense` ORM model (`category`, `currency`).
- `app/db/session.py` — the single shared SQLAlchemy engine/session, used by every router
  (avoids each module creating its own connection).
- `app/core/config.py` — environment-driven settings (`DATABASE_URL`, `ALLOWED_ORIGINS`).
- `app/core/categorize.py` — keyword-based auto-categorizer; used when a client doesn't
  supply a category explicitly, so categorizing expenses isn't manual work.
- `app/core/fx.py` — live exchange rates (via frankfurter.app, free and keyless), cached
  in memory for a few hours, plus the curated list of supported currencies.
- `app/api/fx.py` — exposes `GET /currencies` and `GET /rates?base=...` to the frontend.
- `ml_models/predictors/budget_forecast.py` — `GET /api/ml/forecast?currency=...`: pulls the
  user's real expenses straight from the database, aggregates them by month (converting mixed
  currencies into one via `app/core/fx`), and fits a `LinearRegression` trend line to project
  next month's total. No manual training step — it's automatic and re-runs on every call.

## Frontend

- `src/theme.js` — the app's design tokens (palette, type scale, component overrides) for
  both light and dark mode.
- `src/context/ExpensesContext.jsx` — fetches the expense list once and shares it (plus
  add/delete/refresh) across Dashboard, Reports, and the Navbar's budget indicator, instead
  of each page re-fetching independently.
- `src/context/SettingsContext.jsx` — preferred display currency and monthly budget,
  persisted to `localStorage`.
- `src/hooks/useConvertedExpenses.js` — converts a list of (possibly mixed-currency)
  expenses into one target currency using live rates from `src/services/fx.js`.
- `src/pages/Dashboard.jsx` — quick-add chips, the add-expense form (with a per-expense
  currency picker), a searchable/filterable/sortable expense table with CSV export.
- `src/pages/Reports.jsx` — bigger charts plus the automatic ML forecast panel.
- `src/pages/Settings.jsx` — preferred currency and monthly budget.
- `src/components/Navbar.jsx` — navigation between the three pages, dark mode toggle, and
  the live budget-usage indicator.
- `src/components/Footer.jsx` — basic app info and a link to the repo.
- `src/components/BudgetProgress.jsx` — the budget progress bar shown in the header.
- `src/components/SummaryCards.jsx` — at-a-glance totals (this month, all-time, count, average).
- `src/components/ExpenseCharts.jsx` — category breakdown donut and 6-month trend bar chart
  (via `recharts`), computed client-side from the already-loaded (and currency-converted) expenses.
- `src/components/QuickAddChips.jsx` — one-click logging of common recurring expenses.
- `src/utils/categoryStyles.js` — shared category → icon/color mapping used by the table and charts.
- `src/utils/currency.js` — supported-currency fallback list and locale-aware amount formatting.
- `src/utils/csv.js` — client-side CSV export of the currently visible rows (includes currency).
- `src/services/api.js` — shared `axios` instance, base URL from `REACT_APP_API_BASE_URL`.
- `src/services/fx.js` — fetches/caches exchange rates and the supported-currency list from the backend.

## Planned

- Authentication and per-user expense scoping.
- Bank transaction sync (`sync_transactions.py`).
- Richer forecasting features (categories, recurring spend detection, seasonality).
