"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Globe } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatDate, formatTime } from "@/lib/utils";

type EventType = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  duration: number;
  color: string;
};

type Host = { name: string; username: string };

export function BookingFlow({
  eventType,
  host,
  scheduleTimezone,
}: {
  eventType: EventType;
  host: Host;
  scheduleTimezone: string;
}) {
  const router = useRouter();
  const [viewerTZ, setViewerTZ] = useState(scheduleTimezone);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", notes: "" });

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setViewerTZ(tz);
    } catch {}
  }, []);

  useEffect(() => {
    if (!selectedDate) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    fetch(`/api/slots?slug=${eventType.slug}&date=${selectedDate}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate, eventType.slug]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setSubmitting(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        eventTypeSlug: eventType.slug,
        name: form.name,
        email: form.email,
        notes: form.notes,
        startTime: selectedSlot,
        timezone: viewerTZ,
      }),
    });
    setSubmitting(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(typeof data.error === "string" ? data.error : "Could not book.");
      return;
    }
    router.push(`/booking/${data.booking.id}`);
  };

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="rounded-2xl border bg-background shadow-sm overflow-hidden grid md:grid-cols-[320px,1fr]">
          {/* Event info */}
          <div className="p-8 border-b md:border-b-0 md:border-r">
            <div
              className="h-1 w-10 rounded-full mb-6"
              style={{ background: eventType.color }}
            />
            <p className="text-sm text-muted-foreground">{host.name}</p>
            <h1 className="text-2xl font-semibold tracking-tight mt-1">
              {eventType.title}
            </h1>
            {eventType.description && (
              <p className="text-sm text-muted-foreground mt-3">
                {eventType.description}
              </p>
            )}
            <div className="mt-6 space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4" /> {eventType.duration} minutes
              </p>
              <p className="flex items-center gap-2">
                <Globe className="h-4 w-4" /> {viewerTZ}
              </p>
            </div>
          </div>

          {/* Calendar + slots or Form */}
          <div className="p-8">
            {!selectedSlot ? (
              <div className="grid md:grid-cols-[1fr,260px] gap-8">
                <CalendarGrid
                  month={month}
                  setMonth={setMonth}
                  selected={selectedDate}
                  onSelect={(iso) => {
                    setSelectedDate(iso);
                    setSelectedSlot(null);
                  }}
                />
                <SlotColumn
                  date={selectedDate}
                  slots={slots}
                  loading={loadingSlots}
                  tz={viewerTZ}
                  onPick={(s) => setSelectedSlot(s)}
                />
              </div>
            ) : (
              <form onSubmit={submit} className="max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => setSelectedSlot(null)}
                  className="text-sm text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1"
                >
                  <ChevronLeft className="h-4 w-4" /> Back to times
                </button>
                <h2 className="text-xl font-semibold mb-1">Enter your details</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  {formatDate(selectedSlot, viewerTZ)} at{" "}
                  {formatTime(selectedSlot, viewerTZ)}
                </p>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Your name</Label>
                    <Input
                      id="name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">
                      Additional notes{" "}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      id="notes"
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Anything you'd like to share before the meeting?"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full mt-6" disabled={submitting}>
                  {submitting ? "Booking..." : "Confirm booking"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Calendar ----------

function CalendarGrid({
  month,
  setMonth,
  selected,
  onSelect,
}: {
  month: Date;
  setMonth: (d: Date) => void;
  selected: string | null;
  onSelect: (iso: string) => void;
}) {
  const { grid, label } = useMemo(() => buildMonth(month), [month]);

  const goPrev = () => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1));
  const goNext = () => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">{label}</h2>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={goPrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={goNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="h-8 grid place-items-center">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {grid.map((cell, i) => {
          if (!cell) return <div key={i} className="h-10" />;
          const past = cell.date < today;
          const iso = toISODate(cell.date);
          const isSelected = selected === iso;
          return (
            <button
              key={i}
              type="button"
              disabled={past}
              onClick={() => onSelect(iso)}
              className={cn(
                "h-10 rounded-md text-sm font-medium transition-colors",
                past && "text-muted-foreground/50 cursor-not-allowed",
                !past && !isSelected && "hover:bg-muted",
                isSelected && "bg-primary text-primary-foreground",
                cell.isToday && !isSelected && "ring-1 ring-primary/30",
              )}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SlotColumn({
  date,
  slots,
  loading,
  tz,
  onPick,
}: {
  date: string | null;
  slots: string[];
  loading: boolean;
  tz: string;
  onPick: (iso: string) => void;
}) {
  if (!date) {
    return (
      <div className="border rounded-lg p-6 h-full min-h-[300px] grid place-items-center">
        <p className="text-sm text-muted-foreground text-center">
          Select a date to see available times.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold mb-3 text-sm">
        {new Intl.DateTimeFormat("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        }).format(new Date(date + "T12:00:00"))}
      </h3>
      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 rounded-md bg-muted animate-pulse" />
          ))}
        </div>
      ) : slots.length === 0 ? (
        <p className="text-sm text-muted-foreground">No times available.</p>
      ) : (
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {slots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onPick(s)}
              className="w-full h-10 rounded-md border border-input bg-background text-sm font-medium hover:border-primary hover:text-primary transition-colors"
            >
              {formatTime(s, tz)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- helpers ----------

function buildMonth(month: Date) {
  const y = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(y, m, 1);
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const startWeekday = first.getDay();
  const grid: ({ day: number; date: Date; isToday: boolean } | null)[] = [];
  for (let i = 0; i < startWeekday; i++) grid.push(null);
  const today = new Date();
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(y, m, d);
    grid.push({
      day: d,
      date: dt,
      isToday:
        today.getFullYear() === y &&
        today.getMonth() === m &&
        today.getDate() === d,
    });
  }
  while (grid.length % 7 !== 0) grid.push(null);
  const label = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(first);
  return { grid, label };
}

function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${da}`;
}
