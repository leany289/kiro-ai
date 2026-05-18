import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { signAdminToken, setAdminCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: "Email & password wajib" }, { status: 400 });
  }
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) {
    return NextResponse.json({ error: "Kredensial salah" }, { status: 401 });
  }
  const ok = await bcrypt.compare(password, admin.password);
  if (!ok) {
    return NextResponse.json({ error: "Kredensial salah" }, { status: 401 });
  }
  const token = await signAdminToken({
    sub: admin.id,
    email: admin.email,
    name: admin.name || undefined
  });
  await setAdminCookie(token);
  return NextResponse.json({ ok: true });
}
