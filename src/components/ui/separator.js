import { cn } from "@/lib/utils";

export function Separator({ className, orientation = "horizontal", ...props }) {
  if (orientation === "vertical") {
    return (
      <div
        aria-hidden
        className={cn("h-full w-px shrink-0 bg-border", className)}
        {...props}
      />
    );
  }
  return (
    <hr
      className={cn("h-px w-full shrink-0 border-0 bg-border", className)}
      {...props}
    />
  );
}
