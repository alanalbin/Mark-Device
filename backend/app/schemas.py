from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    shortName: str
    tagline: str
    image: str

    @classmethod
    def from_orm_obj(cls, c: Any) -> "CategoryOut":
        return cls(
            id=c.id,
            name=c.name,
            shortName=c.short_name,
            tagline=c.tagline,
            image=c.image_url,
        )


class MachineBase(BaseModel):
    id: str
    model: str
    name: str
    category: str
    image: str
    featured: bool = False
    isHidden: bool = False
    isLatest: bool = False
    variants: Optional[int] = None
    speedNum: Optional[float] = None
    speedLabel: str = ""
    powerNum: Optional[float] = None
    powerLabel: str = ""
    weightLabel: str = ""
    powerSupply: str = ""
    pouchType: str = ""
    summary: str = ""
    features: List[str] = []
    tags: List[str] = []
    specHeaders: List[str] = []
    specs: List[List[str]] = []


class MachineOut(MachineBase):
    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_orm_obj(cls, m: Any) -> "MachineOut":
        return cls(
            id=m.id,
            model=m.model,
            name=m.name,
            category=m.category_id,
            image=m.image_url,
            featured=m.featured,
            isHidden=bool(getattr(m, "is_hidden", False)),
            isLatest=bool(getattr(m, "is_latest", False)),
            variants=m.variants,
            speedNum=m.speed_num,
            speedLabel=m.speed_label,
            powerNum=m.power_num,
            powerLabel=m.power_label,
            weightLabel=m.weight_label,
            powerSupply=m.power_supply,
            pouchType=m.pouch_type,
            summary=m.summary,
            features=m.features or [],
            tags=m.tags or [],
            specHeaders=m.spec_headers or [],
            specs=m.specs or [],
        )


class WorkflowStepOut(BaseModel):
    step: int
    code: str
    title: str
    category: str
    image: str
    desc: str
    specs: List[str]


class SolutionOut(BaseModel):
    title: str
    tag: str
    image: str
    desc: str


class OptionalConfigOut(BaseModel):
    name: str
    image: str


class CatalogPayload(BaseModel):
    catalogRef: str
    categories: List[CategoryOut]
    machines: List[MachineOut]
    workflow: List[WorkflowStepOut]
    solutions: List[SolutionOut]
    optionalConfigs: List[OptionalConfigOut]


class QuoteCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    company: str = Field(default="", max_length=160)
    phone: str = Field(..., min_length=4, max_length=60)
    email: str = Field(default="", max_length=180)
    machine: str = Field(default="General Inquiry / Complete Packaging Line", max_length=240)
    notes: str = Field(default="", max_length=2000)


class QuoteStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(new|contacted|quoted|closed)$")


class QuoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    company: str
    phone: str
    email: str
    machine_interest: str
    notes: str
    status: str
    created_at: datetime


class AdminLoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=180)
    password: str = Field(..., min_length=1, max_length=200)


class AdminLoginResponse(BaseModel):
    token: str
    email: str
    expiresAt: int


class MachineVisibilityUpdate(BaseModel):
    isHidden: bool


class MachineLatestUpdate(BaseModel):
    isLatest: bool
