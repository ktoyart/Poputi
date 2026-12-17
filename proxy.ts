import { NextResponse, type NextRequest } from "next/server";

// Root layouts don't receive searchParams. Set the document language before SSR.
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(
    "x-poputi-lang",
    request.nextUrl.searchParams.get("lang") === "en" ? "en" : "ru",
  );
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/", "/plan", "/bookings", "/privacy", "/trip/:path*"],
};
