import type { ReactNode } from "react";
import { ExternalLink } from "./external-link";
import Link from "next/link";

const email = "contact@dovindustries.com";

/** One quiet line that asks for nothing. The homepage closes on a picture above it. */
export function SiteFooter({ id = "contact", homeHref = "/", picture }: { id?: string; homeHref?: string; picture?: ReactNode }) {
  return <footer id={id} className="site-footer">
    <div className="container">
      {picture}
      <div className="footer-bottom">
        <Link href={homeHref} className="footer-brand">dovindustries</Link>
        <span>© {new Date().getFullYear()}</span>
        <a className="footer-email" href={`mailto:${email}`}>{email}</a>
        <ExternalLink href="https://github.com/shrmanator">GitHub</ExternalLink>
      </div>
    </div>
  </footer>;
}
