import React, { useState } from "react";

type Tab = "Home" | "Dex" | "Rank" | "Profile";

const tabs: { label: Tab; glyph: string }[] = [
  { label: "Home", glyph: "home" },
  { label: "Dex", glyph: "grid" },
  { label: "Rank", glyph: "medal" },
  { label: "Profile", glyph: "user" },
];

function Glyph({ name, size = 20 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "home")
    return (
      <svg {...common}>
        <path d="m3.5 10 8.5-7 8.5 7v9.5a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1V10Z" />
        <path d="M9 20.5v-6h6v6" />
      </svg>
    );
  if (name === "grid")
    return (
      <svg {...common}>
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </svg>
    );
  if (name === "medal")
    return (
      <svg {...common}>
        <path d="m8 3 4 5 4-5" />
        <path d="M6 3h12l-2 7.5a6 6 0 1 1-8 0L6 3Z" />
        <path d="m12 12 .9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3L12 12Z" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="12" cy="8" r="3.3" />
      <path d="M5 20c.7-3.1 3.1-4.8 7-4.8s6.3 1.7 7 4.8" />
    </svg>
  );
}

function SnoutMark({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      width={compact ? 31 : 43}
      height={compact ? 24 : 34}
      viewBox="0 0 43 34"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9.2 11.2C9.2 6.8 12.3 4 16 4c2.2 0 4.1 1 5.5 2.7C23 5 25 4 27.2 4c3.7 0 6.8 2.8 6.8 7.2 0 7.2-6.2 13-12.4 13S9.2 18.4 9.2 11.2Z"
        fill="currentColor"
      />
      <path
        d="M13.7 13.1c1.1-1.9 3.2-2 4.9-.6 1.7-1.4 3.8-1.3 4.9.6 0 3.1-2.3 5.2-4.9 5.2s-4.9-2.1-4.9-5.2Z"
        fill="#F8EFD9"
      />
      <circle cx="17" cy="14.1" r="1" fill="#26302B" />
      <circle cx="20.2" cy="14.1" r="1" fill="#26302B" />
      <path d="M18.4 17.4c.5.5 1.1.5 1.6 0" stroke="#26302B" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

export function SniffScan() {
  const [active, setActive] = useState<Tab>("Home");
  const [scanning, setScanning] = useState(false);

  return (
    <main className="sniff-shell">
      <style>{`
        .sniff-shell {
          --paper: #f8f0df;
          --paper-deep: #eee1c9;
          --ink: #26302b;
          --muted: #687069;
          --leaf: #6f8f69;
          --leaf-dark: #46624d;
          --coral: #e66d4c;
          --coral-dark: #bd4d38;
          min-height: 100vh; min-height: 100dvh; width: 100%;
          box-sizing: border-box; position: relative; overflow: hidden;
          color: var(--ink); background: var(--paper);
          font-family: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
          padding: 28px 22px 132px;
        }
        .sniff-shell *, .sniff-shell *::before, .sniff-shell *::after { box-sizing: border-box; }
        .sniff-shell::before { content:""; position:absolute; inset:0; opacity:.23; pointer-events:none;
          background-image: radial-gradient(#b99967 0.7px, transparent .7px); background-size: 18px 18px; }
        .sniff-top { position:relative; display:flex; justify-content:space-between; align-items:center; max-width:620px; margin:auto; }
        .brand { display:flex; align-items:center; gap:10px; }
        .brand-mark { width:36px; height:36px; border-radius:12px; display:grid; place-items:center; color:#f8f0df; background:var(--leaf-dark); transform:rotate(-5deg); box-shadow:3px 4px 0 #c9b998; }
        .brand-name { font-family: Georgia, serif; font-size:21px; font-weight:700; letter-spacing:-.6px; }
        .brand-name em { color:var(--coral); font-style:normal; }
        .streak { display:flex; align-items:center; gap:7px; color:var(--leaf-dark); font-size:11px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
        .streak-dot { width:9px; height:9px; border-radius:50%; background:var(--coral); box-shadow:0 0 0 4px #f2d8ba; }
        .hero { position:relative; max-width:620px; margin:52px auto 0; }
        .eyebrow { color:var(--coral-dark); font-weight:800; font-size:11px; letter-spacing:.16em; text-transform:uppercase; margin:0 0 13px; }
        .hero h1 { font-family: Georgia, serif; font-size:clamp(41px, 11vw, 68px); line-height:.93; letter-spacing:-3.5px; margin:0; max-width:440px; }
        .hero h1 span { color:var(--leaf-dark); }
        .hero-copy { color:var(--muted); font-size:14px; line-height:1.5; max-width:290px; margin:20px 0 0; }
        .orbit { position:absolute; right:2%; top:0; width:142px; height:142px; border:1px dashed #c4ad86; border-radius:50%; opacity:.8; }
        .orbit::after { content:""; position:absolute; width:8px; height:8px; border-radius:50%; background:var(--coral); right:12px; top:18px; }
        .discovery { position:relative; max-width:620px; margin:38px auto 0; padding:18px; display:flex; gap:15px; align-items:center; border:1px solid rgba(70,98,77,.16); border-radius:22px; background:rgba(255,250,239,.63); box-shadow:0 14px 30px rgba(78,71,45,.08); }
        .discovery-art { width:72px; height:72px; flex:0 0 72px; border-radius:18px; display:grid; place-items:center; color:var(--leaf-dark); background:#d8e0c8; position:relative; overflow:hidden; }
        .discovery-art::after { content:""; position:absolute; width:80px; height:28px; border-radius:50%; background:#b2c59f; bottom:-15px; transform:rotate(-12deg); }
        .discovery-art svg { position:relative; z-index:1; }
        .discovery-kicker { margin:0 0 4px; color:var(--muted); font-size:10px; letter-spacing:.14em; font-weight:800; text-transform:uppercase; }
        .discovery-title { margin:0; font-family:Georgia,serif; font-size:21px; }
        .discovery-meta { margin:6px 0 0; color:var(--leaf-dark); font-size:12px; font-weight:700; }
        .count { margin-left:auto; align-self:flex-start; color:var(--coral-dark); font-size:11px; font-weight:800; white-space:nowrap; }
        .scan-sheet { position:relative; max-width:620px; margin:24px auto 0; padding:15px 18px; display:flex; align-items:center; justify-content:space-between; border-radius:16px; background:var(--leaf-dark); color:#f8f0df; }
        .scan-sheet p { margin:0; font-size:12px; line-height:1.35; }
        .scan-sheet strong { display:block; color:#fff5dc; font-family:Georgia,serif; font-size:16px; font-weight:500; }
        .mini-trail { display:flex; align-items:center; gap:6px; margin-right:6px; }
        .mini-trail i { display:block; border-radius:50%; background:#eab996; width:5px; height:5px; }
        .mini-trail i:nth-child(2) { width:8px; height:8px; opacity:.8; } .mini-trail i:nth-child(3) { width:11px; height:11px; opacity:.6; }
        .scan-sheet button { border:0; color:#fff4d7; background:transparent; font-size:11px; font-weight:800; letter-spacing:.04em; cursor:pointer; }
        .bottom-bar { position:fixed; z-index:10; bottom:14px; left:14px; right:14px; height:70px; max-width:620px; margin:auto; border:1px solid rgba(255,255,255,.72); border-radius:25px; display:grid; grid-template-columns:1fr 1fr 1.3fr 1fr 1fr; align-items:center; padding:5px 7px; background:rgba(255,251,241,.78); backdrop-filter:blur(18px); box-shadow:0 14px 35px rgba(60,54,37,.16); }
        .tab { height:58px; border:0; background:none; color:#90968d; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; cursor:pointer; font:700 10px 'DM Sans',sans-serif; }
        .tab.active { color:var(--leaf-dark); } .tab.active svg { stroke-width:2.5; }
        .tab:focus-visible, .scan-button:focus-visible { outline:3px solid #dfa25f; outline-offset:3px; }
        .scan-slot { position:relative; height:70px; }
        .scan-button { position:absolute; left:50%; top:-27px; transform:translateX(-50%); width:68px; height:68px; border-radius:50%; border:4px solid #f8f0df; color:#fff7e1; background:var(--coral); display:grid; place-items:center; cursor:pointer; box-shadow:0 8px 0 var(--coral-dark), 0 13px 23px rgba(111,72,45,.28); transition:transform .16s ease, box-shadow .16s ease; }
        .scan-button:hover { transform:translateX(-50%) translateY(-2px); box-shadow:0 10px 0 var(--coral-dark), 0 17px 25px rgba(111,72,45,.25); }
        .scan-button:active { transform:translateX(-50%) translateY(6px); box-shadow:0 2px 0 var(--coral-dark), 0 6px 13px rgba(111,72,45,.2); }
        .scan-button::before { content:""; position:absolute; inset:-9px; border:1px solid rgba(230,109,76,.33); border-radius:50%; }
        .scan-button.scanning { animation:pulse 1.4s ease-in-out infinite; }
        .scanner-note { position:fixed; z-index:12; left:50%; bottom:100px; transform:translateX(-50%); padding:10px 15px; color:#fff3da; background:var(--ink); border-radius:12px; font-size:12px; font-weight:700; box-shadow:0 8px 20px rgba(38,48,43,.2); animation:rise .25s ease-out; white-space:nowrap; }
        @keyframes pulse { 50% { transform:translateX(-50%) scale(1.08); } }
        @keyframes rise { from { opacity:0; transform:translate(-50%, 8px); } to { opacity:1; transform:translate(-50%, 0); } }
        @media (min-width:700px) { .sniff-shell { padding:42px 52px 150px; } .bottom-bar { bottom:24px; } .hero { margin-top:80px; } }
      `}</style>

      <header className="sniff-top">
        <div className="brand"><span className="brand-mark"><SnoutMark compact /></span><div className="brand-name">Doggo <em>Dex</em></div></div>
        <div className="streak"><span className="streak-dot" /> 4 day sniff streak</div>
      </header>

      <section className="hero" aria-labelledby="welcome-title">
        <div className="orbit" />
        <p className="eyebrow">Your field guide</p>
        <h1 id="welcome-title">Who’s that <span>good dog?</span></h1>
        <p className="hero-copy">Point, sniff, discover. Every scan adds a new wag-worthy entry to your collection.</p>
      </section>

      <section className="discovery" aria-label="Latest discovery">
        <div className="discovery-art"><SnoutMark /></div>
        <div><p className="discovery-kicker">Last discovery</p><h2 className="discovery-title">Whippet</h2><p className="discovery-meta">92% match · added today</p></div>
        <div className="count">12 / 64</div>
      </section>

      <section className="scan-sheet">
        <p><strong>Ready for a new sniff?</strong> Find a pup to identify.</p>
        <div className="mini-trail" aria-hidden="true"><i /><i /><i /></div>
        <button type="button" onClick={() => setScanning(true)}>How it works</button>
      </section>

      <nav className="bottom-bar" aria-label="Primary navigation">
        {tabs.slice(0, 2).map((tab) => <button className={`tab ${active === tab.label ? "active" : ""}`} key={tab.label} type="button" onClick={() => setActive(tab.label)}><Glyph name={tab.glyph} /><span>{tab.label}</span></button>)}
        <div className="scan-slot">
          <button className={`scan-button ${scanning ? "scanning" : ""}`} type="button" aria-label="Scan a dog" aria-pressed={scanning} onClick={() => setScanning((value) => !value)}>
            <svg width="31" height="31" viewBox="0 0 31 31" fill="none" aria-hidden="true">
              <path d="M11 4H7.2A3.2 3.2 0 0 0 4 7.2V11M20 4h3.8A3.2 3.2 0 0 1 27 7.2V11M27 20v3.8a3.2 3.2 0 0 1-3.2 3.2H20M11 27H7.2A3.2 3.2 0 0 1 4 23.8V20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
              <path d="M11.1 15.2c0-2.2 1.6-3.6 3.4-3.6.7 0 1.4.3 1.9.8.5-.5 1.2-.8 1.9-.8 1.8 0 3.4 1.4 3.4 3.6 0 2.4-2.5 4.3-5.3 4.3s-5.3-1.9-5.3-4.3Z" fill="currentColor"/>
              <circle cx="15.7" cy="15" r="0.8" fill="#BD4D38"/><circle cx="18" cy="15" r="0.8" fill="#BD4D38"/>
            </svg>
          </button>
        </div>
        {tabs.slice(2).map((tab) => <button className={`tab ${active === tab.label ? "active" : ""}`} key={tab.label} type="button" onClick={() => setActive(tab.label)}><Glyph name={tab.glyph} /><span>{tab.label}</span></button>)}
      </nav>
      {scanning && <div className="scanner-note" role="status">Scanner ready — frame a dog to begin</div>}
    </main>
  );
}

export default SniffScan;