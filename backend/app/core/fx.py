"""
Live currency conversion so the person never has to do exchange-rate math
by hand. Uses Frankfurter (https://frankfurter.dev), a free, keyless API
backed by European Central Bank reference rates. Rates are cached in memory
for a while so we're not hitting the network on every page load.
"""
import time
from typing import Dict, Optional

import requests

FRANKFURTER_URL = "https://api.frankfurter.app/latest"
CACHE_TTL_SECONDS = 6 * 60 * 60  # Exchange rates don't move fast enough to need more than this.

# A curated, practical list rather than every currency the rates API supports —
# keeps the dropdown short and useful instead of overwhelming.
SUPPORTED_CURRENCIES = [
    {"code": "INR", "symbol": "₹", "name": "Indian Rupee"},
    {"code": "USD", "symbol": "$", "name": "US Dollar"},
    {"code": "EUR", "symbol": "€", "name": "Euro"},
    {"code": "GBP", "symbol": "£", "name": "British Pound"},
    {"code": "JPY", "symbol": "¥", "name": "Japanese Yen"},
    {"code": "AUD", "symbol": "A$", "name": "Australian Dollar"},
    {"code": "CAD", "symbol": "C$", "name": "Canadian Dollar"},
    {"code": "SGD", "symbol": "S$", "name": "Singapore Dollar"},
    {"code": "AED", "symbol": "د.إ", "name": "UAE Dirham"},
    {"code": "CNY", "symbol": "¥", "name": "Chinese Yuan"},
]
SUPPORTED_CODES = {c["code"] for c in SUPPORTED_CURRENCIES}

_cache: Dict[str, Dict] = {}  # base -> {"rates": {...}, "fetched_at": float}


def _fetch_rates(base: str) -> Optional[Dict[str, float]]:
    try:
        resp = requests.get(FRANKFURTER_URL, params={"from": base}, timeout=5)
        resp.raise_for_status()
        data = resp.json()
        rates = data.get("rates", {})
        rates[base] = 1.0  # The API omits the base currency from its own rate list.
        return rates
    except requests.RequestException:
        return None


def get_rates(base: str) -> Dict[str, float]:
    """
    Returns a dict of {currency_code: rate_relative_to_base}. Falls back to a
    stale cached value (or an empty dict) if the live fetch fails, so a flaky
    network connection degrades gracefully instead of breaking the dashboard.
    """
    base = base.upper()
    cached = _cache.get(base)
    if cached and (time.time() - cached["fetched_at"]) < CACHE_TTL_SECONDS:
        return cached["rates"]

    fresh = _fetch_rates(base)
    if fresh is not None:
        _cache[base] = {"rates": fresh, "fetched_at": time.time()}
        return fresh

    # Network failed — serve stale cache if we have any, otherwise an empty dict
    # (the frontend treats that as "couldn't convert, show raw totals instead").
    return cached["rates"] if cached else {}


def convert(amount: float, from_currency: str, to_currency: str, rates: Dict[str, float]) -> Optional[float]:
    from_currency = from_currency.upper()
    to_currency = to_currency.upper()
    if from_currency == to_currency:
        return amount
    if from_currency not in rates or to_currency not in rates:
        return None
    # rates are relative to the base currency used to fetch `rates`
    amount_in_base = amount / rates[from_currency]
    return amount_in_base * rates[to_currency]
