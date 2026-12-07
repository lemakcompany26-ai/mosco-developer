
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://moscodeveloper.dev"),
  title: "MOSCO Developer | Full-Stack Web Developer",
  description:
    "MOSCO Developer builds modern websites, full-stack applications, e-commerce platforms and payment integrations.",
  keywords: [
    "MOSCO Developer",
    "Full-stack developer",
    "Web developer",
    "React developer",
    "Next.js developer",
    "Supabase developer",
    "Nigeria",
  ],
  openGraph: {
    title: "MOSCO Developer | Building Digital Experiences",
    description:
      "Modern websites, powerful applications and digital solutions.",
    url: "https://moscodeveloper.dev",
    siteName: "MOSCO Developer",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
