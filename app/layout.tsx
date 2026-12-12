import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const mainFont = Space_Grotesk({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dev Gupta | Backend Developer",
  description:
    "Dev Gupta's personal website and portfolio showcasing backend development projects and skills.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body
        className={`${mainFont.className} flex min-h-screen flex-col bg-surface text-brand-white antialiased`}
      >
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
