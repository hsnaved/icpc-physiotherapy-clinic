/**
 * Generic browser-side API utilities for the future FastAPI integration.
 * No endpoint paths or response shapes are defined until the OpenAPI contract is supplied.
 */
export function getAdminApiBaseUrl(): string | null {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
  return baseUrl || null;
}

export function buildAdminApiUrl(path: string): string {
  const baseUrl = getAdminApiBaseUrl();
  if (!baseUrl) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  return new URL(path.replace(/^\/+/, ""), `${baseUrl}/`).toString();
}

export function createAdminApiHeaders(jwt: string, init?: HeadersInit): Headers {
  const headers = new Headers(init);
  headers.set("Accept", "application/json");
  if (jwt.trim()) {
    headers.set("Authorization", `Bearer ${jwt.trim()}`);
  }
  return headers;
}

export async function requestAdminApi(
  path: string,
  jwt: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = createAdminApiHeaders(jwt, init.headers);
  const response = await fetch(buildAdminApiUrl(path), { ...init, headers });
  if (!response.ok) {
    throw new Error(`Admin API request failed with status ${response.status}.`);
  }
  return response;
}