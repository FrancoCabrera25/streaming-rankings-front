import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  /** Cantidad de líneas a renderizar (modo párrafo) */
  lines?: number;
}

export function Skeleton({ className, lines }: SkeletonProps) {
  if (lines && lines > 1) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-3 bg-[var(--surface)] rounded animate-pulse",
              i === lines - 1 && "w-3/4",
              className
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn("bg-[var(--surface)] rounded animate-pulse", className)}
      aria-hidden="true"
    />
  );
}
