import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/auth";
import { BookingsTabs } from "./tabs";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const user = await getDefaultUser();
  const now = new Date();
  const [upcoming, past, cancelled] = await Promise.all([
    prisma.booking.findMany({
      where: {
        eventType: { userId: user.id },
        status: "CONFIRMED",
        startTime: { gte: now },
      },
      orderBy: { startTime: "asc" },
      include: { eventType: true },
    }),
    prisma.booking.findMany({
      where: {
        eventType: { userId: user.id },
        status: "CONFIRMED",
        startTime: { lt: now },
      },
      orderBy: { startTime: "desc" },
      include: { eventType: true },
    }),
    prisma.booking.findMany({
      where: {
        eventType: { userId: user.id },
        status: "CANCELLED",
      },
      orderBy: { startTime: "desc" },
      include: { eventType: true },
    }),
  ]);

  const serialize = (b: (typeof upcoming)[number]) => ({
    id: b.id,
    name: b.name,
    email: b.email,
    notes: b.notes,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    timezone: b.timezone,
    status: b.status,
    eventType: { id: b.eventType.id, title: b.eventType.title, color: b.eventType.color },
  });

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Bookings</h1>
        <p className="text-muted-foreground mt-1">
          See everything on your calendar and manage cancellations.
        </p>
      </div>
      <BookingsTabs
        upcoming={upcoming.map(serialize)}
        past={past.map(serialize)}
        cancelled={cancelled.map(serialize)}
      />
    </div>
  );
}
