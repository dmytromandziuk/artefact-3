import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/page-head";
import { AlertCircle, Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth/callback")({
  head: () => pageHead("Signing you in — ARTEFACT Technology Services", "Completing your sign-in to ARTEFACT."),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let settled = false;
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const oauthError = params.get("error_description") ?? hashParams.get("error_description") ?? params.get("error") ?? hashParams.get("error");

    if (oauthError) {
      setErrorMsg(oauthError);
      return;
    }

    const finish = async (event?: string) => {
      if (settled) return;
      if (event === "PASSWORD_RECOVERY" || hashParams.get("type") === "recovery") {
        settled = true;
        navigate({ to: "/auth/reset", replace: true });
        return;
      }
      const { data, error } = await supabase.auth.getUser();
      if (!settled && !error && data.user) {
        settled = true;
        navigate({ to: "/dashboard", replace: true });
      }
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "PASSWORD_RECOVERY" || event === "TOKEN_REFRESHED") {
        void finish(event);
      }
    });

    void finish();
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        setErrorMsg("We could not complete your sign-in. The link may have expired — please try signing in again.");
      }
    }, 6000);

    return () => {
      settled = true;
      window.clearTimeout(timer);
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  if (errorMsg) {
    return (
      <div className="rounded-md border border-border bg-background p-6 shadow-xs sm:p-8">
        <div className="mb-4 grid h-11 w-11 place-items-center rounded-md bg-destructive/10 text-destructive">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold">Sign-in could not be completed</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{errorMsg}</p>
        <Link to="/auth" className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-background p-6 text-center shadow-xs sm:p-8">
      <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
      <h1 className="mt-4 text-xl font-semibold">Completing sign-in…</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Taking you to your account.</p>
    </div>
  );
}