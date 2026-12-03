import { createFileRoute, Navigate, Outlet, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { getProfile } from "@/lib/profile.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = Route.useRouteContext();
  const fetchProfile = useServerFn(getProfile);
  const { data: profile, isLoading, isError, refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: () => fetchProfile(),
    enabled: Boolean(user?.id),
    retry: false,
  });

  const onOnboarding = pathname.startsWith("/onboarding");

  async function handleSignOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  if (isError) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/50 px-4">
        <div className="w-full max-w-md rounded-md border border-border bg-background p-6 text-center shadow-xs sm:p-8">
          <h1 className="text-xl font-semibold">Could not load your account</h1>
          <p className="mt-2 text-sm text-muted-foreground">Please try again, or sign out and sign back in.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => refetch()} className="min-h-11 rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Try again
            </button>
            <button type="button" onClick={handleSignOut} className="min-h-11 rounded-sm border border-border bg-background px-5 text-sm font-medium text-foreground hover:bg-muted">
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="glass px-6 py-4 text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }


  if (!profile?.onboarding_completed && !onOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }
  if (profile?.onboarding_completed && onOnboarding) {
    return <Navigate to="/dashboard" replace />;
  }

  if (onOnboarding) return <Outlet />;
  return <AppShell><Outlet /></AppShell>;
}
