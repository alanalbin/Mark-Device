import fallbackData from "./catalogFallback.json";
import type { CatalogPayload, Category, Machine, QuoteCreatePayload, QuoteResponse } from "./types";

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

function clientApiUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return PUBLIC_API_OVERRIDE ? `${PUBLIC_API_OVERRIDE}${clean}` : clean;
}

export interface AdminLoginResult {
  token: string;
  email: string;
  expiresAt: number;
}

export async function adminLogin(email: string, password: string): Promise<AdminLoginResult> {
  const res = await fetch(clientApiUrl("/api/admin/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    let msg = "Invalid email or password.";
    try {
      const data = await res.json();
      if (data?.detail) msg = String(data.detail);
    } catch {
      // ignore parse error
    }
    throw new Error(msg);
  }
  return (await res.json()) as AdminLoginResult;
}

export async function fetchAdminMe(token: string): Promise<{ email: string; role: string }> {
  const res = await fetch(clientApiUrl("/api/admin/me"), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (!res.ok) throw new Error("Session expired");
  return res.json();
}

export async function fetchAdminQuotes(token: string): Promise<QuoteResponse[]> {
  const res = await fetch(clientApiUrl("/api/quotes"), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (!res.ok) throw new Error(`Failed to fetch quotes (${res.status})`);
  return res.json();
}

export async function updateAdminQuoteStatus(
  token: string,
  quoteId: number,
  status: "new" | "contacted" | "quoted" | "closed"
): Promise<QuoteResponse> {
  const res = await fetch(clientApiUrl(`/api/quotes/${quoteId}`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error(`Failed to update status (${res.status})`);
  return res.json();
}

export async function fetchClientCatalog(adminToken?: string): Promise<{ categories: Category[]; machines: Machine[] }> {
  const path = adminToken ? "/api/catalog?include_hidden=true" : "/api/catalog";
  const headers: HeadersInit = adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
  const res = await fetch(clientApiUrl(path), { headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch catalog (${res.status})`);
  const data = (await res.json()) as CatalogPayload;
  return { categories: data.categories, machines: data.machines };
}

export async function createAdminMachine(token: string, machine: Machine): Promise<Machine> {
  const res = await fetch(clientApiUrl("/api/machines"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(machine)
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.detail || `Failed to create machine (${res.status})`);
  }
  return res.json();
}

export async function updateAdminMachine(token: string, machine: Machine): Promise<Machine> {
  const res = await fetch(clientApiUrl(`/api/machines/${encodeURIComponent(machine.id)}`), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(machine)
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.detail || `Failed to update machine (${res.status})`);
  }
  return res.json();
}

export async function deleteAdminMachine(token: string, machineId: string): Promise<void> {
  const res = await fetch(clientApiUrl(`/api/machines/${encodeURIComponent(machineId)}`), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Failed to delete machine (${res.status})`);
}

export async function uploadAdminImage(token: string, file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(clientApiUrl("/api/upload?folder=machines"), {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.detail || `Upload failed (${res.status})`);
  }
  return res.json();
}

export async function setAdminMachineVisibility(
  token: string,
  machineId: string,
  isHidden: boolean
): Promise<Machine> {
  const res = await fetch(clientApiUrl(`/api/machines/${encodeURIComponent(machineId)}/visibility`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ isHidden })
  });
  if (!res.ok) throw new Error(`Failed to update visibility (${res.status})`);
  return res.json();
}

export async function setAdminMachineLatest(
  token: string,
  machineId: string,
  isLatest: boolean
): Promise<Machine> {
  const res = await fetch(clientApiUrl(`/api/machines/${encodeURIComponent(machineId)}/latest`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ isLatest })
  });
  if (!res.ok) throw new Error(`Failed to update latest spotlight (${res.status})`);
  return res.json();
}
