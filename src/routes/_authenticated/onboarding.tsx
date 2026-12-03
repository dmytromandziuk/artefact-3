import { pageHead } from "@/lib/page-head";
import { createFileRoute, getRouteApi, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getProfile, updateProfile } from "@/lib/profile.functions";
import { EQUIPMENT } from "@/lib/constants";
import computerPhoto from "@/assets/equipment-computer.jpg.asset.json";
import electronicsPhoto from "@/assets/equipment-electronics.jpg.asset.json";
import automationPhoto from "@/assets/equipment-automation.jpg.asset.json";
import calculationPhoto from "@/assets/equipment-calculation.jpg.asset.json";
import { ArrowRight, Check, Cpu, LogOut } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => pageHead("Your profile — ARTEFACT Technology Services", "Make your profile so the ARTEFACT team can review it and invite you to a call."),
  component: Onboarding,
});

const authed = getRouteApi("/_authenticated");

const NEXT_STEPS = [
  ["Make a profile", "Your name, contact details, city and the technology you own. It takes about two minutes."],
  ["We approve your profile", "The ARTEFACT team reviews your profile after you save it and emails you when it is approved."],
  ["Conversation in Google Meet", "Once approved, we set up a short Google Meet call at a time that suits you."],
  ["Accept and log in", "If you are accepted, you accept the offer and sign in to your account to get started."],
] as const;

const EQUIPMENT_INFO: Record<(typeof EQUIPMENT)[number], { photo: string; alt: string; hint: string }> = {
  Computer: { photo: computerPhoto.url, alt: "Silver laptop on a workbench", hint: "Desktop or laptop you work on" },
  "Electronic Engineering": { photo: electronicsPhoto.url, alt: "Circuit board, oscilloscope and soldering tools", hint: "Tools for circuits and hardware" },
  Automation: { photo: automationPhoto.url, alt: "Robotic arm and industrial controller", hint: "Controllers, robotics, test rigs" },
  Calculation: { photo: calculationPhoto.url, alt: "Scientific calculator, caliper and multimeter", hint: "Computing and measuring tools" },
};

const SUMMARY_MAX = 200;

function Onboarding() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = authed.useRouteContext();
  const fetchProfile = useServerFn(getProfile);
  const saveProfile = useServerFn(updateProfile);
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: () => fetchProfile() });

  const [form, setForm] = useState({ full_name: "", phone: "", city: "", summary: "" });
  const [equipment, setEquipment] = useState<string[]>([]);

  useEffect(() => {
    if (!profile) return;
    setForm({
      full_name: profile.full_name ?? "",
      phone: profile.phone ?? "",
      city: profile.city ?? "",
      summary: profile.summary ?? "",
    });
    setEquipment(profile.equipment ?? []);
  }, [profile]);

  const save = useMutation({
    mutationFn: (patch: Parameters<typeof saveProfile>[0]["data"]) => saveProfile({ data: patch }),
    onSuccess: async (saved) => {
      qc.setQueryData(["profile"], saved);
      navigate({ to: "/dashboard", replace: true });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save your profile."),
  });

  async function handleSignOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  function toggle(item: string) {
    setEquipment((cur) => (cur.includes(item) ? cur.filter((x) => x !== item) : [...cur, item]));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.full_name.trim()) { toast.error("Enter your full name"); return; }
    save.mutate({ ...form, equipment, onboarding_completed: true, onboarding_step: 3 }, {
      onSuccess: () => { toast.success("Profile saved"); },
    });
  }

  return (
    <div className="artefact-site min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* What happens next */}
      <aside className="bg-navy px-6 py-10 text-inverse sm:px-10 lg:min-h-screen lg:px-12 lg:py-14">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="text-[22px] font-extrabold leading-none">ARTEFACT<span className="text-primary">.</span></Link>
          <button type="button" onClick={handleSignOut} className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-inverse/75 hover:text-inverse">
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
        <p className="mt-12 text-xs font-semibold uppercase text-cyan">What happens next</p>
        <h2 className="mt-3 text-2xl leading-tight sm:text-3xl">Four steps from your profile to your first day.</h2>
        <ol className="mt-10">
          {NEXT_STEPS.map(([title, text], i) => (
            <li key={title} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-4 pb-8 last:pb-0">
              {i < NEXT_STEPS.length - 1 && <span aria-hidden="true" className="absolute left-[15px] top-8 bottom-0 w-px bg-inverse/20" />}
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${i === 0 ? "bg-primary text-primary-foreground" : "border border-inverse/30 text-inverse/70"}`}>{i + 1}</span>
              <div className="min-w-0">
                <h3 className="text-base">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-inverse/65">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <section className="mt-12 rounded-md border border-inverse/15 bg-inverse/5 p-5">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 shrink-0 text-cyan" />
            <h3 className="text-base">Ownership of Technology and Equipment</h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-inverse/65">Your profile shows the technology and equipment you own and work with.</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {EQUIPMENT.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-inverse/85"><Check className="h-3.5 w-3.5 shrink-0 text-cyan" />{item}</li>
            ))}
          </ul>
        </section>
      </aside>

      {/* Profile form */}
      <main className="px-6 py-10 sm:px-10 lg:px-16 lg:py-14">
        <form onSubmit={submit} className="mx-auto max-w-xl">
          <p className="section-label">Step 1 of 4</p>
          <h1 className="mt-3 text-3xl leading-tight sm:text-[38px]">Your profile</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">The ARTEFACT team sees this when we review your profile.</p>

          <div className="mt-10 space-y-6">
            <Field label="Full name">
              <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Jordan Alvarez" autoComplete="name" className={inputCls} />
            </Field>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Email">
                <input value={user.email ?? ""} readOnly className={`${inputCls} text-muted-foreground`} />
              </Field>
              <Field label="Phone">
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 010 0142" autoComplete="tel" className={inputCls} />
              </Field>
            </div>
            <Field label="City you want to work in">
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Tokyo" autoComplete="address-level2" className={inputCls} />
            </Field>
            <Field label="Summary" optional>
              <textarea value={form.summary} maxLength={SUMMARY_MAX} rows={3} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Five years building control software. Comfortable with hardware bring-up and remote work." className={`${inputCls} resize-y`} />
              <span className="mt-1 block text-xs text-muted-foreground">A line about you: experience and the work you like. {form.summary.length}/{SUMMARY_MAX}</span>
            </Field>

            <fieldset>
              <legend className="text-sm font-semibold">Technology and equipment you own</legend>
              <p className="mt-1 text-xs text-muted-foreground">Choose everything that applies.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {EQUIPMENT.map((item) => {
                  const { photo, alt, hint } = EQUIPMENT_INFO[item];
                  const on = equipment.includes(item);
                  return (
                    <label key={item} className={`relative min-w-0 cursor-pointer overflow-hidden rounded-sm border transition-colors focus-within:ring-2 focus-within:ring-ring ${on ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                      <input type="checkbox" aria-label={item} checked={on} onChange={() => toggle(item)} className="sr-only" />
                      <img src={photo} alt={alt} width={1536} height={1024} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                      <span className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold">{item}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
                        </span>
                        <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on && <Check className="h-3 w-3" />}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <button type="submit" disabled={save.isPending} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-primary px-7 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
              {save.isPending ? "Saving…" : "Save profile"} <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" disabled={save.isPending} onClick={() => save.mutate({ onboarding_completed: true, onboarding_step: 3 })} className="min-h-11 text-sm text-muted-foreground hover:text-primary disabled:opacity-60">
              Skip for now
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

const inputCls = "w-full rounded-sm border border-input bg-background px-3.5 py-3 text-sm placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-2 focus:ring-ring";

function Field({ label, optional = false, children }: { label: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</span>
      {children}
    </label>
  );
}
