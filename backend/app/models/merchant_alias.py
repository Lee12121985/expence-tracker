from datetime import datetime

from sqlalchemy import DateTime, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class MerchantAliasModel(Base):
    """Maps raw merchant strings to canonical names (e.g. AMZN -> Amazon)."""

    __tablename__ = "merchant_aliases"
    __table_args__ = (UniqueConstraint("alias", name="uq_merchant_alias"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    alias: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    canonical_merchant: Mapped[str] = mapped_column(String(128), nullable=False)
    default_category: Mapped[str | None] = mapped_column(String(64))
    default_classification: Mapped[str | None] = mapped_column(String(32))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
