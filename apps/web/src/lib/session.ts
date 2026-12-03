export type User = {
  username: string;
  role: "admin" | "manager";
};

export type Session = { token: string; user: User };

export function getSession(): Session | null {
  try {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (!token || !storedUser) return null;
    const user: unknown = JSON.parse(storedUser);
    if (
      typeof user !== "object" || user === null ||
      !("username" in user) || typeof user.username !== "string" ||
      !("role" in user) || (user.role !== "admin" && user.role !== "manager")
    ) return null;
    return { token, user: { username: user.username, role: user.role } };
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  localStorage.setItem("token", session.token);
  localStorage.setItem("user", JSON.stringify(session.user));
}

export function logout(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.replace("/login");
}
