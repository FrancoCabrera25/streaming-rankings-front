"use client";

/**
 * providers/ThemeProvider.tsx
 *
 * Aplica la clase "dark" al elemento <html> según el estado de Zustand.
 * Está separado del layout para evitar hydration mismatch.
 *
 * Estrategia:
 *  1. En el primer render del cliente, lee el tema del store (localStorage vía persist)
 *  2. Aplica/remueve la clase "dark" del documento
 *  3. Escucha cambios del store para actualizar en tiempo real
 */

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
  }, [theme]);

  return <>{children}</>;
}
