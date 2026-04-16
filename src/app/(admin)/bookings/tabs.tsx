"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Ban, Calendar, Clock, Mail, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate, formatTime } from "@/lib/utils";

type Booking = {
  id: string;
  name: string;
  email: string;
  notes: string | null;
  startTime: string;
  endTime: string;
  timezone: string;
  status: "CONFIRMED" | "CANCELLED";
  eventType: { id: string; title: string; color: string };
};

export function BookingsTabs(props: {
  upcoming: Booking[];
  past: Booking[];
  cancelled: Booking[];
}) {
  return (
    <Tabs defaultValue="upcoming">
      <TabsList>
        <TabsTrigger value="upcoming">
          Upcoming {props.upcoming.length > 0 && `(${props.upcoming.length})`}
        </TabsTrigger>
        <TabsTrigger value="past">Past</TabsTrigger>
        <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
      </TabsList>
      <TabsContent value="upcoming" className="mt-4">
        <BookingList bookings={props.upcoming} canCancel />
      </TabsContent>
      <TabsContent value="past" className="mt-4">
        <BookingList bookings={props.past} />
      </TabsContent>
      <TabsContent value="cancelled" className="mt-4">
        <BookingList bookings={props.cancelled} />
      </TabsContent>
    </Tabs>
  );
}

function BookingList({
  bookings,
  canCancel,
}: {
  bookings: Booking[];
  canCancel?: boolean;
}) {
  if (bookings.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <p className="text-sm text-muted-foreground">No bookings to show.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((b) => (
        <BookingRow key={b.id} booking={b} canCancel={canCancel} />
      ))}
    </div>
  );
}

function BookingRow({ booking, canCancel }: { booking: Booking; canCancel?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const cancel = async () => {
    setCancelling(true);
    const res = await fetch(`/api/bookings/${booking.id}`, { method: "DELETE" });
    setCancelling(false);
    if (!res.ok) {
      toast.error("Could not cancel booking");
      return;
    }
    toast.success("Booking cancelled");
    setOpen(false);
    router.refresh();
  };

  return (
    <Card>
      <CardContent className="p-5 flex items-start gap-4">
        <div
          className="h-10 w-1 rounded-full shrink-0 mt-1"
          style={{ background: booking.eventType.color }}
        />
        <div className="flex-1 min-w-0 grid md:grid-cols-[1fr,auto] gap-4 items-start">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold">{booking.eventType.title}</p>
              {booking.status === "CANCELLED" && (
                <Badge variant="secondary">Cancelled</Badge>
              )}
            </div>
            <div className="mt-2 grid gap-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <UserIcon className="h-3.5 w-3.5" /> {booking.name}
              </span>
              <span className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" /> {booking.email}
              </span>
              {booking.notes && (
                <p className="text-sm text-foreground mt-1 whitespace-pre-wrap">
                  {booking.notes}
                </p>
              )}
            </div>
          </div>

          <div className="text-sm shrink-0">
            <p className="font-medium flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(booking.startTime, booking.timezone)}
            </p>
            <p className="text-muted-foreground flex items-center gap-2 mt-1">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(booking.startTime, booking.timezone)} –{" "}
              {formatTime(booking.endTime, booking.timezone)}
            </p>
            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setOpen(true)}
              >
                <Ban className="h-3.5 w-3.5" /> Cancel
              </Button>
            )}
          </div>
        </div>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this booking?</DialogTitle>
            <DialogDescription>
              The booker will no longer be able to attend. You can&apos;t undo this.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Keep booking
            </Button>
            <Button variant="destructive" onClick={cancel} disabled={cancelling}>
              {cancelling ? "Cancelling..." : "Cancel booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
