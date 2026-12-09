
import type { Metadata } from "next";
import AboutClient from "./AboutClient";

export const metadata: Metadata = {
  title: "My Story | MOSCO Developer",
  description:
    "Discover the journey, education, projects, vision and development philosophy of MOSCO Developer.",
  openGraph: {
    title: "My Story | MOSCO Developer",
    description:
      "From discovering programming to building full-stack digital products independently.",
    type: "profile",
  },
};

export default function AboutPage() {
  return <AboutClient />;
}
