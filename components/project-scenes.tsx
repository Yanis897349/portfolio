import "./project-scenes.css";

import type { Locale, PreviewKind } from "@/lib/content";

interface ProjectSceneProps {
  kind: PreviewKind;
  locale: Locale;
}

function AtlasScene({ locale }: { locale: Locale }) {
  return (
    <div className="scene scene-atlas">
      <div className="scene-kicker">
        {locale === "en" ? "Morning brief · 08:30 CET" : "Point du matin · 8 h 30"}
      </div>
      <div className="atlas-headline">
        <span>{locale === "en" ? "Rates in focus" : "Zoom sur les taux"}</span>
        <span className="scene-chip">3 sources</span>
      </div>
      <svg viewBox="0 0 280 62" aria-hidden="true">
        <path className="chart-grid" d="M0 51.5H280M0 30.5H280M0 9.5H280" />
        <path
          className="chart-line"
          d="M0 47C18 45 22 35 39 37S63 49 82 36 113 14 136 24s30 20 48 6 32-5 45-12 30-12 51-11"
        />
        <circle cx="229" cy="18" r="3.5" />
      </svg>
      <div className="atlas-watchlist">
        <span>EUR/USD</span><b>{locale === "en" ? "+0.42%" : "+0,42 %"}</b>
        <span>UST 10Y</span><b>{locale === "en" ? "4.21%" : "4,21 %"}</b>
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
        <p className="terminal-result">first bad commit · 8f2c1a7</p>
      </div>
    </div>
  );
}

function RaytracerScene() {
  return (
    <div className="scene scene-raytracer">
      <svg viewBox="0 0 320 170" aria-hidden="true">
        <defs>
          <radialGradient id="sphere" cx="34%" cy="28%">
            <stop offset="0" stopColor="#fafaf7" />
            <stop offset="0.42" stopColor="#a7a7a0" />
            <stop offset="1" stopColor="#181816" />
          </radialGradient>
          <linearGradient id="floor" x1="0" x2="1">
            <stop offset="0" stopColor="#292927" />
            <stop offset="1" stopColor="#0a0a09" />
          </linearGradient>
        </defs>
        <path d="M0 116L151 77L320 108V170H0Z" fill="url(#floor)" />
        <ellipse cx="190" cy="124" rx="74" ry="16" fill="#050505" opacity=".82" />
        <circle cx="157" cy="82" r="52" fill="url(#sphere)" />
        <path d="M18 25L112 64M24 46L111 75M36 7L119 53" className="ray-lines" />
        <path d="M112 64L58 125M111 75L78 139M119 53L85 105" className="ray-bounce" />
        <circle cx="25" cy="26" r="4" fill="#f7f7f2" />
      </svg>
      <div className="render-meta"><span>1280 × 720</span><span>64 spp</span><span>00:02.84</span></div>
    </div>
  );
}

export function ProjectScene({ kind, locale }: ProjectSceneProps) {
  switch (kind) {
    case "atlas":
      return <AtlasScene locale={locale} />;
    case "boundary":
      return <BoundaryScene locale={locale} />;
    case "trace":
      return <TraceScene locale={locale} />;
    case "culprit":
      return <CulpritScene />;
    case "raytracer":
      return <RaytracerScene />;
  }
}
