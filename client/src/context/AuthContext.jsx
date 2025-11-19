import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthCtx = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
      } catch {}
      setReady(true);
    })();
  }, []);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data.user);
  }
  async function register(form) {
    const { data } = await api.post("/auth/register", form);
    setUser(data.user);
  }
  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.error(e);
    } finally {
      setUser(null);
    }
  }
  async function refreshMe() {
    const { data } = await api.get("/auth/me");
    setUser(data.user);
  }

  return (
    <AuthCtx.Provider
      value={{ user, ready, login, register, logout, refreshMe, setUser }}
    >
      {children}
    </AuthCtx.Provider>
  );
}
export const useAuth = () => useContext(AuthCtx);
