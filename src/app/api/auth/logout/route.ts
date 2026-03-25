import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/lib/serverAuth";

export async function POST() {
  const response = NextResponse.json({ message: "Logged out" });
  clearAuthCookies(response);
  return response;
}
