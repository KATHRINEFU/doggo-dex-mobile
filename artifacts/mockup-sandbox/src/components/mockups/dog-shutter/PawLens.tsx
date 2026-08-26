import React, { useState } from "react";
import { Camera, ChevronRight, Grid2X2, Home, ScanLine, Trophy, UserRound } from "lucide-react";

const styles = `
  .paw-lens-shell {
    --ink: #19323a;
    --muted: #687b78;
    --paper: #f4f0e6;
    --cream: #fbf8f0;
    --teal: #155a59;
    --teal-deep: #0e4146;
    --coral: #ed765a;
    --gold: #f4bf55;
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 14px;
    box-sizing: border-box;
    color: var(--ink);
    background:
      radial-gradient(circle at 18% 4%, rgba(244,191,85,.22), transparent 34%),
      linear-gradient(145deg, #e5eee8 0%, #d8e5de 52%, #cbded8 100%);
    font-family: "DM Sans", "Trebuchet MS", sans-serif;
  }
  .paw-lens-phone {
    position: relative;
    width: min(100%, 390px);
    height: 500px;
    overflow: hidden;
    border: 9px solid rgba(25,50,58,.92);
    border-radius: 38px;
    background: var(--paper);
    box-shadow: 0 22px 50px rgba(25,50,58,.22), 0 5px 12px rgba(25,50,58,.14);
  }
  .paw-lens-phone:after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: repeating-linear-gradient(0deg, rgba(25,50,58,.025) 0, rgba(25,50,58,.025) 1px, transparent 1px, transparent 4px);
    mix-blend-mode: multiply;
  }
  .paw-lens-main {
    position: relative;
    height: 100%;
    padding: 20px 22px 92px;
    box-sizing: border-box;
    background: radial-gradient(circle at 90% 24%, rgba(237,118,90,.14), transparent 28%), var(--paper);
  }
  .paw-lens-topline { display:flex; justify-content:space-between; align-items:center; position:relative; z-index:2; }
  .paw-lens-wordmark { display:flex; align-items:center; gap:9px; font-weight:800; letter-spacing:-.04em; font-size:18px; }
  .paw-lens-mark { width:27px; height:27px; border-radius:9px 9px 11px 11px; background:var(--coral); display:grid; place-items:center; color:var(--cream); transform:rotate(-8deg); box-shadow:3px 3px 0 var(--teal-deep); }
  .paw-lens-status { display:flex; align-items:center; gap:6px; color:var(--muted); font-size:10px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
  .paw-lens-status i { width:7px; height:7px; border-radius:50%; background:var(--gold); box-shadow:0 0 0 3px rgba(244,191,85,.2); }
   .paw-lens-copy { margin-top:27px; max-width:250px; position:relative; z-index:2; }
  .paw-lens-eyebrow { color:var(--coral); text-transform:uppercase; letter-spacing:.16em; font-weight:800; font-size:10px; }
   .paw-lens-copy h1 { margin:8px 0 9px; font-family: Georgia, serif; line-height:.98; letter-spacing:-.055em; font-size:33px; color:var(--teal-deep); }
  .paw-lens-copy p { margin:0; color:var(--muted); line-height:1.45; font-size:13px; }
   .paw-lens-orbit { position:absolute; width:240px; height:240px; right:-80px; top:100px; border:1px solid rgba(21,90,89,.13); border-radius:50%; }
  .paw-lens-orbit:before, .paw-lens-orbit:after { content:""; position:absolute; border-radius:50%; border:1px solid rgba(237,118,90,.17); }
  .paw-lens-orbit:before { inset:26px; } .paw-lens-orbit:after { inset:54px; }
   .paw-lens-card { position:relative; z-index:1; display:flex; align-items:center; justify-content:space-between; margin-top:20px; padding:12px 15px; border:1px solid rgba(21,90,89,.13); border-radius:15px; background:rgba(251,248,240,.72); box-shadow:0 8px 20px rgba(21,90,89,.06); }
  .paw-lens-card-label { font-size:10px; color:var(--muted); text-transform:uppercase; letter-spacing:.1em; font-weight:800; }
  .paw-lens-card-title { margin-top:4px; font-family:Georgia,serif; font-size:17px; color:var(--teal-deep); }
  .paw-lens-card button { border:0; background:transparent; color:var(--teal); cursor:pointer; }
   .paw-lens-helper { position:absolute; z-index:2; left:0; right:0; bottom:82px; text-align:center; color:var(--teal-deep); font-size:10px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; transition:opacity .2s ease; }
  .paw-lens-helper span { display:block; margin-top:5px; color:var(--muted); font-size:10px; letter-spacing:0; text-transform:none; font-weight:500; }
   .paw-lens-shutter-wrap { position:absolute; z-index:4; left:50%; bottom:34px; transform:translateX(-50%); }
  .paw-lens-shutter { width:68px; height:68px; padding:0; border:0; border-radius:50%; cursor:pointer; background:transparent; filter:drop-shadow(0 8px 5px rgba(14,65,70,.24)); transition:transform .16s ease, filter .16s ease; }
  .paw-lens-shutter:hover { transform:translateY(-3px); filter:drop-shadow(0 11px 7px rgba(14,65,70,.27)); }
  .paw-lens-shutter:active { transform:translateY(3px) scale(.95); filter:drop-shadow(0 4px 3px rgba(14,65,70,.2)); }
  .paw-lens-shutter:focus-visible { outline:3px solid var(--gold); outline-offset:5px; }
  .paw-lens-shutter svg { display:block; width:68px; height:68px; }
   .paw-lens-bar { position:absolute; z-index:3; left:13px; right:13px; bottom:9px; height:56px; border:1px solid rgba(255,255,255,.76); border-radius:21px; background:rgba(251,248,240,.78); backdrop-filter:blur(14px); box-shadow:0 -6px 25px rgba(21,90,89,.1); display:grid; grid-template-columns:1fr 1fr 68px 1fr 1fr; align-items:center; }
  .paw-lens-tab { display:flex; flex-direction:column; align-items:center; gap:4px; border:0; background:transparent; color:rgba(25,50,58,.47); font:700 9px "DM Sans","Trebuchet MS",sans-serif; cursor:pointer; }
  .paw-lens-tab.active { color:var(--teal); } .paw-lens-tab svg { width:18px; height:18px; stroke-width:1.8; }
  .paw-lens-tab:focus-visible { outline:2px solid var(--coral); outline-offset:2px; border-radius:7px; }
`;

function PawLensIcon({ scanning }: { scanning: boolean }) {
  return (
    <svg viewBox="0 0 68 68" aria-hidden="true">
      <path d="M34 62c-10.4 0-19.1-4.4-19.1-12.3 0-5.4 3.6-8.7 6.7-11.9 2.7-2.8 3.1-9.1 7.1-9.1 2.3 0 3.6 2.1 5.3 2.1s3-2.1 5.3-2.1c4 0 4.4 6.3 7.1 9.1 3.1 3.2 6.7 6.5 6.7 11.9C53.1 57.6 44.4 62 34 62Z" fill="#ED765A" stroke="#0E4146" strokeWidth="2.5" />
      <ellipse cx="20.5" cy="22" rx="6.5" ry="9" transform="rotate(-28 20.5 22)" fill="#ED765A" stroke="#0E4146" strokeWidth="2.5" />
      <ellipse cx="33.7" cy="16.5" rx="6.5" ry="9" fill="#ED765A" stroke="#0E4146" strokeWidth="2.5" />
      <ellipse cx="47" cy="22" rx="6.5" ry="9" transform="rotate(28 47 22)" fill="#ED765A" stroke="#0E4146" strokeWidth="2.5" />
      <circle cx="34" cy="43" r="13.8" fill="#F4BF55" stroke="#0E4146" strokeWidth="2.5" />
      <circle cx="34" cy="43" r="9.5" fill="#155A59" stroke="#FBF8F0" strokeWidth="2" />
      <path d="M30 39.5 27.8 44l3.1 5.5h6.2l3.1-5.5-2.2-4.5Z" fill="none" stroke="#F4BF55" strokeWidth="1.6" strokeLinejoin="round" />
      {scanning && <circle cx="34" cy="43" r="5" fill="#FBF8F0" opacity=".7" />}
    </svg>
  );
}

export function PawLens() {
  const [active, setActive] = useState("Home");
  const [scanning, setScanning] = useState(false);

  const scan = () => {
    setScanning(true);
    window.setTimeout(() => setScanning(false), 900);
  };

  const tabs = [
    { label: "Home", icon: Home },
    { label: "Dex", icon: Grid2X2 },
    { label: "Rank", icon: Trophy },
    { label: "Profile", icon: UserRound },
  ];

  return (
    <div className="paw-lens-shell">
      <style>{styles}</style>
      <main className="paw-lens-phone" aria-label="Doggo Dex home screen mockup">
        <section className="paw-lens-main">
          <div className="paw-lens-topline">
            <div className="paw-lens-wordmark"><span className="paw-lens-mark"><ScanLine size={15} /></span> doggo dex</div>
            <div className="paw-lens-status"><i /> WALK MODE</div>
          </div>
          <div className="paw-lens-copy">
            <div className="paw-lens-eyebrow">Your next discovery</div>
            <h1>Who’s that good dog?</h1>
            <p>Point your lens at a pup to add a new breed to your field guide.</p>
          </div>
          <div className="paw-lens-orbit" />
          <div className="paw-lens-card">
            <div><div className="paw-lens-card-label">Today’s trail</div><div className="paw-lens-card-title">2 new breeds found</div></div>
            <button aria-label="View today's trail" onClick={() => setActive("Dex")}><ChevronRight size={20} /></button>
          </div>
          <div className="paw-lens-helper" style={{ opacity: scanning ? .5 : 1 }}>
            {scanning ? "Finding a new friend…" : "Tap to identify"}
            <span>{scanning ? "Hold steady for a crisp capture" : "The paw-lens opens the scanner"}</span>
          </div>
        </section>
        <div className="paw-lens-shutter-wrap">
          <button className="paw-lens-shutter" onClick={scan} aria-label="Open dog breed scanner">
            <PawLensIcon scanning={scanning} />
          </button>
        </div>
        <nav className="paw-lens-bar" aria-label="Primary navigation">
          {tabs.slice(0, 2).map(({ label, icon: Icon }) => <button key={label} className={`paw-lens-tab ${active === label ? "active" : ""}`} onClick={() => setActive(label)} aria-label={label}><Icon /><span>{label}</span></button>)}
          <div aria-hidden="true" />
          {tabs.slice(2).map(({ label, icon: Icon }) => <button key={label} className={`paw-lens-tab ${active === label ? "active" : ""}`} onClick={() => setActive(label)} aria-label={label}><Icon /><span>{label}</span></button>)}
        </nav>
      </main>
    </div>
  );
}

export default PawLens;