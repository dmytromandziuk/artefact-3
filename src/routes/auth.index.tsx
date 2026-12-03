import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { pageHead } from "@/lib/page-head";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/auth/")({
  head: () => pageHead("Sign in — ARTEFACT Technology Services", "Sign in or create your ARTEFACT account to manage your profile and workspace."),
  component: AuthPage,
});

const emailSchema = z.string().trim().email("Enter a valid email address.").max(255);
const passwordSchema = z.string().min(8, "Password must be at least 8 characters.").max(72, "Password must be 72 characters or fewer.");

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [confirmSentTo, setConfirmSentTo] = useState<string | null>(null);
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase.auth.getUser().then(({ data, error }) => {
      if (!cancelled && !error && data.user) {
        navigate({ to: "/dashboard", replace: true });
      }
    });
    return () => { cancelled = true; };
  }, [navigate]);

  function switchMode(next: Mode) {
    setMode(next);
    setErrorMsg(null);
    setUnconfirmedEmail(null);
    setConfirmPassword("");
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setUnconfirmedEmail(null);

    const ep = emailSchema.safeParse(email);
    if (!ep.success) {
      setErrorMsg(ep.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }

    if (mode === "forgot") {
      setBusy(true);
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(ep.data, {
          redirectTo: `${window.location.origin}/auth/reset`,
        });
        if (error) {
          if (error.status === 429) {
            setErrorMsg("Too many requests. Please wait a minute and try again.");
            return;
          }
          console.error("[auth.reset]", error);
        }
        setResetSentTo(ep.data);
      } finally {
        setBusy(false);
      }
      return;
    }

    const pp = passwordSchema.safeParse(password);
    if (!pp.success) {
      setErrorMsg(pp.error.issues[0]?.message ?? "Password must be 8–72 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: ep.data,
          password: pp.data,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) {
          console.error("[auth.signup]", error);
          if (error.status === 429) {
            setErrorMsg("Too many sign-up attempts. Please wait a minute and try again.");
          } else if (error.message.toLowerCase().includes("already registered")) {
            setConfirmSentTo(ep.data);
          } else {
            setErrorMsg(error.message || "Could not create your account. Please try again.");
          }
          return;
        }
        if (data.session) {
          toast.success("Account created");
          navigate({ to: "/dashboard", replace: true });
          return;
        }
        setConfirmSentTo(ep.data);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: ep.data,
          password: pp.data,
        });
        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes("email not confirmed")) {
            setUnconfirmedEmail(ep.data);
            setErrorMsg("Please confirm your email address before signing in.");
          } else if (msg.includes("invalid login credentials")) {
            setErrorMsg("Incorrect email or password. Check your details or create a new account.");
          } else if (error.status === 429) {
            setErrorMsg("Too many sign-in attempts. Please wait a minute and try again.");
          } else {
            setErrorMsg(error.message || "Could not sign in. Please try again.");
          }
          return;
        }
        navigate({ to: "/dashboard", replace: true });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResendConfirmation(targetEmail: string) {
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: targetEmail,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        toast.error(error.status === 429 ? "Please wait a minute before resending." : error.message);
        return;
      }
      toast.success("Confirmation email sent. Check your inbox.");
    } finally {
      setResending(false);
    }
  }

  async function handleGoogle() {
    setErrorMsg(null);
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: `${window.location.origin}/auth/callback`,
      });
      if (result.error) {
        setErrorMsg("Google sign-in could not be completed. Please try again or use email.");
        setBusy(false);
        return;
      }
      if (result.redirected) return;
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
      setBusy(false);
    }
  }

  if (confirmSentTo) {
    return (
      <div className="rounded-md border border-border bg-background p-6 shadow-xs sm:p-8">
        <div className="mb-4 grid h-11 w-11 place-items-center rounded-md bg-primary/10 text-primary">
          <Mail className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          We sent a confirmation link to <span className="font-medium text-foreground">{confirmSentTo}</span>. Open it to activate your account and continue.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled={resending}
            onClick={() => handleResendConfirmation(confirmSentTo)}
            className="min-h-11 w-full rounded-sm border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
          >
            {resending ? "Sending…" : "Resend confirmation email"}
          </button>
          <button
            type="button"
            onClick={() => { setConfirmSentTo(null); setPassword(""); setConfirmPassword(""); switchMode("signin"); }}
            className="min-h-11 w-full rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Back to sign in
          </button>
        </div>
      </div>
    );
  }

  if (resetSentTo) {
    return (
      <div className="rounded-md border border-border bg-background p-6 shadow-xs sm:p-8">
        <div className="mb-4 grid h-11 w-11 place-items-center rounded-md bg-primary/10 text-primary">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold">Reset link sent</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          If <span className="font-medium text-foreground">{resetSentTo}</span> has an account, we sent a password reset link. Check your inbox and spam folder.
        </p>
        <button
          type="button"
          onClick={() => { setResetSentTo(null); switchMode("signin"); }}
          className="mt-6 min-h-11 w-full rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-background p-6 shadow-xs sm:p-8">
      {mode !== "forgot" && (
        <div role="tablist" aria-label="Account access" className="mb-6 grid grid-cols-2 rounded-sm bg-muted p-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            onClick={() => switchMode("signin")}
            className={`min-h-10 rounded-sm text-sm font-semibold transition-colors ${mode === "signin" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => switchMode("signup")}
            className={`min-h-10 rounded-sm text-sm font-semibold transition-colors ${mode === "signup" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
          >
            Create account
          </button>
        </div>
      )}

      <h1 className="text-2xl font-semibold">
        {mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password"}
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {mode === "signin"
          ? "Sign in to access your ARTEFACT profile and workspace."
          : mode === "signup"
            ? "Create an account to set up your profile and get started."
            : "Enter your email address and we will send you a link to choose a new password."}
      </p>

      {errorMsg && (
        <div role="alert" className="mt-5 flex items-start gap-2.5 rounded-sm border border-destructive/30 bg-destructive/5 p-3.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="min-w-0 flex-1 space-y-2">
            <p>{errorMsg}</p>
            {unconfirmedEmail && (
              <button
                type="button"
                disabled={resending}
                onClick={() => handleResendConfirmation(unconfirmedEmail)}
                className="text-xs font-semibold underline underline-offset-4 hover:opacity-80 disabled:opacity-60"
              >
                {resending ? "Sending…" : "Resend confirmation email"}
              </button>
            )}
          </div>
        </div>
      )}

      {mode !== "forgot" && (
        <>
          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-sm border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.3h5.9c-.3 1.4-1 2.6-2.2 3.4v2.8h3.6c2.1-1.9 3.2-4.7 3.2-8.3z" />
              <path fill="#34A853" d="M12 23c2.9 0 5.4-1 7.2-2.6l-3.6-2.8c-1 .7-2.3 1.1-3.6 1.1-2.8 0-5.1-1.9-6-4.4H2.2v2.8C4 20.5 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M6 14.3c-.2-.6-.3-1.3-.3-2.3s.1-1.6.3-2.3V6.9H2.2C1.4 8.4 1 10.1 1 12s.4 3.6 1.2 5.1L6 14.3z" />
              <path fill="#EA4335" d="M12 5.4c1.6 0 3 .5 4.1 1.6l3.1-3.1C17.4 2.1 14.9 1 12 1 7.7 1 4 3.5 2.2 6.9L6 9.7C6.9 7.3 9.2 5.4 12 5.4z" />
            </svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            <span>or continue with email</span>
            <div className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form onSubmit={handleEmailSubmit} noValidate className={`space-y-4 ${mode === "forgot" ? "mt-6" : ""}`}>
        <div>
          <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold text-foreground/80">Email</label>
          <input
            id="auth-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (errorMsg) setErrorMsg(null); }}
            className={inputCls}
          />
        </div>

        {mode !== "forgot" && (
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="auth-password" className="block text-xs font-semibold text-foreground/80">Password</label>
              {mode === "signin" && (
                <button type="button" onClick={() => switchMode("forgot")} disabled={busy} className="text-xs font-medium text-primary hover:underline disabled:opacity-60">
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (errorMsg) setErrorMsg(null); }}
                className={`${inputCls} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        {mode === "signup" && (
          <div>
            <label htmlFor="auth-confirm-password" className="mb-1.5 block text-xs font-semibold text-foreground/80">Confirm password</label>
            <input
              id="auth-confirm-password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); if (errorMsg) setErrorMsg(null); }}
              className={inputCls}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
        </button>
      </form>

      {mode === "forgot" && (
        <div className="mt-5 text-center text-sm text-muted-foreground">
          <button type="button" onClick={() => switchMode("signin")} className="min-h-11 font-medium text-primary hover:underline">
            Back to sign in
          </button>
        </div>
      )}
    </div>
  );
}

const inputCls = "w-full rounded-sm border border-input bg-background px-3.5 py-2.5 text-sm placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-2 focus:ring-ring";