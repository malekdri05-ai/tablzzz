import { cn } from "@/lib/utils";

type BadgeVariant =
  | "free"
  | "occupied"
  | "on_hold"
  | "bill_requested"
  | "pending"
  | "sent_to_kitchen"
  | "in_progress"
  | "ready"
  | "served"
  | "completed"
  | "default";

const variantStyles: Record<BadgeVariant, string> = {
  free: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
  occupied: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  on_hold: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  bill_requested: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  pending: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  sent_to_kitchen: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  in_progress: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  ready: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  served: "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500",
  completed: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  default: "bg-muted text-muted-foreground",
};

const variantLabels: Record<BadgeVariant, string> = {
  free: "Free",
  occupied: "Occupied",
  on_hold: "On Hold",
  bill_requested: "Bill Requested",
  pending: "Pending",
  sent_to_kitchen: "In Queue",
  in_progress: "Cooking",
  ready: "Ready",
  served: "Served",
  completed: "Done",
  default: "",
};

interface BadgeProps {
  variant?: BadgeVariant;
  label?: string;
  className?: string;
  pulse?: boolean;
}

export function Badge({ variant = "default", label, className, pulse }: BadgeProps) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide",
        variantStyles[variant],
        className
      )}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", {
            "bg-red-500": variant === "bill_requested",
            "bg-amber-500": variant === "occupied",
            "bg-blue-500": variant === "on_hold",
          })} />
          <span className={cn("relative inline-flex rounded-full h-1.5 w-1.5", {
            "bg-red-500": variant === "bill_requested",
            "bg-amber-500": variant === "occupied",
            "bg-blue-500": variant === "on_hold",
          })} />
        </span>
      )}
      {label ?? variantLabels[variant]}
    </span>
  );
}
