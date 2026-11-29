import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Home Check · independent Urban Company concept", description: "Check what a home problem needs before you call anyone. Independent student prototype, not an Urban Company product.", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en-IN"><body>{children}</body></html>);
}
