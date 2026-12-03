import { getCookieCache } from "better-auth/cookies";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const proxy = async (request: NextRequest) => {
  const session = await getCookieCache(request);
  const hasSession = Boolean(session);
  // THIS IS NOT SECURE! it simply checks for whether there is a cookie
  // CURRENTLY ONLY MATCHING THE the (auth) ROUTES. I.E. login, signup
  if (hasSession) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
};

export const config = {
  matcher: ["/signin", "/signup"], // Specify the routes the middleware applies to
};
