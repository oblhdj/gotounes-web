import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/context/auth-context";
import { SITE_URL } from "@/lib/constants";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'GoTounes — Discover Tunisia. Safely.',
  description: 'Every place manually verified. Real prices in TND. Safety scores. Discover Tunisia like a local.',
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: 'GoTounes — Discover Tunisia. Safely.',
    description: 'Every place manually verified. Real prices in TND. Safety scores. Discover Tunisia like a local.',
    url: SITE_URL,
    siteName: 'GoTounes',
    images: [
      {
        url: '/gotounes.jpg',
        width: 1200,
        height: 627,
        alt: 'GoTounes — Travel Discovery for Tunisia',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GoTounes — Discover Tunisia. Safely.',
    description: 'Every place manually verified. Real prices in TND. Safety scores.',
    images: ['/gotounes.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--color-sand)] pb-16 text-[var(--color-deep)] md:pb-0">
        <AuthProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
