from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import expenses, fx
from app.core.config import settings
from ml_models.predictors import budget_forecast

app = FastAPI(title="SavvySpend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(expenses.router, prefix="/api/expenses")
app.include_router(fx.router, prefix="/api/fx")
app.include_router(budget_forecast.router, prefix="/api/ml")


@app.get("/")
def read_root():
    return {"message": "Welcome to SavvySpend Backend"}
