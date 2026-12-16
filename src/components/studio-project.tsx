import Image from "next/image";
import type { ReactNode } from "react";
import { LinkIcon } from "./external-link";

type StudioProjectProps = {
  id: string;
  name: string;
  description: string;
  href: string;
  cover: string;
  example: string;
  children: ReactNode;
};

export function StudioProject({ id, name, description, href, cover, example, children }: StudioProjectProps) {
  return <article id={id} className="studio-project" aria-labelledby={`${id}-title`}>
    <a href={href} target="_blank" rel="noopener noreferrer" className="project-cover">
      <Image src={cover} width={1280} height={960} alt=""
        sizes="(max-width: 700px) 90vw, (max-width: 1378px) 44vw, 600px" />
      <h3 id={`${id}-title`}>{name}<LinkIcon /><span className="visually-hidden"> (opens in a new tab)</span></h3>
    </a>
    <p>{description}</p>
    <details className="project-detail-panel">
      <summary>{example}</summary>
      {children}
    </details>
  </article>;
}
