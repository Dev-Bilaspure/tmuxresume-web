import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const mona = localFont({
  src: "./fonts/MonaSans.woff2",
  variable: "--font-mona",
  weight: "400 800",
  display: "swap",
});

const neon = localFont({
  src: "./fonts/MonaspaceNeon.woff2",
  variable: "--font-neon",
  weight: "300 700",
  display: "swap",
  adjustFontFallback: false,
});

const description =
  "Save and restore tmux sessions across reboots, including your Claude Code, Codex and OpenCode conversations.";

export const metadata: Metadata = {
  metadataBase: new URL("https://tmuxresume.vercel.app"),
  title: {
    default: "tmuxresume: save and restore tmux sessions across reboots",
    template: "%s · tmuxresume",
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "tmuxresume",
    title: "tmuxresume: save and restore tmux sessions across reboots",
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0d1218",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mona.variable} ${neon.variable}`}>
      <body>{children}</body>
    </html>
  );
}
