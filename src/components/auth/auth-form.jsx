"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";

export function AuthForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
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
      setError(payload.error ?? "Could not sign in.");
      setIsSubmitting(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <Card className="surface w-full max-w-md bg-white">
      <CardContent className="p-6 sm:p-8">
        <div>
          <h2 className="text-2xl font-semibold tracking-normal">Welcome back</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Use your email to continue into the Evi workspace.
          </p>
        </div>

        <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="email">
              Email
            </label>
            <Input id="email" name="email" autoComplete="email" placeholder="you@example.com" type="email" />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="password">
              Password
            </label>
            <Input
              id="password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              type="password"
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button disabled={isSubmitting} type="submit" size="lg" className="w-full">
            {isSubmitting ? "Signing in" : "Sign in"}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm">
          <Link className="text-primary hover:underline" href="/">
            Local accounts are created on sign in
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/">
            Forgot password?
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
