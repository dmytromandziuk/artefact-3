import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, Cloud, Code2, Cpu, Menu, Monitor, ShieldCheck, X, Compass } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/page-head";
import { CONTACT_EMAIL } from "@/lib/constants";
import infrastructure from "@/assets/artefact-hero-infrastructure.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => pageHead("ARTEFACT Technology Services — Technology that works", "Your full-service technology partner for IT consulting, managed IT, cybersecurity, cloud infrastructure, software development, and AI solutions."),
  component: Landing,
});

const CONTACT = `mailto:${CONTACT_EMAIL}`;
const services = [
  { icon: Compass, name: "IT Consulting", description: "A clear strategy. The right technology. A roadmap built around your business.", detail: "Make confident technology decisions with guidance that connects your business goals to practical next steps.", capabilities: ["Technology strategy & roadmaps", "Infrastructure assessments", "Digital transformation planning"] },
  { icon: Monitor, name: "Managed IT Services", description: "Reliable systems and proactive support that keep your business moving.", detail: "Keep your people productive and your operations resilient with a technology partner focused on the day-to-day details.", capabilities: ["IT operations & monitoring", "End-user support", "System maintenance & optimization"] },
  { icon: ShieldCheck, name: "Cybersecurity", description: "Protect your people, your data, and everything you’re building.", detail: "Build security into your business, from your people and endpoints to your infrastructure and data.", capabilities: ["Security assessments", "Endpoint & network protection", "Risk management & security planning"] },
  { icon: Cloud, name: "Cloud Infrastructure", description: "Scalable, secure cloud environments designed to grow with you.", detail: "Create a cloud foundation that balances performance, flexibility, and cost, without unnecessary complexity.", capabilities: ["Cloud architecture & migration", "Infrastructure management", "Performance & cost optimization"] },
  { icon: Code2, name: "Software Development", description: "Purpose-built applications that turn your ideas into business value.", detail: "Bring your ideas to life with software designed around real workflows, your customers, and your next stage of growth.", capabilities: ["Custom web applications", "Business system integrations", "Application modernization"] },
  { icon: Cpu, name: "AI Solutions", description: "Practical intelligence. Smarter workflows. New possibilities for your business.", detail: "Turn AI potential into useful tools that help your team work smarter and focus on what matters.", capabilities: ["AI strategy & use-case discovery", "Workflow automation", "Custom AI-powered solutions"] },
];

function Brand({ inverse = false }: { inverse?: boolean }) {
  return <span className={`flex items-center gap-3 ${inverse ? "text-inverse" : "text-foreground"}`}>
    <svg width="34" height="37" viewBox="0 0 34 37" fill="none" aria-hidden="true"><path d="M2 34L16.5 3H22L32 34H24L17.5 14L10 34H2Z" fill="currentColor" /><path d="M12 27H23L25 34H9L12 27Z" className="fill-primary" /></svg>
    <span className="flex flex-col"><span className="text-[25px] font-extrabold leading-none">ARTEFACT<span className="text-primary">.</span></span><span className="mt-1.5 text-[9px] font-semibold uppercase leading-none">Technology Services</span></span>
  </span>;
}

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<(typeof services)[number] | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(Boolean(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setSignedIn(Boolean(session));
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  const authHref = signedIn ? "/dashboard" : "/auth";
  const authLabel = signedIn ? "My Account" : "Sign In";
  return <div className="artefact-site bg-background text-foreground">
    <header className="relative z-20 border-b border-border bg-background">
      <div className="mx-auto flex h-[92px] max-w-7xl items-center justify-between gap-6 px-6 lg:px-12">
        <a href="#" aria-label="ARTEFACT home"><Brand /></a>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 text-[13px] font-semibold md:flex">
          <a className="nav-link" href="#services">Our services</a><a className="nav-link" href="#about">About us</a><a className="nav-link" href="#contact">Contact Us</a>
        </nav>
        <Button asChild className="hidden h-11 rounded-sm px-5 md:inline-flex"><Link to={authHref}>{authLabel} <ArrowUpRight /></Link></Button>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button>
      </div>
      {menuOpen && <nav aria-label="Mobile navigation" className="absolute left-0 right-0 flex flex-col gap-1 border-b border-border bg-background p-5 shadow-lg md:hidden">{[["Our services", "#services"], ["About us", "#about"], ["Contact Us", "#contact"]].map(([label, href]) => <a key={label} href={href} className="py-3 text-sm font-semibold" onClick={() => setMenuOpen(false)}>{label}</a>)}<Button asChild className="mt-2"><Link to={authHref}>{authLabel} <ArrowUpRight /></Link></Button></nav>}
    </header>
    <main>
      <section className="artefact-hero relative isolate overflow-hidden bg-navy text-inverse">
        <img src={infrastructure.url} alt="Modern data center aisle with cyan-lit server racks" className="absolute inset-0 h-full w-full object-cover object-center" width="1904" height="816" fetchPriority="high" />
        <div className="hero-shade absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6 py-14 lg:px-12">
          <div className="hero-enter max-w-[700px]">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase text-inverse/80"><span className="h-px w-7 bg-cyan" /> Your full-service technology partner</p>
            <h1 className="mt-6 text-[40px] font-semibold leading-[1.12] sm:text-[52px] lg:text-[64px]">Technology that works.<br /><span className="text-cyan">Business that grows.</span></h1>
            <p className="mt-6 max-w-[470px] text-[15px] leading-7 text-inverse/75 sm:text-base">From everyday IT to your next big idea, we bring the expertise, security, and innovation your business needs to move forward.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild className="h-12 rounded-sm px-6"><a href={CONTACT}>Let’s build what’s next <ArrowUpRight /></a></Button>
            </div>
          </div>
          <div className="absolute bottom-7 left-6 flex items-center gap-2 text-[10px] text-inverse/65 lg:left-12"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> Built for your business. Ready for what’s next.</div>
        </div>
      </section>
      <section className="border-b border-border bg-muted/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-6 py-7 text-xs font-medium text-muted-foreground sm:grid-cols-4 lg:px-12">
          {["Strategy-led. Business-focused.", "Security at the foundation.", "End-to-end expertise.", "A partner, not just a provider."].map(text => <div key={text} className="flex items-start gap-2"><Check className="h-4 w-4 shrink-0 text-primary" />{text}</div>)}
        </div>
      </section>
      <section id="services" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-20 lg:px-12">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div><p className="section-label">What we do</p><h2 className="mt-3 text-3xl leading-tight sm:text-[38px]">One partner.<br />Every technology need.</h2></div>
          <p className="max-w-[380px] text-sm leading-7 text-muted-foreground">Connected expertise across your entire technology landscape. Less complexity. More possibility.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => <Button variant="ghost" key={service.name} onClick={() => setSelected(service)} className="service-item group h-auto min-h-[265px] flex-col items-start justify-start whitespace-normal rounded-none border-b border-r border-border p-7 text-left hover:bg-muted/60 hover:text-foreground [&_svg]:size-auto">
            <div className="flex w-full items-center justify-between"><service.icon className="h-7 w-7 stroke-[1.4] text-primary" /><span className="text-[10px] text-muted-foreground/60">0{i + 1}</span></div>
            <h3 className="mt-6 text-lg font-semibold">{service.name}</h3><p className="mt-3 max-w-[280px] text-[13px] leading-6 text-muted-foreground">{service.description}</p>
            <span className="mt-5 flex items-center gap-2 text-xs font-semibold text-primary">Explore service <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
          </Button>)}
        </div>
      </section>
      <section id="about" className="scroll-mt-6 border-y border-border bg-muted/50">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-2 md:gap-20 lg:px-12">
          <div><p className="section-label">The ARTEFACT difference</p><h2 className="mt-4 text-3xl leading-tight sm:text-[38px]">Technology is our craft.<br />Your business is our focus.</h2></div>
          <div><p className="text-base leading-8 text-muted-foreground">Good technology should make your business simpler, stronger, and more capable. We bring strategy and hands-on expertise together to make that happen.</p><p className="mt-5 text-sm leading-7 text-muted-foreground">From keeping your operations running to developing what comes next, ARTEFACT is your full-service partner for a more connected, secure, and intelligent business.</p><a href={CONTACT} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">Meet your technology partner <ArrowUpRight className="h-4 w-4" /></a></div>
        </div>
      </section>
      <section id="approach" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-20 lg:px-12">
        <p className="section-label">How we work</p><h2 className="mt-3 text-3xl leading-tight sm:text-[38px]">From Your Profile to Hire, without Complexity.</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{[
          ["01", "Make a Profile", "Tell us about your skills, experience, and the kind of work you’re looking for. It only takes a few minutes."],
          ["02", "Approving Profile", "Our team reviews your profile and confirms your details, so everything is ready before the first conversation."],
          ["03", "Conversation in Google Meet", "Once approved, we schedule a call in Google Meet to get to know you and talk through the role."],
          ["04", "Accept and Login", "Accept your offer, sign in to your account, and you’re ready to get started."],
        ].map(([number, title, text]) => <div key={number} className="border-t border-border pt-6"><span className="text-xs font-semibold text-primary">{number}</span><h3 className="mt-4 text-xl">{title}</h3><p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">{text}</p></div>)}</div>
      </section>
      <section id="contact" className="bg-navy text-inverse">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 py-16 md:flex-row md:items-center lg:px-12"><div><p className="text-xs font-semibold uppercase text-cyan">Let’s move forward</p><h2 className="mt-4 text-3xl sm:text-[38px]">What’s next for your business?</h2><p className="mt-4 text-sm text-inverse/65">Let’s make technology part of the answer.</p></div><Button asChild className="h-12 w-fit rounded-sm px-7"><Link to="/schedule">Start a conversation <ArrowUpRight /></Link></Button></div>
      </section>
    </main>
    <footer className="mx-auto max-w-7xl px-6 py-10 lg:px-12"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><a href="#" aria-label="ARTEFACT home"><Brand /></a><a href={CONTACT} className="break-all text-xs text-muted-foreground hover:text-primary">dmytromandziuk000@gmail.com <ArrowUpRight className="ml-1 inline h-3 w-3" /></a></div><div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border pt-6 text-[10px] text-muted-foreground"><span>© {new Date().getFullYear()} ARTEFACT Technology Services. All rights reserved.</span><span>Technology that works. Business that grows.</span></div></footer>
    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="max-w-[calc(100%_-_2rem)] rounded-md sm:max-w-lg">{selected && <><selected.icon className="mb-2 h-9 w-9 text-primary" /><DialogTitle>{selected.name}</DialogTitle><DialogDescription className="leading-7">{selected.detail}</DialogDescription><ul className="my-3 space-y-3">{selected.capabilities.map(item => <li key={item} className="flex items-center gap-3 text-sm"><Check className="h-4 w-4 text-primary" />{item}</li>)}</ul><Button asChild className="h-11"><a href={`${CONTACT}?subject=${encodeURIComponent(`ARTEFACT — ${selected.name} enquiry`)}`}>Discuss {selected.name} <ArrowUpRight /></a></Button></>}</DialogContent></Dialog>
  </div>;
}
