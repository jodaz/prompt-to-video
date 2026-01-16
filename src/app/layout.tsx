import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veo Studio | AI Product-to-Video Generator",
  description: "Transform your product images into cinematic videos using Google Veo 3.1",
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
