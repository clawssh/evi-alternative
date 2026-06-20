import Link from "next/link";

import { AuthForm } from "@/components/auth/auth-form.jsx";
import { BrandMark } from "@/components/brand-mark.jsx";

export function AuthPage() {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[0.92fr_1.08fr]">
      <section className="flex flex-col justify-between border-r bg-white p-6 sm:p-8">
        <Link href="/" aria-label="Evi home">
          <BrandMark />
        </Link>
        <div className="hidden max-w-md lg:block">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">Secure workspace</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-normal">
            Sign in and keep every conversation connected to the work that matters.
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">Private by default. Built for focused daily work.</p>
      </section>
      <section className="flex items-center justify-center p-6">
        <AuthForm />
      </section>
    </main>
  );
}
