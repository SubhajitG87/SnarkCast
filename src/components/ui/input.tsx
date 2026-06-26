import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          "flex h-9 w-full min-w-0 rounded-md border border-white/30 bg-white/70 px-3 py-1 text-sm outline-none ring-blue-500/40 transition placeholder:text-slate-500 focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-slate-950/40 dark:placeholder:text-slate-400",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
