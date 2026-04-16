import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { eventType: { include: { user: true } } },
  });
  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ booking });
}

// Cancel
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const booking = await prisma.booking.update({
      where: { id: params.id },
      data: { status: "CANCELLED" },
    });
    return NextResponse.json({ booking });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
