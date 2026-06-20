import Link from "next/link";

import { BrandMark } from "@/components/brand-mark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { getCurrentUser } from "@/lib/auth.js";

export async function LandingHeader() {
  const user = await getCurrentUser();
  const isSignedIn = Boolean(user);

  return (
    <header className="border-b bg-white/86 backdrop-blur">
      <div className="page-shell flex h-16 items-center justify-between">
        <Link href="/" aria-label="Evi home">
          <BrandMark />
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild>
            <Link href={isSignedIn ? "/dashboard" : "/auth"}>{isSignedIn ? "Dashboard" : "Sign in"}</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
