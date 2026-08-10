import type { PreviewKind } from "@/lib/content";

interface ProjectSceneProps {
  kind: PreviewKind;
}

function AtlasScene() {
  return (
    <div className="scene scene-atlas">
      <div className="scene-kicker">Morning brief · 08:30 CET</div>
      <div className="atlas-headline">
        <span>Rates stay in focus</span>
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
        <span>EUR/USD</span><b>+0.42%</b><span>UST 10Y</span><b>4.21%</b>
      </div>
    </div>
  );
}

function BoundaryScene() {
  return (
    <div className="scene scene-boundary">
      <div className="scene-kicker">Live policy audit</div>
      <div className="policy-row">
        <span className="status-dot status-safe" />
        <span>filesystem.read_file</span>
        <b>allowed</b>
      </div>
      <div className="policy-row is-blocked">
        <span className="status-dot" />
        <span>shell.execute</span>
        <b>blocked</b>
      </div>
      <div className="policy-row">
        <span className="status-dot status-safe" />
        <span>github.list_issues</span>
        <b>allowed</b>
      </div>
      <div className="policy-footer">
        <span>deny-by-default</span>
        <span>03 events</span>
      </div>
    </div>
  );
}

function TraceScene() {
  return (
    <div className="scene scene-trace">
      <div className="scene-kicker">Ask your documents</div>
      <div className="trace-question">What changed in the latest report?</div>
      <div className="trace-answer">
        Revenue increased while operating costs remained stable
        <sup>1</sup>. The outlook was revised upward<sup>2</sup>.
      </div>
      <div className="trace-metrics">
        <span><b>94%</b> faithfulness</span>
        <span><b>82ms</b> retrieval</span>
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
        <p><i>$</i> culprit run --good v1.2.0 --bad HEAD</p>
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

export function ProjectScene({ kind }: ProjectSceneProps) {
  switch (kind) {
    case "atlas":
      return <AtlasScene />;
    case "boundary":
      return <BoundaryScene />;
    case "trace":
      return <TraceScene />;
    case "culprit":
      return <CulpritScene />;
    case "raytracer":
      return <RaytracerScene />;
  }
}
