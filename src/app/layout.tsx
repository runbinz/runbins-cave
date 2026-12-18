import "../styles/globals.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Runbin’s Cave · Runbin Zhou",
  description:
    "Explore Runbin Zhou’s projects, experience and life as a computer science student at Boston University.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
