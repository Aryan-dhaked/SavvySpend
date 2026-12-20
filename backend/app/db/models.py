from sqlalchemy import Column, Integer, String, Float, Date
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    description = Column(String, index=True, nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(Date, nullable=False)
    category = Column(String, nullable=False, default="Other", server_default="Other")
    currency = Column(String(3), nullable=False, default="INR", server_default="INR")
    # user_id = Column(Integer, ForeignKey("users.id"))  # Uncomment once auth/user model is added

    def __repr__(self):
        return (
            f"<Expense(id={self.id}, description='{self.description}', "
            f"amount={self.amount}, date={self.date}, category='{self.category}', "
            f"currency='{self.currency}')>"
        )
