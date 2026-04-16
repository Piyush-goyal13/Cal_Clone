import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeSlots } from "@/lib/slots";

// GET /api/slots?slug=15min&date=2026-04-20
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const date = searchParams.get("date");
  const id = searchParams.get("id");
  if (!date || (!slug && !id)) {
    return NextResponse.json({ error: "Missing slug/id or date" }, { status: 400 });
  }

  const eventType = id
    ? await prisma.eventType.findUnique({ where: { id } })
    : await prisma.eventType.findUnique({ where: { slug: slug! } });
  if (!eventType) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const slots = await computeSlots(eventType.id, date);
  return NextResponse.json({ slots });
}
