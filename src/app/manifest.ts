import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Huurbaken",
    short_name: "Huurbaken",
    description: "Direct purchase of rented property in Germany",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#0f0d0a",
    icons: [
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
