import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, CheckCircle2, Clock, Globe, Mail, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { prisma } from "@/lib/prisma";
import { formatDate, formatTime } from "@/lib/utils";
import { CancelButton } from "./cancel-button";

export const dynamic = "force-dynamic";

export default async function BookingConfirmation({
  params,
}: {
  params: { id: string };
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { eventType: { include: { user: true } } },
  });
  if (!booking) notFound();

  const isCancelled = booking.status === "CANCELLED";
  const isPast = booking.startTime.getTime() < Date.now();

  return (
    <div className="min-h-screen bg-muted/30 py-16 px-4">
      <div className="max-w-xl mx-auto">
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              {isCancelled ? (
                <Badge variant="secondary">Booking cancelled</Badge>
              ) : (
                <>
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                  <h1 className="text-xl font-semibold">Booking confirmed</h1>
                </>
              )}
            </div>

            {!isCancelled && (
              <p className="text-sm text-muted-foreground mb-6">
                We&apos;ve saved your spot. A calendar invitation would normally be
                emailed to <span className="font-medium">{booking.email}</span>.
              </p>
            )}

            <div
              className="h-1 w-10 rounded-full mb-4"
              style={{ background: booking.eventType.color }}
            />
            <h2 className="text-2xl font-semibold tracking-tight">
              {booking.eventType.title}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              with {booking.eventType.user.name}
            </p>

            <Separator className="my-6" />

            <dl className="space-y-3 text-sm">
              <Row icon={Calendar} label="Date">
                {formatDate(booking.startTime, booking.timezone)}
              </Row>
              <Row icon={Clock} label="Time">
                {formatTime(booking.startTime, booking.timezone)} –{" "}
                {formatTime(booking.endTime, booking.timezone)}
              </Row>
              <Row icon={Globe} label="Timezone">
                {booking.timezone}
              </Row>
              <Row icon={UserIcon} label="Attendee">
                {booking.name}
              </Row>
              <Row icon={Mail} label="Email">
                {booking.email}
              </Row>
              {booking.notes && (
                <div>
                  <dt className="text-muted-foreground mb-1">Notes</dt>
                  <dd className="whitespace-pre-wrap">{booking.notes}</dd>
                </div>
              )}
            </dl>

            <Separator className="my-6" />

            <div className="flex items-center justify-between gap-3">
              <Button variant="outline" asChild>
                <Link
                  href={`/${booking.eventType.user.username}/${booking.eventType.slug}`}
                >
                  Book another time
                </Link>
              </Button>
              {!isCancelled && !isPast && <CancelButton id={booking.id} />}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-muted-foreground mt-0.5" />
      <div>
        <dt className="text-muted-foreground text-xs">{label}</dt>
        <dd className="font-medium">{children}</dd>
      </div>
    </div>
  );
}
