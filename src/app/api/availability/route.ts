import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/auth";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const putSchema = z.object({
  timezone: z.string().min(1),
  rules: z
    .array(
      z.object({
        dayOfWeek: z.number().int().min(0).max(6),
        startTime: z.string().regex(timeRegex),
        endTime: z.string().regex(timeRegex),
      }),
    )
    .max(21),
});

export async function GET() {
  const user = await getDefaultUser();
  const schedule = await prisma.schedule.findFirst({
    where: { userId: user.id, isDefault: true },
    include: { availability: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] } },
  });
  if (!schedule) {
    return NextResponse.json({
      schedule: null,
      availability: [],
      timezone: user.timezone,
    });
  }
  return NextResponse.json({
    schedule: { id: schedule.id, name: schedule.name, timezone: schedule.timezone },
    availability: schedule.availability,
    timezone: schedule.timezone,
  });
}

export async function PUT(req: Request) {
  const user = await getDefaultUser();
  const parsed = putSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // Reject any rule where start >= end.
  for (const r of parsed.data.rules) {
    if (r.startTime >= r.endTime) {
      return NextResponse.json(
        { error: "Each availability window's start must be before its end." },
        { status: 400 },
      );
    }
  }

  let schedule = await prisma.schedule.findFirst({
    where: { userId: user.id, isDefault: true },
  });
  schedule = schedule
    ? await prisma.schedule.update({
        where: { id: schedule.id },
        data: { timezone: parsed.data.timezone },
      })
    : await prisma.schedule.create({
        data: {
          userId: user.id,
          name: "Working Hours",
          timezone: parsed.data.timezone,
          isDefault: true,
        },
      });

  await prisma.availability.deleteMany({ where: { scheduleId: schedule.id } });
  if (parsed.data.rules.length) {
    await prisma.availability.createMany({
      data: parsed.data.rules.map((r) => ({ ...r, scheduleId: schedule!.id })),
    });
  }

  return NextResponse.json({ ok: true });
}
