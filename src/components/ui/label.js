import { cn } from "@/lib/utils";

export function Label({ className, ...props }) {
  return (
    <>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: callers pass htmlFor to pair with inputs */}
      <label
        className={cn(
          "text-sm font-medium leading-none text-foreground",
          className,
        )}
        {...props}
      />
    </>
  );
}
