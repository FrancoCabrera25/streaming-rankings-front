"use client";

import { useTheme, useToggleTheme } from "@/store/useAppStore";
import { Sun, Moon } from "lucide-react";

/**
 * ThemeToggle
 *
 * Botón accesible para alternar entre light y dark mode.
 * Lee y escribe en el Zustand store; el ThemeProvider aplica
 * la clase "dark" al <html> en respuesta al cambio del store.
 */
export function ThemeToggle() {
  const theme = useTheme();
  const toggle = useToggleTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      aria-pressed={isDark}
      className="w-9 h-9 rounded-lg border border-[var(--surface-border)] bg-[var(--surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/50 transition-all hover:scale-105 active:scale-95"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
