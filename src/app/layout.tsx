import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Hind_Siliguri,
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { TopRouteLoader } from "@/components/ui";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    template: "%s | Pangea Atlas",
    default: "Pangea Atlas — Interactive Earth & Science Labs",
  },
  description:
    "Pangea Atlas — Editorial Earth & STEM readings with KaTeX typography and isolated interactive HTML5 & Three.js laboratories.",
  openGraph: {
    title: "Pangea Atlas — Interactive Earth & Science Labs",
    description:
      "Editorial Earth & STEM readings with KaTeX typography and isolated interactive HTML5 & Three.js laboratories.",
    siteName: "Pangea Atlas",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${plusJakartaSans.variable} ${hindSiliguri.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script>{THEME_INIT_SCRIPT}</script>
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] font-sans text-[var(--ink-primary)] selection:bg-[var(--accent-primary)]/20 selection:text-[var(--ink-primary)]">
        <Suspense fallback={null}>
          <TopRouteLoader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
