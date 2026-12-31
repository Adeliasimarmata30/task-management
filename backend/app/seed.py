from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .auth import hash_password
from .models import User

DEFAULT_PASSWORD = "password123"
USERS = [
    ("Adelia Simarmata", "adelia@example.com"),
    ("Budi Santoso", "budi@example.com"),
    ("Citra Lestari", "citra@example.com"),
]


def seed_users(db: Session) -> None:
    if db.scalar(select(func.count(User.id))):
        return
    db.add_all(User(name=n, email=e, password_hash=hash_password(DEFAULT_PASSWORD)) for n, e in USERS)
    db.commit()
