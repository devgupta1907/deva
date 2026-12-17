import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { baseUrl } from "@/config/nav";
import { portfolioRepo } from "@/lib/repositories";

const socials = await portfolioRepo.getSocials();
 
const mainFont = Space_Grotesk({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Dev Gupta | Backend Developer",
    template: "%s | Dev Gupta",
  },
  description:
    "Dev Gupta's personal website and portfolio showcasing backend development projects and skills.",
  openGraph: {
    url: baseUrl,
    siteName: "Dev Gupta",
    title: "Dev Gupta | Backend Developer",
    description:
      "Backend engineering, cloud infrastructure, and AI-powered tools.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Dev Gupta",
  url: baseUrl,
  jobTitle: "Technical Engineer",
  worksFor: {
    "@type": "Organization",
    name: "Just Apps Pvt Ltd",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Indian Institute of Technology Madras",
  },
  sameAs: socials
    .filter((s) => s.name !== "Email")
    .map((s) => s.href),
};

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body
        className="flex min-h-screen flex-col font-sans bg-surface text-brand-white antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
