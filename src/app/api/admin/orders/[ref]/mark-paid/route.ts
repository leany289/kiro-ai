import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminFromCookie } from "@/lib/auth";
import { deliverOrder } from "@/lib/orders";

export async function POST(
  _req: NextRequest,
  { params }: { params: { ref: string } }
) {
  const admin = await getAdminFromCookie();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const order = await prisma.order.findUnique({ where: { reference: params.ref } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const delivered = await deliverOrder(order.id);
  return NextResponse.json({ ok: true, status: delivered.status });
}
