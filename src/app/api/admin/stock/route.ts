import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminFromCookie } from "@/lib/auth";

const schema = z.object({
  productId: z.string().min(1),
  items: z.array(z.string().min(1)).min(1)
});

export async function POST(req: NextRequest) {
  const admin = await getAdminFromCookie();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = schema.parse(await req.json());
    const created = await prisma.stockItem.createMany({
      data: data.items.map((content) => ({
        productId: data.productId,
        content
      }))
    });
    return NextResponse.json({ created: created.count });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
