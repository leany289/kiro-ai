import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-secret-change-me"
);
const COOKIE_NAME = "admin_session";
const ALG = "HS256";

export type AdminPayload = {
  sub: string;
  email: string;
  name?: string;
};

export async function signAdminToken(payload: AdminPayload) {
  return await new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyAdminToken(token: string): Promise<AdminPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as AdminPayload;
  } catch {
    return null;
  }
}

export async function setAdminCookie(token: string) {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearAdminCookie() {
  cookies().delete(COOKIE_NAME);
}

export async function getAdminFromCookie(): Promise<AdminPayload | null> {
  const c = cookies().get(COOKIE_NAME)?.value;
  if (!c) return null;
  return verifyAdminToken(c);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
