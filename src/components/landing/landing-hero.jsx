import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageSquareText, Sparkles } from "lucide-react";

import { DashboardPreview } from "@/components/landing/dashboard-preview.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

export function LandingHero() {
  return (
    <section className="subtle-grid">
      <div className="page-shell grid min-h-[calc(100vh-4rem)] items-center gap-10 py-12 lg:grid-cols-[0.92fr_1.08fr] lg:py-16">
        <div className="max-w-2xl">
          <Badge variant="secondary" className="mb-5 border border-indigo-100 bg-white">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Assistant workspace
          </Badge>
          <h1 className="text-5xl font-semibold leading-[1.02] tracking-normal text-foreground sm:text-6xl lg:text-7xl">
            Evi keeps your work moving.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            A focused assistant for conversations, tasks, and context in one clean workspace.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/auth">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/dashboard">View dashboard</Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
            {["Clean inbox", "Smart reminders", "Reusable context"].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <DashboardPreview />
          <div className="absolute -bottom-5 left-6 right-6 hidden rounded-lg border bg-white p-4 shadow-lg sm:flex sm:items-center sm:gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-accent">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium">Follow-up drafted</p>
              <p className="text-sm text-muted-foreground">Evi found the latest project context and prepared a reply.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
