"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";

import { Button } from "@/components/ui/button.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { cn } from "@/lib/utils.js";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isRegistering = mode === "register";

  const switchMode = (nextMode) => {
    if (isSubmitting || nextMode === mode) {
      return;
    }

    setMode(nextMode);
    setError("");
    setShowPassword(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const response = await fetch(isRegistering ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      setError(payload.error ?? (isRegistering ? "Could not create account." : "Could not sign in."));
      setIsSubmitting(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <Card className="w-full max-w-md rounded-2xl border-white/75 bg-white/80 shadow-[var(--shadow-panel)] backdrop-blur-xl">
      <CardContent className="p-6 sm:p-8">
        <div>
          <h2 className="font-display text-3xl tracking-tight">{isRegistering ? "Create your account" : "Welcome back"}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {isRegistering ? "Set up your Evi workspace with an email and password." : "Sign in to pick up right where you left off."}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-full border border-border/70 bg-muted/60 p-1">
          <button
            className={cn(
              "h-9 rounded-full text-sm font-semibold transition",
              isRegistering ? "text-muted-foreground hover:text-foreground" : "bg-primary text-primary-foreground shadow-sm shadow-black/10",
            )}
            disabled={isSubmitting}
            onClick={() => switchMode("login")}
            type="button"
          >
            Sign in
          </button>
          <button
            className={cn(
              "h-9 rounded-full text-sm font-semibold transition",
              isRegistering ? "bg-primary text-primary-foreground shadow-sm shadow-black/10" : "text-muted-foreground hover:text-foreground",
            )}
            disabled={isSubmitting}
            onClick={() => switchMode("register")}
            type="button"
          >
            Create account
          </button>
        </div>

        <form className="mt-7 grid gap-5" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="email">
              Email
            </label>
            <div className="relative">
              <Icon icon="ri:mail-line" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" name="email" autoComplete="email" className="h-11 rounded-xl bg-white pl-9" placeholder="you@email.com" required type="email" />
            </div>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              {isRegistering ? <span className="text-xs text-muted-foreground">At least 8 characters</span> : null}
            </div>
            <div className="relative">
              <Icon icon="ri:lock-2-line" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                name="password"
                autoComplete={isRegistering ? "new-password" : "current-password"}
                className="h-11 rounded-xl bg-white pl-9 pr-11"
                placeholder={isRegistering ? "Create a password" : "Enter your password"}
                minLength={isRegistering ? 8 : undefined}
                required
                type={showPassword ? "text" : "password"}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-black/[0.045] hover:text-foreground"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
              >
                <Icon icon={showPassword ? "ri:eye-off-line" : "ri:eye-line"} className="h-4 w-4" />
              </button>
            </div>
          </div>
          {error ? (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              <Icon icon="ri:error-warning-fill" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
          <Button className="h-11 w-full rounded-xl text-sm font-semibold" disabled={isSubmitting} size="lg" type="submit">
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Icon icon="ri:loader-4-line" className="h-4 w-4 animate-spin" />
                {isRegistering ? "Creating account" : "Signing in"}
              </span>
            ) : isRegistering ? (
              "Create account"
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm">
          <button className="font-medium text-foreground/80 transition hover:text-foreground hover:underline" onClick={() => switchMode(isRegistering ? "login" : "register")} type="button">
            {isRegistering ? "Already have an account?" : "Need an account?"}
          </button>
          <a className="text-muted-foreground transition hover:text-foreground" href="/">
            Back home
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
