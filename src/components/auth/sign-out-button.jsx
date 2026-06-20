"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button.jsx";

export function SignOutButton({ className }) {
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.push("/");
    router.refresh();
  };

  return (
    <Button className={className} onClick={handleSignOut} type="button" variant="ghost">
      <LogOut className="h-4 w-4" />
      Sign out
    </Button>
  );
}
