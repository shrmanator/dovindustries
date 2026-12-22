import Script from "next/script";
import { DM_Sans, Source_Serif_4 } from "next/font/google";
import { clarityScript, structuredData } from "./site-metadata";
import "./globals.css";
export { metadata, viewport } from "./site-metadata";
const display = Source_Serif_4({ weight: "400", style: ["normal", "italic"], variable: "--font-display", subsets: ["latin"], display: "swap" });
const sans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" });
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <head>{structuredData.map((entry) => <script key={entry.id} type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(entry.schema) }} />)}</head>
    <body className={`${sans.variable} ${display.variable}`}>
      {children}
      <Script id="clarity-script" strategy="lazyOnload" dangerouslySetInnerHTML={{ __html: clarityScript }} />
    </body>
  </html>;
}
