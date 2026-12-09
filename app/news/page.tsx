
import type { Metadata } from "next";
import NewsList from "../../components/NewsList";

export const metadata: Metadata = {
  title: "News & Latest Updates | MOSCO Developer",
  description:
    "Read the latest announcements, offers, project updates and news from MOSCO Developer.",
};

export default function NewsPage() {
  return <NewsList />;
}
