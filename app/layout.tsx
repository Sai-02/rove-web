import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import "./rove.css";
import "./studio.css";
import "./editorial.css";
import { origin } from "@/lib/image-tools";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(origin || "http://127.0.0.1:3000"),
  title: "ROVE | Technology for everyday work",
  description: "ROVE is a technology company building practical tools for everyday digital tasks.",
  robots: origin ? undefined : { index: false, follow: false },
  authors: [{ name: "ROVE Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(()=>{let mode="system";try{mode=localStorage.getItem("rove-theme")||mode}catch{}const root=document.documentElement;root.dataset.theme=mode;root.classList.toggle("dark",mode==="dark"||(mode==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))})()`,
          }}
        />
      </head>
      <body className="bg-background text-foreground flex min-h-full flex-col font-sans">
        <Navbar />
        <main className="flex flex-grow flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
