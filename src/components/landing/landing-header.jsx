import Link from "next/link";
import { Icon } from "@iconify/react";

import { BrandMark } from "@/components/brand-mark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { getCurrentUser } from "@/lib/auth.js";

export async function LandingHeader() {
  const user = await getCurrentUser();
  const isSignedIn = Boolean(user);

  return (
    <header className="fixed inset-x-0 top-5 z-40 px-4">
      <div className="mx-auto flex h-14 w-full max-w-[51rem] items-center justify-between rounded-full border border-white/80 bg-white/76 px-4 shadow-[0_18px_50px_rgba(7,8,8,0.08)] backdrop-blur-2xl sm:px-5">
        <Link href="/" aria-label="Evi home" className="shrink-0">
          <BrandMark className="[&>div]:h-7 [&>div]:w-7 [&>div]:rounded-full [&>span]:text-sm" />
        </Link>
        <nav className="hidden items-center gap-8 text-xs font-semibold text-foreground/72 md:flex">
          <Link className="transition-colors hover:text-foreground" href="#features">
            Features
          </Link>
          <Link className="transition-colors hover:text-foreground" href="#integrations">
            Integrations
          </Link>
          <Link className="transition-colors hover:text-foreground" href="#assistant">
            What Evi can do
          </Link>
          <Link className="transition-colors hover:text-foreground" href="#pricing">
            Pricing
          </Link>
        </nav>
        <nav className="flex items-center">
          <Button asChild size="sm">
            <Link href={isSignedIn ? "/dashboard" : "/auth"}>
              {isSignedIn ? "Open" : "Login"}
              <Icon icon="ri:arrow-right-up-fill" className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
