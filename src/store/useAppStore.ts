"use client";

/**
 * store/useAppStore.ts
 *
 * Estado global de la app con Zustand.
 * Usa el middleware `persist` para recordar el tema entre sesiones.
 *
 * Slices:
 *  - theme: "light" | "dark"  — persiste en localStorage
 *  - expandedInsight: string | null  — qué card de AI insight está abierta
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// ─────────────────────────────────────────────
// Theme slice
// ─────────────────────────────────────────────

interface ThemeSlice {
  theme: "light" | "dark";
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
}

// ─────────────────────────────────────────────
// UI slice
// ─────────────────────────────────────────────

interface UISlice {
  expandedInsightId: string | null;
  setExpandedInsight: (id: string | null) => void;
  toggleInsight: (id: string) => void;
}

// ─────────────────────────────────────────────
// Store combinado
// ─────────────────────────────────────────────

type AppStore = ThemeSlice & UISlice;

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // Theme
      theme: "dark",
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setTheme: (theme) => set({ theme }),

      // UI
      expandedInsightId: null,
      setExpandedInsight: (id) => set({ expandedInsightId: id }),
      toggleInsight: (id) =>
        set((state) => ({
          expandedInsightId: state.expandedInsightId === id ? null : id,
        })),
    }),
    {
      name: "streaming-rankings-store",
      storage: createJSONStorage(() =>
        globalThis.window === undefined
          ? {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            }
          : localStorage
      ),
      // Solo persistir el tema (no el estado de UI)
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);

// Selector convenientes
export const useTheme = () => useAppStore((s) => s.theme);
export const useToggleTheme = () => useAppStore((s) => s.toggleTheme);
export const useExpandedInsight = () =>
  useAppStore((s) => ({
    expandedInsightId: s.expandedInsightId,
    toggleInsight: s.toggleInsight,
  }));
