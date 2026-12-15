import { LandingHeader } from "@/components/landing/landing-header.jsx";
import { FinalHero, LandingHero } from "@/components/landing/landing-hero.jsx";
import { Icon } from "@iconify/react";

import { BrandMark } from "@/components/brand-mark.jsx";
import { Button } from "@/components/ui/button.jsx";

const appIcons = [
  ["simple-icons:google", "text-[#4285f4]", "Google"],
  ["simple-icons:gmail", "text-[#ea4335]", "Gmail"],
  ["simple-icons:googlecalendar", "text-[#4f8a3f]", "Google Calendar"],
  ["simple-icons:googledrive", "text-[#188038]", "Google Drive"],
  ["simple-icons:discord", "text-[#5865f2]", "Discord"],
  ["simple-icons:telegram", "text-[#229ed9]", "Telegram"],
  ["simple-icons:notion", "text-[#202124]", "Notion"],
  ["simple-icons:whatsapp", "text-[#25d366]", "WhatsApp"],
  ["simple-icons:slack", "text-[#611f69]", "Slack"],
];

const assistantActions = [
  { icon: "ri:message-3-fill", title: "Draft replies" },
  { icon: "ri:inbox-2-fill", title: "Summarize chats" },
  { icon: "ri:notification-3-fill", title: "Schedule reminders" },
  { icon: "ri:file-search-fill", title: "Find files" },
  { icon: "ri:brain-fill", title: "Remember context" },
];

const plans = [
  {
    name: "Trial",
    note: "Try Evi free for 3 days",
    price: "$0",
    cta: "Start Free Trial",
    items: ["Limited usage to try", "All messaging platforms", "Basic reminders", "Cross-app context", "No credit card required"],
  },
  {
    name: "Pro",
    note: "For everyday personal use",
    price: "$20",
    cta: "Get Started",
    featured: true,
    items: ["Standard rate limits", "Smart reminders", "Cross-app context", "Schedule help", "Personal memory", "All integrations"],
  },
  {
    name: "Max",
    note: "For power users who want it all",
    price: "$100",
    cta: "Get Started",
    items: ["5x the rate limits of Pro", "Smart model by default", "Deeper app actions", "Priority task execution", "Advanced automations", "Priority support"],
  },
];

export function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <LandingHeader />
      <LandingHero />
      <EverywhereSection />
      <FeatureSection />
      <PricingSection />
      <FinalHero />
      <LandingFooter />
    </main>
  );
}

function EverywhereSection() {
  return (
    <section id="features" className="relative py-24 sm:py-28">
      <div className="page-shell max-w-6xl">
        <div className="text-center">
          <h2 className="font-display text-5xl leading-none sm:text-7xl">Your assistant, everywhere.</h2>
          <p className="mt-5 text-base text-muted-foreground">Chat with Evi anywhere. Connected to your tools.</p>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          <article className="landing-panel flex min-h-[20rem] flex-col justify-between p-7 lg:col-span-3 lg:grid lg:grid-cols-[1fr_1fr] lg:items-center lg:p-9">
            <div>
              <p className="mb-4 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Icon icon="ri:message-3-fill" className="h-4 w-4" />
                Chat, your way
              </p>
              <h3 className="font-display max-w-md text-4xl leading-[0.95] sm:text-5xl">
                One assistant. All your conversations.
              </h3>
              <p className="mt-6 max-w-md text-sm leading-6 text-muted-foreground">
                Talk to Evi across your favorite platforms. It understands context and helps you reply, summarize, or
                take action.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Reply", "Summarize", "Remind me", "Find in chat"].map((item) => (
                  <span key={item} className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground/70">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <OrbitGraphic />
          </article>

          <article id="integrations" className="landing-panel min-h-[21rem] p-7">
            <p className="mb-5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <Icon icon="ri:flashlight-fill" className="h-4 w-4" />
              All your apps, connected
            </p>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              Evi connects with the tools you use every day so you can get things done without switching tabs.
            </p>
            <div className="mt-24 grid grid-cols-4 gap-3">
              {appIcons.slice(0, 8).map(([icon, color, label]) => (
                <span
                  key={label}
                  className={`flex aspect-square items-center justify-center rounded-xl border border-border bg-card text-base font-bold shadow-sm ${color}`}
                  title={label}
                >
                  <Icon icon={icon} className="h-5 w-5" />
                </span>
              ))}
            </div>
          </article>

          <article className="landing-panel min-h-[21rem] p-7">
            <p className="mb-5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <Icon icon="ri:calendar-check-fill" className="h-4 w-4" />
              Manage things for you
            </p>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              Delegate the busywork. Evi plans, follows up, and keeps everything moving.
            </p>
            <div className="mt-8 space-y-3">
              {[
                ["Schedule meeting with Alex", "Today, 2:30 PM"],
                ["Reply to Sam's message", "Messages"],
                ["Organize research notes", "Notion"],
                ["Send weekly report", "Fridays at 9:00 AM"],
              ].map(([title, detail]) => (
                <div key={title} className="flex items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-sm">
                  <Icon icon="ri:time-fill" className="h-4 w-4 text-accent" />
                  <div>
                    <p className="text-xs font-semibold">{title}</p>
                    <p className="text-[0.68rem] text-muted-foreground">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="landing-panel min-h-[21rem] p-7">
            <p className="mb-5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <Icon icon="ri:sparkling-2-fill" className="h-4 w-4" />
              Search, act, and automate
            </p>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              Use natural commands to search, take action, and automate repetitive tasks in one place.
            </p>
            <div className="mt-8 space-y-3">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-3 text-xs text-muted-foreground">
                <Icon icon="ri:search-2-fill" className="h-4 w-4" />
                Ask Evi to do anything...
                <span className="ml-auto rounded bg-secondary px-1.5 py-0.5 text-[0.65rem]">Ctrl K</span>
              </div>
              {["Find unread emails from Alex", "Summarize today's messages", "Create event for product sync", "Draft a follow-up to the team"].map(
                (item) => (
                  <div key={item} className="flex items-center gap-3 rounded-lg bg-card px-3 py-3 text-xs font-semibold shadow-sm">
                    <Icon icon="ri:checkbox-circle-fill" className="h-4 w-4 text-accent" />
                    {item}
                    <Icon icon="ri:arrow-right-s-fill" className="ml-auto h-4 w-4 text-muted-foreground" />
                  </div>
                ),
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function FeatureSection() {
  return (
    <section id="assistant" className="feature-ink relative py-28 sm:py-36">
      <div className="page-shell grid max-w-6xl items-center gap-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="mb-5 text-xs font-bold uppercase text-muted-foreground">+ Features</p>
          <h2 className="font-display text-5xl leading-[0.92] sm:text-6xl">What Evi can do.</h2>
          <p className="mt-6 max-w-sm text-sm leading-6 text-muted-foreground">
            From everyday tasks to deep work, Evi helps you move faster, stay organized, and never lose track of what
            matters.
          </p>
          <div className="mt-10 space-y-1">
            {assistantActions.map(({ icon, title }) => (
              <div key={title} className="flex items-center gap-3 border-b border-border/80 py-3 text-sm font-semibold">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card">
                  <Icon icon={icon} className="h-3.5 w-3.5 text-muted-foreground" />
                </span>
                {title}
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md rounded-[1.45rem] border border-border bg-card p-4 shadow-[0_22px_60px_rgba(7,8,8,0.1)]">
          <div className="rounded-[1.15rem] border border-border bg-background p-4">
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-3 text-xs text-muted-foreground">
              <Icon icon="ri:search-2-fill" className="h-4 w-4" />
              Ask Evi to do anything...
              <span className="ml-auto rounded bg-secondary px-1.5 py-0.5 text-[0.65rem]">Ctrl K</span>
            </div>
            {[
              ["Summarize this chat thread", "Recap key points and action items."],
              ["Draft a reply in Discord", "Write a thoughtful response to the last message."],
              ["Create a reminder", "Remind me to follow up tomorrow at 10am."],
              ["Find the Q2 roadmap", "Search in Google Drive for relevant documents."],
              ["Send a follow-up email", "Draft and send a follow-up to Sam."],
            ].map(([title, detail], index) => (
              <div key={title} className="flex items-center gap-3 border-b border-border/80 px-1 py-4 last:border-b-0">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-xs font-bold text-accent">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-muted-foreground">{detail}</p>
                </div>
                <Icon icon="ri:arrow-right-s-fill" className="ml-auto h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="page-shell relative z-10 mt-28 grid max-w-6xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h3 className="font-display max-w-md text-4xl leading-[0.95] sm:text-5xl">You rest while Evi handles the rest.</h3>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
            Evi connects with the tools and platforms you rely on every day.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 lg:justify-end">
          {appIcons.map(([icon, color, label]) => (
            <span
              key={label}
              className={`flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-base font-bold shadow-sm ${color}`}
              title={label}
            >
              <Icon icon={icon} className="h-5 w-5" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section id="pricing" className="py-24 sm:py-32">
      <div className="page-shell max-w-5xl">
        <div className="text-center">
          <p className="mb-4 text-xs font-bold uppercase text-muted-foreground">+ Pricing</p>
          <h2 className="font-display text-5xl leading-none sm:text-6xl">Plans that scale with you.</h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-muted-foreground">
            Pick a plan and use Evi as much as it fits. You are billed a flat monthly price for a generous usage
            allowance.
          </p>
          <div className="mx-auto mt-7 flex w-fit rounded-full border border-border bg-card p-1 text-xs font-semibold">
            <span className="rounded-full bg-secondary px-4 py-1.5">Monthly</span>
            <span className="px-4 py-1.5 text-muted-foreground">Yearly</span>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`flex min-h-[27rem] flex-col rounded-2xl border bg-card shadow-sm ${
                plan.featured ? "border-foreground/18 shadow-[0_22px_60px_rgba(7,8,8,0.13)] md:-mt-4 md:min-h-[29rem]" : "border-border"
              }`}
            >
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold">{plan.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{plan.note}</p>
                  </div>
                  {plan.featured ? (
                    <span className="rounded-full border border-border bg-secondary px-2 py-1 text-[0.65rem] font-semibold text-muted-foreground">
                      Popular
                    </span>
                  ) : null}
                </div>
                <p className="mt-10 text-4xl font-bold">
                  {plan.price}
                  <span className="text-sm font-medium text-muted-foreground">/month</span>
                </p>
                <p className="mt-2 text-xs text-muted-foreground">billed monthly</p>
              </div>
              <div className="border-t border-border p-6">
                <ul className="space-y-4">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-foreground/72">
                      <Icon icon="ri:checkbox-circle-fill" className="h-4 w-4 text-accent" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-auto p-6 pt-0">
                <Button className="w-full" variant={plan.featured ? "default" : "outline"}>
                  {plan.cta}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function OrbitGraphic() {
  return (
    <div className="relative mx-auto mt-12 flex aspect-[1.45] w-full max-w-md items-center justify-center lg:mt-0">
      <div className="orbit-ring orbit-ring-one" />
      <div className="orbit-ring orbit-ring-two" />
      <div className="z-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-card font-display text-3xl shadow-[0_18px_50px_rgba(7,8,8,0.12)]">
        Evi
      </div>
      {[
        ["simple-icons:discord", "Discord", "left-[24%] top-[13%] text-[#5865f2]"],
        ["simple-icons:whatsapp", "WhatsApp", "right-[18%] top-[22%] text-[#25d366]"],
        ["simple-icons:gmail", "Gmail", "bottom-[18%] left-[30%] text-[#ea4335]"],
        ["simple-icons:telegram", "Telegram", "bottom-[24%] right-[28%] text-[#229ed9]"],
      ].map(([icon, label, position]) => (
        <span
          key={label}
          className={`absolute flex h-10 w-10 items-center justify-center rounded-xl bg-card text-sm font-bold shadow-[0_10px_26px_rgba(7,8,8,0.1)] ${position}`}
          title={label}
        >
          <Icon icon={icon} className="h-5 w-5" />
        </span>
      ))}
    </div>
  );
}

function LandingFooter() {
  return (
    <footer className="relative border-t border-border/70 py-16">
      <div className="page-shell grid max-w-6xl gap-10 sm:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <BrandMark />
          <p className="mt-3 text-sm text-muted-foreground">Your personal assistant.</p>
          <div className="mt-6 flex gap-2">
            {["simple-icons:discord", "simple-icons:telegram", "simple-icons:x", "simple-icons:notion"].map((icon) => (
              <span key={icon} className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card">
                <Icon icon={icon} className="h-4 w-4 text-muted-foreground" />
              </span>
            ))}
          </div>
        </div>
        {[
          ["Product", [["Features", "#features"], ["Integrations", "#integrations"], ["Assistant", "#assistant"], ["Pricing", "#pricing"]]],
          ["Account", [["Sign in", "/auth"], ["Create account", "/auth"], ["Dashboard", "/dashboard"]]],
          ["Explore", [["Memory", "#features"], ["Automations", "#integrations"], ["Chat preview", "#assistant"]]],
        ].map(([title, links]) => (
          <div key={title}>
            <h3 className="mb-5 text-[0.65rem] font-bold uppercase tracking-[0.24em] text-muted-foreground">{title}</h3>
            <div className="space-y-4">
              {links.map(([label, href]) => (
                <a key={label} href={href} className="block text-sm text-foreground/72 transition hover:text-foreground">
                  {label}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="page-shell mt-14 flex max-w-6xl flex-col justify-between gap-4 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
        <span>© 2026 Evi</span>
        <span className="flex items-center gap-2">
          Built to live across your apps.
          <Icon icon="ri:add-fill" className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="footer-flower" />
    </footer>
  );
}
