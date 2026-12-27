import type { Locale, PreviewKind } from "@/lib/content";

interface ProjectSceneProps {
  kind: PreviewKind;
  locale: Locale;
}

function VuelingScene({ locale }: { locale: Locale }) {
  return (
    <div className="scene scene-vueling">
      <div className="scene-kicker">{locale === "en" ? "In-flight translation" : "Traduction en vol"}</div>
      <div className="transcript">
        <span lang="es">¿Me trae un vaso de agua?</span>
        <span>{locale === "en" ? "Could I have a glass of water?" : "Je pourrais avoir un verre d’eau ?"}</span>
      </div>
      <svg viewBox="0 0 174 32" aria-hidden="true">
        {[3, 8, 4, 12, 18, 10, 28, 15, 9, 5, 4, 14, 19, 9, 6, 14, 32, 21, 13, 5, 8, 13, 8, 5, 19, 27, 14, 6, 3].map((height, i) => (
          <path key={i} d={`M${3 + 6 * i} ${16 - height / 2}v${height}`} stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        ))}
      </svg>
      <div className="scene-stack">
        <span>{locale === "en" ? "Example stack" : "Exemple technique"}</span>
        <span>whisper.cpp → ML Kit</span>
      </div>
    </div>
  );
}

function AtlasScene({ locale }: { locale: Locale }) {
  return (
    <div className="scene scene-atlas">
      <div className="scene-kicker">
        <span>{locale === "en" ? "Morning brief" : "Point du matin"}</span>
        <span>{locale === "en" ? "08:30 CET" : "8 h 30"}</span>
      </div>
      <div className="atlas-headline">
        <span>{locale === "en" ? "Rates in focus" : "Zoom sur les taux"}</span>
        <span className="scene-chip">3 sources</span>
      </div>
      <svg viewBox="0 0 280 62" aria-hidden="true">
        <path className="chart-grid" d="M0 51.5H280M0 30.5H280M0 9.5H280" />
        <path
          className="chart-line"
          pathLength="1"
          d="M0 47C18 45 22 35 39 37S63 49 82 36 113 14 136 24s30 20 48 6 32-5 45-12 30-12 51-11"
        />
        <circle cx="229" cy="18" r="3.5" />
      </svg>
      <div className="atlas-watchlist">
        <span>EUR/USD</span><b>{locale === "en" ? "+0.42%" : "+0,42 %"}</b>
        <span>UST 10Y</span><b>{locale === "en" ? "4.21%" : "4,21 %"}</b>
      </div>
    </div>
  );
}

function BoundaryScene({ locale }: { locale: Locale }) {
  const allowed = locale === "en" ? "allowed" : "autorisé";
  return (
    <div className="scene scene-boundary">
      <div className="scene-kicker">{locale === "en" ? "Live policy audit" : "Audit en direct"}</div>
      <div className="policy-row">
        <span className="status-dot status-safe" />
        <span>filesystem.read_file</span>
        <b>{allowed}</b>
      </div>
      <div className="policy-row is-blocked">
        <span className="status-dot" />
        <span>shell.execute</span>
        <b>{locale === "en" ? "blocked" : "bloqué"}</b>
      </div>
      <div className="policy-row">
        <span className="status-dot status-safe" />
        <span>github.list_issues</span>
        <b>{allowed}</b>
      </div>
      <div className="policy-footer">
        <span>{locale === "en" ? "deny-by-default" : "refus par défaut"}</span>
        <span>{locale === "en" ? "03 events" : "03 événements"}</span>
      </div>
    </div>
  );
}

function TraceScene({ locale }: { locale: Locale }) {
  return (
    <div className="scene scene-trace">
      <div className="scene-kicker">{locale === "en" ? "Ask your documents" : "Interroger mes documents"}</div>
      <div className="trace-question">
        {locale === "en" ? "What changed this quarter?" : "Quel bilan pour ce trimestre ?"}
      </div>
      <div className="trace-answer">
        {locale === "en" ? (
          <>Revenue grew<sup>1</sup> while operating costs remained stable<sup>2</sup>.</>
        ) : (
          <>Le chiffre d’affaires a augmenté<sup>1</sup> et les coûts sont restés stables<sup>2</sup>.</>
        )}
      </div>
      <div className="trace-metrics">
        <span><b>94%</b>{locale === "en" ? "faithfulness" : "fidélité"}</span>
        <span><b>82 ms</b>{locale === "en" ? "retrieval" : "recherche"}</span>
      </div>
    </div>
  );
}

function CulpritScene() {
  return (
    <div className="scene scene-culprit">
      <div className="terminal-bar">
        <span /><span /><span />
        <b>~/project</b>
      </div>
      <div className="terminal-copy">
        <p><i>$</i> culprit run --good v1.2.0 <span className="whitespace-nowrap">--bad HEAD</span></p>
        <p><span>●</span> testing 8f2c1a7 <em>bad</em></p>
        <p><span>●</span> testing 19d08bf <strong>good</strong></p>
        <p className="terminal-result"><span>first bad commit</span><span>8f2c1a7</span></p>
      </div>
    </div>
  );
}

function RaytracerScene() {
  return (
    <div className="scene scene-raytracer">
      <svg viewBox="0 0 320 170" aria-hidden="true">
        <defs>
          <radialGradient id="sphere" cx="34%" cy="24%" r="75%">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.3" stopColor="#e1daff" />
            <stop offset="0.72" stopColor="#7973a5" />
            <stop offset="0.94" stopColor="#393654" />
            <stop offset="1" stopColor="#716990" />
          </radialGradient>
          <linearGradient id="floor" x1="0" x2="1">
            <stop offset="0" stopColor="#696587" />
            <stop offset="1" stopColor="#232138" />
          </linearGradient>
        </defs>
        <path d="M0 116L151 77L320 108V170H0Z" fill="url(#floor)" />
        <ellipse cx="194" cy="132" rx="66" ry="10" fill="#1d1833" opacity=".72" />
        <circle cx="157" cy="82" r="52" fill="url(#sphere)" />
        <path d="M18 25L112 64M24 46L111 75M36 7L119 53" className="ray-lines" />
        <path d="M112 64L58 125M111 75L78 139M119 53L85 105" className="ray-bounce" />
        <circle cx="25" cy="26" r="4" fill="#f7f7f2" />
      </svg>
      <div className="render-meta"><span>1280 × 720</span><span>64 spp</span><span>00:02.84</span></div>
    </div>
  );
}

const scenes = {
  vueling: VuelingScene,
  atlas: AtlasScene,
  boundary: BoundaryScene,
  trace: TraceScene,
  culprit: CulpritScene,
  raytracer: RaytracerScene,
};

export function ProjectScene({ kind, locale }: ProjectSceneProps) {
  const Scene = scenes[kind];
  return <div className="scene-frame" aria-hidden="true"><Scene locale={locale} /></div>;
}
