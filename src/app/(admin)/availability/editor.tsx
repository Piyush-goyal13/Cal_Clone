"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DAYS, TIMEZONES } from "@/lib/timezones";

type Rule = { dayOfWeek: number; startTime: string; endTime: string };

export function AvailabilityEditor({
  initial,
}: {
  initial: { timezone: string; rules: Rule[] };
}) {
  const [timezone, setTimezone] = useState(initial.timezone);
  const [rules, setRules] = useState<Rule[]>(initial.rules);
  const [saving, setSaving] = useState(false);

  const isDayEnabled = (dow: number) => rules.some((r) => r.dayOfWeek === dow);
  const dayRules = (dow: number) => rules.filter((r) => r.dayOfWeek === dow);
  const otherRules = (dow: number) => rules.filter((r) => r.dayOfWeek !== dow);

  const toggleDay = (dow: number, on: boolean) => {
    if (on) {
      setRules([...rules, { dayOfWeek: dow, startTime: "09:00", endTime: "17:00" }]);
    } else {
      setRules(otherRules(dow));
    }
  };

  const updateRule = (dow: number, idx: number, patch: Partial<Rule>) => {
    const mine = dayRules(dow);
    mine[idx] = { ...mine[idx], ...patch };
    setRules([...otherRules(dow), ...mine]);
  };

  const addWindow = (dow: number) => {
    setRules([...rules, { dayOfWeek: dow, startTime: "09:00", endTime: "17:00" }]);
  };

  const removeWindow = (dow: number, idx: number) => {
    const mine = dayRules(dow);
    mine.splice(idx, 1);
    setRules([...otherRules(dow), ...mine]);
  };

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/availability", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ timezone, rules }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(typeof data.error === "string" ? data.error : "Could not save");
      return;
    }
    toast.success("Availability saved");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="space-y-2 max-w-sm">
            <Label>Timezone</Label>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz} value={tz}>
                    {tz}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          {DAYS.map((day) => (
            <div key={day.index} className="flex items-start gap-4">
              <div className="flex items-center gap-3 w-36 pt-2">
                <Switch
                  checked={isDayEnabled(day.index)}
                  onCheckedChange={(on) => toggleDay(day.index, on)}
                />
                <span className="font-medium text-sm">{day.label}</span>
              </div>

              <div className="flex-1 space-y-2">
                {isDayEnabled(day.index) ? (
                  dayRules(day.index).map((r, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Input
                        type="time"
                        className="w-32"
                        value={r.startTime}
                        onChange={(e) =>
                          updateRule(day.index, i, { startTime: e.target.value })
                        }
                      />
                      <span className="text-muted-foreground text-sm">to</span>
                      <Input
                        type="time"
                        className="w-32"
                        value={r.endTime}
                        onChange={(e) =>
                          updateRule(day.index, i, { endTime: e.target.value })
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeWindow(day.index, i)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      {i === dayRules(day.index).length - 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => addWindow(day.index)}
                          title="Add another window"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground pt-2">Unavailable</p>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save availability"}
        </Button>
      </div>
    </div>
  );
}
