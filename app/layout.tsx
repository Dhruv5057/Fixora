import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fixora | Home Services",
  description: "Request professional home services at your doorstep.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}