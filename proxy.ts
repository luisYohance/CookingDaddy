import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth/server";

export async function proxy(request: NextRequest) {
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/recipes", "/create-recipe", "/settings"], // Specify the routes the middleware applies to
};
