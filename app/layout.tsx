import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header/Header";
import AppProviders from "@/components/AppProviders";

const geist = Geist({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RentalCar | Car Rental Service",
  description: "Find, filter and rent cars online with RentalCar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.className}>
      <body>
        <Header />
        <main>{children}</main>
        <AppProviders />
      </body>
    </html>
  );
}
