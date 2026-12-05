import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Polaris Pulse · Beta Client Portal",
  description: "Polaris Pulse by Polaris Pro Clean: service reports, photos, feedback and billing.",
  robots: { index: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
