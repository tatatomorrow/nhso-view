import { NextResponse } from "next/server";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function GET() {
  try {
    const res = await fetch(`${KONG_BASE_URL}/api/nhso/public/hospital`, {
      headers: { "Content-Type": "application/json" },
      // Next.js cache: revalidate ทุก 24 ชั่วโมง (server-side cache เพิ่มอีกชั้น)
      next: { revalidate: 86400 },
    });

    const data = await res.text();
    return new NextResponse(data, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return NextResponse.json(
      { message: "ไม่สามารถเชื่อมต่อกับ Server ได้" },
      { status: 502 }
    );
  }
}
