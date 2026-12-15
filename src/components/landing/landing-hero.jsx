import Link from "next/link";
import { Icon } from "@iconify/react";

import { Button } from "@/components/ui/button.jsx";

export function LandingHero() {
  return (
    <section className="hero-ink relative min-h-[58rem] overflow-hidden pt-28 sm:min-h-[62rem] lg:min-h-[66rem]">
      <div className="sketch-cloud sketch-cloud-left" />
      <div className="sketch-cloud sketch-cloud-right" />
      <div className="sketch-hills" />

      <div className="page-shell relative z-10 flex flex-col items-center text-center">
        <span className="text-lg text-primary">+</span>
        <h1 className="font-display mt-5 max-w-4xl text-[clamp(5rem,13vw,10.75rem)] leading-[0.72] text-foreground">
          Evi,
          <span className="mt-6 block text-[clamp(2.5rem,6vw,5rem)] leading-none">your personal assistant</span>
        </h1>
        <p className="mx-auto mt-8 max-w-md text-base leading-6 text-muted-foreground sm:text-lg">
          Chat naturally. Get answers. Stay organized. Evi is here to help, anytime.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/auth">
              Start chatting
              <Icon icon="ri:arrow-right-up-fill" className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="#features">Learn more</Link>
          </Button>
        </div>

        <div className="phone-preview mt-36 w-[17.5rem] max-w-[78vw] rounded-[2.25rem] border border-foreground/14 bg-card p-2 shadow-[0_32px_90px_rgba(7,8,8,0.18)] sm:mt-40">
          <div className="overflow-hidden rounded-[1.85rem] border border-foreground/8 bg-background/92">
            <div className="flex h-11 items-center justify-between px-4 text-[0.66rem] font-semibold">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-4 rounded-full bg-foreground/70" />
                <span className="h-2 w-3 rounded-[0.18rem] border border-foreground/60" />
              </span>
            </div>
            <div className="flex items-center justify-between border-y border-foreground/8 px-4 py-3">
              <Icon icon="ri:arrow-left-s-fill" className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col items-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/18 text-accent">
                  <Icon icon="ri:robot-2-fill" className="h-4 w-4" />
                </span>
                <span className="mt-1 text-[0.62rem] font-semibold">Evi</span>
              </div>
              <Icon icon="ri:vidicon-fill" className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-3 px-4 py-7 text-[0.68rem]">
              <p className="mr-auto w-fit max-w-[74%] rounded-lg rounded-bl-sm bg-secondary px-3 py-2 text-left">
                yo gang what's good
              </p>
              <p className="mr-auto w-fit max-w-[72%] rounded-lg rounded-bl-sm bg-secondary px-3 py-2 text-left">
                need help rq
              </p>
              <p className="ml-auto w-fit max-w-[74%] rounded-lg rounded-br-sm bg-accent/24 px-3 py-2 text-right text-foreground/78">
                say less, I got u
              </p>
              <p className="ml-auto w-fit max-w-[82%] rounded-lg rounded-br-sm bg-accent/18 px-3 py-2 text-right text-foreground/62">
                can u remind me to text her back
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="hero-fade" />
    </section>
  );
}

export function FinalHero() {
  return (
    <section className="final-ink relative overflow-hidden py-32 text-center sm:py-40">
      <div className="page-shell relative z-10">
        <span className="text-lg text-primary">+</span>
        <h2 className="font-display mx-auto mt-6 max-w-2xl text-5xl leading-[0.92] text-foreground sm:text-7xl">
          Your assistant, wherever you are.
        </h2>
        <p className="mx-auto mt-7 max-w-md text-base leading-7 text-muted-foreground">
          Chat with Evi across your favorite apps, get answers, stay organized, and get things done.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
              <Link href="/auth">
              Start chatting
              <Icon icon="ri:arrow-right-up-fill" className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
            <Link href="#integrations">See integrations</Link>
            </Button>
          </div>
      </div>
    </section>
  );
}
