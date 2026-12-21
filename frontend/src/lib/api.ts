import fallbackData from "./catalogFallback.json";
import type { CatalogPayload, QuoteCreatePayload, QuoteResponse } from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || "markdevice-images";

/**
 * Resolves any image path cleanly:
 * - Already absolute URL (e.g., Supabase public CDN URL stored in PostgreSQL) -> return as-is
 * - Relative PDF path when NEXT_PUBLIC_SUPABASE_URL is set -> point to Supabase Storage bucket
 * - Otherwise -> serve HD PDF photo directly from Next.js /public/images/pdf/
 */
export function resolveImageUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;

  const clean = path.replace(/^assets\/pdf\//, "/images/pdf/");
  if (SUPABASE_URL && clean.startsWith("/images/pdf/")) {
    const fileName = clean.replace("/images/pdf/", "");
    return `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/pdf/${fileName}`;
  }
  return clean.startsWith("/") ? clean : `/${clean}`;
}

export async function fetchCatalog(): Promise<{ data: CatalogPayload; source: "api" | "fallback" }> {
  try {
    const res = await fetch(`${API_BASE}/api/catalog`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const payload = (await res.json()) as CatalogPayload;
    return { data: payload, source: "api" };
  } catch {
    return {
      data: {
        catalogRef: "E202405",
        ...(fallbackData as Omit<CatalogPayload, "catalogRef">)
      },
      source: "fallback"
    };
  }
}

export async function submitQuote(payload: QuoteCreatePayload): Promise<QuoteResponse> {
  const res = await fetch(`${API_BASE}/api/quotes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Quote request failed (${res.status})`);
  }
  return (await res.json()) as QuoteResponse;
}
