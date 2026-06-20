import { cn } from "@/lib/utils.js";

export function Card({ className, ...props }) {
  return <div className={cn("rounded-[var(--radius)] border border-border bg-card text-card-foreground", className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn(className)} {...props} />;
}
