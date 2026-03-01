import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ComponentHub — React Component Marketplace",
  description: "shadcn meets TailwindUI, but $9/mo. Buy and sell React components.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
