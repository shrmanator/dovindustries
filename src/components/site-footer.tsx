import type { ReactNode } from "react";
import { ExternalLink } from "./external-link";
import Link from "next/link";
type SiteFooterProps = { id?: string; homeHref?: string; invitation?: string; description?: string; picture?: ReactNode };

export function SiteFooter({ id = "contact", homeHref = "/", invitation = "Work with us.",
  description = "For research collaboration or enquiries about our products.", picture }: SiteFooterProps) {
  return <footer id={id} className="site-footer">
      <div className="container">
        <div className="footer-intro">
          <div className="footer-invitation"><h2>{invitation}</h2>{description && <p>{description}</p>}</div>
          <a className="text-link contact-link" href="mailto:contact@dovindustries.com">contact@dovindustries.com</a>
          {picture}
        </div>
        <div className="footer-bottom"><Link href={homeHref} className="footer-brand">dovindustries</Link><span>© {new Date().getFullYear()}</span><ExternalLink href="https://github.com/shrmanator">GitHub</ExternalLink></div>
      </div>
    </footer>;
}
