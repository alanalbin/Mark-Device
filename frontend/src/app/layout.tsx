import type { Metadata } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-plus-jakarta"
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains"
});

export const metadata: Metadata = {
  title: "MARK DEVICE — Complete Packaging Solution & Machinery Catalog",
  description:
    "One-stop packaging machinery importer offering horizontal flow wrappers, vertical VFFS, premade pouch, vacuum pouch, cartoning, robotic case packing, and food processing systems."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased text-slate-900 bg-[#faf9f7]">
        {children}
        <Script src="https://cdn.aidesigner.ai/effects/runtime/v1.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
