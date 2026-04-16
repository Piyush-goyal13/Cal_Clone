import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventTypeForm } from "../event-type-form";

export const dynamic = "force-dynamic";

export default async function EditEventType({
  params,
}: {
  params: { id: string };
}) {
  const eventType = await prisma.eventType.findUnique({
    where: { id: params.id },
  });
  if (!eventType) notFound();

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Edit event type</h1>
        <p className="text-muted-foreground mt-1">
          Changes apply to every future booking.
        </p>
      </div>
      <EventTypeForm
        initial={{
          id: eventType.id,
          title: eventType.title,
          description: eventType.description ?? "",
          slug: eventType.slug,
          duration: eventType.duration,
          bufferTime: eventType.bufferTime,
          color: eventType.color,
          active: eventType.active,
        }}
      />
    </div>
  );
}
