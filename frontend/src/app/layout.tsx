import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Navbar } from "@/components/layout/Navbar";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { StayoraProvider } from "@/lib/stayora-store";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stayora — Find Your Place. Feel at Home.",
  description:
    "Transparent PG, flat, hostel, and co-living discovery for students and working professionals across India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-ivory text-espresso">
        <StayoraProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileBottomNav />
          <ToastContainer />
        </StayoraProvider>
      </body>
    </html>
  );
}
