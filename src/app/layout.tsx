import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Food & Travel Merge",
  description: "A cosy merge puzzle: run a travelling restaurant and taste your way around the world.",
  appleWebApp: { capable: true, title: "Food Merge", statusBarStyle: "default" },
  icons: {
    apple: "/icons/apple-touch.png",
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%23ff5d7a'/><path d='M58 8 24 56h20l-6 36 38-52H54l12-32z' fill='%23ffd83a'/></svg>",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffe9df",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
