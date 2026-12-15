import Link from "next/link";
import { Bell, CalendarCheck, Inbox, LayoutDashboard, Search, Settings } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button.jsx";
import { BrandMark } from "@/components/brand-mark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { cn } from "@/lib/utils.js";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, active: true },
  { href: "/dashboard", label: "Inbox", icon: Inbox },
  { href: "/dashboard", label: "Tasks", icon: CalendarCheck },
  { href: "/dashboard", label: "Search", icon: Search },
  { href: "/dashboard", label: "Settings", icon: Settings },
];

export function DashboardShell({ children, user }) {
  return (
    <main className="subtle-grid min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-[16rem_1fr]">
        <aside className="hidden border-r border-white/70 bg-white/54 shadow-2xl shadow-black/5 backdrop-blur-2xl lg:flex lg:flex-col">
          <div className="border-b border-white/70 p-5">
            <Link href="/">
              <BrandMark />
            </Link>
          </div>
          <nav className="flex-1 space-y-1 p-4">
            {navItems.map(({ active, href, icon: Icon, label }) => (
              <Link
                key={label}
                className={cn(
                  "flex items-center gap-3 rounded-full px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/72 hover:text-foreground",
                  active && "bg-black text-white shadow-sm shadow-black/10 hover:bg-black hover:text-white",
                )}
                href={href}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-white/70 p-4">
            <SignOutButton className="w-full justify-start" />
          </div>
        </aside>

        <section className="min-w-0">
          <header className="sticky top-0 z-20 border-b border-white/70 bg-white/62 backdrop-blur-2xl">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
              <div className="lg:hidden">
                <Link href="/">
                  <BrandMark />
                </Link>
              </div>
              <div className="hidden lg:block">
                <p className="text-sm text-muted-foreground">Workspace</p>
                <h1 className="text-xl font-semibold tracking-normal">Dashboard</h1>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="icon" aria-label="Notifications">
                  <Bell className="h-4 w-4" />
                </Button>
                <div className="hidden rounded-full border border-white/80 bg-white/66 px-3 py-2 text-sm shadow-sm shadow-black/5 backdrop-blur sm:block">{user?.email}</div>
              </div>
            </div>
          </header>
          <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </section>
      </div>
    </main>
  );
}
