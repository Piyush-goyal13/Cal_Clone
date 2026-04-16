import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/auth";

const createSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(500).optional().nullable(),
  slug: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, or dashes"),
  duration: z.number().int().min(5).max(480),
  bufferTime: z.number().int().min(0).max(120).optional(),
  color: z.string().optional(),
});

export async function GET() {
  const user = await getDefaultUser();
  const eventTypes = await prisma.eventType.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { bookings: true } } },
  });
  return NextResponse.json({ eventTypes });
}

export async function POST(req: Request) {
  const user = await getDefaultUser();
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const existing = await prisma.eventType.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (existing) {
    return NextResponse.json(
      { error: "That URL slug is already taken." },
      { status: 409 },
    );
  }

  const eventType = await prisma.eventType.create({
    data: { ...parsed.data, userId: user.id },
  });
  return NextResponse.json({ eventType }, { status: 201 });
}
