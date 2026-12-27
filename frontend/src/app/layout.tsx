import type { Metadata } from "next";
import { Caveat, DM_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans"
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk"
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains"
});
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-script"
});

export const metadata: Metadata = {
  title: "MARK DEVICE — Complete Packaging Solution & Machinery Catalog",
  description:
    "One-stop packaging machinery importer offering horizontal flow wrappers, vertical VFFS, premade pouch, vacuum pouch, cartoning, robotic case packing, and food processing systems."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${spaceGrotesk.variable} ${jetbrains.variable} ${caveat.variable}`}
    >
      <body className="font-sans antialiased bg-[#070b14] text-slate-100 selection:bg-[#ea671f]/35 selection:text-white">
        {children}
      </body>
    </html>
  );
}
