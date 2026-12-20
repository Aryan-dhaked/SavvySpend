from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import date

from app.db import models
from app.db.session import get_db
from app.core.categorize import guess_category, all_categories
from app.core.fx import SUPPORTED_CODES

DEFAULT_CURRENCY = "INR"


class ExpenseCreate(BaseModel):
    description: str = Field(..., min_length=1, max_length=255)
    amount: float = Field(..., gt=0)
    date: date
    # Optional: if omitted, the backend guesses a category from the description
    # so the user doesn't have to classify every expense themselves.
    category: Optional[str] = None
    currency: Optional[str] = Field(None, min_length=3, max_length=3)


class ExpenseRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    description: str
    amount: float
    date: date
    category: str
    currency: str


router = APIRouter()


@router.get("/", response_model=List[ExpenseRead], tags=["Expenses"])
def get_expenses(
    skip: int = 0,
    limit: int = 200,
    category: Optional[str] = Query(None, description="Filter to a single category"),
    db: Session = Depends(get_db),
):
    """Get a paginated list of expenses, optionally filtered by category."""
    query = db.query(models.Expense)
    if category:
        query = query.filter(models.Expense.category == category)
    return query.order_by(models.Expense.date.desc()).offset(skip).limit(limit).all()


@router.get("/categories", tags=["Expenses"])
def get_categories():
    """List the categories expenses can be auto-classified into."""
    return {"categories": all_categories()}


@router.post("/", response_model=ExpenseRead, tags=["Expenses"])
def add_expense(expense: ExpenseCreate, db: Session = Depends(get_db)):
    """Add a new expense. Category is auto-guessed from the description if not given."""
    data = expense.model_dump()
    if not data.get("category"):
        data["category"] = guess_category(data["description"])
    currency = (data.get("currency") or DEFAULT_CURRENCY).upper()
    if currency not in SUPPORTED_CODES:
        raise HTTPException(status_code=400, detail=f"Unsupported currency: {currency}")
    data["currency"] = currency
    db_expense = models.Expense(**data)
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense


@router.delete("/{expense_id}", tags=["Expenses"])
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    """Delete an expense by ID."""
    expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(expense)
    db.commit()
    return {"ok": True}
