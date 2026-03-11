import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Get Started - Insurance Quote",
  description: "Answer a few quick questions to get your insurance quote.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
