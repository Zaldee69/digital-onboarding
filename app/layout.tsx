import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { TopBar } from "@/components/layout/TopBar";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Digital Onboarding — Tilaka Nusa Teknologi",
  description: "Registrasi perusahaan untuk layanan Starsign oleh PT Tilaka Nusa Teknologi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className={`${plusJakarta.className} min-h-full flex flex-col bg-gray-50`}>
        <TopBar />
        {children}
        <Toaster position="bottom-center" richColors />
      </body>
    </html>
  );
}
