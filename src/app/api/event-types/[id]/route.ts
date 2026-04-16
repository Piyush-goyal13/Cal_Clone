import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().max(500).optional().nullable(),
  slug: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  duration: z.number().int().min(5).max(480).optional(),
  bufferTime: z.number().int().min(0).max(120).optional(),
  color: z.string().optional(),
  active: z.boolean().optional(),
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const eventType = await prisma.eventType.findUnique({
    where: { id: params.id },
  });
  if (!eventType) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ eventType });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.slug) {
    const dup = await prisma.eventType.findFirst({
      where: { slug: parsed.data.slug, NOT: { id: params.id } },
    });
    if (dup) {
      return NextResponse.json(
        { error: "That URL slug is already taken." },
        { status: 409 },
      );
    }
  }

  try {
    const eventType = await prisma.eventType.update({
      where: { id: params.id },
      data: parsed.data,
    });
    return NextResponse.json({ eventType });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.eventType.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
