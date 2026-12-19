import React from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { Link001, Link002 } from './components/ui/skiper-ui/skiper40';
import DemoSvgFollowScroll from './components/ui/skiper-ui/skiper19';
import { TextBoxReveal } from './components/ui/skiper-ui/skiper70';
import { Skiper48 } from './components/ui/skiper-ui/skiper48';
import { Reveal, RevealItem, RevealStagger } from './components/ui/scroll-reveal';
import { HeroAvatar } from './components/ui/hero-avatar';
import { SkiperGooeyFilterProvider } from './components/ui/skiper-ui/skiper64';
import { ArchitectureDiagram, BankingArchitectureDiagram } from './components/snaptalk-architecture';
const Skiper19 = DemoSvgFollowScroll;
import { ThemeProvider } from 'next-themes';
import '../css/styles.css';

const A = ({ href, children, className = '' }) => <a className={className} href={href}>{children}</a>;
function Header() {
  return (
    <>
      <header className="site-header">
        <A className="brand" href="./" aria-label="Ahmed Fayed home">
          <img className="brand-mark" src="/assets/ahmed-fayed-mark.png" alt="" aria-hidden="true" width="701" height="441" />
          <span>Ahmed Fayed</span>
        </A>
        <nav aria-label="Primary navigation">
          <Link001 href="#work">Work</Link001>
          <Link001 href="#approach">Approach</Link001>
          <Link001 href="#contact">Contact</Link001>
          <a className="resume-button" href="./assets/Ahmed_Fayed_CV.pdf" download aria-label="Download resume PDF">
            Resume <span aria-hidden="true">↓</span>
          </a>
        </nav>
      </header>
      <Skiper19 />
    </>
  );
}

const projects = [
  { name: 'NextGen Banking API', year: '2026', description: 'A FastAPI and SQLModel banking backend covering account operations and ML-assisted transaction review.', metric: 'Gradient Boosting · MLflow-managed models', tags: ['FastAPI', 'SQLModel', 'PostgreSQL', 'RabbitMQ', 'Redis', 'Celery', 'MLflow', 'Traefik'], href: 'https://github.com/Fayedolla/FASTAPI-Banking-API-with-AI-ML-Transaction-Fraud-Detection', architecture: true, details: [
    { title: 'Identity & accounts', text: 'OTP-based login and role-based access support customer and staff workflows. The API manages profiles, KYC details, next-of-kin records, and account activation.' },
    { title: 'Payments & cards', text: 'Supports deposits, OTP-confirmed transfers, withdrawals, transaction history, statement PDFs, currency conversion, and virtual-card creation, activation, blocking, top-ups, and deletion.' },
    { title: 'Fraud & model lifecycle', text: 'Transfers and withdrawals use deployed Gradient Boosting inference when available. Scores at or above 0.7 are flagged for account-executive review; otherwise, an amount/time fallback is used. MLflow tracks training and metrics, while Celery schedules training, evaluation, and candidate deployment.' },
  ] },
  { name: 'Social Media Backend API', year: '2025', description: 'A REST API for users, posts, and votes with authentication and cloud deployment.', metric: '9 endpoints · 3 core tables', tags: 'FastAPI · SQLAlchemy · PostgreSQL · Azure · GitHub Actions', href: 'https://github.com/Fayedolla/Social-Meida-Backend' },
  { name: 'Power Consumption Prediction and Analytics', year: '2025', description: 'A neural-network forecasting workflow paired with an interactive analytics dashboard.', metric: '3.4% MAPE · 0.996 R² · 410,000 rows', tags: 'Keras · Streamlit · Plotly · MLflow', href: 'https://github.com/Fayedolla/Power-Consumption-' },
  { name: 'Toxic Comment Classification', year: '2025', description: 'A multi-label LSTM classifier served through a FastAPI backend and React demo.', metric: '6 toxicity categories', tags: 'LSTM · FastAPI · React · NLP', href: 'https://github.com/Fayedolla/Toxic-Comment-Classificatoins' },
];

function EvidenceProjects() {
  return (
    <div className="evidence-projects">
      {projects.map((project, index) => (
        <Reveal as="article" className={`evidence-project${project.architecture ? ' evidence-project--architecture' : ''}`} key={project.name} delay={index * 0.04}>
          <div>
            <p className="label">{project.year}</p>
            <h3>{project.name}</h3>
          </div>
          <div>
            <p>{project.description}</p>
            <p className="evidence-metric">{project.metric}</p>
            {Array.isArray(project.tags) ? (
              <div className="tags evidence-project-tags">
                {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            ) : (
              <p className="evidence-tags">{project.tags}</p>
            )}
            <a className="text-link" href={project.href} target="_blank" rel="noreferrer">View repository ↗</a>
          </div>
          {project.details?.length > 0 && (
            <div className="evidence-project-detail-grid">
              {project.details.map((detail) => (
                <div className="evidence-project-detail" key={detail.title}>
                  <p className="label">{detail.title}</p>
                  <p className="evidence-project-detail-body">{detail.text}</p>
                </div>
              ))}
            </div>
          )}
          {project.architecture && <BankingArchitectureDiagram />}
        </Reveal>
      ))}
    </div>
  );
}

function Home() {
  return (
    <div className="portfolio-home">
      <Header />
      <main id="main">
        <section className="hero container">
          <Reveal className="hero-copy" y={20}>
            <p className="label">BACKEND ENGINEER / AI SOLUTIONS DEVELOPER</p>
            <h1>Systems that think.<br /><em>Products that ship.</em></h1>
            <TextBoxReveal className="lede" highlight={['Backend', 'AI', 'production-oriented']}>
              I’m Ahmed Mohamed Fayed, a Backend Engineer and AI Solutions Developer. I build maintainable backend systems and production-oriented AI pipelines from API design through deployment.
            </TextBoxReveal>
            <div className="actions">
              <Link002 href="#work" className="button button-primary">View selected work ↗</Link002>
              <A className="button button-secondary" href="assets/Ahmed_Fayed_CV.pdf">Download CV ↓</A>
            </div>
            <p className="location"><span className="status-dot" />Cairo, Egypt · Open to meaningful problems</p>
          </Reveal>
          <Reveal delay={0.12} y={28}>
            <HeroAvatar />
          </Reveal>
        </section>

        <RevealStagger as="section" className="proof-strip container">
          <RevealItem><strong>01</strong><span>AI graduate</span><small>Egyptian Russian University</small></RevealItem>
          <RevealItem><strong>3.38</strong><span>CGPA / 4.00</span><small>Very Good with Honors</small></RevealItem>
          <RevealItem><strong>2026</strong><span>graduation</span><small>Project: Excellent</small></RevealItem>
          <RevealItem><strong>07</strong><span>people on SnapTalk</span><small>Technical co-lead</small></RevealItem>
        </RevealStagger>

        <section id="work" className="section container">
          <Reveal className="section-heading">
            <p className="label">SELECTED WORK</p>
            <h2>The work is the proof.</h2>
            <p>SnapTalk is the featured system. Four additional projects show how I work across backend engineering, AI, and analytics.</p>
          </Reveal>
          <Reveal as="article" className="project-feature">
            <div className="project-copy">
              <p className="label">01 / GRADUATION PROJECT · 2026</p>
              <h3>SnapTalk</h3>
              <p className="role">Technical Co-Lead · Joint architecture ownership</p>
              <p>SnapTalk turns a photo into a language-learning card: identify an object, isolate it as a sticker, add a translation and speech, then save it for personalized review.</p>
              <p>I built the FastAPI backend and asynchronous image workflow. Celery workers use Qwen3-VL-2B, Grounding DINO, and SAM 2; RabbitMQ carries tasks, Redis backs task results and caching, PostgreSQL stores learning data, and Cloudinary hosts images and audio.</p>
              <div className="tags">
                <span>FastAPI</span>
                <span>Qwen3-VL-2B</span>
                <span>Grounding DINO</span>
                <span>SAM 2</span>
                <span>Celery</span>
                <span>RabbitMQ</span>
                <span>Redis</span>
                <span>PostgreSQL</span>
                <span>Cloudinary</span>
              </div>
              <p className="text-link">Private repository</p>
            </div>
            <div className="evidence-project-detail-grid">
              <div className="evidence-project-detail">
                <p className="label">IMAGE TO FLASHCARD</p>
                <p className="evidence-project-detail-body">A worker resizes the photo, names the main object with Qwen3-VL-2B, finds its box with Grounding DINO, and creates a transparent cutout with SAM 2.</p>
              </div>
              <div className="evidence-project-detail">
                <p className="label">TRANSLATION & SPEECH</p>
                <p className="evidence-project-detail-body">Translation checks configured providers in sequence, with Azure, DeepL, Google, and MyMemory in the fallback chain. Edge-TTS is primary, Piper is the local fallback, and generated assets are stored on Cloudinary.</p>
              </div>
              <div className="evidence-project-detail">
                <p className="label">REVIEW & PRONUNCIATION</p>
                <p className="evidence-project-detail-body">Per-user cards are scheduled from estimated recall and an updated half-life, targeting 85% recall. The code includes optional Whisper transcript and phoneme-based pronunciation scoring; local pronunciation inference is disabled by default.</p>
              </div>
            </div>
            <ArchitectureDiagram />
          </Reveal>
          <Reveal delay={0.05}>
            <Skiper48 />
          </Reveal>
          <EvidenceProjects />
        </section>

        <section id="approach" className="section section-lined container">
          <Reveal className="section-heading">
            <p className="label">HOW I WORK</p>
            <h2>Make the hard parts dependable.</h2>
          </Reveal>
          <RevealStagger className="principles">
            <RevealItem>
              <span>01</span>
              <h3>Start with the boundary.</h3>
              <p>Clear interfaces make backend systems easier to change and AI behavior easier to evaluate.</p>
            </RevealItem>
            <RevealItem>
              <span>02</span>
              <h3>Ship the boring layer.</h3>
              <p>Reliable infrastructure, observability, and failure handling are part of the product.</p>
            </RevealItem>
            <RevealItem>
              <span>03</span>
              <h3>Keep models accountable.</h3>
              <p>AI pipelines need data contracts, evaluation loops, and a clear answer when the model is wrong.</p>
            </RevealItem>
          </RevealStagger>
        </section>

        <section className="section container portfolio-stack">
          <Reveal className="section-heading">
            <p className="label">STACK</p>
            <h2>Tools follow the job.</h2>
          </Reveal>
          <RevealStagger className="stack-list">
            <RevealItem>
              <h3>Backend</h3>
              <p>Python · SQL · FastAPI · SQLModel · SQLAlchemy · Pydantic · Alembic · REST APIs · JWT · OAuth2 · Celery</p>
            </RevealItem>
            <RevealItem>
              <h3>AI / ML</h3>
              <p>Gemini API · OpenAI API · LangChain · LlamaIndex · PydanticAI · RAG · computer vision · OCR · Pandas · NumPy · scikit-learn · TensorFlow/Keras</p>
            </RevealItem>
            <RevealItem>
              <h3>Data</h3>
              <p>PostgreSQL · Redis · Qdrant · FAISS · schema design · migrations · query optimization</p>
            </RevealItem>
            <RevealItem>
              <h3>DevOps</h3>
              <p>Docker · Docker Compose · Traefik · RabbitMQ · Git · Linux · GitHub Actions · Azure · Google Cloud</p>
            </RevealItem>
            <RevealItem>
              <h3>Analytics</h3>
              <p>Streamlit · Plotly · Matplotlib · Seaborn · MLflow · reporting endpoints</p>
            </RevealItem>
          </RevealStagger>
        </section>

        <section className="section section-lined container portfolio-journey">
          <Reveal className="section-heading">
            <p className="label">JOURNEY</p>
            <h2>Learning is part of the system.</h2>
          </Reveal>
          <RevealStagger className="timeline">
            <RevealItem>
              <span className="timeline-mark" />
              <p className="label">EDUCATION · JUNE 2026</p>
              <h3>Bachelor of Artificial Intelligence</h3>
              <p>Egyptian Russian University · Cairo, Egypt</p>
              <p>CGPA 3.38/4.00 · Very Good with Honors · Graduation Project: Excellent</p>
            </RevealItem>
            <RevealItem>
              <span className="timeline-mark" />
              <p className="label">LANGUAGES</p>
              <h3>Arabic · English</h3>
              <p>Arabic: Native · English: Professional proficiency</p>
            </RevealItem>
          </RevealStagger>
        </section>

        <Reveal as="section" id="contact" className="contact container">
          <p className="label">CONTACT</p>
          <h2>Have a system to make real?</h2>
          <p>Send the problem, the constraints, and what “shipped” means to you.</p>
          <div className="contact-links">
            <a href="mailto:fayeda660@gmail.com">fayeda660@gmail.com ↗</a>
            <a href="https://www.linkedin.com/in/ahmed-fayed-04a5112b7" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href="https://github.com/Fayedolla" target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
        </Reveal>
      </main>
      <footer className="site-footer container">
        <span>© 2026 Ahmed Mohamed Fayed</span>
      </footer>
    </div>
  );
}

function CaseStudy() {
  return (
    <>
      <Header />
      <main id="main">
        <Reveal as="section" className="case-hero container">
          <A className="back-link" href="../">← Back to selected work</A>
          <p className="label">CASE STUDY / 01</p>
          <h1>SnapTalk</h1>
          <p className="case-intro">An AI-powered language learning platform built from a graduation project into a real product.</p>
          <div className="case-meta">
            <div><span className="label">ROLE</span><strong>Technical Co-Lead</strong></div>
            <div><span className="label">TEAM</span><strong>7 people</strong></div>
            <div><span className="label">OWNERSHIP</span><strong>Joint architecture</strong></div>
          </div>
        </Reveal>
        <Reveal as="section" className="case-section container">
          <div className="case-grid">
            <div><p className="label">THE PRODUCT</p><h2>Language learning through the camera.</h2></div>
            <div>
              <p>SnapTalk turns a photo into a personalized vocabulary card. The API identifies and cuts out an object, resolves a translation, attaches pronunciation audio, and saves the card for later review. Users choose native and learning languages and review cards in spaced sessions; the backend also includes feature-flagged Whisper-based pronunciation scoring.</p>
              <p className="todo-note">TODO: Add verified user and product outcome metrics.</p>
            </div>
          </div>
          <Skiper48 />
        </Reveal>
        <Reveal as="section" className="case-section container">
          <div className="case-grid">
            <div><p className="label">MY ROLE</p><h2>Own the connective tissue.</h2></div>
            <div><p>As Technical Co-Lead, I share architecture ownership with the seven-person SnapTalk team. I built the FastAPI backend and developed the computer-vision and asynchronous processing workflows that connect image capture to saved learning cards.</p></div>
          </div>
        </Reveal>
        <Reveal as="section" id="architecture" className="case-section container architecture-section">
          <p className="label">ARCHITECTURE</p>
          <h2>How requests move through SnapTalk.</h2>
          <ArchitectureDiagram />
        </Reveal>
        <Reveal as="section" className="case-section container">
          <div className="case-grid">
            <div><p className="label">TECHNICAL DECISIONS</p><h2>Make AI work reliable enough to use.</h2></div>
            <div>
              <p>Image inference runs in Celery workers: Qwen3-VL-2B proposes the object label, Grounding DINO selects its bounding box, and SAM 2 creates the transparent sticker. RabbitMQ brokers jobs; Redis backs Celery results and caching; PostgreSQL stores accounts, cards, and review activity.</p>
              <p>Translations use a configured fallback chain across Azure, DeepL, Google, and MyMemory, with candidate checks and caching. Edge-TTS is tried first, Piper is the local fallback, and Cloudinary stores sticker and audio assets.</p>
              <p>Review sessions prioritize due cards using estimated recall and per-card half-life, targeting 85% recall. Whisper transcript-to-phoneme scoring is available behind a local-inference flag, which defaults off in the repository settings.</p>
              <p className="todo-note">TODO: Add verified trade-offs, deployment details, and evaluation results.</p>
            </div>
          </div>
        </Reveal>
        <Reveal as="section" className="case-links container">
          <p className="label">LINKS</p>
          <p className="text-link">Private repository</p>
        </Reveal>
      </main>
      <footer className="site-footer container">
        <span>© 2026 Ahmed Mohamed Fayed</span>
        <A href="../">Back home ↑</A>
      </footer>
    </>
  );
}

function App() {
  return location.pathname.startsWith('/work/') ? <CaseStudy /> : <Home />;
}

createRoot(document.getElementById('root')).render(
  <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false} forcedTheme="light">
    <SkiperGooeyFilterProvider />
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </ThemeProvider>,
);
