import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { spell } from "@/utils/bear-art";
import "./art-direction/standards.css";
import "./art-direction/studio.css";
import "./art-direction/plain-page.css";

export const metadata: Metadata = { title: "Page not found | Dovindustries" };

const bear = spell("404").join("\n");

export default function NotFound() {
  return <div className="studio-site plain-page not-found">
    <SiteHeader workHref="/#work" researchHref="/#research" markSrc="/images/bear-mark-clean.webp" />
    <main id="main" tabIndex={-1} className="container standards-project">
      <div className="terminal-art" aria-hidden="true"><pre>{bear}</pre></div>
      <div className="standards-copy">
        <h1>Page not found</h1>
        <Link className="text-link" href="/">Go to the homepage</Link>
      </div>
    </main>
    <SiteFooter />
  </div>;
}
