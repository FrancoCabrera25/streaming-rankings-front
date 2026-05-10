import type { Metadata, Viewport } from "next";
import { Oswald, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// ─────────────────────────────────────────────
// Fuentes — cargadas con next/font (zero layout shift)
// ─────────────────────────────────────────────

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

// ─────────────────────────────────────────────
// Metadata SEO
// ─────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    default: "Streaming Rankings AR",
    template: "%s | Streaming Rankings AR",
  },
  description:
    "Ranking en tiempo real de los streamers y youtubers argentinos más grandes. Análisis diario de crecimiento con inteligencia artificial.",
  keywords: ["streaming", "ranking", "argentina", "youtube", "twitch", "youtubers"],
  openGraph: {
    title: "Streaming Rankings AR",
    description: "El ranking definitivo del streaming argentino",
    type: "website",
    locale: "es_AR",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#080C18" },
    { media: "(prefers-color-scheme: light)", color: "#F3F6FC" },
  ],
};

// ─────────────────────────────────────────────
// Layout raíz
// ─────────────────────────────────────────────

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${oswald.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} min-h-screen flex flex-col`}
      >
        <ThemeProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
      <GoogleAnalytics gaId="G-DJ6TRC4V7Y" />
    </html>
  );
}
