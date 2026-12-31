import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dad’s Groceries | Billing & Khata",
  description: "General store billing, stock, sales and customer accounts.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
