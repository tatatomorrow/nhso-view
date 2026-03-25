import { NextRequest, NextResponse } from "next/server";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    const res = await fetch(`${KONG_BASE_URL}/api/auth/roles`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });

    const data = await res.text();
    return new NextResponse(data, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return NextResponse.json(
      { message: "ไม่สามารถเชื่อมต่อกับ Auth Service ได้" },
      { status: 502 }
    );
  }
}
