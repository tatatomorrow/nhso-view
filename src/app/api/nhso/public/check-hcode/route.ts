import { NextRequest, NextResponse } from "next/server";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const hcode = searchParams.get("hcode");

    if (!hcode) {
      return NextResponse.json({ message: "กรุณาระบุรหัสสถานพยาบาล" }, { status: 400 });
    }

    const res = await fetch(
      `${KONG_BASE_URL}/api/nhso/public/check-hcode?hcode=${encodeURIComponent(hcode)}`
    );

    const data = await res.text();
    return new NextResponse(data, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return NextResponse.json(
      { message: "ไม่สามารถเชื่อมต่อกับ Service ได้" },
      { status: 502 }
    );
  }
}
