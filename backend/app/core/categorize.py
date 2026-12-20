"""
Lightweight keyword-based auto-categorization.

The user shouldn't have to pick a category for every expense by hand, so when
one isn't supplied we guess from the description. It's intentionally simple
(no ML, no external calls) so it's instant and has zero failure modes — good
enough to save the common case, and the user can always override it.
"""
from typing import List

CATEGORY_KEYWORDS = {
    "Food & Drink": [
        "coffee", "cafe", "restaurant", "lunch", "dinner", "breakfast", "pizza",
        "starbucks", "mcdonald", "doordash", "ubereats", "swiggy", "zomato",
        "grocery", "groceries", "supermarket",
    ],
    "Transport": [
        "uber", "lyft", "taxi", "fuel", "gas", "petrol", "parking", "metro",
        "train", "bus fare", "toll",
    ],
    "Housing": [
        "rent", "mortgage", "electricity", "water bill", "utility", "utilities",
        "maintenance", "wifi", "internet bill",
    ],
    "Subscriptions": [
        "netflix", "spotify", "prime", "subscription", "hulu", "disney+",
        "youtube premium", "icloud", "chatgpt", "claude",
    ],
    "Health": [
        "pharmacy", "doctor", "hospital", "clinic", "medicine", "dentist",
        "gym", "fitness",
    ],
    "Shopping": [
        "amazon", "mall", "clothing", "shoes", "electronics", "flipkart",
    ],
    "Entertainment": [
        "movie", "cinema", "concert", "game", "theatre", "theater",
    ],
    "Travel": [
        "flight", "hotel", "airbnb", "booking.com", "airline", "vacation",
    ],
}

DEFAULT_CATEGORY = "Other"


def all_categories() -> List[str]:
    return list(CATEGORY_KEYWORDS.keys()) + [DEFAULT_CATEGORY]


def guess_category(description: str) -> str:
    text = (description or "").lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(keyword in text for keyword in keywords):
            return category
    return DEFAULT_CATEGORY
