import { NextRequest, NextResponse } from "next/server";
import { setAuthCookies, decodeJwtPayload } from "@/lib/serverAuth";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const res = await fetch(`${KONG_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.text();
      return new NextResponse(data, {
        status: res.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const tokens = await res.json();
    // tokens: { accessToken, refreshToken, tokenType, needsPasswordChange }

    const payload = decodeJwtPayload(tokens.accessToken);
    const needsPasswordChange = tokens.needsPasswordChange ?? false;

    // Return only non-sensitive user info — tokens go into httpOnly cookies
    const response = NextResponse.json({
      username: body.username,
      roles: (payload?.roles as string[]) || [],
      hname: (payload?.hname as string) || "",
      needsPasswordChange,
    });

    setAuthCookies(response, tokens);

    // needs_password_change is not sensitive — plain cookie so JS can read it
    response.cookies.set("needs_password_change", String(needsPasswordChange), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "ไม่สามารถเชื่อมต่อกับ Auth Service ได้" },
      { status: 502 }
    );
  }
}
