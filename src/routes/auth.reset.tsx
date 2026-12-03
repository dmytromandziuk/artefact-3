import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/page-head";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/auth/reset")({
  component: ResetPage,
  head: () => pageHead("Set a new password — ARTEFACT Technology Services", "Choose a new password for your ARTEFACT account."),
});

const passwordSchema = z.string().min(8, "Password must be at least 8 characters.").max(72, "Password must be 72 characters or fewer.");

function ResetPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let settled = false;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const searchParams = new URLSearchParams(window.location.search);
    const hasRecoverySignal = hashParams.get("type") === "recovery" || searchParams.has("code");

    const markReady = () => {
      if (settled) return;
      settled = true;
      setStatus("ready");
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") markReady();
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) markReady();
      else if (!hasRecoverySignal) {
        settled = true;
        setStatus("invalid");
      }
    });

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        setStatus("invalid");
      }
    }, 5000);

    return () => {
      settled = true;
      window.clearTimeout(timer);
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const pp = passwordSchema.safeParse(password);
    if (!pp.success) {
      setErrorMsg(pp.error.issues[0]?.message ?? "Password must be 8–72 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: pp.data });
      if (error) throw error;
      toast.success("Password updated");
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update your password. Request a new reset link and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (status === "checking") {
    return (
      <div className="rounded-md border border-border bg-background p-6 text-center shadow-xs sm:p-8">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
        <h1 className="mt-4 text-xl font-semibold">Verifying reset link…</h1>
      </div>
    );
  }

  if (status === "invalid") {
    return (
      <div className="rounded-md border border-border bg-background p-6 shadow-xs sm:p-8">
        <div className="mb-4 grid h-11 w-11 place-items-center rounded-md bg-destructive/10 text-destructive">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold">Reset link expired</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This password reset link is invalid or has expired. Request a fresh link from the sign-in page.
        </p>
        <Link to="/auth" className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-background p-6 shadow-xs sm:p-8">
      <h1 className="text-2xl font-semibold">Set a new password</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Choose a new password for your ARTEFACT account.</p>
      {errorMsg && (
        <div role="alert" className="mt-5 flex items-start gap-2.5 rounded-sm border border-destructive/30 bg-destructive/5 p-3.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="reset-password" className="mb-1.5 block text-xs font-semibold text-foreground/80">New password</label>
          <div className="relative">
            <input
              id="reset-password" name="password" type={showPassword ? "text" : "password"} required autoComplete="new-password"
              placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)}
              className={`${inputCls} pr-11`}
            />
            <button
              type="button" onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="reset-confirm-password" className="mb-1.5 block text-xs font-semibold text-foreground/80">Confirm new password</label>
          <input
            id="reset-confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} required autoComplete="new-password"
            placeholder="Re-enter your new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputCls}
          />
        </div>
        <button type="submit" disabled={busy} className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {busy ? "Updating…" : "Update password"}
        </button>
      </form>
      <div className="mt-5 text-center text-sm text-muted-foreground">
        <Link to="/auth" className="font-medium text-primary hover:underline">Back to sign in</Link>
      </div>
    </div>
  );
}

const inputCls = "w-full rounded-sm border border-input bg-background px-3.5 py-2.5 text-sm placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-2 focus:ring-ring";
