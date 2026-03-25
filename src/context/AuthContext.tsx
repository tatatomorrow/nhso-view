"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";

interface AuthUser {
  username: string;
  roles: string[];
  hname: string;
  needsPasswordChange: boolean;
}

export interface AccessAccountRequest {
  fullName: string;
  email: string;
  hcode: string;
  hospitalName: string;
  phoneNumber: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  username: string | null;
  hname: string | null;
  roles: string[];
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  requestAccount: (data: AccessAccountRequest) => Promise<void>;
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<Response>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_API_URL = "/api/auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Check auth status on mount by calling /api/auth/me (reads httpOnly cookie server-side)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${AUTH_API_URL}/me`);
        if (res.ok) {
          const data: AuthUser = await res.json();
          setUser(data);
        }
        // 401 = no valid session → user stays null, will redirect to signin
      } catch {
        // Network error — keep user null
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  // Redirect logic
  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        if (
          !pathname.startsWith("/signin") &&
          !pathname.startsWith("/signup") &&
          !pathname.startsWith("/request-account") &&
          !pathname.startsWith("/unauthorized") &&
          !pathname.startsWith("/public")
        ) {
          router.replace("/signin");
        }
      } else if (user.needsPasswordChange && pathname !== "/change-password-first") {
        router.replace("/change-password-first");
      }
    }
  }, [isLoading, user, pathname, router]);

  const login = useCallback(
    async (usernameInput: string, password: string) => {
      const res = await fetch(`${AUTH_API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput, password }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        let message = "เข้าสู่ระบบไม่สำเร็จ";
        try {
          const errorJson = JSON.parse(errorText);
          message = errorJson.message || errorJson.error || message;
        } catch {
          // use default message
        }
        throw new Error(message);
      }

      const data: AuthUser = await res.json();
      setUser(data);
      router.push("/nhso/master");
    },
    [router]
  );

  const logout = useCallback(async () => {
    await fetch(`${AUTH_API_URL}/logout`, { method: "POST" });
    setUser(null);
    router.push("/signin");
  }, [router]);

  const requestAccount = useCallback(async (data: AccessAccountRequest) => {
    const res = await fetch(`${AUTH_API_URL}/request-account`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorText = await res.text();
      let message = "ไม่สามารถส่งคำร้องขอได้";
      try {
        const errorJson = JSON.parse(errorText);
        let firstErrorMessage = errorJson.message || errorJson.error;
        if (typeof firstErrorMessage === "object" && firstErrorMessage !== null) {
          const values = Object.values(firstErrorMessage);
          firstErrorMessage = values.length > 0 ? values[0] : null;
        }
        message = firstErrorMessage || message;
      } catch {
        // use default message
      }
      throw new Error(message as string);
    }
  }, []);

  /**
   * fetchWithAuth — cookies are sent automatically by the browser.
   * Handles 401 by clearing user state and redirecting to signin.
   */
  const fetchWithAuth = useCallback(
    async (url: string, options: RequestInit = {}): Promise<Response> => {
      const res = await fetch(url, options);
      if (res.status === 401) {
        // Server already tried to refresh — still 401 means session is dead
        setUser(null);
        router.replace("/signin");
      }
      return res;
    },
    [router]
  );

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!user,
        user,
        username: user?.username ?? null,
        hname: user?.hname ?? null,
        roles: user?.roles ?? [],
        login,
        logout,
        requestAccount,
        fetchWithAuth,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
