import { useNavigate } from 'react-router-dom';
import { type ReactNode } from 'react';
import {
  ArrowRight,
  BarChart3,
  FileText,
  FolderOpen,
  MessageSquare,
  Play,
  Sparkles,
  Users,
} from 'lucide-react';
import PepScrollFlow from '../components/PepScrollFlow';
import { useLandingTheme } from '../landingTheme';

function HighlightPersonaWords({ text }: { text: string }) {
  const re = /\bpersonas?\b/gi;
  const pieces: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      pieces.push(<span key={`t-${key++}`}>{text.slice(last, m.index)}</span>);
    }
    pieces.push(
      <span key={`p-${key++}`} className="pep-bloom-text font-semibold">
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    pieces.push(<span key={`t-${key++}`}>{text.slice(last)}</span>);
  }
  return <>{pieces}</>;
}

function LedgerRow({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <li className="py-5">
      <div className="flex gap-4">
        <Icon className="h-5 w-5 shrink-0 text-[var(--pep-chalk-mute)] mt-0.5" aria-hidden />
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[var(--pep-chalk)]">
            <HighlightPersonaWords text={title} />
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--pep-chalk-mute)]">
            <HighlightPersonaWords text={description} />
          </p>
        </div>
      </div>
    </li>
  );
}

function Step({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ElementType;
  title: string;
  body: string;
}) {
  return (
    <li className="py-5">
      <div className="flex gap-4">
        <Icon className="h-5 w-5 shrink-0 text-[var(--pep-chalk-mute)] mt-0.5" aria-hidden />
        <div className="min-w-0 max-w-3xl">
          <h3 className="text-base font-semibold text-[var(--pep-chalk)]">
            <HighlightPersonaWords text={title} />
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--pep-chalk-mute)]">
            <HighlightPersonaWords text={body} />
          </p>
        </div>
      </div>
    </li>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { theme } = useLandingTheme();

  return (
    <div className="pep-landing" data-theme={theme}>
      <PepScrollFlow appearance={theme} />

      <article className="pep-body">
        <div className="pep-body-inner">
          <section id="what" className="py-14 border-b border-[var(--pep-field-rule)] scroll-mt-20">
            <h2 className="text-xl font-semibold text-[var(--pep-chalk)]">What PEP is</h2>
            <p className="mt-3 leading-relaxed text-[var(--pep-chalk-mute)] max-w-[65ch]">
              <HighlightPersonaWords text="PEP is a workflow for generating personas from your project data, keeping them consistent, and using them in simulations to explore decisions. The goal is not “pretty personas” — it's actionable stakeholder perspectives you can inspect, compare, and replay." />
            </p>

            <ul className="mt-8 pep-ledger pep-ledger-field">
              <li className="py-5 first:pt-0">
                <div className="flex gap-4">
                  <Sparkles className="h-5 w-5 shrink-0 text-[var(--pep-chalk-mute)] mt-0.5" aria-hidden />
                  <p className="text-sm leading-relaxed text-[var(--pep-chalk-mute)] min-w-0">
                    <span className="font-semibold text-[var(--pep-chalk)]">Grounded generation:</span> persona
                    responses are grounded in uploaded documents when relevant.
                  </p>
                </div>
              </li>
              <li className="py-5">
                <div className="flex gap-4">
                  <Users className="h-5 w-5 shrink-0 text-[var(--pep-chalk-mute)] mt-0.5" aria-hidden />
                  <p className="text-sm leading-relaxed text-[var(--pep-chalk-mute)] min-w-0">
                    <span className="font-semibold text-[var(--pep-chalk)]">Multi-persona simulations:</span> run
                    conversations where each persona speaks in turns toward a shared goal.
                  </p>
                </div>
              </li>
              <li className="py-5">
                <div className="flex gap-4">
                  <BarChart3 className="h-5 w-5 shrink-0 text-[var(--pep-chalk-mute)] mt-0.5" aria-hidden />
                  <p className="text-sm leading-relaxed text-[var(--pep-chalk-mute)] min-w-0">
                    <span className="font-semibold text-[var(--pep-chalk)]">Evaluation &amp; reporting:</span> measure
                    diversity, validate against transcripts, and export outputs.
                  </p>
                </div>
              </li>
            </ul>
          </section>

          <section className="py-14 border-b border-[var(--pep-field-rule)]">
            <h2 className="text-xl font-semibold text-[var(--pep-chalk)]">How it works</h2>
            <p className="mt-3 leading-relaxed text-[var(--pep-chalk-mute)] max-w-[65ch]">
              <HighlightPersonaWords text="A simple loop: bring evidence in, generate personas, refine, and pressure-test with simulations." />
            </p>
            <ol className="mt-4 pep-ledger pep-ledger-field list-none p-0 m-0">
              <Step
                icon={FileText}
                title="Upload documents"
                body="Add interviews and reports. Processing runs in the background."
              />
              <Step
                icon={Sparkles}
                title="Generate personas"
                body="Create a set in JSON/profile/chat formats. Expand into richer profiles when ready."
              />
              <Step
                icon={Users}
                title="Review & optimize"
                body="Scan for coverage and gaps. Measure diversity and validate against your interviews."
              />
              <Step
                icon={Play}
                title="Run simulations"
                body="Select personas and a goal. Watch them discuss in rounds, with turn-by-turn transcripts."
              />
            </ol>
          </section>

          <section className="py-14 border-b border-[var(--pep-field-rule)]">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-2">
              <div>
                <h2 className="text-xl font-semibold text-[var(--pep-chalk)]">Built for practical research teams</h2>
                <p className="mt-2 text-sm text-[var(--pep-chalk-mute)]">
                  Clear artifacts, consistent styling, and workflows that make sense.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/personas')}
                className="pep-btn-field-secondary self-start sm:self-auto"
              >
                Explore <span className="pep-bloom-text font-semibold">personas</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <ul className="mt-6 pep-feature-grid">
              <LedgerRow
                icon={FolderOpen}
                title="Projects as the organizing unit"
                description="Keep documents, persona sets, and outputs grouped so you can iterate without losing context."
              />
              <LedgerRow
                icon={FileText}
                title="Document processing + retrieval"
                description="Upload evidence once and let the system pull relevant chunks when personas respond."
              />
              <LedgerRow
                icon={Users}
                title="Persona sets you can inspect"
                description="From quick summaries to expanded full profiles, with images and downloadable JSON."
              />
              <LedgerRow
                icon={BarChart3}
                title="Diversity + validation signals"
                description="Measure set diversity and validate persona attributes against interview data where possible."
              />
              <LedgerRow
                icon={Play}
                title="Simulation playground"
                description="Run multi-persona discussions toward a goal; intervene as a facilitator; export transcripts."
              />
              <LedgerRow
                icon={MessageSquare}
                title="Readable transcripts"
                description="Turns are clearly marked and attributable, making it easy to quote, compare, and share."
              />
            </ul>
          </section>

          <section className="py-14 pb-20">
            <h2 className="text-xl font-semibold text-[var(--pep-chalk)]">Start with a project</h2>
            <p className="mt-3 leading-relaxed text-[var(--pep-chalk-mute)] max-w-[65ch]">
              <HighlightPersonaWords text="If you already have interviews or reports, you can be generating personas in minutes. If you just want to explore, open the simulation playground and try a set." />
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={() => navigate('/projects/new')} className="pep-btn-field-primary">
                Create a project
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
              <button type="button" onClick={() => navigate('/projects')} className="pep-btn-field-secondary">
                View projects
              </button>
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}
