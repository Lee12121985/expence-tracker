from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings

connect_args = {}
if settings.database_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(settings.database_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    from app.models.categorization_cache import CategorizationCacheModel  # noqa: F401
    from app.models.insight_cache import InsightCacheModel  # noqa: F401
    from app.models.merchant_alias import MerchantAliasModel  # noqa: F401
    from app.models.reminder import ReminderModel  # noqa: F401
    from app.models.transaction import TransactionModel  # noqa: F401
    from app.services.merchant_service import seed_merchant_aliases

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_merchant_aliases(db)
    finally:
        db.close()
