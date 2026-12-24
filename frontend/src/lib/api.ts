import fallbackData from "./catalogFallback.json";
import type { CatalogPayload, Category, Machine, QuoteCreatePayload, QuoteResponse } from "./types";

const PUBLIC_API_OVERRIDE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || "markdevice-images";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseApiError(res: Response, fallback: string): Promise<ApiError> {
  let message = `${fallback} (HTTP ${res.status})`;
  try {
    const data = await res.json();
    if (data?.detail) {
      message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
    }
  } catch {
    try {
      const text = await res.text();
      if (text && text.length < 220) message = `${fallback}: ${text}`;
    } catch {
      // ignore
    }
  }
  return new ApiError(res.status, message);
}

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

function normalizeCatalogPayload(payload: CatalogPayload): CatalogPayload {
  return {
    ...payload,
    categories: (payload.categories || []).map((c) => {
      const raw = c as unknown as Record<string, string>;
      return {
        id: raw.id || "",
        name: raw.name || "",
        shortName: raw.shortName || raw.short_name || raw.name || "",
        tagline: raw.tagline || "",
        image: raw.image || raw.image_url || ""
      };
    })
  };
}

/**
 * Server-side catalog fetch:
 * - Prefers `NEXT_PUBLIC_API_URL` (e.g., external Render FastAPI + PostgreSQL backend)
 * - Falls back to Vercel Services binding `MARKDEVICE_API_URL` if no external URL is configured
 */
export async function fetchCatalog(): Promise<{ data: CatalogPayload; source: "api" | "fallback" }> {
  const internalBase = PUBLIC_API_OVERRIDE || process.env.MARKDEVICE_API_URL;
  if (!internalBase) {
    return {
      data: normalizeCatalogPayload({
        catalogRef: "E202405",
        ...(fallbackData as Omit<CatalogPayload, "catalogRef">)
      }),
      source: "fallback"
    };
  }

  try {
    const normalized = internalBase.endsWith("/") ? internalBase : `${internalBase}/`;
    const url = new URL("api/catalog", normalized);
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(12000)
    });
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const payload = (await res.json()) as CatalogPayload;
    return { data: normalizeCatalogPayload(payload), source: "api" };
  } catch {
    return {
      data: normalizeCatalogPayload({
        catalogRef: "E202405",
        ...(fallbackData as Omit<CatalogPayload, "catalogRef">)
      }),
      source: "fallback"
    };
  }
}

function clientApiUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return PUBLIC_API_OVERRIDE ? `${PUBLIC_API_OVERRIDE}${clean}` : clean;
}

/**
 * Client-side quote submission:
 * - Targets `NEXT_PUBLIC_API_URL` when set (Render), else same-origin `/api/quotes`
 */
export async function submitQuote(payload: QuoteCreatePayload): Promise<QuoteResponse> {
  const res = await fetch(clientApiUrl("/api/quotes"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw await parseApiError(res, "Quote request failed");
  }
  return (await res.json()) as QuoteResponse;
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
    throw await parseApiError(res, "Invalid email or password");
  }
  return (await res.json()) as AdminLoginResult;
}

export async function fetchAdminMe(token: string): Promise<{ email: string; role: string }> {
  const res = await fetch(clientApiUrl("/api/admin/me"), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (!res.ok) throw await parseApiError(res, "Session expired");
  return res.json();
}

export async function fetchAdminQuotes(token: string): Promise<QuoteResponse[]> {
  const res = await fetch(clientApiUrl("/api/quotes"), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (!res.ok) throw await parseApiError(res, "Failed to fetch quotes");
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
  if (!res.ok) throw await parseApiError(res, "Failed to update quote status");
  return res.json();
}

export interface ClientCatalogResult {
  catalogRef: string;
  categories: Category[];
  machines: Machine[];
  workflow: CatalogPayload["workflow"];
  solutions: CatalogPayload["solutions"];
  optionalConfigs: CatalogPayload["optionalConfigs"];
  supportsVisibilityAndLatest: boolean;
}

export async function fetchClientCatalog(adminToken?: string): Promise<ClientCatalogResult> {
  const path = adminToken ? "/api/catalog?include_hidden=true" : "/api/catalog";
  const headers: HeadersInit = adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
  const res = await fetch(clientApiUrl(path), {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw await parseApiError(res, "Failed to fetch catalog");
  const data = normalizeCatalogPayload((await res.json()) as CatalogPayload);
  const sample = data.machines[0] as unknown as Record<string, unknown> | undefined;
  const supportsVisibilityAndLatest =
    !sample || ("isHidden" in sample && "isLatest" in sample);
  return {
    ...data,
    supportsVisibilityAndLatest
  };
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
    throw await parseApiError(res, "Failed to create machine");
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
    throw await parseApiError(res, "Failed to update machine");
  }
  return res.json();
}

export async function deleteAdminMachine(token: string, machineId: string): Promise<void> {
  const res = await fetch(clientApiUrl(`/api/machines/${encodeURIComponent(machineId)}`), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw await parseApiError(res, "Failed to delete machine");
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
    throw await parseApiError(res, "Upload failed");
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
  if (!res.ok) {
    throw await parseApiError(
      res,
      res.status === 404
        ? "Hide/Show endpoint not found on backend — redeploy markdevice-api on Render"
        : "Failed to update visibility"
    );
  }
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
  if (!res.ok) {
    throw await parseApiError(
      res,
      res.status === 404
        ? "Latest Hero endpoint not found on backend — redeploy markdevice-api on Render"
        : "Failed to update latest spotlight"
    );
  }
  return res.json();
}
