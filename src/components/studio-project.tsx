import type { ReactNode } from "react";
import { LinkIcon } from "./external-link";

type StudioProjectProps = {
  id: string;
  name: string;
  description: string;
  href: string;
  children: ReactNode;
};

export function StudioProject({ id, name, description, href, children }: StudioProjectProps) {
  return <article id={id} className="studio-project" aria-labelledby={`${id}-title`}>
    <a href={href} target="_blank" rel="noopener noreferrer" className="project-cover">
      <h3 id={`${id}-title`}>{name}<LinkIcon /><span className="visually-hidden"> (opens in a new tab)</span></h3>
    </a>
    <p>{description}</p>
    {children}
  </article>;
}
