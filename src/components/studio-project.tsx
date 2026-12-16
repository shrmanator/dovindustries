import type { ReactNode } from "react";
import { ExternalLink } from "./external-link";

type StudioProjectProps = {
  id: string;
  name: string;
  description: string;
  href: string;
  destination: string;
  children: ReactNode;
};

export function StudioProject({ id, name, description, href, destination, children }: StudioProjectProps) {
  return <article id={id} className="studio-project" aria-labelledby={`${id}-title`}>
    <h3 id={`${id}-title`}>{name}</h3>
    <p>{description}</p>
    {children}
    <ExternalLink href={href}>{destination}</ExternalLink>
  </article>;
}
