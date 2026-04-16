import Link from "next/link";
import { Clock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/auth";
import { EventTypeRowActions } from "./row-actions";

export const dynamic = "force-dynamic";

export default async function EventTypesPage() {
  const user = await getDefaultUser();
  const eventTypes = await prisma.eventType.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { bookings: true } } },
  });

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Event Types</h1>
          <p className="text-muted-foreground mt-1">
            Create events to share as booking links.
          </p>
        </div>
        <Button asChild>
          <Link href="/event-types/new">
            <Plus className="h-4 w-4" />
            New event type
          </Link>
        </Button>
      </div>

      {eventTypes.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-sm text-muted-foreground">
              No event types yet. Create your first one to share a booking link.
            </p>
            <Button asChild className="mt-4">
              <Link href="/event-types/new">Create event type</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {eventTypes.map((et) => (
            <Card key={et.id}>
              <CardContent className="p-5 flex items-center gap-4">
                <div
                  className="h-10 w-1 rounded-full shrink-0"
                  style={{ background: et.color }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/event-types/${et.id}`}
                      className="font-semibold hover:underline"
                    >
                      {et.title}
                    </Link>
                    {!et.active && <Badge variant="secondary">Hidden</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground truncate mt-0.5">
                    /{et.slug}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {et.duration} min
                    </span>
                    <span>·</span>
                    <span>{et._count.bookings} bookings</span>
                  </div>
                </div>
                <EventTypeRowActions id={et.id} slug={et.slug} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
