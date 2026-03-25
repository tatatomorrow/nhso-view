import { NextRequest, NextResponse } from "next/server";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

function isProduction() {
  return process.env.NODE_ENV === "production";
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "strict" as const,
    path: "/",
  };
}

export function setAuthCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string }
) {
  const opts = cookieOptions();
  response.cookies.set("access_token", tokens.accessToken, opts);
  response.cookies.set("refresh_token", tokens.refreshToken, opts);
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set("access_token", "", { maxAge: 0, path: "/" });
  response.cookies.set("refresh_token", "", { maxAge: 0, path: "/" });
  response.cookies.set("needs_password_change", "", { maxAge: 0, path: "/" });
}

// Decode JWT payload — uses Buffer (Node.js), safe for API routes
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(Buffer.from(base64, "base64").toString("utf-8"));
  } catch {
    return null;
  }
}

interface KongFetchResult {
  body: string;
  status: number;
  newTokens?: { accessToken: string; refreshToken: string };
}

/**
 * Makes an authenticated request to Kong.
 * Reads access_token from httpOnly cookie, auto-refreshes on 401.
 */
export async function kongFetch(
  request: NextRequest,
  url: string,
  options: RequestInit = {}
): Promise<KongFetchResult> {
  const accessToken = request.cookies.get("access_token")?.value;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;

  const res = await fetch(url, { ...options, headers });

  if (res.status !== 401) {
    return { body: await res.text(), status: res.status };
  }

  // 401 — try refresh
  const refreshToken = request.cookies.get("refresh_token")?.value;
  if (!refreshToken) {
    return { body: await res.text(), status: 401 };
  }

  const refreshRes = await fetch(`${KONG_BASE_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!refreshRes.ok) {
    return {
      body: JSON.stringify({ message: "Session หมดอายุ กรุณาเข้าสู่ระบบใหม่" }),
      status: 401,
    };
  }

  const newTokens = await refreshRes.json();
  headers["Authorization"] = `Bearer ${newTokens.accessToken}`;
  const retryRes = await fetch(url, { ...options, headers });

  return {
    body: await retryRes.text(),
    status: retryRes.status,
    newTokens: {
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
    },
  };
}

/** Build NextResponse from KongFetchResult, set new cookies if refresh occurred */
export function buildResponse(result: KongFetchResult): NextResponse {
  const response = new NextResponse(result.body, {
    status: result.status,
    headers: { "Content-Type": "application/json" },
  });
  if (result.newTokens) {
    setAuthCookies(response, result.newTokens);
  }
  return response;
}
