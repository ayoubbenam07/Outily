import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Forward UTM presence header for SSR ad-focus awareness if needed
  const utmSource = request.nextUrl.searchParams.get("utm_source");
  if (utmSource) {
    response.headers.set("x-outily-utm-source", utmSource);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/v1).*)"],
};
