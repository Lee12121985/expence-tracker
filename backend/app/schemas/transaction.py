from datetime import date, datetime
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ParseStatus(str, Enum):
    success = "success"
    partial = "partial"
    failed = "failed"
    manual = "manual"


class TransactionType(str, Enum):
    debit = "debit"
    credit = "credit"
    unknown = "unknown"


class Classification(str, Enum):
    expense = "expense"
    salary = "salary"
    transfer = "transfer"
    refund = "refund"
    emi = "emi"
    investment = "investment"


class HealthResponse(BaseModel):
    status: str


class SyncTransactionItem(BaseModel):
    external_id: str
    amount: float
    currency: str = "INR"
    transaction_type: TransactionType
    merchant_hint: str | None = None
    sms_excerpt: str | None = None
    sender: str | None = None
    occurred_at: datetime
    parse_status: ParseStatus
    balance: float | None = None


class SyncRequest(BaseModel):
    transactions: list[SyncTransactionItem]


class SyncResponse(BaseModel):
    created: int
    updated: int
    categorized: int


class Transaction(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID | str
    external_id: str
    amount: float
    currency: str
    transaction_type: TransactionType | str
    merchant_hint: str | None = None
    normalized_merchant: str | None = None
    sms_excerpt: str | None = None
    sender: str | None = None
    occurred_at: datetime
    parse_status: ParseStatus | str
    classification: Classification | str | None = None
    category: str | None = None
    subcategory: str | None = None
    confidence: float | None = None
    is_expense: bool
    needs_review: bool
    user_category_override: str | None = None
    balance: float | None = None
    created_at: datetime
    updated_at: datetime | None = None


class TransactionListResponse(BaseModel):
    items: list[Transaction]
    total: int


class TransactionPatch(BaseModel):
    category: str | None = None
    subcategory: str | None = None
    classification: Classification | None = None
    is_expense: bool | None = None
    user_category_override: str | None = None


class ManualTransactionRequest(BaseModel):
    title: str
    amount: float
    category: str | None = None
    classification: Classification | None = None
    note: str | None = None
    occurred_at: datetime | None = None
    currency: str = "INR"


class RecategorizeRequest(BaseModel):
    transaction_ids: list[UUID]


class RecategorizeResponse(BaseModel):
    updated: int
    items: list[Transaction] | None = None


class CategorySummary(BaseModel):
    category: str
    total: float
    count: int


class SummaryResponse(BaseModel):
    from_date: date = Field(serialization_alias="from", validation_alias="from")
    to_date: date = Field(serialization_alias="to", validation_alias="to")
    total_expenses: float
    total_income: float = 0.0
    net_balance: float = 0.0
    expense_change_pct: float | None = None
    transaction_count: int = 0
    by_category: list[CategorySummary]

    model_config = ConfigDict(populate_by_name=True, ser_json_by_alias=True)


class TimeseriesPoint(BaseModel):
    period: str
    total: float
    count: int = 0


class TimeseriesResponse(BaseModel):
    from_date: date = Field(serialization_alias="from", validation_alias="from")
    to_date: date = Field(serialization_alias="to", validation_alias="to")
    granularity: str
    points: list[TimeseriesPoint]

    model_config = ConfigDict(populate_by_name=True, ser_json_by_alias=True)


class MerchantSummary(BaseModel):
    merchant: str
    total: float
    count: int


class MonthlyReportResponse(BaseModel):
    year: int
    month: int
    total_expenses: float
    total_income: float
    net_balance: float
    by_category: list[CategorySummary]
    top_merchants: list[MerchantSummary]


class AgentId(str, Enum):
    expense_brain = "expense_brain"
    speak_track = "speak_track"
    budget_predictor = "budget_predictor"
    reminder_bot = "reminder_bot"
    receipt_vision = "receipt_vision"
    money_mind = "money_mind"
    spend_guard = "spend_guard"
    sync_master = "sync_master"


class AgentInvokeRequest(BaseModel):
    agent: AgentId
    payload: dict = Field(default_factory=dict)


class AgentInvokeResponse(BaseModel):
    agent: AgentId
    result: dict


class ReminderCreate(BaseModel):
    title: str
    amount: float | None = None
    due_at: datetime
    recurrence: str | None = None
    category: str | None = None
    enabled: bool = True


class Reminder(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID | str
    title: str
    amount: float | None = None
    due_at: datetime
    recurrence: str | None = None
    category: str | None = None
    enabled: bool


class ReminderListResponse(BaseModel):
    items: list[Reminder]
