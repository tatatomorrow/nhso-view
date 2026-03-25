import { NextRequest, NextResponse } from "next/server";
import { decodeJwtPayload, setAuthCookies } from "@/lib/serverAuth";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get("access_token")?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let payload = decodeJwtPayload(accessToken);
  if (!payload) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const isExpired = !payload.exp || (payload.exp as number) * 1000 < Date.now();

  if (isExpired) {
    const refreshToken = request.cookies.get("refresh_token")?.value;
    if (!refreshToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    try {
      const refreshRes = await fetch(`${KONG_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!refreshRes.ok) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }
      const newTokens = await refreshRes.json();
      payload = decodeJwtPayload(newTokens.accessToken) ?? payload;

      const response = NextResponse.json({
        username: (payload.sub || payload.username) as string,
        roles: (payload.roles as string[]) || [],
        hname: (payload.hname as string) || "",
        needsPasswordChange:
          request.cookies.get("needs_password_change")?.value === "true",
      });
      setAuthCookies(response, newTokens);
      return response;
    } catch {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.json({
    username: (payload.sub || payload.username) as string,
    roles: (payload.roles as string[]) || [],
    hname: (payload.hname as string) || "",
    needsPasswordChange:
      request.cookies.get("needs_password_change")?.value === "true",
  });
}
