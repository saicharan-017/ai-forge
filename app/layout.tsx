import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

export const metadata: Metadata = {
  title: {
    default: "AI FORGE — Learn. Practice. Build. Become.",
    template: "%s · AI FORGE",
  },
  description:
    "A local-first, 8-week AI Product Engineering academy: 40 guided study days, runnable code, honest assessments, real projects, and a capstone you can ship.",
  applicationName: "AI FORGE",
  authors: [{ name: "AI FORGE" }],
  keywords: ["AI product engineering", "learning", "curriculum", "Python", "React", "LLM", "RAG"],
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#08090f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-motion="full" data-transparency="full" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
