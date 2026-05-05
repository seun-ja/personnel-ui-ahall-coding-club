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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Patient Portal",
  description: "Manage your appointments and health records",
  openGraph: {
    title: "Patient Portal",
    description: "Manage your appointments and health records",
    images: [
      {
        url: "/favicon.ico",
        width: 1200,
        height: 630,
        alt: "Manage your appointments and health records",
      },
    ],
    siteName: "Patient Portal",
  },
  twitter: {
    card: "summary_large_image",
    title: "Patient Portal",
    description: "Manage your appointments and health records",
    images: ["/favicon.ico"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
