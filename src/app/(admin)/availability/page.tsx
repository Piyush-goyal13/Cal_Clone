import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/auth";
import { AvailabilityEditor } from "./editor";

export const dynamic = "force-dynamic";

export default async function AvailabilityPage() {
  const user = await getDefaultUser();
  const schedule = await prisma.schedule.findFirst({
    where: { userId: user.id, isDefault: true },
    include: { availability: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] } },
  });

  const initial = {
    timezone: schedule?.timezone ?? user.timezone,
    rules: (schedule?.availability ?? []).map((a) => ({
      dayOfWeek: a.dayOfWeek,
      startTime: a.startTime,
      endTime: a.endTime,
    })),
  };

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Availability</h1>
        <p className="text-muted-foreground mt-1">
          Set when you&apos;re available to take bookings.
        </p>
      </div>
      <AvailabilityEditor initial={initial} />
    </div>
  );
}
