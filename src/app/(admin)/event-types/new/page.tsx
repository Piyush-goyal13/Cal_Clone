import { EventTypeForm } from "../event-type-form";

export default function NewEventType() {
  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">New event type</h1>
        <p className="text-muted-foreground mt-1">
          Bookers will use this page to schedule time with you.
        </p>
      </div>
      <EventTypeForm
        initial={{
          title: "",
          description: "",
          slug: "",
          duration: 30,
          bufferTime: 0,
          color: "#0f172a",
          active: true,
        }}
      />
    </div>
  );
}
