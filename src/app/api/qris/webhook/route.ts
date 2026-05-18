import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deliverOrder } from "@/lib/orders";

/**
 * Generic QRIS webhook endpoint.
 *
 * Configure your QRIS provider to POST to:
 *   {APP_URL}/api/qris/webhook
 *
 * Expected payload (you can adjust to match your provider):
 *   {
 *     "amount": 35013,
 *     "reference": "ORD-...",   // optional
 *     "secret": "...."          // QRIS_WEBHOOK_SECRET
 *   }
 *
 * Matching strategy:
 *   1. If `reference` is present, look up that order.
 *   2. Else, find the most-recent PENDING order whose `uniqueAmount` matches
 *      the incoming `amount`.
 */
export async function POST(req: NextRequest) {
  const expected = process.env.QRIS_WEBHOOK_SECRET || "";

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const headerSecret =
    req.headers.get("x-webhook-secret") ||
    req.headers.get("x-qris-secret") ||
    "";
  const bodySecret = (body.secret as string) || "";
  if (expected && expected !== headerSecret && expected !== bodySecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const reference = body.reference as string | undefined;
  const amount = parseInt(String(body.amount ?? body.nominal ?? 0), 10);

  let order = null;
  if (reference) {
    order = await prisma.order.findUnique({ where: { reference } });
  }
  if (!order && amount) {
    order = await prisma.order.findFirst({
      where: {
        status: "PENDING",
        uniqueAmount: amount,
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: "desc" }
    });
  }
  if (!order) {
    return NextResponse.json(
      { error: "Order not found", amount, reference },
      { status: 404 }
    );
  }

  const delivered = await deliverOrder(order.id);
  return NextResponse.json({
    ok: true,
    reference: order.reference,
    status: delivered.status
  });
}
