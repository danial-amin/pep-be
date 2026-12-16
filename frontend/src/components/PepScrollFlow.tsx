/**
 * Two-column sticky hero: brand/copy left, expanding protocol diagram right.
 * Scroll reveals the story — inactive stages stay wireframe, active fills solid.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PepProcessDiagram, { PEP_STAGES } from './PepProcessDiagram';
import type { LandingTheme } from '../landingTheme';

const CHAPTERS = [
  {
    code: '01',
    name: 'THE VAULT',
    title: 'It starts with evidence',
    body: 'A real project — interviews and reports, typed or uploaded — enters the vault.',
  },
  {
    code: '02',
    name: 'THE GROUND',
    title: 'Claims have to cite something',
    body: 'Chunks are indexed so later persona turns can point back at the source instead of inventing it.',
  },
  {
    code: '03',
    name: 'THE SET',
    title: 'Personas take shape',
    body: 'From that grounded field, a set of persons is synthesized — inspectable profiles, not one invented face.',
  },
  {
    code: '04',
    name: 'THE CHECK',
    title: 'Gaps stay visible',
    body: 'Diversity and stereotype checks watch the person before anything is treated as settled.',
  },
  {
    code: '05',
    name: 'THE RUN',
    title: 'Simulation is the artifact',
    body: 'Personas speak in turns toward a goal. The transcript is what you can quote and share.',
  },
];

export default function PepScrollFlow({ appearance = 'light' }: { appearance?: LandingTheme }) {
  const navigate = useNavigate();
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);

  const syncFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const scrolled = Math.min(total, Math.max(0, -rect.top));
    const t = scrolled / total;
    const next = Math.min(CHAPTERS.length - 1, Math.floor(t * CHAPTERS.length + 1e-6));
    setProgress(t);
    setStage(next);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncFromScroll);
    };
    syncFromScroll();
    if (!reduced) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [syncFromScroll]);

  const replay = () => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, top - 8), behavior: 'smooth' });
  };

  const chapter = CHAPTERS[stage];

  return (
    <section className="pep-flow" id="pep-flow" aria-label="PEP introduction">
      <div ref={trackRef} className="pep-flow-track">
        <div className="pep-flow-sticky">
          {/* Full-bleed field: grid runs under the copy as well as the protocol */}
          <div className="pep-flow-field">
            <PepProcessDiagram
              className="pep-flow-diagram"
              activeStage={stage}
              progress={progress}
              showCaption={false}
              narrative
              appearance={appearance}
            />
          </div>

          <div className="pep-flow-grid">
            <div className="pep-flow-copy">
              <p className="pep-hero-brand">PEP</p>
              <h1 className="pep-hero-title">
                Research becomes an ecosystem of personas — not a single invented face.
              </h1>
              <p className="pep-hero-lede">
                Upload interviews and reports. Generate inspectable persona sets. Run
                multi-persona simulations that pressure-test decisions before they ship.
              </p>
              <div className="pep-hero-actions">
                <button
                  type="button"
                  onClick={() => navigate('/projects/new')}
                  className="pep-btn-field-primary"
                >
                  Create a project
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/simulations')}
                  className="pep-btn-field-secondary"
                >
                  Open simulation playground
                </button>
              </div>

              <div className="pep-flow-story" aria-live="polite">
                <p className="pep-flow-story-kicker">
                  {chapter.code} of {String(CHAPTERS.length).padStart(2, '0')} — {chapter.name}
                </p>
                <h2 className="pep-flow-story-title">{chapter.title}</h2>
                <p className="pep-flow-story-body">{chapter.body}</p>
              </div>
            </div>

            {/* Keeps copy in the left column; the canvas paints the whole sticky */}
            <div className="pep-flow-stage" aria-hidden="true" />
          </div>

          <div className="pep-flow-bar">
            <span className="pep-flow-chapter-btn">
              Scroll the protocol
              <span aria-hidden>↓</span>
            </span>
            <div
              className="pep-flow-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
            >
              <span style={{ transform: `scaleX(${Math.max(0.02, progress).toFixed(4)})` }} />
            </div>
            <button type="button" className="pep-flow-replay" onClick={replay}>
              Replay
            </button>
          </div>
        </div>
      </div>

      <ol className="sr-only">
        {PEP_STAGES.map((s) => (
          <li key={s.id}>
            {s.code} {s.label}: {s.caption}
          </li>
        ))}
      </ol>
    </section>
  );
}
