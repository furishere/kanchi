
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";

const publicSans = localFont({
  src: [
    {
      path: "../public/fonts/public-sans/PublicSans-Variable.ttf",
      style: "normal",
      weight: "400 600",
    },
    {
      path: "../public/fonts/public-sans/PublicSans-Italic-Variable.ttf",
      style: "italic",
      weight: "400 600",
    },
  ],
  variable: "--font-public-sans",
  display: "swap",
});

const newsreader = localFont({
  src: [
    {
      path: "../public/fonts/newsreader/newsreader-variable.ttf",
      style: "normal",
      weight: "300 700",
    },
    {
      path: "../public/fonts/newsreader/newsreader-italic-variable.ttf",
      style: "italic",
      weight: "300 700",
    },
  ],
  variable: "--font-newsreader",
  display: "swap",
});

const ibmplexmono = localFont({
  src: [
    {
      path: "../public/fonts/ibm-plex-mono/IBMPlexMono-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/ibm-plex-mono/IBMPlexMono-Medium.ttf",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kanchi",
  description:
    "Kanchi is an anonymous place to say what you can't say anywhere else.",
  manifest: "/manifest.webmanifest",
    icons: {
    icon: "/icons/logo.png",
    apple: "/icons/logo.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Kanchi",
  },
  verification : {
    google : "google96138d40c4dcec9a"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${publicSans.variable} ${ibmplexmono.variable} ${newsreader.variable} antialiased`}
    >
      <body className="bg-background text-foreground min-h-screen overflow-x-hidden">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
