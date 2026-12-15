import { cn } from "@/lib/utils.js";

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-full border border-white/80 bg-white/70 px-4 py-2 text-sm shadow-sm shadow-black/5 outline-none backdrop-blur transition-shadow placeholder:text-muted-foreground focus-visible:ring-4 focus-visible:ring-ring/60",
        className,
      )}
      {...props}
    />
  );
}
