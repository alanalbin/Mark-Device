import fallbackData from "./catalogFallback.json";
import type { CatalogPayload, QuoteCreatePayload, QuoteResponse } from "./types";

const PUBLIC_API_OVERRIDE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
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

/**
 * Server-side catalog fetch:
 * - Uses Vercel Services binding `MARKDEVICE_API_URL` at runtime inside Next.js server functions
 * - Falls back to `NEXT_PUBLIC_API_URL` if configured for an external backend host (e.g. Render)
 */
export async function fetchCatalog(): Promise<{ data: CatalogPayload; source: "api" | "fallback" }> {
  const internalBase = process.env.MARKDEVICE_API_URL || PUBLIC_API_OVERRIDE;
  if (!internalBase) {
    return {
      data: {
        catalogRef: "E202405",
        ...(fallbackData as Omit<CatalogPayload, "catalogRef">)
      },
      source: "fallback"
    };
  }

  try {
    const normalized = internalBase.endsWith("/") ? internalBase : `${internalBase}/`;
    const url = new URL("api/catalog", normalized);
    const res = await fetch(url, {
      cache: "no-store",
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

/**
 * Client-side quote submission:
 * - Uses same-origin `/api/quotes` (routed to `markdevice-api` by Vercel top-level rewrite)
 * - Or targets `NEXT_PUBLIC_API_URL` if explicitly set for an external backend host
 */
export async function submitQuote(payload: QuoteCreatePayload): Promise<QuoteResponse> {
  const endpoint = PUBLIC_API_OVERRIDE ? `${PUBLIC_API_OVERRIDE}/api/quotes` : "/api/quotes";
  const res = await fetch(endpoint, {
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
