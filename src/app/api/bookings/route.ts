import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  eventTypeSlug: z.string().min(1),
  name: z.string().min(1).max(120),
  email: z.string().email(),
  notes: z.string().max(1000).optional(),
  startTime: z.string().datetime(),
  timezone: z.string().min(1).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter") ?? "upcoming"; // upcoming | past | all | cancelled

  const now = new Date();
  const where: Record<string, unknown> =
    filter === "upcoming"
      ? { startTime: { gte: now }, status: "CONFIRMED" }
      : filter === "past"
        ? { startTime: { lt: now }, status: "CONFIRMED" }
        : filter === "cancelled"
          ? { status: "CANCELLED" }
          : {};

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: { startTime: filter === "past" ? "desc" : "asc" },
    include: { eventType: true },
  });
  return NextResponse.json({ bookings });
}

export async function POST(req: Request) {
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const eventType = await prisma.eventType.findUnique({
    where: { slug: parsed.data.eventTypeSlug },
  });
  if (!eventType || !eventType.active) {
    return NextResponse.json(
      { error: "Event type not found or inactive." },
      { status: 404 },
    );
  }

  const startTime = new Date(parsed.data.startTime);
  const endTime = new Date(startTime.getTime() + eventType.duration * 60_000);

  // Reject bookings in the past.
  if (startTime.getTime() < Date.now()) {
    return NextResponse.json(
      { error: "That time slot is in the past." },
      { status: 400 },
    );
  }

  // Prevent double-booking the same slot (any overlap).
  const conflict = await prisma.booking.findFirst({
    where: {
      eventTypeId: eventType.id,
      status: "CONFIRMED",
      startTime: { lt: endTime },
      endTime: { gt: startTime },
    },
  });
  if (conflict) {
    return NextResponse.json(
      { error: "That time slot was just booked. Please pick another." },
      { status: 409 },
    );
  }

  const booking = await prisma.booking.create({
    data: {
      eventTypeId: eventType.id,
      name: parsed.data.name,
      email: parsed.data.email,
      notes: parsed.data.notes,
      startTime,
      endTime,
      timezone: parsed.data.timezone ?? "UTC",
    },
  });
  return NextResponse.json({ booking }, { status: 201 });
}
