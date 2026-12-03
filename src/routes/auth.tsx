import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="artefact-site flex min-h-screen flex-col bg-muted/50 text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" aria-label="ARTEFACT home" className="flex items-center gap-3 text-foreground">
            <svg width="28" height="30" viewBox="0 0 34 37" fill="none" aria-hidden="true">
              <path d="M2 34L16.5 3H22L32 34H24L17.5 14L10 34H2Z" fill="currentColor" />
              <path d="M12 27H23L25 34H9L12 27Z" className="fill-primary" />
            </svg>
            <span className="flex flex-col">
              <span className="text-xl font-extrabold leading-none">ARTEFACT<span className="text-primary">.</span></span>
              <span className="mt-1 text-[8px] font-semibold uppercase leading-none text-muted-foreground">Technology Services</span>
            </span>
          </Link>
          <Link to="/" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
