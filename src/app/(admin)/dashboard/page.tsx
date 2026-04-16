import Link from "next/link";
import { ArrowRight, Calendar, Clock, LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/auth";
import { formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await getDefaultUser();
  const [eventTypes, upcoming, totalBookings] = await Promise.all([
    prisma.eventType.count({ where: { userId: user.id } }),
    prisma.booking.findMany({
      where: {
        eventType: { userId: user.id },
        status: "CONFIRMED",
        startTime: { gte: new Date() },
      },
      orderBy: { startTime: "asc" },
      take: 3,
      include: { eventType: true },
    }),
    prisma.booking.count({
      where: { eventType: { userId: user.id }, status: "CONFIRMED" },
    }),
  ]);

  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here&apos;s what&apos;s coming up on your schedule.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <StatCard icon={LinkIcon} label="Event types" value={eventTypes} />
        <StatCard icon={Calendar} label="Total bookings" value={totalBookings} />
        <StatCard icon={Clock} label="Upcoming" value={upcoming.length} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Upcoming bookings</CardTitle>
            <CardDescription>The next few events on your calendar.</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/bookings">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No upcoming bookings yet. Share a booking link to get started.
            </p>
          ) : (
            <ul className="divide-y">
              {upcoming.map((b) => (
                <li key={b.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{b.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {b.eventType.title} · {b.email}
                    </p>
                  </div>
                  <div className="text-right text-sm shrink-0">
                    <p className="font-medium">
                      {formatDate(b.startTime, b.timezone)}
                    </p>
                    <p className="text-muted-foreground">
                      {formatTime(b.startTime, b.timezone)} –{" "}
                      {formatTime(b.endTime, b.timezone)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-muted grid place-items-center">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
