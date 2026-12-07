import type { Metadata, Viewport } from "next";
import { Newsreader, Outfit } from "next/font/google";
import { Providers } from "@/components/providers";
import { clerkConfigured } from "@/lib/auth";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { default: "Janaya", template: "%s · Janaya" },
  description: "Kurtis, suit sets and lehengas for women, from a single shop in Mumbai.",
};

export const viewport: Viewport = { themeColor: "#6b0755" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = (
    <html lang="en" className={`${outfit.variable} ${newsreader.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );

  if (!clerkConfigured()) return content;
  const { ClerkProvider } = await import("@clerk/nextjs");
  return <ClerkProvider>{content}</ClerkProvider>;
}
