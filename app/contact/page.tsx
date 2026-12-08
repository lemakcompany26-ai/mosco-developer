import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact | Hire MOSCO Developer",
  description:
    "Submit a project request to MOSCO Developer for websites, apps, e-commerce and software development.",
};

export default function ContactPage() {
  return <ContactForm />;
}
