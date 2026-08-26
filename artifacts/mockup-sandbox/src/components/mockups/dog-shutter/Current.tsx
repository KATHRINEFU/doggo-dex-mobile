import React from "react";

const tabs = [
  { label: "Home", icon: "⌂" },
  { label: "Dex", icon: "▦" },
  { label: "Rank", icon: "◇" },
  { label: "Profile", icon: "○" },
];

function PokeBall({ size = 68 }: { size?: number }) {
  const border = Math.max(2, size * 0.048);
  const band = Math.max(3, size * 0.065);
  const inner = size - border * 2;
  const center = inner / 2;
  const outer = size * 0.34;

  return (
    <div
      aria-hidden="true"
      className="current-ball"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: border,
      }}
    >
      <div className="current-red" style={{ height: center }} />
      <div className="current-white" style={{ height: center }} />
      <div
        className="current-band"
        style={{ top: center - band / 2, height: band }}
      />
      <div
        className="current-center"
        style={{
          width: outer,
          height: outer,
          borderRadius: outer / 2,
          top: center - outer / 2,
          left: center - outer / 2,
          borderWidth: band,
        }}
      >
        <div
          className="current-center-inner"
          style={{
            width: size * 0.2,
            height: size * 0.2,
            borderRadius: size * 0.1,
          }}
        />
      </div>
    </div>
  );
}

export function Current() {
  return (
    <main className="current-shell">
      <style>{`
        * { box-sizing: border-box; }
        .current-shell {
          min-height: 100vh;
          padding: 24px;
          display: grid;
          place-items: center;
          color: #1b2340;
          background: linear-gradient(145deg, #edf1fa, #d9e2f4);
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
        }
        .current-phone {
          position: relative;
          width: min(100%, 382px);
          min-height: 500px;
          overflow: hidden;
          padding: 32px 24px 120px;
          border: 1px solid rgba(255,255,255,.72);
          border-radius: 34px;
          background: rgba(255,255,255,.62);
          box-shadow: 0 24px 70px rgba(50,74,130,.18), inset 0 1px 0 white;
        }
        .current-eyebrow {
          margin: 0 0 10px;
          color: #50628f;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .16em;
          text-transform: uppercase;
        }
        .current-title {
          margin: 0;
          font-family: Georgia, serif;
          font-size: 30px;
          letter-spacing: -.04em;
        }
        .current-copy {
          max-width: 250px;
          margin: 9px 0 0;
          color: #62708e;
          font-size: 13px;
          line-height: 1.45;
        }
        .current-card {
          margin-top: 26px;
          padding: 18px;
          border: 1px solid rgba(82,108,170,.12);
          border-radius: 22px;
          background: rgba(255,255,255,.56);
        }
        .current-card-label {
          color: #6c7a9b;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .11em;
          text-transform: uppercase;
        }
        .current-card-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 12px;
        }
        .current-stat {
          color: #1b2340;
          font-size: 22px;
          font-weight: 800;
        }
        .current-stat-sub {
          margin-top: 3px;
          color: #76829d;
          font-size: 11px;
        }
        .current-dots { display: flex; gap: 5px; }
        .current-dot { width: 7px; height: 7px; border-radius: 50%; background: #b5c5e9; }
        .current-dot.is-on { background: #2e57a6; }
        .current-shutter-wrap {
          position: absolute;
          z-index: 3;
          left: 50%;
          bottom: 77px;
          transform: translateX(-50%);
          filter: drop-shadow(0 9px 12px rgba(23,35,71,.28));
        }
        .current-ball {
          position: relative;
          overflow: hidden;
          border-style: solid;
          border-color: #1a1a2e;
        }
        .current-red, .current-white, .current-band,
        .current-center { position: absolute; left: 0; right: 0; }
        .current-red { top: 0; background: #e8232a; }
        .current-white { bottom: 0; background: #fff; }
        .current-band { z-index: 2; background: #1a1a2e; }
        .current-center {
          z-index: 3;
          display: grid;
          place-items: center;
          background: #1a1a2e;
        }
        .current-center-inner { background: #f0f0f0; }
        .current-bar {
          position: absolute;
          right: 14px;
          bottom: 14px;
          left: 14px;
          display: flex;
          align-items: end;
          justify-content: space-around;
          height: 66px;
          padding: 11px 8px 8px;
          border: 1px solid rgba(255,255,255,.8);
          border-radius: 22px;
          background: rgba(255,255,255,.7);
          box-shadow: 0 10px 22px rgba(57,78,125,.12), inset 0 1px 0 white;
          backdrop-filter: blur(14px);
        }
        .current-tab {
          display: grid;
          justify-items: center;
          gap: 4px;
          min-width: 52px;
          color: #8390ab;
          font-size: 10px;
        }
        .current-tab-icon { font-size: 19px; line-height: 1; }
        .current-tab.is-active { color: #1a3a8f; font-weight: 800; }
        .current-tab.is-active::after {
          width: 4px; height: 4px; border-radius: 50%; content: "";
          background: #1a3a8f;
        }
        .current-annotation {
          position: absolute;
          right: 24px;
          bottom: 156px;
          color: #6d7894;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .04em;
        }
      `}</style>
      <section className="current-phone" aria-label="Current shutter button preview">
        <p className="current-eyebrow">Doggo Dex</p>
        <h1 className="current-title">Ready to discover?</h1>
        <p className="current-copy">
          Tap the center control to open the camera and identify a dog breed.
        </p>
        <div className="current-card">
          <div className="current-card-label">Your collection</div>
          <div className="current-card-row">
            <div>
              <div className="current-stat">12 breeds</div>
              <div className="current-stat-sub">Keep exploring new friends</div>
            </div>
            <div className="current-dots" aria-hidden="true">
              <span className="current-dot is-on" />
              <span className="current-dot is-on" />
              <span className="current-dot" />
              <span className="current-dot" />
            </div>
          </div>
        </div>
        <div className="current-annotation">Tap to scan</div>
        <button className="current-shutter-wrap" aria-label="Open camera to scan a dog">
          <PokeBall />
        </button>
        <nav className="current-bar" aria-label="Main navigation">
          {tabs.map((tab, index) => (
            <div className={`current-tab ${index === 0 ? "is-active" : ""}`} key={tab.label}>
              <span className="current-tab-icon" aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
            </div>
          ))}
        </nav>
      </section>
    </main>
  );
}