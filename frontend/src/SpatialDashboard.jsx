import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, LineChart, Line
} from "recharts";

const LAYERS = {
  enrolment: {
    id: "enrolment",
    label: "Enrolments",
    sub: "New Aadhaar generated",
    total: 8304,
    light: "#F0A03C",
    lightSoft: "rgba(240,160,60,0.22)",
    split: [
      { name: "0–5 yrs", value: 6310 },
      { name: "5–17 yrs", value: 1928 },
      { name: "18+ yrs", value: 66 }
    ]
  },
  demographic: {
    id: "demographic",
    label: "Demographic updates",
    sub: "Name, address, DOB changes",
    total: 30536,
    light: "#3BC9C0",
    lightSoft: "rgba(59,201,192,0.22)",
    split: [
      { name: "5–17 yrs", value: 4795 },
      { name: "17+ yrs", value: 25741 }
    ]
  },
  biometric: {
    id: "biometric",
    label: "Biometric updates",
    sub: "Fingerprint and iris refresh",
    total: 158333,
    light: "#8B7FF0",
    lightSoft: "rgba(139,127,240,0.22)",
    split: [
      { name: "5–17 yrs", value: 68897 },
      { name: "17+ yrs", value: 89436 }
    ]
  }
};

const TIMELINE = [
  { month: "Mar", enrolment: null, demographic: 4973, biometric: 13006 },
  { month: "Apr", enrolment: null, demographic: 1733, biometric: 15892 },
  { month: "May", enrolment: null, demographic: 3178, biometric: 23505 },
  { month: "Jun", enrolment: 1302, demographic: 2981, biometric: 28897 },
  { month: "Jul", enrolment: 1673, demographic: 4046, biometric: 17723 },
  { month: "Aug", enrolment: null, demographic: null, biometric: 10749 },
  { month: "Sep", enrolment: 1309, demographic: 2439, biometric: 10694 },
  { month: "Oct", enrolment: 630, demographic: 1744, biometric: 8820 },
  { month: "Nov", enrolment: 1133, demographic: 3698, biometric: 11727 },
  { month: "Dec", enrolment: 1707, demographic: 5388, biometric: 15919 },
  { month: "Jan", enrolment: 550, demographic: 356, biometric: 1401 }
];

const PINCODES = [
  { pincode: "466116", value: 24395, area: "Sehore town" },
  { pincode: "466001", value: 24053, area: "Sehore city" },
  { pincode: "466331", value: 22251, area: "Ashta" },
  { pincode: "466115", value: 19006, area: "Ichhawar" },
  { pincode: "466111", value: 8352, area: "Doraha" },
  { pincode: "466446", value: 7091, area: "Budhni" },
  { pincode: "466651", value: 6713, area: "Nasrullaganj" },
  { pincode: "466661", value: 6300, area: "Rehti" }
];

const SPATIAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@200;300;400;500;600;700&display=swap');

.sd-root {
  --ink: #F2F5FF;
  --ink-dim: #98A2C0;
  --ink-faint: #5C6788;
  --void-a: #070A14;
  --void-b: #121A31;
  font-family: 'Sora', ui-sans-serif, system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
  background: radial-gradient(140% 100% at 50% 0%, var(--void-b) 0%, var(--void-a) 62%);
  perspective: 1600px;
  perspective-origin: 50% 40%;
  min-height: 100%;
}

.sd-ambient {
  position: absolute;
  inset: -20%;
  pointer-events: none;
  filter: blur(90px);
  opacity: 0.55;
  transition: background 900ms cubic-bezier(0.22, 1, 0.36, 1);
}

.sd-grain {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.035;
  background-image: radial-gradient(rgba(255,255,255,0.9) 0.5px, transparent 0.5px);
  background-size: 3px 3px;
}

.glass {
  position: relative;
  border-radius: 26px;
  background: linear-gradient(155deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.028) 100%);
  backdrop-filter: blur(28px) saturate(175%);
  -webkit-backdrop-filter: blur(28px) saturate(175%);
  transform-style: preserve-3d;
  will-change: transform;
  transition:
    transform 620ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 620ms cubic-bezier(0.22, 1, 0.36, 1),
    background 620ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 620ms cubic-bezier(0.22, 1, 0.36, 1);
}

.glass::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(150deg,
    rgba(255,255,255,0.42) 0%,
    rgba(255,255,255,0.06) 34%,
    rgba(255,255,255,0.02) 66%,
    rgba(255,255,255,0.16) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.z1 {
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  box-shadow:
    0 1px 1px rgba(2,5,14,0.20),
    0 3px 6px rgba(2,5,14,0.16),
    0 8px 16px rgba(2,5,14,0.14),
    inset 0 1px 0 rgba(255,255,255,0.10);
}

.z2 {
  box-shadow:
    0 1px 1px rgba(2,5,14,0.24),
    0 4px 9px rgba(2,5,14,0.22),
    0 14px 28px rgba(2,5,14,0.24),
    0 32px 56px rgba(2,5,14,0.22),
    inset 0 1px 0 rgba(255,255,255,0.14);
}

.z3 {
  background: linear-gradient(155deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 100%);
  backdrop-filter: blur(38px) saturate(195%);
  -webkit-backdrop-filter: blur(38px) saturate(195%);
  box-shadow:
    0 2px 2px rgba(2,5,14,0.26),
    0 8px 16px rgba(2,5,14,0.26),
    0 24px 48px rgba(2,5,14,0.30),
    0 56px 100px rgba(2,5,14,0.34),
    0 96px 160px rgba(2,5,14,0.24),
    inset 0 1px 0 rgba(255,255,255,0.24),
    inset 0 -1px 0 rgba(255,255,255,0.05);
}

.tile {
  cursor: pointer;
  outline: none;
  text-align: left;
  width: 100%;
  border: 0;
  appearance: none;
}

.tile-resting { transform: translate3d(0, 0, 0) scale(0.965); opacity: 0.62; }
.tile-resting:hover, .tile-resting:focus-visible { transform: translate3d(0, -7px, 42px) scale(0.995); opacity: 0.94; }
.tile-active { transform: translate3d(0, -10px, 68px) scale(1); opacity: 1; }
.tile:focus-visible { box-shadow: 0 0 0 2px var(--void-a), 0 0 0 4px currentColor; }

.halo::before {
  content: '';
  position: absolute;
  inset: -34%;
  border-radius: inherit;
  background: radial-gradient(closest-side, var(--halo) 0%, transparent 78%);
  opacity: 0;
  filter: blur(26px);
  pointer-events: none;
  z-index: -1;
  transition: opacity 620ms cubic-bezier(0.22, 1, 0.36, 1);
}
.halo-on::before { opacity: 1; }

.rail-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 11px 14px;
  border: 0;
  border-radius: 15px;
  background: transparent;
  color: var(--ink-dim);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 400;
  cursor: pointer;
  text-align: left;
  transition: all 380ms cubic-bezier(0.22, 1, 0.36, 1);
}
.rail-item:hover { color: var(--ink); background: rgba(255,255,255,0.07); transform: translateX(3px); }
.rail-item:focus-visible { outline: 2px solid rgba(255,255,255,0.5); outline-offset: 2px; }
.rail-on {
  color: var(--ink);
  background: linear-gradient(120deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05));
  box-shadow:
    0 1px 2px rgba(2,5,14,0.25),
    0 6px 14px rgba(2,5,14,0.22),
    inset 0 1px 0 rgba(255,255,255,0.22);
}

.dot { width: 7px; height: 7px; border-radius: 50%; flex: 0 0 auto; }

.numeral { font-weight: 200; letter-spacing: -0.045em; line-height: 0.88; }
.eyebrow { font-size: 11.5px; font-weight: 400; letter-spacing: 0.01em; color: var(--ink-faint); }

.bar-row { transition: transform 380ms cubic-bezier(0.22,1,0.36,1), background 380ms; border-radius: 11px; }
.bar-row:hover { transform: translateX(5px); background: rgba(255,255,255,0.055); }
.bar-track { height: 5px; border-radius: 99px; background: rgba(255,255,255,0.08); overflow: hidden; }
.bar-fill { height: 100%; border-radius: 99px; transition: width 900ms cubic-bezier(0.22,1,0.36,1); }

.tip {
  border-radius: 15px;
  padding: 11px 14px;
  background: rgba(14,20,38,0.78);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  box-shadow:
    0 2px 4px rgba(2,5,14,0.3),
    0 12px 28px rgba(2,5,14,0.36),
    inset 0 1px 0 rgba(255,255,255,0.16);
  font-size: 12.5px;
}

@media (prefers-reduced-motion: reduce) {
  .sd-root *, .sd-root *::before, .sd-root *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
  .tile-resting, .tile-active { transform: none; }
}
`;

function useParallax() {
  const [tilt, setTilt] = useState({ x: 0, y: 0, px: 50, py: 40 });
  const frame = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const onMove = (e) => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const px = (e.clientX / window.innerWidth) * 100;
        const py = (e.clientY / window.innerHeight) * 100;
        setTilt({ x: (py - 50) / 34, y: (px - 50) / -26, px, py });
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(frame.current);
    };
  }, []);
  return tilt;
}

function Tooltip3D({ active, payload, label, unit }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="tip">
      <div style={{ color: "#98A2C0", marginBottom: 6 }}>{label} 2025–26</div>
      {payload.filter(p => p.value != null).map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2" style={{ marginTop: 3 }}>
          <span className="dot" style={{ background: p.color, boxShadow: `0 0 9px ${p.color}` }} />
          <span style={{ color: "#F2F5FF", fontWeight: 500 }}>{p.value.toLocaleString("en-IN")}</span>
          <span style={{ color: "#5C6788" }}>{unit}</span>
        </div>
      ))}
    </div>
  );
}

function MetricTile({ layer, active, onSelect }) {
  return (
    <button
      onClick={() => onSelect(layer.id)}
      aria-pressed={active}
      className={`glass tile halo ${active ? "z3 tile-active halo-on" : "z1 tile-resting"}`}
      style={{ "--halo": layer.lightSoft, color: layer.light, padding: active ? "26px 28px" : "22px 24px" }}
    >
      <div className="flex items-center gap-2" style={{ marginBottom: 14 }}>
        <span className="dot" style={{ background: layer.light, boxShadow: `0 0 12px ${layer.light}` }} />
        <span className="eyebrow" style={{ color: active ? "#98A2C0" : "#5C6788" }}>{layer.label}</span>
      </div>
      <div className="numeral" style={{ fontSize: active ? 52 : 38, color: "#F2F5FF" }}>
        {layer.total.toLocaleString("en-IN")}
      </div>
      <div style={{ fontSize: 12.5, color: "#5C6788", marginTop: 10, fontWeight: 300 }}>{layer.sub}</div>
    </button>
  );
}

export default function SpatialDashboard() {
  const [focus, setFocus] = useState("biometric");
  const [page, setPage] = useState("overview");
  const [query, setQuery] = useState("");
  const tilt = useParallax();
  const layer = LAYERS[focus];

  const ambient = useMemo(() => ({
    background: `
      radial-gradient(46% 34% at ${tilt.px}% ${tilt.py}%, ${layer.lightSoft} 0%, transparent 70%),
      radial-gradient(38% 30% at 14% 8%, rgba(120,140,255,0.16) 0%, transparent 72%),
      radial-gradient(44% 36% at 88% 92%, ${layer.lightSoft} 0%, transparent 74%)`
  }), [tilt.px, tilt.py, layer]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PINCODES;
    return PINCODES.filter(p => p.pincode.includes(q) || p.area.toLowerCase().includes(q));
  }, [query]);

  const maxPin = Math.max(...PINCODES.map(p => p.value));
  const maxSplit = Math.max(...layer.split.map(s => s.value));
  const stage = { transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transformStyle: "preserve-3d" };

  return (
    <div className="sd-root relative w-full overflow-hidden" style={{ minHeight: "100vh" }}>
      <style>{SPATIAL_CSS}</style>
      <div className="sd-ambient" style={ambient} />
      <div className="sd-grain" />

      <div className="relative flex flex-col lg:flex-row gap-6 p-5 sm:p-8" style={stage}>
        <aside className="glass z2 w-full lg:w-60 shrink-0 p-4 lg:sticky lg:top-8 lg:self-start">
          <div style={{ padding: "8px 12px 20px" }}>
            <div className="numeral" style={{ fontSize: 19, fontWeight: 500, letterSpacing: "-0.02em" }}>
              Aadhaar Drishti
            </div>
            <div className="eyebrow" style={{ marginTop: 6 }}>Sehore · Madhya Pradesh</div>
          </div>
          <nav className="flex flex-col gap-1">
            {[
              { id: "overview", label: "Overview" },
              { id: "search", label: "Pincode search" },
              { id: "assistant", label: "Data assistant" },
              { id: "centres", label: "Centre locator" }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`rail-item ${page === item.id ? "rail-on" : ""}`}
              >
                <span className="dot" style={{
                  background: page === item.id ? layer.light : "rgba(255,255,255,0.2)",
                  boxShadow: page === item.id ? `0 0 10px ${layer.light}` : "none"
                }} />
                {item.label}
              </button>
            ))}
          </nav>
          <div style={{ marginTop: 22, padding: "14px 12px 6px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="eyebrow">Coverage</div>
            <div style={{ fontSize: 13, color: "#98A2C0", marginTop: 7, fontWeight: 300, lineHeight: 1.6 }}>
              21 pincodes<br />Mar 2025 – Jan 2026
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 flex flex-col gap-6">
          {page === "overview" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5" style={{ transformStyle: "preserve-3d", paddingTop: 8 }}>
                {Object.values(LAYERS).map(l => (
                  <MetricTile key={l.id} layer={l} active={focus === l.id} onSelect={setFocus} />
                ))}
              </div>

              <section className="glass z2 halo halo-on p-6 sm:p-7" style={{ "--halo": layer.lightSoft }}>
                <div className="flex items-baseline justify-between flex-wrap gap-2" style={{ marginBottom: 26 }}>
                  <div>
                    <div style={{ fontSize: 16.5, fontWeight: 500, letterSpacing: "-0.015em" }}>
                      {layer.label} over time
                    </div>
                    <div className="eyebrow" style={{ marginTop: 5 }}>Monthly volume, all pincodes</div>
                  </div>
                  <div style={{ fontSize: 12.5, color: "#5C6788", fontWeight: 300 }}>
                    Gaps mark months with no filed records
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={230}>
                  <AreaChart data={TIMELINE} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fadeFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={layer.light} stopOpacity={0.42} />
                        <stop offset="100%" stopColor={layer.light} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" axisLine={false} tickLine={false}
                      tick={{ fill: "#5C6788", fontSize: 11.5, fontFamily: "Sora" }} dy={10} />
                    <YAxis axisLine={false} tickLine={false}
                      tick={{ fill: "#5C6788", fontSize: 11.5, fontFamily: "Sora" }}
                      tickFormatter={v => v >= 1000 ? `${v / 1000}k` : v} width={44} />
                    <Tooltip content={<Tooltip3D unit={layer.label.toLowerCase()} />} cursor={{ stroke: "rgba(255,255,255,0.16)" }} />
                    <Area type="monotone" dataKey={focus} stroke={layer.light} strokeWidth={2.2}
                      fill="url(#fadeFill)" connectNulls={false}
                      dot={{ r: 3, fill: "#0A0E1A", stroke: layer.light, strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: layer.light, stroke: "rgba(255,255,255,0.6)", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                <section className="glass z1 p-6 lg:col-span-2">
                  <div style={{ fontSize: 15.5, fontWeight: 500, letterSpacing: "-0.015em" }}>Age distribution</div>
                  <div className="eyebrow" style={{ marginTop: 5, marginBottom: 24 }}>{layer.label}</div>
                  <div className="flex flex-col gap-5">
                    {layer.split.map(s => (
                      <div key={s.name}>
                        <div className="flex justify-between items-baseline" style={{ marginBottom: 9 }}>
                          <span style={{ fontSize: 13, color: "#98A2C0", fontWeight: 300 }}>{s.name}</span>
                          <span style={{ fontSize: 15, fontWeight: 400 }}>{s.value.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{
                            width: `${(s.value / maxSplit) * 100}%`,
                            background: `linear-gradient(90deg, ${layer.light}66, ${layer.light})`,
                            boxShadow: `0 0 14px ${layer.lightSoft}`
                          }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="glass z1 p-6 lg:col-span-3">
                  <div style={{ fontSize: 15.5, fontWeight: 500, letterSpacing: "-0.015em" }}>Busiest pincodes</div>
                  <div className="eyebrow" style={{ marginTop: 5, marginBottom: 18 }}>Biometric update volume</div>
                  <ResponsiveContainer width="100%" height={196}>
                    <BarChart data={PINCODES.slice(0, 6)} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                      <XAxis dataKey="pincode" axisLine={false} tickLine={false}
                        tick={{ fill: "#5C6788", fontSize: 11, fontFamily: "Sora" }} dy={8} />
                      <YAxis axisLine={false} tickLine={false}
                        tick={{ fill: "#5C6788", fontSize: 11, fontFamily: "Sora" }}
                        tickFormatter={v => `${v / 1000}k`} width={40} />
                      <Tooltip content={<Tooltip3D unit="updates" />} cursor={{ fill: "rgba(255,255,255,0.05)" }} />
                      <Bar dataKey="value" radius={[7, 7, 3, 3]} maxBarSize={38}>
                        {PINCODES.slice(0, 6).map((p, i) => (
                          <Cell key={p.pincode} fill={LAYERS.biometric.light} fillOpacity={0.92 - i * 0.11} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </section>
              </div>
            </>
          )}

          {page === "search" && (
            <section className="glass z3 halo halo-on p-6 sm:p-8" style={{ "--halo": layer.lightSoft }}>
              <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em" }}>Find a pincode</div>
              <div className="eyebrow" style={{ marginTop: 6, marginBottom: 22 }}>
                Search by pincode or area name across Sehore
              </div>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="466116 or Ashta"
                className="w-full"
                style={{
                  background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.13)",
                  borderRadius: 15, padding: "13px 17px", color: "#F2F5FF", fontSize: 14,
                  fontFamily: "Sora", fontWeight: 300, outline: "none",
                  boxShadow: "inset 0 2px 8px rgba(2,5,14,0.3), inset 0 1px 0 rgba(255,255,255,0.09)"
                }}
              />
              <div className="flex flex-col gap-1" style={{ marginTop: 22 }}>
                {results.map(p => (
                  <div key={p.pincode} className="bar-row flex items-center gap-4" style={{ padding: "13px 12px" }}>
                    <span style={{ fontSize: 14.5, width: 68, fontWeight: 400 }}>{p.pincode}</span>
                    <span style={{ fontSize: 13, color: "#5C6788", width: 108, fontWeight: 300 }}>{p.area}</span>
                    <div className="bar-track flex-1">
                      <div className="bar-fill" style={{
                        width: `${(p.value / maxPin) * 100}%`,
                        background: `linear-gradient(90deg, ${LAYERS.biometric.light}55, ${LAYERS.biometric.light})`
                      }} />
                    </div>
                    <span style={{ fontSize: 13.5, color: "#98A2C0", width: 62, textAlign: "right" }}>
                      {p.value.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
                {results.length === 0 && (
                  <div style={{ fontSize: 13.5, color: "#5C6788", padding: "22px 12px", fontWeight: 300 }}>
                    No pincode matches that. Try 466116, or an area like Budhni.
                  </div>
                )}
              </div>
            </section>
          )}

          {page === "assistant" && (
            <section className="glass z3 halo halo-on p-6 sm:p-8" style={{ "--halo": layer.lightSoft }}>
              <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em" }}>Data assistant</div>
              <div className="eyebrow" style={{ marginTop: 6, marginBottom: 24 }}>
                Ask about trends in the loaded datasets
              </div>
              <div className="flex flex-col gap-3">
                {[
                  "Why did biometric updates peak in June 2025?",
                  "Compare enrolment against demographic updates",
                  "Which pincodes are underserved?"
                ].map(q => (
                  <div key={q} className="glass z1 bar-row" style={{ padding: "16px 19px", fontSize: 13.5, color: "#98A2C0", fontWeight: 300, borderRadius: 17 }}>
                    {q}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 26, fontSize: 12.5, color: "#5C6788", fontWeight: 300 }}>
                Wire this panel to your existing Gemini call.
              </div>
            </section>
          )}

          {page === "centres" && (
            <section className="glass z3 halo halo-on p-6 sm:p-8" style={{ "--halo": layer.lightSoft }}>
              <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em" }}>Centre locator</div>
              <div className="eyebrow" style={{ marginTop: 6, marginBottom: 24 }}>
                Live queue status at enrolment centres
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { n: "District Collectorate, Room 12", s: "Low", w: "under 5 min", c: "#3BC9C0" },
                  { n: "Main Post Office, Englishpura", s: "High", w: "45+ min", c: "#F0644C" },
                  { n: "BSNL Office, near bus stand", s: "Medium", w: "15 min", c: "#F0A03C" },
                  { n: "Nagar Palika Complex", s: "Low", w: "under 5 min", c: "#3BC9C0" }
                ].map(c => (
                  <div key={c.n} className="glass z1 halo" style={{ "--halo": `${c.c}33`, padding: "19px 21px", borderRadius: 19 }}>
                    <div className="flex items-center gap-2" style={{ marginBottom: 11 }}>
                      <span className="dot" style={{ background: c.c, boxShadow: `0 0 11px ${c.c}` }} />
                      <span style={{ fontSize: 12, color: c.c }}>{c.s}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 400, lineHeight: 1.45 }}>{c.n}</div>
                    <div style={{ fontSize: 12.5, color: "#5C6788", marginTop: 8, fontWeight: 300 }}>
                      Typical wait {c.w}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
