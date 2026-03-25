import { NextRequest, NextResponse } from "next/server";

// Routes ที่ไม่ต้อง login
const PUBLIC_PATHS = [
  "/signin",
  "/signup",
  "/request-account",
  "/change-password-first",
  "/unauthorized",
  "/public",
];

// Routes ที่ต้องการ ROLE_ADMIN เท่านั้น
const ADMIN_ONLY_PATHS = ["/admin"];

// Decode JWT payload ใน Edge runtime (ใช้ atob แทน Buffer)
function getTokenRoles(token: string): string[] {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return Array.isArray(payload.roles) ? (payload.roles as string[]) : [];
  } catch {
    return [];
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // อนุญาต public routes
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("access_token")?.value;
  const needsPasswordChange =
    request.cookies.get("needs_password_change")?.value;

  // ไม่มี token → redirect ไป signin ก่อน render ใดๆ
  if (!accessToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/signin";
    return NextResponse.redirect(url);
  }

  // ต้องเปลี่ยน password ครั้งแรก
  if (
    needsPasswordChange === "true" &&
    pathname !== "/change-password-first"
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/change-password-first";
    return NextResponse.redirect(url);
  }

  // ตรวจสอบ Role-based authorization
  if (ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p))) {
    const roles = getTokenRoles(accessToken);
    if (!roles.includes("ROLE_ADMIN")) {
      const url = request.nextUrl.clone();
      url.pathname = "/unauthorized";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // ตรวจทุก route ยกเว้น: static files, images, api routes
    "/((?!_next/static|_next/image|favicon.ico|images|api).*)",
  ],
};
