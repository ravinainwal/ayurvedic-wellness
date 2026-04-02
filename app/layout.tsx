import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ayurvedic Wellness Assessment — Discover Your Constitution",
  description:
    "Answer 18 questions to discover your Prakriti (Ayurvedic constitution), detect current imbalances, and receive a complete personalized wellness plan.",
  openGraph: {
    title: "Discover Your Ayurvedic Constitution",
    description:
      "Free 5-minute assessment. Get your Prakriti, detect imbalances, and receive a personalized food, cleansing, and wellness plan.",
    type: "website",
  },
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
