import { getSession, logout, sessionFromToken, type Session } from "./session";

export type Product = {
  id: number;
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
};

export class ApiError extends Error {
  constructor(public readonly statusCode: number, public readonly messages: string[]) {
    super(messages.join(" "));
    this.name = "ApiError";
  }
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

async function request<T>(path: string, options: RequestInit = {}, authenticated = true): Promise<T> {
  const headers = new Headers(options.headers);
  if (authenticated) {
    const session = getSession();
    if (session) headers.set("Authorization", `Bearer ${session.token}`);
  }
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, { ...options, headers, cache: "no-store" });
  } catch {
    throw new ApiError(0, ["No se pudo conectar con el servidor. Inténtalo de nuevo."]);
  }
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    let messages = ["No se pudo completar la solicitud."];
    if (typeof body === "object" && body !== null && "message" in body && Array.isArray(body.message)) {
      const texts = body.message.filter((message): message is string => typeof message === "string");
      if (texts.length) messages = texts;
    }
    if (response.status === 403) messages = ["No tienes permiso para esta acción."];
    if (response.status === 401) {
      messages = [authenticated ? "La sesión ha terminado. Inicia sesión de nuevo." : "Usuario o contraseña incorrectos."];
      if (authenticated) logout();
    }
    throw new ApiError(response.status, messages);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function login(username: string, password: string): Promise<Session> {
  const query = new URLSearchParams({ username, password });
  const { accessToken } = await request<{ accessToken: string }>(`/auth/login?${query}`, {}, false);
  const session = sessionFromToken(accessToken);
  if (!session) throw new ApiError(0, ["El servidor devolvió un token inválido."]);
  return session;
}

export function getProducts(): Promise<Product[]> {
  return request<Product[]>("/products");
}

export function getProduct(id: string): Promise<Product> {
  return request<Product>(`/products/${encodeURIComponent(id)}`);
}

export function deleteProduct(id: number): Promise<void> {
  return request<void>(`/products/${id}`, { method: "DELETE" });
}
