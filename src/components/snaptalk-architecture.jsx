import React from 'react';

const diagramPath = '/assets/snaptalk-architecture.webp';
const diagramAlt = 'SnapTalk system architecture: Flutter, desktop, web, and device clients connect through Traefik to the application layer. FastAPI services connect with AI models and language tools, Celery workers, PostgreSQL, Mailpit, Mailgun, Cloudinary, Redis, and RabbitMQ.';

export function ArchitectureDiagram({ compact = false }) {
  return (
    <figure className={`architecture-figure${compact ? ' architecture-preview' : ''}`}>
      <a className="architecture-image-link" href={diagramPath} target="_blank" rel="noreferrer" aria-label="Open the full-size SnapTalk architecture image">
        <img
          className="architecture-image"
          src={diagramPath}
          alt={diagramAlt}
          width="4032"
          height="2268"
          decoding="async"
          loading="lazy"
        />
        <span className="architecture-corner architecture-corner-tl" aria-hidden="true" />
        <span className="architecture-corner architecture-corner-tr" aria-hidden="true" />
        <span className="architecture-corner architecture-corner-br" aria-hidden="true" />
        <span className="architecture-corner architecture-corner-bl" aria-hidden="true" />
      </a>
      <figcaption className="architecture-caption">
        <span className="architecture-caption-copy">
          <span className="architecture-panel-label"><span className="architecture-panel-dot" aria-hidden="true" />SnapTalk · System Architecture</span>
          <span className="architecture-panel-meta">Transparent background · 3× resolution</span>
        </span>
        <a className="architecture-panel-action" href={diagramPath} target="_blank" rel="noreferrer">Open full-size ↗</a>
      </figcaption>
    </figure>
  );
}
