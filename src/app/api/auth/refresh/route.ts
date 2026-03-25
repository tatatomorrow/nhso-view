import { NextRequest, NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/serverAuth";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get("refresh_token")?.value;
    if (!refreshToken) {
      return NextResponse.json({ message: "No refresh token" }, { status: 401 });
    }

    const res = await fetch(`${KONG_BASE_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
      const data = await res.text();
      return new NextResponse(data, {
        status: res.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const tokens = await res.json();
    const response = NextResponse.json({ ok: true });
    setAuthCookies(response, tokens);
    return response;
  } catch {
    return NextResponse.json(
      { message: "ไม่สามารถเชื่อมต่อกับ Auth Service เพื่อขอ Token ใหม่ได้" },
      { status: 502 }
    );
  }
}
