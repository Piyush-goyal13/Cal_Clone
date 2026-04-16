"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export type EventTypeFormValues = {
  id?: string;
  title: string;
  description: string;
  slug: string;
  duration: number;
  bufferTime: number;
  color: string;
  active: boolean;
};

const DURATIONS = [15, 20, 30, 45, 60, 90, 120];

export function EventTypeForm({ initial }: { initial: EventTypeFormValues }) {
  const router = useRouter();
  const [v, setV] = useState<EventTypeFormValues>(initial);
  const [saving, setSaving] = useState(false);
  const isEdit = !!initial.id;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = isEdit ? `/api/event-types/${initial.id}` : `/api/event-types`;
    const method = isEdit ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: v.title,
        description: v.description || null,
        slug: v.slug,
        duration: Number(v.duration),
        bufferTime: Number(v.bufferTime),
        color: v.color,
        ...(isEdit ? { active: v.active } : {}),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(typeof data.error === "string" ? data.error : "Could not save");
      return;
    }
    toast.success(isEdit ? "Event type updated" : "Event type created");
    router.push("/event-types");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-6 max-w-2xl">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          required
          value={v.title}
          onChange={(e) => setV({ ...v, title: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">URL slug</Label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground shrink-0">/demo/</span>
          <Input
            id="slug"
            required
            value={v.slug}
            onChange={(e) =>
              setV({
                ...v,
                slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
              })
            }
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Lowercase letters, numbers and dashes only.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={3}
          value={v.description}
          onChange={(e) => setV({ ...v, description: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Duration</Label>
          <Select
            value={String(v.duration)}
            onValueChange={(val) => setV({ ...v, duration: Number(val) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATIONS.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {d} minutes
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="buffer">Buffer time (min)</Label>
          <Input
            id="buffer"
            type="number"
            min={0}
            max={120}
            value={v.bufferTime}
            onChange={(e) => setV({ ...v, bufferTime: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="color">Color</Label>
        <div className="flex items-center gap-3">
          <input
            id="color"
            type="color"
            className="h-10 w-14 rounded-md border bg-background"
            value={v.color}
            onChange={(e) => setV({ ...v, color: e.target.value })}
          />
          <Input
            className="max-w-[140px] font-mono text-sm"
            value={v.color}
            onChange={(e) => setV({ ...v, color: e.target.value })}
          />
        </div>
      </div>

      {isEdit && (
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label htmlFor="active">Active</Label>
            <p className="text-sm text-muted-foreground">
              If disabled, the public booking page will be hidden.
            </p>
          </div>
          <Switch
            id="active"
            checked={v.active}
            onCheckedChange={(c) => setV({ ...v, active: c })}
          />
        </div>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save changes" : "Create event type"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
