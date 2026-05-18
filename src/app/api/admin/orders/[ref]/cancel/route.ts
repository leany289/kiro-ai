import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminFromCookie } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  { params }: { params: { ref: string } }
) {
  const admin = await getAdminFromCookie();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const order = await prisma.order.findUnique({ where: { reference: params.ref } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.order.update({
    where: { id: order.id },
    data: { status: "FAILED" }
  });
  return NextResponse.json({ ok: true });
}
