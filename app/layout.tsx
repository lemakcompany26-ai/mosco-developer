import type { Metadata, Viewport } from "next";
import Navbar from "./components/Navbar";
import BackgroundMusic from "./components/BackgroundMusic";
import PWARegister from "./components/PWARegister";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://moscodeveloper.dev"),

  title: {
    default: "MOSCO Developer | Full-Stack Web Developer",
    template: "%s | MOSCO Developer"
  },

  description:
    "MOSCO Developer builds modern websites, full-stack applications, e-commerce platforms and payment integrations.",

  applicationName: "MOSCO DEVELOPER",

  keywords: [
    "MOSCO Developer",
    "Full-stack developer",
    "Web developer",
    "React developer",
    "Next.js developer",
    "Supabase developer",
    "Nigeria"
  ],

  appleWebApp: {
    capable: true,
    title: "MOSCO DEV",
    statusBarStyle: "black-translucent"
  },

  openGraph: {
    title: "MOSCO Developer | Building Digital Experiences",
    description:
      "Modern websites, powerful applications and digital solutions.",
    url: "https://moscodeveloper.dev",
    siteName: "MOSCO Developer",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: "#07111f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <PWARegister />
        <Navbar />
        {children}
        <BackgroundMusic />
      </body>
    </html>
  );
}
