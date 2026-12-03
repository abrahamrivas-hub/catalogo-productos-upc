export type User = {
  username: string;
  role: "admin" | "manager";
};

export type Session = { token: string; user: User };

export const TOKEN_KEY = "accessToken";

/** Lee el usuario y el rol del payload del JWT; devuelve null si el token no es legible o ya expiró. */
export function sessionFromToken(token: string): Session | null {
  try {
    const encoded = token.split(".")[1];
    if (!encoded) return null;
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (
      typeof payload !== "object" || payload === null ||
      !("username" in payload) || typeof payload.username !== "string" ||
      !("role" in payload) || (payload.role !== "admin" && payload.role !== "manager")
    ) return null;
    if ("exp" in payload && typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) return null;
    return { token, user: { username: payload.username, role: payload.role } };
  } catch {
    return null;
  }
}

export function getSession(): Session | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? sessionFromToken(token) : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  window.location.replace("/login");
}
