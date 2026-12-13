import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { getCurrentActor } from '@/server/auth/session';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-mono',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2B68C4',
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || 'https://valueous.onrender.com'
  ),
  title: {
    default: 'VALUEOUS — Proof-Backed Creator Commerce in INR',
    template: '%s | VALUEOUS',
  },
  description:
    'Businesses list products with INR campaign wallets, Creators share tracked promo codes and ASCI #ad kits, and Customers discover verified offers.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'VALUEOUS',
    title: 'VALUEOUS — Proof-Backed Creator Commerce in INR',
    description:
      'D2C brands pay only for tracked sales. Creators earn per sale in INR. Customers discover proof-backed offers.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VALUEOUS — Proof-Backed Creator Commerce in INR',
    description:
      'D2C brands pay only for tracked sales. Creators earn per sale in INR. Customers discover proof-backed offers.',
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'VALUEOUS',
  description:
    'Three-sided value-discovery and creator commerce platform settled in INR.',
  url: 'https://valueous.onrender.com',
  areaServed: 'IN',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getCurrentActor();
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

  return (

    <html lang="en">
      <body className="flex min-h-screen flex-col bg-surface-canvas text-ink-950 antialiased">

    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <head>
        <meta charSet="UTF-8" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-[#f8f7f4] font-sans text-ink-950 antialiased">

        <ToastProvider>
          <AuthProvider initialActor={actor}>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-ink-950 focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
            >
              Skip to main content
            </a>

            <Navbar demoMode={demoMode} />

            <main
              id="main-content"

              className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-5 sm:px-6 lg:px-8"

              className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 md:pb-8 lg:px-8"

            >
              {children}
            </main>

            <Footer />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
