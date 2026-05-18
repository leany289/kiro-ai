import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPaymentStatus } from "@/lib/qris";
import { deliverOrder } from "@/lib/orders";

export async function GET(
  _req: NextRequest,
  { params }: { params: { ref: string } }
) {
  const order = await prisma.order.findUnique({
    where: { reference: params.ref },
    include: { product: true, deliveredItems: true }
  });
  if (!order) {
    return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
  }

  // Expire check
  if (order.status === "PENDING" && order.expiresAt < new Date()) {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "EXPIRED" }
    });
    return NextResponse.json({ ...mini(order), status: "EXPIRED" });
  }

  // Auto-check via QRIS provider when configured
  if (order.status === "PENDING") {
    const result = await checkPaymentStatus({
      uniqueAmount: order.uniqueAmount,
      reference: order.reference,
      createdAt: order.createdAt
    });
    if (result.paid) {
      const delivered = await deliverOrder(order.id);
      return NextResponse.json({
        ...mini(order),
        status: "DELIVERED",
        deliveredItems: delivered.deliveredItems.map((d) => ({
          content: d.content
        }))
      });
    }
  }

  return NextResponse.json({
    ...mini(order),
    deliveredItems: order.deliveredItems.map((d) => ({ content: d.content }))
  });
}

function mini(o: { status: string; uniqueAmount: number; expiresAt: Date }) {
  return {
    status: o.status,
    uniqueAmount: o.uniqueAmount,
    expiresAt: o.expiresAt
  };
}
