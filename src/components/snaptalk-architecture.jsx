import React from 'react';

function ArchitectureImagePanel({ imagePath, alt, projectName, compact = false }) {
  return (
    <figure className={`architecture-figure${compact ? ' architecture-preview' : ''}`}>
      <a className="architecture-image-link" href={imagePath} target="_blank" rel="noreferrer" aria-label={`Open the full-size ${projectName} architecture image`}>
        <img
          className="architecture-image"
          src={imagePath}
          alt={alt}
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
          <span className="architecture-panel-label"><span className="architecture-panel-dot" aria-hidden="true" />{projectName} · System Architecture</span>
          <span className="architecture-panel-meta">Transparent background · 3× resolution</span>
        </span>
        <a className="architecture-panel-action" href={imagePath} target="_blank" rel="noreferrer">Open full-size ↗</a>
      </figcaption>
    </figure>
  );
}

export function ArchitectureDiagram({ compact = false }) {
  return (
    <ArchitectureImagePanel
      imagePath="/assets/snaptalk-architecture.webp"
      alt="SnapTalk system architecture: Flutter, desktop, web, and device clients connect through Traefik to the application layer. FastAPI services connect with AI models and language tools, Celery workers, PostgreSQL, Mailpit, Mailgun, Cloudinary, Redis, and RabbitMQ."
      projectName="SnapTalk"
      compact={compact}
    />
  );
}

export function BankingArchitectureDiagram() {
  return (
    <ArchitectureImagePanel
      imagePath="/assets/nextgen-banking-architecture.webp"
      alt="NextGen banking system architecture: mobile, desktop, web, and device clients connect through Traefik to FastAPI banking services, AI fraud detection, a model flow server, PostgreSQL, Mailpit, Mailgun, Cloudinary, Redis, RabbitMQ, and Celery workers."
      projectName="NextGen Banking"
    />
  );
}
