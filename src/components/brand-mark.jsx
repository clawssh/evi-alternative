import { Icon } from "@iconify/react";

import { cn } from "@/lib/utils.js";

export function BrandMark({ className, showName = true }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Icon icon="ri:robot-2-fill" className="h-5 w-5" />
      </div>
      {showName ? <span className="text-lg font-semibold tracking-tight">Evi</span> : null}
    </div>
  );
}
