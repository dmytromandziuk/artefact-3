import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, Globe2, Mail, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { CONTACT_EMAIL, SCHEDULE_TIMEZONE, WEEKLY_SCHEDULE } from "@/lib/constants";
import conversationMeeting from "@/assets/conversation-meeting.jpg.asset.json";

export const Route = createFileRoute("/schedule")({
  head: () => pageHead("Our schedule — ARTEFACT Technology Services", "See when the ARTEFACT team is available for a Google Meet conversation and request a time that suits you."),
  component: Schedule,
});

const mailto = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;

const NOTES = [
  { icon: CalendarDays, title: "Pick a day", text: "Choose any open day below and tell us the time you prefer. We reply by email to confirm it." },
  { icon: Video, title: "Meet in Google Meet", text: "We send you a Google Meet link. All you need is a browser, a microphone and a quiet place." },
  { icon: Clock, title: "About 30 minutes", text: "A relaxed conversation about you, your experience and what you are looking for. Nothing to prepare." },
] as const;

function Schedule() {
  return (
    <div className="artefact-site min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex min-h-24 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link to="/" aria-label="ARTEFACT home" className="flex flex-col">
            <span className="text-[25px] font-extrabold leading-none">ARTEFACT<span className="text-primary">.</span></span>
            <span className="mt-2 text-[9px] font-semibold uppercase">Technology Services</span>
          </Link>
          <Button asChild variant="ghost" className="h-11 px-2 text-muted-foreground sm:px-4"><Link to="/"><ArrowLeft /> Back to home</Link></Button>
        </div>
      </header>

      <main>
        <section className="border-b border-border bg-muted/60">
          <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
            <p className="section-label flex items-center gap-2"><CalendarDays className="h-4 w-4" /> Our schedule</p>
            <h1 className="mt-4 max-w-3xl text-4xl leading-[1.15] sm:text-5xl">A conversation.<br /><span className="text-primary">Your next opportunity.</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">Let’s get to know you. Find a day that works for you, and meet the ARTEFACT team for a relaxed conversation.</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-foreground/80">
              <span className="inline-flex items-center gap-2"><Video className="h-4 w-4 text-primary" /> Google Meet</span>
              <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> About 30 minutes</span>
              <span className="inline-flex items-center gap-2"><Globe2 className="h-4 w-4 text-primary" /> {SCHEDULE_TIMEZONE}</span>
            </div>
          </div>
        </section>
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-10 sm:px-8 sm:py-12 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-16 lg:px-12">
        <section aria-labelledby="hours">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="hours" className="text-2xl">Find your day</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" /> Weekly availability</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">All conversation times are in JST (UTC+9).</p>
          <ul className="mt-6 border-t border-border" aria-label="Weekly conversation hours">
            {WEEKLY_SCHEDULE.map(({ day, hours }) => (
              <li key={day} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-4 ${hours ? "" : "opacity-60"}`}>
                <div className="flex min-w-0 items-center gap-3 lg:gap-4">
                  <span aria-hidden="true" className={`grid h-11 w-11 shrink-0 place-items-center rounded-md text-xs font-semibold ${hours ? "bg-primary/8 text-primary" : "bg-muted text-muted-foreground"}`}>{day.slice(0, 3).toUpperCase()}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{day}</div>
                    <div className="mt-0.5 text-xs tabular-nums text-muted-foreground sm:text-sm">{hours ?? "Closed"}</div>
                  </div>
                </div>
                {hours ? (
                  <Button asChild variant="ghost" className="h-11 shrink-0 px-2 text-primary sm:px-3"><a href={mailto(`Conversation request — ${day}`)} aria-label={`Request ${day}`}><span>Request</span><ArrowUpRight /></a></Button>
                ) : (
                  <span className="pr-2 text-xs text-muted-foreground">Unavailable</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Your time is confirmed by email before the conversation.</p>
        </section>

        <aside aria-label="Your conversation">
          <div className="relative overflow-hidden rounded-md bg-navy">
            <img src={conversationMeeting.url} alt="Two colleagues in relaxed conversation across a bright office table" width="1760" height="880" className="aspect-[2/1] w-full object-cover" />
            <div className="flex items-center justify-between gap-3 px-5 py-4 text-inverse">
              <span className="text-sm font-semibold">Meet the team behind the technology.</span>
              <Video className="h-5 w-5 shrink-0 text-cyan" />
            </div>
          </div>
          <h2 className="mt-7 text-xl">A simple start.</h2>
          <ol className="mt-5 space-y-5">
            {NOTES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-muted text-primary"><Icon className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <h3 className="text-sm">{title}</h3>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-7 border-t border-border pt-6">
            <Button asChild className="h-auto min-h-12 w-full whitespace-normal rounded-sm px-4 py-3"><a href={mailto("Conversation request")}>Request a conversation <ArrowUpRight /></a></Button>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-3 block break-all text-center text-xs text-muted-foreground underline-offset-4 hover:underline">{CONTACT_EMAIL}</a>
          </div>
        </aside>
        </div>
      </main>
      <footer className="border-t border-border"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-muted-foreground sm:px-8 lg:px-12"><span>ARTEFACT Technology Services</span><span>A thoughtful conversation. A fresh perspective.</span></div></footer>
    </div>
  );
}
