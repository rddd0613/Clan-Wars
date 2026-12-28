import { NextResponse, type NextRequest } from "next/server";
import { createDeviceToken, DEVICE_COOKIE, hashDeviceToken } from "@/lib/device";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const token = request.cookies.get(DEVICE_COOKIE)?.value;

  if (!hashDeviceToken(token)) {
    response.cookies.set(DEVICE_COOKIE, createDeviceToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 400 * 24 * 60 * 60,
    });
  }

  return response;
}

export const config = { matcher: "/" };
