import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Claude Learning Hub", description: "A visual study companion for Claude developer foundations." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}