"""Idempotent database seeder loading all Mark Device machines from catalog_seed.json."""

import json
from pathlib import Path
from sqlalchemy.orm import Session

from .database import Base, SessionLocal, engine
from .models import Category, Machine, OptionalConfig, Solution, WorkflowStep

SEED_FILE = Path(__file__).parent / "catalog_seed.json"


def seed_database(db: Session, force: bool = False) -> dict:
    Base.metadata.create_all(bind=engine)

    if not force and db.query(Machine).count() > 0:
        return {"seeded": False, "reason": "Database already populated"}

    payload = json.loads(SEED_FILE.read_text(encoding="utf-8-sig"))

    # Categories
    for idx, c in enumerate(payload["categories"]):
        existing = db.get(Category, c["id"])
        if existing:
            existing.name = c["name"]
            existing.short_name = c["shortName"]
            existing.tagline = c.get("tagline", "")
            existing.image_url = c["image"]
            existing.sort_order = idx
        else:
            db.add(
                Category(
                    id=c["id"],
                    name=c["name"],
                    short_name=c["shortName"],
                    tagline=c.get("tagline", ""),
                    image_url=c["image"],
                    sort_order=idx,
                )
            )
    db.flush()

    # Machines
    for idx, m in enumerate(payload["machines"]):
        existing = db.get(Machine, m["id"])
        fields = dict(
            model=m["model"],
            name=m["name"],
            category_id=m["category"],
            image_url=m["image"],
            featured=bool(m.get("featured", False)),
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
            sort_order=idx,
        )
        if existing:
            for k, v in fields.items():
                setattr(existing, k, v)
        else:
            db.add(Machine(id=m["id"], **fields))

    # Workflow steps
    for w in payload["workflow"]:
        existing = db.get(WorkflowStep, w["step"])
        if existing:
            existing.code = w["code"]
            existing.title = w["title"]
            existing.category_id = w["category"]
            existing.image_url = w["image"]
            existing.description = w["desc"]
            existing.specs = w.get("specs", [])
        else:
            db.add(
                WorkflowStep(
                    step=w["step"],
                    code=w["code"],
                    title=w["title"],
                    category_id=w["category"],
                    image_url=w["image"],
                    description=w["desc"],
                    specs=w.get("specs", []),
                )
            )

    # Solutions
    for idx, s in enumerate(payload["solutions"]):
        existing = db.query(Solution).filter(Solution.title == s["title"]).first()
        if existing:
            existing.tag = s["tag"]
            existing.image_url = s["image"]
            existing.description = s["desc"]
            existing.sort_order = idx
        else:
            db.add(
                Solution(
                    title=s["title"],
                    tag=s["tag"],
                    image_url=s["image"],
                    description=s["desc"],
                    sort_order=idx,
                )
            )

    # Optional configs
    for idx, o in enumerate(payload["optionalConfigs"]):
        existing = db.query(OptionalConfig).filter(OptionalConfig.name == o["name"]).first()
        if existing:
            existing.image_url = o["image"]
            existing.sort_order = idx
        else:
            db.add(OptionalConfig(name=o["name"], image_url=o["image"], sort_order=idx))

    db.commit()
    return {
        "seeded": True,
        "categories": len(payload["categories"]),
        "machines": len(payload["machines"]),
        "workflow": len(payload["workflow"]),
        "solutions": len(payload["solutions"]),
        "optionalConfigs": len(payload["optionalConfigs"]),
    }


if __name__ == "__main__":
    with SessionLocal() as session:
        result = seed_database(session, force=True)
        print("Seed result:", result)
