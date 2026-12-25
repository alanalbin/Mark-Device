from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import Depends, FastAPI, File, Header, HTTPException, Query, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import asc, desc, text
from sqlalchemy.orm import Session

from .auth import create_admin_token, verify_admin_credentials, verify_admin_token
from .config import get_settings
from .database import Base, SessionLocal, engine, get_db
from .models import Category, Machine, OptionalConfig, QuoteRequest, Solution, WorkflowStep
from .schemas import (
    AdminLoginRequest,
    AdminLoginResponse,
    CatalogPayload,
    CategoryOut,
    MachineBase,
    MachineLatestUpdate,
    MachineOut,
    MachineVisibilityUpdate,
    OptionalConfigOut,
    QuoteCreate,
    QuoteOut,
    QuoteStatusUpdate,
    SolutionOut,
    WorkflowStepOut,
)
from .seed import seed_database
from .supabase_storage import upload_bytes

settings = get_settings()


def _ensure_machine_columns():
    """Safely add new boolean columns on existing PostgreSQL databases without losing data."""
    dialect = engine.dialect.name
    with engine.begin() as conn:
        if dialect == "postgresql":
            conn.execute(text("ALTER TABLE machines ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT FALSE"))
            conn.execute(text("ALTER TABLE machines ADD COLUMN IF NOT EXISTS is_latest BOOLEAN NOT NULL DEFAULT FALSE"))
        # Mark SZ-580 as default latest machine if none is marked yet
        count_latest = conn.execute(text("SELECT COUNT(*) FROM machines WHERE is_latest = TRUE")).scalar() or 0
        if count_latest == 0:
            conn.execute(text("UPDATE machines SET is_latest = TRUE WHERE id = 'SZ-580'"))


def _sync_2026_catalog_once():
    """Insert-only one-time migration adding all 28 new machines & 2 solutions from Mark Device 2026.pdf.
    Never modifies or deletes any existing machines, admin edits, is_hidden, or is_latest flags."""
    import json
    from pathlib import Path

    migration_key = "mark-device-2026-pdf-import"
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE IF NOT EXISTS catalog_migrations (id VARCHAR(120) PRIMARY KEY)"))
        already = conn.execute(
            text("SELECT 1 FROM catalog_migrations WHERE id = :id"),
            {"id": migration_key},
        ).first()
        if already:
            return

    seed_path = Path(__file__).parent / "catalog_seed.json"
    payload = json.loads(seed_path.read_text(encoding="utf-8-sig"))

    with SessionLocal() as db:
        base_order = db.query(Machine).count()
        for idx, m in enumerate(payload.get("machines", [])):
            if db.get(Machine, m["id"]) is None:
                db.add(
                    Machine(
                        id=m["id"],
                        model=m["model"],
                        name=m["name"],
                        category_id=m["category"],
                        image_url=m["image"],
                        featured=bool(m.get("featured", False)),
                        is_hidden=False,
                        is_latest=False,
                        variants=m.get("variants"),
                        speed_num=m.get("speedNum"),
                        speed_label=m.get("speedLabel", ""),
                        power_num=m.get("powerNum"),
                        power_label=m.get("powerLabel", ""),
                        weight_label=m.get("weightLabel", ""),
                        power_supply=m.get("powerSupply", ""),
                        pouch_type=m.get("pouchType", ""),
                        summary=m.get("summary", ""),
                        features=m.get("features", []),
                        tags=m.get("tags", []),
                        spec_headers=m.get("specHeaders", []),
                        specs=m.get("specs", []),
                        sort_order=base_order + idx,
                    )
                )
        sol_order = db.query(Solution).count()
        for idx, s in enumerate(payload.get("solutions", [])):
            if db.query(Solution).filter(Solution.title == s["title"]).first() is None:
                db.add(
                    Solution(
                        title=s["title"],
                        tag=s["tag"],
                        image_url=s["image"],
                        description=s["desc"],
                        sort_order=sol_order + idx,
                    )
                )
        db.commit()

    with engine.begin() as conn:
        conn.execute(
            text("INSERT INTO catalog_migrations (id) VALUES (:id)"),
            {"id": migration_key},
        )


def _sync_15_standalone_variants_once():
    """Insert-only one-time migration adding the 15 standalone PDF variant machines (80 -> 95).
    Never modifies or deletes any existing machines, admin edits, is_hidden, or is_latest flags."""
    import json
    from pathlib import Path

    migration_key = "mark-device-15-standalone-variants"
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE IF NOT EXISTS catalog_migrations (id VARCHAR(120) PRIMARY KEY)"))
        already = conn.execute(
            text("SELECT 1 FROM catalog_migrations WHERE id = :id"),
            {"id": migration_key},
        ).first()
        if already:
            return

    seed_path = Path(__file__).parent / "catalog_seed.json"
    payload = json.loads(seed_path.read_text(encoding="utf-8-sig"))

    with SessionLocal() as db:
        base_order = db.query(Machine).count()
        for idx, m in enumerate(payload.get("machines", [])):
            if db.get(Machine, m["id"]) is None:
                db.add(
                    Machine(
                        id=m["id"],
                        model=m["model"],
                        name=m["name"],
                        category_id=m["category"],
                        image_url=m["image"],
                        featured=bool(m.get("featured", False)),
                        is_hidden=False,
                        is_latest=False,
                        variants=m.get("variants"),
                        speed_num=m.get("speedNum"),
                        speed_label=m.get("speedLabel", ""),
                        power_num=m.get("powerNum"),
                        power_label=m.get("powerLabel", ""),
                        weight_label=m.get("weightLabel", ""),
                        power_supply=m.get("powerSupply", ""),
                        pouch_type=m.get("pouchType", ""),
                        summary=m.get("summary", ""),
                        features=m.get("features", []),
                        tags=m.get("tags", []),
                        spec_headers=m.get("specHeaders", []),
                        specs=m.get("specs", []),
                        sort_order=base_order + idx,
                    )
                )
        db.commit()

    with engine.begin() as conn:
        conn.execute(
            text("INSERT INTO catalog_migrations (id) VALUES (:id)"),
            {"id": migration_key},
        )


def _sync_brochure_28_machines_once():
    """Insert-only one-time migration appending the 28 brochure machines (95 -> 123) at the end.
    Never modifies or deletes any existing machines, admin edits, is_hidden, or is_latest flags."""
    import json
    from pathlib import Path

    migration_key = "mark-device-brochure-28-append"
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE IF NOT EXISTS catalog_migrations (id VARCHAR(120) PRIMARY KEY)"))
        already = conn.execute(
            text("SELECT 1 FROM catalog_migrations WHERE id = :id"),
            {"id": migration_key},
        ).first()
        if already:
            return

    seed_path = Path(__file__).parent / "catalog_seed.json"
    payload = json.loads(seed_path.read_text(encoding="utf-8-sig"))

    with SessionLocal() as db:
        max_order = db.execute(text("SELECT COALESCE(MAX(sort_order), -1) FROM machines")).scalar() or 0
        next_order = int(max_order) + 1
        for m in payload.get("machines", []):
            if db.get(Machine, m["id"]) is None:
                db.add(
                    Machine(
                        id=m["id"],
                        model=m["model"],
                        name=m["name"],
                        category_id=m["category"],
                        image_url=m["image"],
                        featured=bool(m.get("featured", False)),
                        is_hidden=False,
                        is_latest=False,
                        variants=m.get("variants"),
                        speed_num=m.get("speedNum"),
                        speed_label=m.get("speedLabel", ""),
                        power_num=m.get("powerNum"),
                        power_label=m.get("powerLabel", ""),
                        weight_label=m.get("weightLabel", ""),
                        power_supply=m.get("powerSupply", ""),
                        pouch_type=m.get("pouchType", ""),
                        summary=m.get("summary", ""),
                        features=m.get("features", []),
                        tags=m.get("tags", []),
                        spec_headers=m.get("specHeaders", []),
                        specs=m.get("specs", []),
                        sort_order=next_order,
                    )
                )
                next_order += 1
        db.commit()

    with engine.begin() as conn:
        conn.execute(
            text("INSERT INTO catalog_migrations (id) VALUES (:id)"),
            {"id": migration_key},
        )


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    # Must run BEFORE seed_database() so existing PostgreSQL tables get is_hidden & is_latest columns first
    try:
        _ensure_machine_columns()
    except Exception as exc:
        print(f"[startup] _ensure_machine_columns warning: {exc}")
    if settings.AUTO_SEED:
        with SessionLocal() as db:
            seed_database(db, force=False)
    try:
        _sync_2026_catalog_once()
    except Exception as exc:
        print(f"[startup] _sync_2026_catalog_once warning: {exc}")
    try:
        _sync_15_standalone_variants_once()
    except Exception as exc:
        print(f"[startup] _sync_15_standalone_variants_once warning: {exc}")
    try:
        _sync_brochure_28_machines_once()
    except Exception as exc:
        print(f"[startup] _sync_brochure_28_machines_once warning: {exc}")
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="REST API powering the MARK DEVICE Complete Packaging Solution catalog, Supabase Storage images, and PostgreSQL quote management.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def require_admin(
    authorization: Optional[str] = Header(default=None),
    x_admin_key: Optional[str] = Header(default=None),
):
    # Accept signed Bearer token from /api/admin/login
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
        payload = verify_admin_token(token)
        if payload:
            return payload

    # Also accept legacy X-Admin-Key for CLI / Swagger usage
    if x_admin_key and x_admin_key == settings.ADMIN_API_KEY:
        return {"sub": "api-key", "role": "admin"}

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Unauthorized. Please sign in at /admin.",
    )


@app.post("/api/admin/login", response_model=AdminLoginResponse, tags=["Admin Auth"])
def admin_login(payload: AdminLoginRequest):
    if not settings.ADMIN_EMAIL.strip() or not settings.ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin credentials are not configured on the server. Set ADMIN_EMAIL and ADMIN_PASSWORD in environment variables.",
        )
    if not verify_admin_credentials(payload.email, payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    token, exp = create_admin_token(payload.email)
    return AdminLoginResponse(token=token, email=payload.email.strip().lower(), expiresAt=exp)


@app.get("/api/admin/me", tags=["Admin Auth"])
def admin_me(user: dict = Depends(require_admin)):
    return {"email": user.get("sub", "admin"), "role": user.get("role", "admin")}


@app.get("/api/health", tags=["System"])
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=503, detail=f"Database unavailable: {exc}")
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "catalogRef": settings.CATALOG_REF,
        "database": "connected" if db_ok else "error",
        "supabaseStorage": settings.supabase_enabled,
    }


@app.get("/api/catalog", response_model=CatalogPayload, tags=["Catalog"])
def get_full_catalog(
    include_hidden: bool = Query(default=False),
    authorization: Optional[str] = Header(default=None),
    x_admin_key: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    allow_hidden = False
    if include_hidden:
        if authorization and authorization.lower().startswith("bearer ") and verify_admin_token(authorization[7:].strip()):
            allow_hidden = True
        elif x_admin_key and x_admin_key == settings.ADMIN_API_KEY:
            allow_hidden = True

    categories = db.query(Category).order_by(asc(Category.sort_order)).all()
    m_query = db.query(Machine)
    if not allow_hidden:
        m_query = m_query.filter(Machine.is_hidden.is_(False))
    machines = m_query.order_by(
        asc(text("CASE WHEN sort_order < 0 THEN 0 ELSE 1 END")),
        desc(Machine.is_latest),
        desc(Machine.featured),
        asc(Machine.sort_order),
    ).all()
    workflow = db.query(WorkflowStep).order_by(asc(WorkflowStep.step)).all()
    solutions = db.query(Solution).order_by(asc(Solution.sort_order)).all()
    optional = db.query(OptionalConfig).order_by(asc(OptionalConfig.sort_order)).all()

    return CatalogPayload(
        catalogRef=settings.CATALOG_REF,
        categories=[CategoryOut.from_orm_obj(c) for c in categories],
        machines=[MachineOut.from_orm_obj(m) for m in machines],
        workflow=[
            WorkflowStepOut(
                step=w.step,
                code=w.code,
                title=w.title,
                category=w.category_id,
                image=w.image_url,
                desc=w.description,
                specs=w.specs or [],
            )
            for w in workflow
        ],
        solutions=[
            SolutionOut(title=s.title, tag=s.tag, image=s.image_url, desc=s.description)
            for s in solutions
        ],
        optionalConfigs=[OptionalConfigOut(name=o.name, image=o.image_url) for o in optional],
    )


@app.get("/api/categories", response_model=List[CategoryOut], tags=["Catalog"])
def list_categories(db: Session = Depends(get_db)):
    cats = db.query(Category).order_by(asc(Category.sort_order)).all()
    return [CategoryOut.from_orm_obj(c) for c in cats]


@app.get("/api/machines", response_model=List[MachineOut], tags=["Machines"])
def list_machines(
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    power: Optional[str] = Query(default=None),
    feature: Optional[str] = Query(default=None),
    sort: str = Query(default="featured", pattern="^(featured|name-asc|speed-desc|power-asc)$"),
    db: Session = Depends(get_db),
):
    query = db.query(Machine).filter(Machine.is_hidden.is_(False))
    if category and category != "all":
        query = query.filter(Machine.category_id == category)
    if power and power != "all":
        query = query.filter(Machine.power_supply.ilike(f"%{power}%"))

    rows = query.all()

    if feature and feature != "all":
        f_low = feature.lower()
        filtered = []
        for m in rows:
            hay = " ".join([m.name, m.summary, m.pouch_type, *(m.tags or []), *(m.features or [])]).lower()
            if f_low == "robot":
                if "robot" in hay or "cobot" in hay or m.category_id == "robotics":
                    filtered.append(m)
            elif f_low in hay:
                filtered.append(m)
        rows = filtered

    if q and q.strip():
        needle = q.strip().lower()
        rows = [
            m
            for m in rows
            if needle
            in " ".join(
                [
                    m.model,
                    m.name,
                    m.summary,
                    m.pouch_type,
                    m.power_supply,
                    *(m.tags or []),
                    *(m.features or []),
                    *(m.spec_headers or []),
                    *(" ".join(r) for r in (m.specs or [])),
                ]
            ).lower()
        ]

    if sort == "name-asc":
        rows.sort(key=lambda m: m.model)
    elif sort == "speed-desc":
        rows.sort(key=lambda m: m.speed_num or 0, reverse=True)
    elif sort == "power-asc":
        rows.sort(key=lambda m: m.power_num if m.power_num is not None else 999)
    else:
        rows.sort(key=lambda m: (0 if m.sort_order < 0 else 1, not m.is_latest, not m.featured, m.sort_order))

    return [MachineOut.from_orm_obj(m) for m in rows]


@app.get("/api/machines/{machine_id}", response_model=MachineOut, tags=["Machines"])
def get_machine(machine_id: str, db: Session = Depends(get_db)):
    m = db.get(Machine, machine_id)
    if not m:
        raise HTTPException(status_code=404, detail=f"Machine '{machine_id}' not found.")
    return MachineOut.from_orm_obj(m)


@app.post("/api/machines", response_model=MachineOut, status_code=201, tags=["Admin"], dependencies=[Depends(require_admin)])
def create_machine(payload: MachineBase, db: Session = Depends(get_db)):
    if db.get(Machine, payload.id):
        raise HTTPException(status_code=409, detail=f"Machine '{payload.id}' already exists.")
    if not db.get(Category, payload.category):
        raise HTTPException(status_code=400, detail=f"Unknown category '{payload.category}'.")

    if payload.isLatest:
        db.query(Machine).update({Machine.is_latest: False})

    # Place newly created admin machines at the very top of Browse (newest first)
    min_order = db.execute(text("SELECT COALESCE(MIN(sort_order), 0) FROM machines")).scalar() or 0
    top_order = min(int(min_order), 0) - 1

    m = Machine(
        id=payload.id,
        model=payload.model,
        name=payload.name,
        category_id=payload.category,
        image_url=payload.image,
        featured=payload.featured,
        is_hidden=payload.isHidden,
        is_latest=payload.isLatest,
        variants=payload.variants,
        speed_num=payload.speedNum,
        speed_label=payload.speedLabel,
        power_num=payload.powerNum,
        power_label=payload.powerLabel,
        weight_label=payload.weightLabel,
        power_supply=payload.powerSupply,
        pouch_type=payload.pouchType,
        summary=payload.summary,
        features=payload.features,
        tags=payload.tags,
        spec_headers=payload.specHeaders,
        specs=payload.specs,
        sort_order=top_order,
    )
    db.add(m)
    db.commit()
    db.refresh(m)
    return MachineOut.from_orm_obj(m)


@app.put("/api/machines/{machine_id}", response_model=MachineOut, tags=["Admin"], dependencies=[Depends(require_admin)])
def update_machine(machine_id: str, payload: MachineBase, db: Session = Depends(get_db)):
    m = db.get(Machine, machine_id)
    if not m:
        raise HTTPException(status_code=404, detail=f"Machine '{machine_id}' not found.")
    if not db.get(Category, payload.category):
        raise HTTPException(status_code=400, detail=f"Unknown category '{payload.category}'.")
    if payload.isLatest:
        db.query(Machine).filter(Machine.id != machine_id).update({Machine.is_latest: False})
    m.model = payload.model
    m.name = payload.name
    m.category_id = payload.category
    m.image_url = payload.image
    m.featured = payload.featured
    m.is_hidden = payload.isHidden
    m.is_latest = payload.isLatest
    m.variants = payload.variants
    m.speed_num = payload.speedNum
    m.speed_label = payload.speedLabel
    m.power_num = payload.powerNum
    m.power_label = payload.powerLabel
    m.weight_label = payload.weightLabel
    m.power_supply = payload.powerSupply
    m.pouch_type = payload.pouchType
    m.summary = payload.summary
    m.features = payload.features
    m.tags = payload.tags
    m.spec_headers = payload.specHeaders
    m.specs = payload.specs
    db.commit()
    db.refresh(m)
    return MachineOut.from_orm_obj(m)


@app.delete("/api/machines/{machine_id}", status_code=204, tags=["Admin"], dependencies=[Depends(require_admin)])
def delete_machine(machine_id: str, db: Session = Depends(get_db)):
    m = db.get(Machine, machine_id)
    if not m:
        raise HTTPException(status_code=404, detail=f"Machine '{machine_id}' not found.")
    db.delete(m)
    db.commit()


@app.patch("/api/machines/{machine_id}/visibility", response_model=MachineOut, tags=["Admin"], dependencies=[Depends(require_admin)])
def toggle_machine_visibility(machine_id: str, payload: MachineVisibilityUpdate, db: Session = Depends(get_db)):
    m = db.get(Machine, machine_id)
    if not m:
        raise HTTPException(status_code=404, detail=f"Machine '{machine_id}' not found.")
    m.is_hidden = payload.isHidden
    db.commit()
    db.refresh(m)
    return MachineOut.from_orm_obj(m)


@app.patch("/api/machines/{machine_id}/latest", response_model=MachineOut, tags=["Admin"], dependencies=[Depends(require_admin)])
def set_machine_latest(machine_id: str, payload: MachineLatestUpdate, db: Session = Depends(get_db)):
    m = db.get(Machine, machine_id)
    if not m:
        raise HTTPException(status_code=404, detail=f"Machine '{machine_id}' not found.")
    if payload.isLatest:
        # Keep a single spotlight "latest" machine cleanly highlighted
        db.query(Machine).update({Machine.is_latest: False})
    m.is_latest = payload.isLatest
    db.commit()
    db.refresh(m)
    return MachineOut.from_orm_obj(m)


@app.post("/api/quotes", response_model=QuoteOut, status_code=201, tags=["Quotes"])
def create_quote_request(payload: QuoteCreate, db: Session = Depends(get_db)):
    q = QuoteRequest(
        name=payload.name.strip(),
        company=payload.company.strip(),
        phone=payload.phone.strip(),
        email=payload.email.strip(),
        machine_interest=payload.machine.strip(),
        notes=payload.notes.strip(),
        status="new",
    )
    db.add(q)
    db.commit()
    db.refresh(q)
    return q


@app.get("/api/quotes", response_model=List[QuoteOut], tags=["Admin"], dependencies=[Depends(require_admin)])
def list_quote_requests(db: Session = Depends(get_db)):
    return db.query(QuoteRequest).order_by(desc(QuoteRequest.created_at)).all()


@app.patch("/api/quotes/{quote_id}", response_model=QuoteOut, tags=["Admin"], dependencies=[Depends(require_admin)])
def update_quote_status(quote_id: int, payload: QuoteStatusUpdate, db: Session = Depends(get_db)):
    q = db.get(QuoteRequest, quote_id)
    if not q:
        raise HTTPException(status_code=404, detail="Quote request not found.")
    q.status = payload.status
    db.commit()
    db.refresh(q)
    return q


@app.post("/api/upload", tags=["Admin"], dependencies=[Depends(require_admin)])
async def upload_machine_image(file: UploadFile = File(...), folder: str = Query(default="machines")):
    if not settings.supabase_enabled:
        raise HTTPException(
            status_code=400,
            detail="Supabase Storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        )
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be under 10 MB.")
    safe_name = (file.filename or "image.jpg").replace(" ", "-")
    public_url = upload_bytes(f"{folder}/{safe_name}", content, file.content_type or "image/jpeg")
    return {"url": public_url, "filename": safe_name}
