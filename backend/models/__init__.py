from models.expense_category import ExpenseCategory
from models.expense_report import ExpenseReport
from models.invoice import Invoice
from models.user import User


DEFAULT_CATEGORIES = [
    ("Transport", "Flights, trains, buses, and other travel transport."),
    ("Lodging", "Hotels, apartments, and accommodation costs."),
    ("Meals", "Meals and food purchases during the trip."),
    ("Taxi", "Taxi, rideshare, and short-distance transport."),
    ("Office", "Office-related purchases during the trip."),
    ("Other", "Other expenses that do not fit the main categories."),
]


def seed_categories(db):
    if ExpenseCategory.query.count() > 0:
        return
    for name, description in DEFAULT_CATEGORIES:
        db.session.add(ExpenseCategory(name=name, description=description))
    db.session.commit()


__all__ = [
    "User",
    "ExpenseReport",
    "ExpenseCategory",
    "Invoice",
    "seed_categories",
]
