"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";

import { AuthForm } from "@/components/auth/auth-form.jsx";
import { BrandMark } from "@/components/brand-mark.jsx";

const highlights = [
  {
    icon: "ri:links-fill",
    title: "Every app, one assistant",
    copy: "Connect Gmail, Calendar, Slack, and your socials, then let Evi work across all of them.",
  },
  {
    icon: "ri:flashlight-fill",
    title: "Automations that run for you",
    copy: "Cron jobs and auto jobs keep recurring work moving while you stay focused.",
  },
  {
    icon: "ri:lock-2-fill",
    title: "Private by default",
    copy: "Your workspace stays yours, with secure connections you can revoke anytime.",
  },
];

export function AuthPage() {
  return (
    <main className="subtle-grid grid min-h-screen bg-background text-foreground lg:grid-cols-[0.95fr_1.05fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border/70 bg-white/45 p-8 backdrop-blur-sm lg:flex">
        <Link href="/" aria-label="Evi home" className="inline-flex w-fit">
          <BrandMark />
        </Link>

        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Your workspace</p>
          <h1 className="font-display mt-4 text-4xl leading-tight tracking-tight">
            One calm place for everything Evi does with you.
          </h1>

          <div className="mt-10 space-y-6">
            {highlights.map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Icon icon={item.icon} className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-muted-foreground">Made for focused daily work.</p>
      </section>

      <section className="flex min-h-screen flex-col p-6">
        <div className="flex items-center justify-between lg:hidden">
          <Link href="/" aria-label="Evi home" className="inline-flex">
            <BrandMark />
          </Link>
          <Link href="/" className="text-sm font-medium text-muted-foreground transition hover:text-foreground">
            Back home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <AuthForm />
        </div>
      </section>
    </main>
  );
}
