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

const title = "LHEO Global Energy | Independent Petroleum Brokerage";
const description =
  "Independent petroleum brokerage for international EN590 diesel and U.S. wholesale fuel inquiries.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.lheoglobalenergy.com"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "LHEO Global Energy",
    images: [{ url: "/lheo-globe-mark.webp", width: 768, height: 512, alt: "LHEO Global Energy, LLC" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/lheo-globe-mark.webp"],
    title,
    description,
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
