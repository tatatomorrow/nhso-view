import { NextRequest, NextResponse } from "next/server";
import { kongFetch, buildResponse } from "@/lib/serverAuth";

const KONG_BASE_URL = process.env.KONG_BASE_URL || "http://127.0.0.1:8080";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const url = queryString
      ? `${KONG_BASE_URL}/api/nhso/getBillDetailByHcode?${queryString}`
      : `${KONG_BASE_URL}/api/nhso/getBillDetailByHcode`;

    const result = await kongFetch(request, url);
    return buildResponse(result);
  } catch {
    return NextResponse.json(
      { message: "ไม่สามารถเชื่อมต่อกับ Service ได้" },
      { status: 502 }
    );
  }
}
