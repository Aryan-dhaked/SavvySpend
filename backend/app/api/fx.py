from fastapi import APIRouter, Query

from app.core.fx import get_rates, SUPPORTED_CURRENCIES

router = APIRouter()


@router.get("/currencies", tags=["FX"])
def list_currencies():
    """Currencies the app supports for expenses and display."""
    return {"currencies": SUPPORTED_CURRENCIES}


@router.get("/rates", tags=["FX"])
def rates(base: str = Query("INR", min_length=3, max_length=3)):
    """
    Live exchange rates relative to `base`, so the frontend can convert
    amounts without the user doing any manual math. If the live fetch fails,
    this may return an empty dict — the frontend should fall back to
    showing raw per-currency totals in that case.
    """
    return {"base": base.upper(), "rates": get_rates(base)}
