import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminFromCookie } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  icon: z.string().optional()
});

export async function POST(req: NextRequest) {
  const admin = await getAdminFromCookie();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = schema.parse(await req.json());
    const c = await prisma.category.create({ data });
    return NextResponse.json(c);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
