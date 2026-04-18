import { cn } from "@/lib/utils";

const variants = {
  default: "border-border bg-muted text-foreground",
  destructive: "border-destructive bg-background text-destructive",
};

export function Alert({ className, variant = "default", ...props }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-md border px-4 py-3 text-sm",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }) {
  return (
    <h4 className={cn("mb-1 font-medium leading-none", className)} {...props} />
  );
}

export function AlertDescription({ className, ...props }) {
  return <div className={cn("text-sm opacity-90", className)} {...props} />;
}
