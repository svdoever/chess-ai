import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isOpenAIOAuthConfigured } from "@/lib/env";

const protectedPathPrefixes = ["/play", "/chat", "/api/chess", "/api/chat"];

export const proxy = auth((request) => {
  if (!isOpenAIOAuthConfigured()) {
    return NextResponse.next();
  }

  const isProtectedPath = protectedPathPrefixes.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix),
  );

  if (!isProtectedPath || request.auth?.user?.id) {
    return NextResponse.next();
  }

  const signInUrl = new URL("/api/auth/signin", request.url);
  return NextResponse.redirect(signInUrl);
});

export const config = {
  matcher: ["/play/:path*", "/chat/:path*", "/api/chess/:path*", "/api/chat/:path*"],
};
