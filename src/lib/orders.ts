import { prisma } from "@/lib/db";

/**
 * Marks an order PAID, attaches one available stock item, marks DELIVERED,
 * and (in real systems) would send the email notification.
 *
 * Idempotent: calling twice on the same order doesn't double-deliver.
 */
export async function deliverOrder(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { deliveredItems: true }
  });
  if (!order) throw new Error("Order not found");

  if (order.status === "DELIVERED") return order;

  // Pick an unused stock item for this product
  const stock = await prisma.stockItem.findFirst({
    where: { productId: order.productId, used: false },
    orderBy: { createdAt: "asc" }
  });

  if (!stock) {
    // No stock to deliver: mark PAID but not DELIVERED so admin can intervene.
    return await prisma.order.update({
      where: { id: order.id },
      data: { status: "PAID", paidAt: new Date() },
      include: { deliveredItems: true }
    });
  }

  await prisma.$transaction([
    prisma.stockItem.update({
      where: { id: stock.id },
      data: { used: true, orderId: order.id }
    }),
    prisma.order.update({
      where: { id: order.id },
      data: { status: "DELIVERED", paidAt: new Date() }
    })
  ]);

  // TODO: send email notification with stock.content here.
  console.log(
    `[orders] Delivered order ${order.reference} -> ${order.customerEmail}`
  );

  return await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    include: { deliveredItems: true }
  });
}
