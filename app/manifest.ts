import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "MOSCO DEVELOPER",
    short_name: "MOSCO DEV",
    description: "Build. Automate. Grow.",
    start_url: "/?source=android-app",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#07111f",
    theme_color: "#07111f",
    categories: ["business", "education", "productivity"],
    icons: [
      {
        src: "/icons/mosco-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any"
      }
    ]
  };
}
