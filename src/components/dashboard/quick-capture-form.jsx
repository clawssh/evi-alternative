"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";

export function QuickCaptureForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      setError(payload.error ?? "Could not save that item.");
      setIsSaving(false);
      return;
    }

    setTitle("");
    setIsSaving(false);
    router.refresh();
  };

  return (
    <form className="grid gap-2 sm:grid-cols-[1fr_auto]" onSubmit={handleSubmit}>
      <div>
        <Input
          aria-label="Capture a task or note"
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Capture a task, message, or reminder"
          value={title}
        />
        {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
      </div>
      <Button disabled={isSaving} type="submit">
        <Plus className="h-4 w-4" />
        {isSaving ? "Saving" : "Capture"}
      </Button>
    </form>
  );
}
