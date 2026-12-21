"""Supabase Storage helper for Mark Device machine photography."""

from typing import Optional
from supabase import Client, create_client

from .config import get_settings

_client: Optional[Client] = None


def get_supabase_client() -> Client:
    global _client
    if _client is not None:
        return _client
    settings = get_settings()
    if not settings.supabase_enabled:
        raise RuntimeError(
            "Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env."
        )
    _client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
    return _client


def ensure_bucket_exists(bucket_name: Optional[str] = None) -> str:
    settings = get_settings()
    bucket = bucket_name or settings.SUPABASE_STORAGE_BUCKET
    client = get_supabase_client()
    existing = [b.name for b in client.storage.list_buckets()]
    if bucket not in existing:
        client.storage.create_bucket(bucket, options={"public": True})
    return bucket


def upload_bytes(path_in_bucket: str, data: bytes, content_type: str = "image/jpeg") -> str:
    """Upload bytes to Supabase Storage (upsert) and return the public CDN URL."""
    settings = get_settings()
    bucket = ensure_bucket_exists(settings.SUPABASE_STORAGE_BUCKET)
    client = get_supabase_client()

    clean_path = path_in_bucket.lstrip("/")
    client.storage.from_(bucket).upload(
        path=clean_path,
        file=data,
        file_options={"content-type": content_type, "upsert": "true"},
    )
    return client.storage.from_(bucket).get_public_url(clean_path)
