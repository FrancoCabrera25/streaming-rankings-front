import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface DeltaInfo {
  text: string;
  positive: boolean;
  zero: boolean;
}

interface GrowthBadgeProps {
  delta: DeltaInfo;
  size?: "sm" | "md";
  showIcon?: boolean;
  label?: string;
}

/**
 * GrowthBadge — muestra el delta de crecimiento con color semántico.
 * Verde = crecimiento positivo, rojo = negativo, gris = sin cambio.
 */
export function GrowthBadge({
  delta,
  size = "md",
  showIcon = true,
  label,
}: GrowthBadgeProps) {
  const { text, positive, zero } = delta;

  const colorClass = zero
    ? "text-[var(--text-muted)] bg-[var(--surface-raised)] border-[var(--surface-border)]"
    : positive
    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    : "text-red-400 bg-red-500/10 border-red-500/20";

  const Icon = zero ? Minus : positive ? TrendingUp : TrendingDown;

  const sizeClass = size === "sm"
    ? "text-xs px-1.5 py-0.5 gap-1"
    : "text-xs px-2 py-1 gap-1.5";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border font-mono font-medium",
        colorClass,
        sizeClass
      )}
      title={label}
      aria-label={label ? `${label}: ${text}` : text}
    >
      {showIcon && <Icon size={10} aria-hidden="true" />}
      {text}
    </span>
  );
}
