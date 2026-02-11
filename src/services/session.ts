export const session = {
  setUserId(id: number) {
    localStorage.setItem("userId", String(id));
  },
  getUserId(): number | null {
    const v = localStorage.getItem("userId");
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  },
  clearUserId() {
    localStorage.removeItem("userId");
  },

  setToken(token: string) {
    localStorage.setItem("token", token);
  },
  getToken(): string | null {
    return localStorage.getItem("token");
  },
  clearToken() {
    localStorage.removeItem("token");
  },

  setAdmin(isAdmin: boolean) {
    localStorage.setItem("isAdmin", isAdmin ? "true" : "false");
  },
  isAdmin(): boolean {
    return localStorage.getItem("isAdmin") === "true";
  },

  setAdminUsername(u: string) {
    localStorage.setItem("adminUsername", u);
  },
  getAdminUsername(): string {
    return localStorage.getItem("adminUsername") || "admin";
  },

  logout() {
    localStorage.removeItem("isAdmin");
    localStorage.removeItem("adminUsername");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
  },
};
