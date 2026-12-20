"""
Budget forecasting, trained automatically on the user's own expense history.

The previous version of this required the user to type in made-up training
numbers by hand — that wasn't forecasting anything real. This version pulls
the user's actual logged expenses, aggregates them by month, converts mixed
currencies into one display currency, and fits a simple trend line. Zero
manual input required beyond having logged a few months of expenses.
"""
from collections import defaultdict
from datetime import date
from typing import List, Optional

import numpy as np
from fastapi import APIRouter, Depends, Query
from sklearn.linear_model import LinearRegression
from sqlalchemy.orm import Session

from app.db import models
from app.db.session import get_db
from app.core.fx import get_rates, convert

router = APIRouter()

MIN_MONTHS_FOR_FORECAST = 2


def _month_key(d: date) -> str:
    return f"{d.year:04d}-{d.month:02d}"


def _next_month_key(key: str) -> str:
    year, month = map(int, key.split("-"))
    if month == 12:
        return f"{year + 1:04d}-01"
    return f"{year:04d}-{month + 1:02d}"


@router.get("/forecast", tags=["ML"])
def forecast_budget(
    currency: str = Query("INR", min_length=3, max_length=3, description="Currency to report totals in"),
    db: Session = Depends(get_db),
):
    """
    Forecasts next month's total spending from the user's real expense
    history — no manual training step. Converts every expense into `currency`
    using live exchange rates before aggregating, so mixed-currency history
    doesn't need to be reconciled by hand either.
    """
    currency = currency.upper()
    expenses: List[models.Expense] = db.query(models.Expense).all()

    rates = get_rates(currency)
    monthly_totals = defaultdict(float)
    skipped_unconvertible = 0

    for e in expenses:
        amount = convert(e.amount, e.currency, currency, rates) if rates else (e.amount if e.currency == currency else None)
        if amount is None:
            skipped_unconvertible += 1
            continue
        monthly_totals[_month_key(e.date)] += amount

    months_sorted = sorted(monthly_totals.keys())
    history = [{"month": m, "total": round(monthly_totals[m], 2)} for m in months_sorted]

    if len(months_sorted) < MIN_MONTHS_FOR_FORECAST:
        return {
            "currency": currency,
            "data_points": len(months_sorted),
            "history": history,
            "forecast": None,
            "skipped_unconvertible": skipped_unconvertible,
            "message": (
                f"Log expenses across at least {MIN_MONTHS_FOR_FORECAST} different months to see a forecast "
                f"(you currently have {len(months_sorted)})."
            ),
        }

    X = np.array(range(len(months_sorted))).reshape(-1, 1)
    y = np.array([monthly_totals[m] for m in months_sorted])
    model = LinearRegression()
    model.fit(X, y)

    next_index = len(months_sorted)
    predicted = float(model.predict([[next_index]])[0])
    predicted = max(predicted, 0.0)  # Spending can't sensibly forecast negative.

    return {
        "currency": currency,
        "data_points": len(months_sorted),
        "history": history,
        "forecast": {
            "month": _next_month_key(months_sorted[-1]),
            "amount": round(predicted, 2),
        },
        "skipped_unconvertible": skipped_unconvertible,
        "message": None,
    }
