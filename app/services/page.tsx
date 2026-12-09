
import type { Metadata } from "next";
import ServicesContent from "../../components/ServicesContent";

export const metadata: Metadata = {
  title: "Services & Pricing | MOSCO Developer",
  description:
    "Explore professional developer services, website development, full-stack applications, e-commerce and custom digital solutions. View service prices in USD.",
};

export default function ServicesPage() {
  return <ServicesContent />;
}
