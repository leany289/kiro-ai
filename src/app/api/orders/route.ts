import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateRef } from "@/lib/utils";
import { buildDynamicQris, generateQrisImage, makeUniqueAmount } from "@/lib/qris";

const schema = z.object({
  productId: z.string().min(1),
  customerEmail: z.string().email(),
  customerName: z.string().optional()
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      include: {
        stockItems: { where: { used: false }, select: { id: true } }
      }
    });
    if (!product || !product.active) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }
    if (product.stockItems.length === 0) {
      return NextResponse.json({ error: "Stok habis" }, { status: 400 });
    }

    const reference = generateRef();
    const uniqueAmount = makeUniqueAmount(product.price);
    const qrisString = buildDynamicQris(
      process.env.QRIS_STATIC_CODE || "",
      uniqueAmount
    );
    const qrisImage = await generateQrisImage(qrisString);

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    const order = await prisma.order.create({
      data: {
        reference,
        productId: product.id,
        customerEmail: data.customerEmail,
        customerName: data.customerName,
        amount: product.price,
        uniqueAmount,
        qrisString,
        qrisImage,
        expiresAt
      }
    });

    return NextResponse.json({
      reference: order.reference,
      uniqueAmount,
      expiresAt: order.expiresAt
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Data tidak valid", details: err.errors },
        { status: 400 }
      );
    }
    console.error("create order error", err);
    return NextResponse.json({ error: "Gagal membuat order" }, { status: 500 });
  }
}
