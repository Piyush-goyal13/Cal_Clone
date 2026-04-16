import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingFlow } from "./booking-flow";

export const dynamic = "force-dynamic";

export default async function PublicBookingPage({
  params,
}: {
  params: { username: string; slug: string };
}) {
  const user = await prisma.user.findUnique({ where: { username: params.username } });
  if (!user) notFound();

  const eventType = await prisma.eventType.findFirst({
    where: { slug: params.slug, userId: user.id, active: true },
  });
  if (!eventType) notFound();

  const schedule = await prisma.schedule.findFirst({
    where: { userId: user.id, isDefault: true },
  });

  return (
    <BookingFlow
      eventType={{
        id: eventType.id,
        title: eventType.title,
        description: eventType.description,
        slug: eventType.slug,
        duration: eventType.duration,
        color: eventType.color,
      }}
      host={{ name: user.name, username: user.username }}
      scheduleTimezone={schedule?.timezone ?? user.timezone}
    />
  );
}
