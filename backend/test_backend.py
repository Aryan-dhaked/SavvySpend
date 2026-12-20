from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_root():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["message"] == "Welcome to SavvySpend Backend"


def test_expense_crud_roundtrip():
    payload = {"description": "Dinner at a restaurant", "amount": 24.5, "date": "2026-01-01"}

    create_res = client.post("/api/expenses/", json=payload)
    assert create_res.status_code == 200
    created = create_res.json()
    assert created["description"] == "Dinner at a restaurant"
    assert created["category"] == "Food & Drink"
    # No currency was given, so it should default to INR.
    assert created["currency"] == "INR"
    expense_id = created["id"]

    list_res = client.get("/api/expenses/")
    assert list_res.status_code == 200
    assert any(e["id"] == expense_id for e in list_res.json())

    delete_res = client.delete(f"/api/expenses/{expense_id}")
    assert delete_res.status_code == 200
    assert delete_res.json()["ok"] is True

    missing_res = client.delete(f"/api/expenses/{expense_id}")
    assert missing_res.status_code == 404


def test_explicit_category_and_currency_are_respected():
    payload = {
        "description": "Random stuff", "amount": 10, "date": "2026-01-02",
        "category": "Shopping", "currency": "usd",
    }
    res = client.post("/api/expenses/", json=payload)
    assert res.status_code == 200
    body = res.json()
    assert body["category"] == "Shopping"
    assert body["currency"] == "USD"  # normalized to uppercase


def test_unsupported_currency_is_rejected():
    payload = {"description": "Oops", "amount": 5, "date": "2026-01-02", "currency": "XYZ"}
    res = client.post("/api/expenses/", json=payload)
    assert res.status_code == 400


def test_categories_endpoint():
    res = client.get("/api/expenses/categories")
    assert res.status_code == 200
    assert "Food & Drink" in res.json()["categories"]


def test_fx_currencies_endpoint():
    res = client.get("/api/fx/currencies")
    assert res.status_code == 200
    codes = [c["code"] for c in res.json()["currencies"]]
    assert "INR" in codes and "USD" in codes


def test_forecast_endpoint_runs_without_manual_input():
    # Whatever data exists at this point (from earlier tests), the endpoint
    # should respond without requiring any training step from the caller.
    res = client.get("/api/ml/forecast")
    assert res.status_code == 200
    body = res.json()
    assert "data_points" in body
    assert "history" in body
    # Either a real forecast, or a clear message about needing more data — never a crash.
    assert body["forecast"] is not None or body["message"] is not None
