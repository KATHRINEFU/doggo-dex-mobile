import React, { useState } from "react";
import { Compass, Grid2X2, Medal, UserRound } from "lucide-react";

const tabs = [
  { label: "Home", icon: Compass },
  { label: "Dex", icon: Grid2X2 },
  { label: "Rank", icon: Medal },
  { label: "Profile", icon: UserRound },
];

function DogTagIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="tag-svg"
      viewBox="0 0 88 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M44 4.5C48.7 4.5 52.5 8.3 52.5 13V17.2L71.4 36.1C76.8 41.5 76.8 50.3 71.4 55.7L50.8 76.3C47 80.1 41 80.1 37.2 76.3L16.6 55.7C11.2 50.3 11.2 41.5 16.6 36.1L35.5 17.2V13C35.5 8.3 39.3 4.5 44 4.5Z"
        fill={active ? "#F2C66D" : "#E8B95F"}
        stroke="#252E2D"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="13" r="3.6" fill="#252E2D" />
      <circle cx="44" cy="48" r="15.5" fill="#FFF8E9" stroke="#252E2D" strokeWidth="3" />
      <circle cx="44" cy="48" r="7.2" fill="#252E2D" />
      <path d="M41.2 44.8L47.2 51.2M47.2 44.8L41.2 51.2" stroke="#F2C66D" strokeWidth="2" strokeLinecap="round" />
      <path d="M28 64.5H60" stroke="#252E2D" strokeWidth="2.7" strokeLinecap="round" />
    </svg>
  );
}

export function DogTagCapture() {
  const [scanning, setScanning] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");

  return (
    <main className="dog-shutter" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; }
        .dog-shutter { --ink:#252e2d; --muted:#738079; --paper:#f8f0df; --cream:#fff8e9; --sage:#9bae92; --coral:#d98268; --brass:#e8b95f; min-height:560px; width:100%; overflow:hidden; position:relative; color:var(--ink); background:var(--paper); }
        .dog-shutter:before { content:""; position:absolute; inset:0; pointer-events:none; opacity:.32; background-image:radial-gradient(rgba(37,46,45,.18) .65px, transparent .65px); background-size:7px 7px; mix-blend-mode:multiply; }
        .dog-shutter-header { position:relative; z-index:1; padding:28px 26px 0; display:flex; justify-content:space-between; align-items:flex-start; }
        .eyebrow { font:700 10px 'Space Mono', monospace; text-transform:uppercase; letter-spacing:.16em; color:var(--coral); margin:0 0 9px; }
        .title { font:700 28px/1.02 'DM Sans',sans-serif; letter-spacing:-.06em; margin:0; }
        .title em { font-style:normal; color:var(--coral); }
        .profile-chip { width:38px; height:38px; border:1px solid rgba(37,46,45,.18); border-radius:50%; background:rgba(255,248,233,.66); display:grid; place-items:center; color:var(--ink); }
        .field-card { position:relative; z-index:1; margin:28px 20px 0; min-height:227px; border:1px solid rgba(37,46,45,.15); border-radius:22px; padding:20px; background:rgba(255,248,233,.6); box-shadow:0 10px 25px rgba(75,67,48,.07); overflow:hidden; }
        .field-card:after { content:""; position:absolute; right:-32px; bottom:-50px; width:155px; height:155px; border:1px solid rgba(217,130,104,.28); border-radius:50%; box-shadow:0 0 0 16px rgba(217,130,104,.05),0 0 0 32px rgba(217,130,104,.04); }
        .card-kicker { display:flex; align-items:center; gap:8px; font:700 10px 'Space Mono',monospace; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); }
        .status-dot { width:7px; height:7px; border-radius:50%; background:var(--coral); box-shadow:0 0 0 4px rgba(217,130,104,.14); }
        .field-card h2 { position:relative; z-index:1; margin:26px 0 8px; max-width:220px; font-size:22px; line-height:1.08; letter-spacing:-.045em; }
        .field-card p { position:relative; z-index:1; max-width:235px; margin:0; font-size:13px; line-height:1.5; color:var(--muted); }
        .micro-copy { position:absolute; right:19px; top:20px; color:var(--muted); font:10px 'Space Mono',monospace; }
        .scan-line { position:absolute; z-index:2; left:26px; right:26px; top:0; height:2px; background:var(--coral); opacity:.65; animation:scan 1.8s ease-in-out infinite; }
        @keyframes scan { 0%,100% { transform:translateY(0); opacity:.2; } 50% { transform:translateY(175px); opacity:.8; } }
        .shutter-zone { position:absolute; z-index:3; left:50%; bottom:81px; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; }
        .shutter-button { width:68px; height:68px; padding:0; border-radius:50%; border:0; cursor:pointer; background:var(--ink); box-shadow:0 7px 0 #b36d58, 0 13px 22px rgba(37,46,45,.25); transition:transform .16s ease, box-shadow .16s ease; display:grid; place-items:center; }
        .shutter-button:hover { transform:translateY(-2px); box-shadow:0 9px 0 #b36d58,0 16px 25px rgba(37,46,45,.24); }
        .shutter-button:active { transform:translateY(5px); box-shadow:0 2px 0 #b36d58,0 6px 12px rgba(37,46,45,.2); }
        .shutter-button:focus-visible { outline:3px solid var(--cream); outline-offset:4px; }
        .tag-svg { width:48px; height:54px; filter:drop-shadow(0 2px 0 rgba(37,46,45,.12)); }
        .shutter-label { margin-top:12px; padding:5px 9px; border-radius:6px; background:var(--cream); color:var(--ink); font:700 9px 'Space Mono',monospace; letter-spacing:.08em; text-transform:uppercase; box-shadow:0 2px 0 rgba(37,46,45,.1); }
        .bottom-bar { position:absolute; z-index:2; left:14px; right:14px; bottom:13px; height:63px; border:1px solid rgba(255,255,255,.76); border-radius:22px; background:rgba(255,248,233,.78); box-shadow:0 -4px 22px rgba(105,92,65,.1), inset 0 1px rgba(255,255,255,.9); backdrop-filter:blur(12px); display:flex; align-items:center; justify-content:space-around; padding:0 3px; }
        .tab { width:62px; border:0; background:none; padding:7px 2px; cursor:pointer; color:var(--muted); display:flex; flex-direction:column; align-items:center; gap:4px; font:600 9px 'DM Sans',sans-serif; transition:color .16s ease, transform .16s ease; }
        .tab:hover { transform:translateY(-1px); color:var(--ink); }
        .tab.active { color:var(--coral); }
        .tab svg { width:19px; height:19px; stroke-width:1.8; }
        .tab.active svg { stroke-width:2.3; }
        .bar-spacer { width:72px; flex:none; }
        .hint { position:absolute; z-index:1; left:26px; bottom:92px; font:10px 'Space Mono',monospace; color:var(--muted); }
        .hint strong { color:var(--ink); font-weight:700; }
        @media (min-width:520px) { .dog-shutter { width:430px; margin:auto; border-radius:28px; min-height:560px; } }
      `}</style>

      <header className="dog-shutter-header">
        <div>
          <p className="eyebrow">Field notes / 04</p>
          <h1 className="title">Doggo <em>Dex</em></h1>
        </div>
        <button className="profile-chip" aria-label="Open profile"><UserRound size={18} /></button>
      </header>

      <section className="field-card" aria-live="polite">
        {scanning && <span className="scan-line" />}
        <span className="card-kicker"><i className="status-dot" /> {scanning ? "Reading the field" : "Ready to discover"}</span>
        <span className="micro-copy">NO. 018</span>
        <h2>{scanning ? "Finding the right tag..." : "Who is that good dog?"}</h2>
        <p>{scanning ? "Hold steady while we match their silhouette to your field guide." : "Make a quick visual note. We’ll turn it into a new entry for your collection."}</p>
      </section>

      <p className="hint"><strong>Tap to catalog</strong> · camera opens next</p>
      <div className="shutter-zone">
        <button className="shutter-button" onClick={() => setScanning((value) => !value)} aria-label={scanning ? "Stop dog scan" : "Scan a dog"}>
          <DogTagIcon active={scanning} />
        </button>
        <span className="shutter-label">{scanning ? "Scanning..." : "Scan a dog"}</span>
      </div>

      <nav className="bottom-bar" aria-label="Primary navigation">
        <button className={`tab ${activeTab === "Home" ? "active" : ""}`} onClick={() => setActiveTab("Home")} aria-label="Home">
          <Compass /><span>Home</span>
        </button>
        <button className={`tab ${activeTab === "Dex" ? "active" : ""}`} onClick={() => setActiveTab("Dex")} aria-label="Dex">
          <Grid2X2 /><span>Dex</span>
        </button>
        <span className="bar-spacer" aria-hidden="true" />
        {tabs.slice(2).map(({ label, icon: Icon }) => (
          <button key={label} className={`tab ${activeTab === label ? "active" : ""}`} onClick={() => setActiveTab(label)} aria-label={label}>
            <Icon /><span>{label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}

export default DogTagCapture;