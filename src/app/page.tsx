import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock, Sparkles } from "lucide-react";
import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { Spotlight } from "@/components/aceternity/spotlight";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="relative min-h-screen bg-slate-950 text-white overflow-hidden">
      <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="white" />
      <BackgroundBeams />

      {/* nav */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <div className="h-8 w-8 rounded-md bg-white text-slate-950 grid place-items-center">
            C
          </div>
          Cal Clone
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/demo/15min"
            className="text-sm text-slate-300 hover:text-white transition-colors"
          >
            Demo booking page
          </Link>
          <Button asChild variant="secondary" size="sm">
            <Link href="/dashboard">Open dashboard</Link>
          </Button>
        </div>
      </header>

      {/* hero */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 mb-6">
          <Sparkles className="h-3 w-3" />
          Open-source scheduling, reimagined
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
          Scheduling infrastructure for&nbsp;absolutely everyone.
        </h1>
        <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto">
          Create event types, share a link, and let people book time with you —
          without the back-and-forth email threads.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/dashboard">
              Go to dashboard <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-transparent">
            <Link href="/demo/30min">Try a public booking</Link>
          </Button>
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-6 text-left">
          {[
            {
              icon: CalendarCheck,
              title: "Event types",
              body: "Create multiple meeting formats with their own duration and URL slug.",
            },
            {
              icon: Clock,
              title: "Your availability",
              body: "Set weekly hours, timezones, and overrides for specific dates.",
            },
            {
              icon: Sparkles,
              title: "No double-booking",
              body: "Slots that overlap existing bookings disappear in real time.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6"
            >
              <Icon className="h-5 w-5 text-indigo-400 mb-3" />
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-400">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
