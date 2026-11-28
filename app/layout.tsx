import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ofarming.xyz"),

  title: "OFarming | EN590 Buyer & Supplier Verification",

  description:
    "Connecting international EN590 10 PPM diesel buyers, suppliers, refineries and mandates through structured intake, due diligence and buyer/supplier matching.",

  openGraph: {
    title: "OFarming | EN590 Buyer & Supplier Verification",
    description:
      "Connect. Verify. Facilitate. Connecting international diesel buyers, suppliers, refineries and mandates.",
    url: "https://ofarming.xyz",
    siteName: "OFarming",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "OFarming | EN590 Buyer & Supplier Verification",
    description:
      "Connect. Verify. Facilitate. International EN590 10 PPM diesel trade.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
