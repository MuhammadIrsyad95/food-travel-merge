import type { MetadataRoute } from "next";

/** Lets "Add to Home screen" open the game like an app, without browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Food & Travel Merge",
    short_name: "Food Merge",
    description: "A cosy merge puzzle: run a travelling restaurant and taste your way around the world.",
    start_url: "/",
    display: "fullscreen",
    // both ways round; the game itself asks for portrait when the player wants it
    orientation: "any",
    background_color: "#ffe9df",
    theme_color: "#ffe9df",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
