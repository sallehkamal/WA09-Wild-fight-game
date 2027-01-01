import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wild Apex | Squad Battler",
  description:
    "Choose a starter, recruit predators and defeat 18 rival squads in a turn-based wildlife campaign.",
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
