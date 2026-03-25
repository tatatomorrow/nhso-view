import { NextRequest, NextResponse } from "next/server";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const accessToken = request.cookies.get("access_token")?.value;

    const res = await fetch(`${KONG_BASE_URL}/api/auth/change-password-first`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await res.text();
    const response = new NextResponse(data, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });

    // On success, clear the needs_password_change flag
    if (res.ok) {
      response.cookies.set("needs_password_change", "false", {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { message: "ไม่สามารถเชื่อมต่อกับ Auth Service ได้" },
      { status: 502 }
    );
  }
}
