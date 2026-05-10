import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  as?: "div" | "article" | "section";
}

/**
 * Card — contenedor base reutilizable.
 * Usa CSS variables para adaptarse automáticamente al tema.
 */
export function Card({ children, className, hoverable = false, as: Tag = "div" }: CardProps) {
  return (
    <Tag
      className={cn(
        "rounded-xl border border-[var(--surface-border)] bg-[var(--surface)]",
        hoverable && "card-hover cursor-pointer",
        className
      )}
    >
      {children}
    </Tag>
  );
}
