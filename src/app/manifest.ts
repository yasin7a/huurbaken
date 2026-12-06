import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Huurbaken",
    short_name: "Huurbaken",
    description: "Direct purchase of rented property in Germany",
    start_url: "/",
    display: "browser",
    background_color: "#f4f0e8",
    theme_color: "#1f3b33",
    icons: [
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
