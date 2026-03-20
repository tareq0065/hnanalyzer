import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Bookmark } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Smart Hacker News",
  description: "AI-powered Hacker News reader",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-background antialiased`}>
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2 font-bold text-lg">
              <span className="bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm">Y</span>
              <span>Smart HN</span>
            </Link>
            <nav className="flex items-center space-x-4 text-sm font-medium">
              <Link href="/" className="transition-colors hover:text-foreground/80 text-foreground">
                Feed
              </Link>
              <Link href="/bookmarks" className="transition-colors hover:text-foreground/80 text-foreground flex items-center gap-1">
                <Bookmark className="w-4 h-4" /> Bookmarks
              </Link>
            </nav>
          </div>
        </header>
        <main className="container mx-auto py-6 px-4">
          {children}
        </main>
      </body>
    </html>
  );
}
