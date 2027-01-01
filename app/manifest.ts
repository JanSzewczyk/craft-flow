import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: "#1a202c", // Matches Tailwind's bg-app-background
    description: "A modern Next.js application with Tailwind CSS.",
    display: "standalone",
    name: "Craft Flow",
    short_name: "Craft Flow",
    start_url: "/",
    theme_color: "#1a202c" // Matches Tailwind's bg-app-background
  };
}
