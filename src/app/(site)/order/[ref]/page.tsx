import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import OrderClient from "./OrderClient";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params
}: {
  params: { ref: string };
}) {
  const order = await prisma.order.findUnique({
    where: { reference: params.ref },
    include: {
      product: { include: { category: true } },
      deliveredItems: true
    }
  });
  if (!order) return notFound();

  return (
    <OrderClient
      order={{
        reference: order.reference,
        status: order.status,
        amount: order.amount,
        uniqueAmount: order.uniqueAmount,
        qrisImage: order.qrisImage,
        qrisString: order.qrisString,
        expiresAt: order.expiresAt.toISOString(),
        createdAt: order.createdAt.toISOString(),
        customerEmail: order.customerEmail,
        product: {
          name: order.product.name,
          image: order.product.image,
          category: order.product.category.name
        },
        deliveredItems: order.deliveredItems.map((d) => ({ content: d.content }))
      }}
    />
  );
}
