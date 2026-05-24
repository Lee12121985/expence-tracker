from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class CategorizationCacheModel(Base):
    """Caches AI/rules categorization by normalized merchant key to reduce API calls."""

    __tablename__ = "ai_categorization_cache"
    __table_args__ = (UniqueConstraint("merchant_key", name="uq_cache_merchant_key"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    merchant_key: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    canonical_merchant: Mapped[str] = mapped_column(String(128), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    subcategory: Mapped[str | None] = mapped_column(String(64))
    classification: Mapped[str] = mapped_column(String(32), nullable=False)
    is_expense: Mapped[bool] = mapped_column(default=True)
    confidence: Mapped[float] = mapped_column(Float, default=0.8)
    provider: Mapped[str] = mapped_column(String(32), default="rules")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )
