"""Upload all HD PDF machine photos to Supabase Storage and update PostgreSQL image_url fields.

Usage:
    cd backend
    python -m scripts.upload_to_supabase
"""

from pathlib import Path
import sys

# Ensure backend root is importable
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import get_settings
from app.database import SessionLocal
from app.models import Category, Machine, OptionalConfig, Solution, WorkflowStep
from app.supabase_storage import upload_bytes


def main():
    settings = get_settings()
    if not settings.supabase_enabled:
        print("ERROR: Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env first.")
        sys.exit(1)

    images_dir = Path(__file__).resolve().parent.parent.parent / "assets" / "pdf"
    if not images_dir.exists():
        print(f"ERROR: Could not find HD PDF images at {images_dir}")
        sys.exit(1)

    url_map: dict[str, str] = {}
    jpg_files = sorted(images_dir.glob("*.jpg"))
    print(f"Uploading {len(jpg_files)} HD PDF images to Supabase bucket '{settings.SUPABASE_STORAGE_BUCKET}'...")

    for idx, img_path in enumerate(jpg_files, start=1):
        data = img_path.read_bytes()
        public_url = upload_bytes(f"pdf/{img_path.name}", data, "image/jpeg")
        url_map[f"/images/pdf/{img_path.name}"] = public_url
        url_map[f"assets/pdf/{img_path.name}"] = public_url
        print(f"  [{idx}/{len(jpg_files)}] {img_path.name} -> {public_url}")

    # Rewrite every DB record referencing local PDF images to live Supabase CDN URLs
    updated = 0
    with SessionLocal() as db:
        for model_cls in (Category, Machine, WorkflowStep, Solution, OptionalConfig):
            for row in db.query(model_cls).all():
                new_url = url_map.get(row.image_url)
                if new_url and row.image_url != new_url:
                    row.image_url = new_url
                    updated += 1
        db.commit()

    print(f"Done! Uploaded {len(jpg_files)} images and updated {updated} PostgreSQL image_url records.")


if __name__ == "__main__":
    main()
