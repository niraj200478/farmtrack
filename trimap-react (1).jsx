import { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────
const T = {
  soil: "#2D1B0E", bark: "#4A2C17", wheat: "#D4A843", wheatL: "#F5E0A0",
  sage: "#7A9E7E", meadow: "#3D6B45", meadowDk: "#2A5230",
  cream: "#F5EFE0", parchment: "#EDE4CC", rust: "#C4571A",
  healthy: "#5A9B62", healthyBg: "rgba(90,155,98,0.10)",
  warning: "#D4A843", warningBg: "rgba(212,168,67,0.10)",
  critical: "#C94040", criticalBg: "rgba(201,64,64,0.09)",
  white: "#FDFAF4", dark: "#1A0F06", mid: "#4A3728", soft: "#8B7355",
  border: "rgba(74,44,23,0.13)", shadow: "0 4px 24px rgba(45,27,14,0.10)",
  shadowLg: "0 12px 48px rgba(45,27,14,0.16)",
};

// ─── INITIAL DATA ─────────────────────────────────────────────
const SEED = [
  { id:"TMP-001", name:"Lakshmi",  species:"cow",     age:"4 yrs", breed:"Sahiwal",    weight:"480 kg", health:"healthy",  location:"Shed A – North", date:"2022-03-15", price:"48000", source:"Govind Traders",  notes:"High milk yield. Best performer." },
  { id:"TMP-002", name:"Nandi",    species:"cow",     age:"5 yrs", breed:"Gir",        weight:"520 kg", health:"healthy",  location:"Shed A – North", date:"2021-08-20", price:"52000", source:"Local Market",    notes:"" },
  { id:"TMP-003", name:"Sundar",   species:"buffalo", age:"3 yrs", breed:"Murrah",     weight:"580 kg", health:"healthy",  location:"Shed B – South", date:"2023-01-10", price:"62000", source:"Govt. Mela",     notes:"Excellent milk fat content." },
  { id:"TMP-004", name:"Ganga",    species:"cow",     age:"3 yrs", breed:"Holstein",   weight:"460 kg", health:"critical", location:"Shed A – North", date:"2023-05-01", price:"45000", source:"Direct Purchase", notes:"Under observation for mastitis symptoms." },
  { id:"TMP-005", name:"Rani",     species:"goat",    age:"2 yrs", breed:"Sirohi",     weight:"38 kg",  health:"healthy",  location:"Shed C – West",  date:"2023-07-22", price:"8500",  source:"Village Fair",   notes:"" },
  { id:"TMP-006", name:"Motilal",  species:"buffalo", age:"6 yrs", breed:"Surti",      weight:"560 kg", health:"warning",  location:"Shed B – South", date:"2020-11-05", price:"55000", source:"Govind Traders",  notes:"Slight decrease in feed intake observed." },
  { id:"TMP-007", name:"Champa",   species:"goat",    age:"1 yr",  breed:"Beetal",     weight:"32 kg",  health:"healthy",  location:"Shed C – West",  date:"2024-02-14", price:"7000",  source:"Local Market",   notes:"" },
  { id:"TMP-008", name:"Kali",     species:"buffalo", age:"4 yrs", breed:"Murrah",     weight:"590 kg", health:"warning",  location:"Shed B – South", date:"2022-09-30", price:"65000", source:"Govt. Mela",     notes:"Vaccination overdue — FMD booster needed." },
  { id:"TMP-009", name:"Bindi",    species:"cow",     age:"2 yrs", breed:"Tharparkar", weight:"410 kg", health:"healthy",  location:"Shed A – North", date:"2024-01-08", price:"42000", source:"Direct Purchase", notes:"" },
  { id:"TMP-010", name:"Heera",    species:"goat",    age:"3 yrs", breed:"Jamunapari", weight:"45 kg",  health:"warning",  location:"Shed C – West",  date:"2022-04-19", price:"9500",  source:"Village Fair",   notes:"Minor respiratory issue, monitoring." },
  { id:"TMP-011", name:"Shyama",   species:"cow",     age:"5 yrs", breed:"Sahiwal",    weight:"490 kg", health:"healthy",  location:"Open Pasture",   date:"2021-06-25", price:"50000", source:"Govind Traders",  notes:"" },
  { id:"TMP-012", name:"Moti",     species:"buffalo", age:"2 yrs", breed:"Nili-Ravi",  weight:"530 kg", health:"healthy",  location:"Shed B – South", date:"2024-03-01", price:"60000", source:"Govt. Mela",     notes:"New addition, adapting well." },
];

const SPECIES_EMOJI = { cow:"🐄", buffalo:"🐃", goat:"🐐" };
const HEALTH_COLOR  = { healthy: T.healthy, warning: T.warning, critical: T.critical };
const HEALTH_BG     = { healthy: T.healthyBg, warning: T.warningBg, critical: T.criticalBg };
const HEALTH_LABEL  = { healthy:"Healthy", warning:"Needs Attention", critical:"Critical" };

const AI_RECS = {
  healthy:  "This animal is in excellent health. Maintain deworming every 3 months and ensure adequate fodder supply. Schedule the next vaccination check in 30 days.",
  warning:  "Elevated monitoring is recommended. Increase health check frequency to every 48 hours. Ensure proper nutrition and hydration. Consult a local vet if condition does not improve within 5 days.",
  critical: "Immediate veterinary intervention required. Isolate from other animals to prevent disease spread. Document all symptoms with photos and timestamps for vet records. Do not delay.",
};

const TIMELINES = {
  healthy:  [{ dot:"good", title:"Last health check — Normal",    date:"Mar 28, 2025" }, { dot:"good", title:"FMD Vaccination completed",      date:"Jan 15, 2025" }, { dot:"good", title:"De-worming done",                date:"Nov 10, 2024" }],
  warning:  [{ dot:"warn", title:"Reduced appetite observed",     date:"Apr 1, 2025"  }, { dot:"good", title:"Last health check — Normal",    date:"Mar 10, 2025" }, { dot:"good", title:"Vaccination completed",          date:"Dec 5, 2024"  }],
  critical: [{ dot:"warn", title:"Fever 39.8°C detected",         date:"Apr 2, 2025"  }, { dot:"warn", title:"Milk yield drop 40% in 3 days",  date:"Apr 1, 2025"  }, { dot:"good", title:"Last normal health check",       date:"Mar 20, 2025" }],
};

const AI_RESPONSES = {
  attention: "🚨 <b>2 animals need immediate attention:</b><br/>1. <b>Ganga (TMP-004)</b> — Possible mastitis. Fever + milk drop pattern. Vet visit recommended today.<br/>2. <b>Kali (TMP-008)</b> — FMD Booster overdue by 2 days. Schedule immediately.",
  feed:      "🌾 <b>AI Feed Recommendations:</b><br/>• Summer season — increase water intake for all cattle by 20%<br/>• Goats in Shed C need 15% more roughage<br/>• Murrah buffalos benefit from extra green fodder this month.",
  vaccine:   "💉 <b>Upcoming Vaccinations:</b><br/>• <b>Kali (TMP-008)</b> — FMD booster <b>OVERDUE</b><br/>• Rani (TMP-005) — PPR vaccine due Apr 10<br/>• All cattle — HS vaccine due May 2025.",
  default:   "🤖 I can help you with health alerts, vaccination schedules, feed recommendations, and farm analytics. Try asking: <i>\"Which animals need attention?\"</i> or <i>\"Show vaccination schedule\"</i>.",
};

function getAIResponse(msg) {
  const l = msg.toLowerCase();
  if (l.includes("attention") || l.includes("alert") || l.includes("sick") || l.includes("critical")) return AI_RESPONSES.attention;
  if (l.includes("feed") || l.includes("fodder") || l.includes("food")) return AI_RESPONSES.feed;
  if (l.includes("vacc") || l.includes("schedule") || l.includes("injection")) return AI_RESPONSES.vaccine;
  return AI_RESPONSES.default;
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" });
}
function fmtPrice(p) {
  if (!p || p === "—") return "—";
  return "₹" + Number(p).toLocaleString("en-IN");
}
function nextId(animals) {
  return "TMP-" + String(animals.length + 1).padStart(3, "0");
}

// ─── GLOBAL STYLES ────────────────────────────────────────────
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,500;0,700;1,300&family=DM+Sans:wght@300;400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'DM Sans', sans-serif; background: ${T.cream}; color: ${T.dark}; }
    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 3px; }
    button { font-family: 'DM Sans', sans-serif; cursor: pointer; border: none; background: none; }
    input, select, textarea { font-family: 'DM Sans', sans-serif; }
    @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.8)} }
    @keyframes slideIn { from{transform:translateX(40px);opacity:0} to{transform:translateX(0);opacity:1} }
    @keyframes fadeIn  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
    @keyframes typing  { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-5px)} }
    @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(8px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
    @keyframes modalIn { from{opacity:0;transform:scale(.97) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }
    .slide-in { animation: slideIn .3s cubic-bezier(.22,1,.36,1) forwards; }
    .fade-in  { animation: fadeIn .25s ease forwards; }
    .modal-in { animation: modalIn .28s cubic-bezier(.22,1,.36,1) forwards; }
  `}</style>
);

// ─── STAT CARD ────────────────────────────────────────────────
function StatCard({ icon, number, label, accent, trend }) {
  return (
    <div style={{ background: T.white, border: `1.5px solid ${T.border}`, borderRadius: 16, padding: "18px 20px", position: "relative", overflow: "hidden", transition: "transform .2s, box-shadow .2s", cursor: "default" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = T.shadow; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: accent, borderRadius: "0 0 16px 16px" }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: accent + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{icon}</div>
        <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 20, background: accent + "15", color: accent }}>{trend}</span>
      </div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 32, fontWeight: 500, lineHeight: 1, marginBottom: 4 }}>{number}</div>
      <div style={{ fontSize: 12, color: T.soft }}>{label}</div>
    </div>
  );
}

// ─── HEALTH BADGE ─────────────────────────────────────────────
function HealthBadge({ status }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, background: HEALTH_BG[status], color: HEALTH_COLOR[status], fontSize: 11, fontWeight: 600 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: HEALTH_COLOR[status], display: "inline-block", animation: status !== "healthy" ? "pulse 1.5s infinite" : "none" }} />
      {HEALTH_LABEL[status]}
    </span>
  );
}

// ─── SPECIES TAG ──────────────────────────────────────────────
function SpeciesTag({ species }) {
  const colors = { cow: ["#8B6914","rgba(212,168,67,0.12)"], buffalo: [T.bark,"rgba(74,44,23,0.08)"], goat: [T.meadow,"rgba(122,158,126,0.12)"] };
  const [c, bg] = colors[species] || [T.soft, T.border];
  return <span style={{ padding: "3px 9px", borderRadius: 6, fontSize: 11, fontWeight: 500, color: c, background: bg }}>{species.charAt(0).toUpperCase() + species.slice(1)}</span>;
}

// ─── FILTER CHIP ──────────────────────────────────────────────
function FilterChip({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ padding: "5px 13px", borderRadius: 20, fontSize: 12, fontWeight: active ? 600 : 400, background: active ? T.soil : "transparent", color: active ? T.cream : T.soft, border: `1.5px solid ${active ? T.soil : T.border}`, transition: "all .15s" }}>
      {label}
    </button>
  );
}

// ─── FORM INPUT ───────────────────────────────────────────────
function FormInput({ label, type = "text", placeholder, value, onChange, children }) {
  const [focused, setFocused] = useState(false);
  const base = { width: "100%", background: focused ? T.white : T.cream, border: `1.5px solid ${focused ? T.wheat : T.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 13, color: T.dark, outline: "none", transition: "all .2s" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 500, color: T.mid }}>{label}</label>
      {children ? (
        <select value={value} onChange={onChange} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={base}>{children}</select>
      ) : type === "textarea" ? (
        <textarea value={value} onChange={onChange} placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} rows={3} style={{ ...base, resize: "vertical" }} />
      ) : (
        <input type={type} value={value} onChange={onChange} placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={base} />
      )}
    </div>
  );
}

// ─── TOAST ────────────────────────────────────────────────────
function Toast({ message, visible }) {
  if (!visible) return null;
  return (
    <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: T.soil, color: T.cream, padding: "12px 22px", borderRadius: 10, fontSize: 13, fontWeight: 500, boxShadow: T.shadowLg, zIndex: 9999, whiteSpace: "nowrap", animation: "toastIn .3s ease" }}>
      {message}
    </div>
  );
}

// ─── AI CHAT PANEL ────────────────────────────────────────────
function ChatPanel({ open, onClose }) {
  const [messages, setMessages] = useState([{ role: "ai", text: "Namaste! 🙏 I'm your AI Farm Assistant. I'm monitoring <b>24 animals</b> on your farm. I've detected <b>1 critical alert</b> and <b>3 warnings</b> today. How can I help?", time: "Just now" }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const msgsRef = useRef(null);

  useEffect(() => { if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight; }, [messages, typing]);

  const send = useCallback((msg) => {
    const text = msg || input.trim();
    if (!text) return;
    setInput("");
    const time = "Just now";
    setMessages(m => [...m, { role: "user", text, time }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages(m => [...m, { role: "ai", text: getAIResponse(text), time }]);
    }, 1100);
  }, [input]);

  if (!open) return null;
  return (
    <div style={{ position: "absolute", bottom: 68, right: 0, width: 320, background: T.white, border: `1.5px solid ${T.border}`, borderRadius: 18, boxShadow: T.shadowLg, overflow: "hidden", animation: "fadeIn .25s ease" }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${T.meadow}, ${T.meadowDk})`, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 18 }}>🤖</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>FarmAI Assistant</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,.65)" }}>● Online · Analysing your farm</div>
        </div>
        <button onClick={onClose} style={{ color: "rgba(255,255,255,.65)", fontSize: 17, lineHeight: 1 }}>✕</button>
      </div>
      {/* Quick prompts */}
      <div style={{ padding: "8px 12px", display: "flex", gap: 6, flexWrap: "wrap", background: T.cream }}>
        {[["🚨 Alerts","Which animals need attention?"],["🌾 Feed","Show feed recommendations"],["💉 Vaccines","Vaccination schedule"]].map(([label, q]) => (
          <button key={label} onClick={() => send(q)} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 12, background: "rgba(61,107,69,.1)", color: T.meadow, border: "1px solid rgba(61,107,69,.25)", fontWeight: 500 }}>{label}</button>
        ))}
      </div>
      {/* Messages */}
      <div ref={msgsRef} style={{ padding: 14, height: 240, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, background: T.cream }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 3, alignSelf: m.role === "ai" ? "flex-start" : "flex-end", maxWidth: "85%" }}>
            <div style={{ padding: "9px 13px", borderRadius: m.role === "ai" ? "4px 12px 12px 12px" : "12px 4px 12px 12px", fontSize: 12, lineHeight: 1.55, background: m.role === "ai" ? T.white : T.soil, color: m.role === "ai" ? T.dark : T.cream, border: m.role === "ai" ? `1px solid ${T.border}` : "none" }} dangerouslySetInnerHTML={{ __html: m.text }} />
            <div style={{ fontSize: 10, color: T.soft, textAlign: m.role === "user" ? "right" : "left" }}>{m.time}</div>
          </div>
        ))}
        {typing && (
          <div style={{ display: "flex", gap: 4, padding: "10px 14px", background: T.white, border: `1px solid ${T.border}`, borderRadius: "4px 12px 12px 12px", width: "fit-content" }}>
            {[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: T.soft, display: "inline-block", animation: `typing 1.2s infinite ${i * 0.2}s` }} />)}
          </div>
        )}
      </div>
      {/* Input */}
      <div style={{ padding: "10px 12px", borderTop: `1px solid ${T.border}`, display: "flex", gap: 8, background: T.white }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask about any animal..." style={{ flex: 1, background: T.cream, border: `1.5px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", fontSize: 12, color: T.dark, outline: "none" }} />
        <button onClick={() => send()} style={{ width: 34, height: 34, background: T.meadow, borderRadius: 8, color: "#fff", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>➤</button>
      </div>
    </div>
  );
}

// ─── ADD ANIMAL MODAL ─────────────────────────────────────────
function AnimalModal({ open, onClose, onSave, editData }) {
  const blank = { name:"", species:"cow", age:"", breed:"", weight:"", health:"healthy", location:"", date:"", price:"", source:"", notes:"" };
  const [form, setForm] = useState(blank);

  useEffect(() => {
    if (open) setForm(editData ? { ...editData, weight: editData.weight.replace(" kg","") } : blank);
  }, [open, editData]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(26,15,6,.6)", backdropFilter: "blur(4px)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="modal-in" style={{ background: T.white, borderRadius: 20, width: "100%", maxWidth: 580, maxHeight: "90vh", overflowY: "auto", boxShadow: T.shadowLg }}>
        {/* Header */}
        <div style={{ padding: "22px 28px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 500, color: T.dark }}>{editData ? "Edit Profile" : "Add New Animal"}</div>
            <div style={{ fontSize: 13, color: T.soft, marginTop: 3 }}>Register a new animal to your farm profile</div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, border: `1.5px solid ${T.border}`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, color: T.soft }}>✕</button>
        </div>
        <div style={{ padding: "22px 28px" }}>
          {/* Species */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: T.soft, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12, paddingBottom: 8, borderBottom: `1px solid ${T.border}` }}>Species</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
              {["cow","buffalo","goat"].map(s => (
                <button key={s} onClick={() => setForm(f => ({ ...f, species: s }))} style={{ border: `2px solid ${form.species === s ? T.soil : T.border}`, borderRadius: 12, padding: "13px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, background: form.species === s ? "rgba(45,27,14,.04)" : "transparent", transition: "all .18s" }}>
                  <span style={{ fontSize: 28 }}>{SPECIES_EMOJI[s]}</span>
                  <span style={{ fontSize: 12, fontWeight: 500, color: T.mid }}>{s.charAt(0).toUpperCase() + s.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>
          {/* Basic Info */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: T.soft, letterSpacing: 1, textTransform: "uppercase", marginBottom: 14, paddingBottom: 8, borderBottom: `1px solid ${T.border}` }}>Basic Information</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <FormInput label="Animal Name" placeholder="e.g. Lakshmi" value={form.name} onChange={set("name")} />
              <FormInput label="Age" placeholder="e.g. 3 years" value={form.age} onChange={set("age")} />
              <FormInput label="Breed / Variety" placeholder="e.g. Sahiwal" value={form.breed} onChange={set("breed")} />
              <FormInput label="Weight (kg)" type="number" placeholder="e.g. 450" value={form.weight} onChange={set("weight")} />
            </div>
          </div>
          {/* Farm Details */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: T.soft, letterSpacing: 1, textTransform: "uppercase", marginBottom: 14, paddingBottom: 8, borderBottom: `1px solid ${T.border}` }}>Farm & Purchase Details</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <FormInput label="Farm Location / Shed" value={form.location} onChange={set("location")}>
                <option value="">Select location</option>
                {["Shed A – North","Shed B – South","Shed C – West","Open Pasture"].map(l => <option key={l}>{l}</option>)}
              </FormInput>
              <FormInput label="Purchase Date" type="date" value={form.date} onChange={set("date")} />
              <FormInput label="Purchase Price (₹)" type="number" placeholder="e.g. 45000" value={form.price} onChange={set("price")} />
              <FormInput label="Source / Seller" placeholder="e.g. Govind Traders" value={form.source} onChange={set("source")} />
            </div>
          </div>
          {/* Health Status */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: T.soft, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12, paddingBottom: 8, borderBottom: `1px solid ${T.border}` }}>Health Status</div>
            <div style={{ display: "flex", gap: 10 }}>
              {["healthy","warning","critical"].map(h => (
                <button key={h} onClick={() => setForm(f => ({ ...f, health: h }))} style={{ flex: 1, border: `2px solid ${form.health === h ? HEALTH_COLOR[h] : T.border}`, borderRadius: 10, padding: "10px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 5, background: form.health === h ? HEALTH_BG[h] : "transparent", transition: "all .18s" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: HEALTH_COLOR[h], display: "block" }} />
                  <span style={{ fontSize: 11, fontWeight: 500, color: form.health === h ? HEALTH_COLOR[h] : T.soft }}>{HEALTH_LABEL[h]}</span>
                </button>
              ))}
            </div>
          </div>
          {/* Notes */}
          <FormInput label="Notes (Optional)" type="textarea" placeholder="Any additional notes about this animal..." value={form.notes} onChange={set("notes")} />
        </div>
        <div style={{ padding: "14px 28px 22px", display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={onClose} style={{ background: "transparent", border: `1.5px solid ${T.border}`, borderRadius: 10, padding: "10px 20px", fontSize: 13, color: T.mid }}>Cancel</button>
          <button onClick={() => { if (!form.name.trim()) return; onSave({ ...form, weight: form.weight ? form.weight + " kg" : "—" }); onClose(); }} style={{ background: T.soil, color: T.cream, borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 500 }}>💾 Save Profile</button>
        </div>
      </div>
    </div>
  );
}

// ─── CONFIRM MODAL ────────────────────────────────────────────
function ConfirmModal({ open, name, id, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(26,15,6,.7)", backdropFilter: "blur(4px)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="modal-in" style={{ background: T.white, borderRadius: 16, padding: 28, maxWidth: 360, width: "90%", textAlign: "center", boxShadow: T.shadowLg }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 20, marginBottom: 8, color: T.dark }}>Delete Animal Profile?</div>
        <div style={{ fontSize: 13, color: T.soft, lineHeight: 1.6, marginBottom: 22 }}>This will permanently remove <b style={{ color: T.dark }}>{name}</b> ({id}) from your farm records. This action cannot be undone.</div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={onCancel} style={{ background: T.cream, border: `1.5px solid ${T.border}`, borderRadius: 10, padding: "10px 20px", fontSize: 13, color: T.mid }}>Cancel</button>
          <button onClick={onConfirm} style={{ background: T.critical, color: "#fff", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 500 }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE PANEL ────────────────────────────────────────────
function ProfilePanel({ animal, onClose, onEdit, onDelete }) {
  if (!animal) return null;
  const tl = TIMELINES[animal.health] || TIMELINES.healthy;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(26,15,6,.55)", backdropFilter: "blur(4px)", zIndex: 100, display: "flex" }} onClick={onClose}>
      <div className="slide-in" onClick={e => e.stopPropagation()} style={{ marginLeft: "auto", width: 480, background: T.white, height: "100%", overflowY: "auto", boxShadow: "-8px 0 40px rgba(45,27,14,.15)", display: "flex", flexDirection: "column" }}>
        {/* Hero */}
        <div style={{ background: `linear-gradient(160deg, ${T.soil}, ${T.bark})`, padding: "28px 28px 22px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: -20, top: -20, width: 130, height: 130, background: "rgba(255,255,255,.04)", borderRadius: "50%" }} />
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
            <button onClick={onClose} style={{ width: 32, height: 32, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.15)", borderRadius: 8, color: "rgba(255,255,255,.7)", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
          </div>
          <div style={{ fontSize: 52, marginBottom: 10 }}>{SPECIES_EMOJI[animal.species]}</div>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 26, color: T.cream, fontWeight: 500 }}>{animal.name}</div>
          <div style={{ fontSize: 12, color: "rgba(245,239,224,.45)", marginTop: 2, letterSpacing: .5 }}>ID: {animal.id}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            {[animal.species.charAt(0).toUpperCase()+animal.species.slice(1), HEALTH_LABEL[animal.health], animal.location].map((tag, i) => (
              <span key={i} style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 500, background: i === 1 ? HEALTH_COLOR[animal.health] + "30" : "rgba(255,255,255,.12)", color: i === 1 ? HEALTH_COLOR[animal.health] === T.healthy ? "#A8E6AF" : HEALTH_COLOR[animal.health] === T.warning ? "#FFD77A" : "#FF9E9E" : "rgba(245,239,224,.8)", border: "1px solid rgba(255,255,255,.1)" }}>{tag}</span>
            ))}
          </div>
        </div>
        {/* Body */}
        <div style={{ padding: "24px 28px", flex: 1 }}>
          {/* Details grid */}
          <div style={{ fontSize: 11, fontWeight: 600, color: T.soft, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>Animal Details</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
            {[["Breed", animal.breed||"—"], ["Age", animal.age], ["Weight", animal.weight], ["Purchase Date", fmtDate(animal.date)], ["Purchase Price", fmtPrice(animal.price)], ["Source", animal.source||"—"], ["Farm Location", animal.location], ["Notes", animal.notes||"None"]].map(([l,v]) => (
              <div key={l} style={{ background: T.cream, borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ fontSize: 10, color: T.soft, textTransform: "uppercase", letterSpacing: .5, marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 13, fontWeight: 500, color: T.dark }}>{v}</div>
              </div>
            ))}
          </div>
          {/* Timeline */}
          <div style={{ fontSize: 11, fontWeight: 600, color: T.soft, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>Health History</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0, marginBottom: 24 }}>
            {tl.map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: item.dot === "good" ? T.healthy : T.warning, marginTop: 4, flexShrink: 0 }} />
                  {i < tl.length - 1 && <div style={{ width: 1, height: 24, background: T.border }} />}
                </div>
                <div style={{ paddingBottom: i < tl.length - 1 ? 12 : 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: T.dark }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: T.soft }}>{item.date}</div>
                </div>
              </div>
            ))}
          </div>
          {/* AI Rec */}
          <div style={{ fontSize: 11, fontWeight: 600, color: T.soft, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>🤖 AI Recommendation</div>
          <div style={{ background: "linear-gradient(135deg, rgba(61,107,69,.06), rgba(122,158,126,.08))", border: "1.5px solid rgba(122,158,126,.2)", borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: T.meadow, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>🌿 Smart Insight</div>
            <div style={{ fontSize: 12, color: T.mid, lineHeight: 1.65 }}>{AI_RECS[animal.health]}</div>
          </div>
        </div>
        {/* Actions */}
        <div style={{ padding: "16px 28px 24px", display: "flex", gap: 10, borderTop: `1px solid ${T.border}` }}>
          <button onClick={() => onDelete(animal)} style={{ background: "transparent", border: `1.5px solid rgba(201,64,64,.3)`, color: T.critical, borderRadius: 10, padding: "10px 16px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>🗑 Delete</button>
          <button onClick={() => onEdit(animal)} style={{ background: T.cream, border: `1.5px solid ${T.border}`, color: T.mid, borderRadius: 10, padding: "10px 16px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>✏️ Edit Profile</button>
          <button onClick={onClose} style={{ flex: 1, background: T.soil, color: T.cream, borderRadius: 10, padding: "10px 16px", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>📋 Vet Report</button>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────
function Sidebar({ onAIChat }) {
  const navItems = [
    { icon:"◉", label:"Dashboard", active:false },
    { icon:"🐄", label:"Animal Profiles", active:true, badge:24 },
    { icon:"💊", label:"Health Records", active:false, badge:3 },
    { icon:"📈", label:"Trade & Finance", active:false },
    { icon:"🗺️", label:"Farm Map", active:false },
    { icon:"📦", label:"Feed & Stock", active:false },
    { icon:"📅", label:"Schedule", active:false },
    { icon:"📊", label:"Analytics", active:false },
    { icon:"⚙️", label:"Settings", active:false },
  ];
  return (
    <aside style={{ width: 252, background: T.soil, display: "flex", flexDirection: "column", flexShrink: 0, position: "relative", overflow: "hidden" }}>
      {/* Texture overlay */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.025'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`, pointerEvents: "none" }} />
      {/* Brand */}
      <div style={{ padding: "26px 22px 18px", borderBottom: "1px solid rgba(255,255,255,.08)", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{ width: 34, height: 34, background: T.wheat, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🌾</div>
          <span style={{ fontFamily: "'Fraunces', serif", fontSize: 17, color: T.cream }}>TriMap</span>
        </div>
        <div style={{ fontSize: 10, color: "rgba(245,239,224,.4)", letterSpacing: 1.5, textTransform: "uppercase", paddingLeft: 44 }}>FarmTrack Pro</div>
      </div>
      {/* Farm selector */}
      <div style={{ margin: "14px 14px 0", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 10, padding: "9px 13px" }}>
        <div style={{ fontSize: 10, color: "rgba(245,239,224,.4)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 2 }}>Active Farm</div>
        <div style={{ fontSize: 13, color: T.cream, fontWeight: 500 }}>Sunrise Dairy Farm</div>
      </div>
      {/* Nav */}
      <nav style={{ flex: 1, padding: "18px 10px", display: "flex", flexDirection: "column", gap: 2, position: "relative" }}>
        {[["MAIN", navItems.slice(0,4)],["FARM", navItems.slice(4,7)],["REPORTS", navItems.slice(7)]].map(([section, items]) => (
          <div key={section}>
            <div style={{ fontSize: 10, color: "rgba(245,239,224,.28)", letterSpacing: 1.5, textTransform: "uppercase", padding: "10px 10px 6px" }}>{section}</div>
            {items.map(item => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 11px", borderRadius: 10, cursor: "pointer", background: item.active ? T.wheat : "transparent", color: item.active ? T.soil : "rgba(245,239,224,.55)", fontSize: 14, fontWeight: item.active ? 600 : 400, transition: "all .18s" }}
                onMouseEnter={e => { if (!item.active) { e.currentTarget.style.background = "rgba(255,255,255,.06)"; e.currentTarget.style.color = T.cream; } }}
                onMouseLeave={e => { if (!item.active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(245,239,224,.55)"; } }}>
                <span style={{ fontSize: 15, width: 20, textAlign: "center" }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && <span style={{ background: item.active ? "rgba(45,27,14,.25)" : T.rust, color: item.active ? T.soil : "#fff", fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 10 }}>{item.badge}</span>}
              </div>
            ))}
          </div>
        ))}
      </nav>
      {/* AI button */}
      <div style={{ padding: 14, borderTop: "1px solid rgba(255,255,255,.08)", position: "relative" }}>
        <button onClick={onAIChat} style={{ width: "100%", background: `linear-gradient(135deg, ${T.meadow}, ${T.meadowDk})`, borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, background: "#7EFFA0", borderRadius: "50%", animation: "pulse 2s infinite" }} />
          AI Farm Assistant
        </button>
      </div>
    </aside>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────
export default function App() {
  const [animals, setAnimals] = useState(SEED);
  const [filter, setFilter]   = useState("all");
  const [search, setSearch]   = useState("");
  const [profile, setProfile] = useState(null);
  const [modal, setModal]     = useState({ open: false, data: null });
  const [confirm, setConfirm] = useState({ open: false, animal: null });
  const [chat, setChat]       = useState(false);
  const [toast, setToast]     = useState({ visible: false, msg: "" });
  const [tasks, setTasks]     = useState([
    { id:1, label:"Morning feed — Shed A",  meta:"7:00 AM · All cows", done:true,  due:null },
    { id:2, label:"Vet check — Ganga",      meta:"Mastitis followup · Shed A", done:false, due:"Today" },
    { id:3, label:"Vaccination — Kali",     meta:"FMD Booster · Buffalo", done:false, due:"Overdue" },
    { id:4, label:"Milk yield record update", meta:"Evening · All dairy", done:false, due:"6:00 PM" },
    { id:5, label:"De-worming — Shed B goats", meta:"5 goats scheduled", done:false, due:"Apr 5" },
  ]);

  const showToast = (msg) => { setToast({ visible: true, msg }); setTimeout(() => setToast({ visible: false, msg: "" }), 3000); };

  const filtered = animals.filter(a => {
    if (filter === "cow" && a.species !== "cow") return false;
    if (filter === "buffalo" && a.species !== "buffalo") return false;
    if (filter === "goat" && a.species !== "goat") return false;
    if (filter === "critical" && a.health !== "critical") return false;
    if (filter === "warning" && a.health !== "warning") return false;
    if (search) { const s = search.toLowerCase(); if (!a.name.toLowerCase().includes(s) && !a.id.toLowerCase().includes(s) && !a.species.toLowerCase().includes(s)) return false; }
    return true;
  });

  const handleSave = (form) => {
    if (form.id) {
      setAnimals(prev => prev.map(a => a.id === form.id ? form : a));
      showToast("✅ Profile updated — " + form.name);
    } else {
      const id = nextId(animals);
      setAnimals(prev => [{ ...form, id }, ...prev]);
      showToast("✅ Animal added — " + form.name + " (" + id + ")");
    }
  };
  const handleDelete = (animal) => { setConfirm({ open: true, animal }); };
  const confirmDelete = () => {
    const { animal } = confirm;
    setAnimals(prev => prev.filter(a => a.id !== animal.id));
    setProfile(null); setConfirm({ open: false, animal: null });
    showToast("🗑 Removed " + animal.name + " from records");
  };

  const stats = {
    total: animals.length,
    healthy: animals.filter(a => a.health === "healthy").length,
    warning: animals.filter(a => a.health === "warning").length,
    critical: animals.filter(a => a.health === "critical").length,
  };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", fontFamily: "'DM Sans', sans-serif" }}>
      <GlobalStyle />
      <Sidebar onAIChat={() => setChat(c => !c)} />

      {/* MAIN */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <header style={{ background: T.white, borderBottom: `1px solid ${T.border}`, padding: "0 30px", height: 64, display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 21, color: T.dark, fontWeight: 500 }}>Animal Profiles</div>
            <div style={{ fontSize: 12, color: T.soft }}>Sunrise Dairy Farm · Bhopal, MP</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", background: T.cream, border: `1.5px solid ${T.border}`, borderRadius: 10, padding: "8px 13px", gap: 7, width: 270 }}>
            <span style={{ color: T.soft, fontSize: 14 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, ID, species..." style={{ border: "none", background: "none", outline: "none", fontSize: 13, color: T.dark, width: "100%" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button style={{ width: 36, height: 36, background: T.cream, border: `1.5px solid ${T.border}`, borderRadius: 10, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              🔔<span style={{ position: "absolute", top: 7, right: 7, width: 7, height: 7, background: T.rust, borderRadius: "50%", border: `2px solid ${T.white}` }} />
            </button>
            <button style={{ width: 36, height: 36, background: T.cream, border: `1.5px solid ${T.border}`, borderRadius: 10, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>⬇</button>
            <button onClick={() => setModal({ open: true, data: null })} style={{ background: T.soil, color: T.cream, borderRadius: 10, padding: "9px 17px", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>＋ Add Animal</button>
            <div style={{ width: 36, height: 36, background: T.wheat, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, color: T.soil, border: `2px solid ${T.border}`, cursor: "pointer" }}>RK</div>
          </div>
        </header>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "26px 30px" }}>
          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 22 }}>
            <StatCard icon="🐄" number={stats.total}    label="Total Animals"    accent={T.soil}     trend="+3 ↑" />
            <StatCard icon="✅" number={stats.healthy}  label="Healthy"          accent={T.healthy}  trend="+1 ↑" />
            <StatCard icon="⚠️" number={stats.warning}  label="Needs Attention"  accent={T.warning}  trend="+2 ↑" />
            <StatCard icon="🚨" number={stats.critical} label="Critical"         accent={T.critical} trend="— 0"  />
          </div>

          {/* AI Banner */}
          <div onClick={() => setChat(true)} style={{ background: `linear-gradient(135deg, ${T.meadow}, ${T.meadowDk})`, borderRadius: 16, padding: "16px 22px", marginBottom: 22, display: "flex", alignItems: "center", gap: 14, cursor: "pointer", position: "relative", overflow: "hidden", transition: "transform .2s, box-shadow .2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(61,107,69,.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            <div style={{ position: "absolute", right: -20, top: -20, width: 120, height: 120, background: "rgba(255,255,255,.05)", borderRadius: "50%" }} />
            <span style={{ fontSize: 26 }}>🤖</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,.55)", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 4 }}>AI Health Insight · Updated 5 min ago</div>
              <div style={{ fontSize: 14, color: "#fff", lineHeight: 1.5 }}><b style={{ color: "#A8E6AF" }}>Ganga (Cow #TMP-004)</b> shows early signs of mastitis — fever + reduced milk yield. <b style={{ color: "#A8E6AF" }}>Kali (Buffalo #TMP-008)</b> vaccination due in 2 days.</div>
            </div>
            <button style={{ background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.2)", color: "#fff", borderRadius: 10, padding: "8px 16px", fontSize: 12, fontWeight: 500, whiteSpace: "nowrap" }}>View Details →</button>
          </div>

          {/* Main grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 330px", gap: 20 }}>
            {/* Animal Table Card */}
            <div style={{ background: T.white, border: `1.5px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
              <div style={{ padding: "16px 22px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 500, flex: 1 }}>All Animals</span>
                <span style={{ fontSize: 12, color: T.soft }}>{filtered.length} records</span>
              </div>
              {/* Filters */}
              <div style={{ padding: "12px 22px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[["all","All"],["cow","🐄 Cows"],["buffalo","🐃 Buffalo"],["goat","🐐 Goats"],["critical","🚨 Critical"],["warning","⚠️ Warning"]].map(([f, l]) => (
                  <FilterChip key={f} label={l} active={filter === f} onClick={() => setFilter(f)} />
                ))}
              </div>
              {/* Table */}
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "rgba(237,228,204,.5)" }}>
                      {["Animal","Species","Age","Health","Location","Purchase Date","Actions"].map(h => (
                        <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: 10, fontWeight: 600, color: T.soft, letterSpacing: .8, textTransform: "uppercase", borderBottom: `1px solid ${T.border}` }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={7} style={{ textAlign: "center", padding: "48px 24px" }}>
                        <div style={{ fontSize: 40, marginBottom: 10 }}>🔍</div>
                        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 17, color: T.mid, marginBottom: 6 }}>No animals found</div>
                        <div style={{ fontSize: 13, color: T.soft }}>Adjust your search or filter</div>
                      </td></tr>
                    ) : filtered.map((a, i) => (
                      <AnimalRow key={a.id} animal={a} idx={i} onView={() => setProfile(a)} onEdit={() => setModal({ open:true, data:a })} onDelete={() => handleDelete(a)} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Panel */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* AI Alerts */}
              <div style={{ background: T.white, border: `1.5px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
                <div style={{ background: `linear-gradient(135deg, ${T.meadowDk}, ${T.meadow})`, padding: "14px 18px", display: "flex", alignItems: "center", gap: 9 }}>
                  <span style={{ fontSize: 15 }}>🤖</span>
                  <span style={{ fontFamily: "'Fraunces', serif", fontSize: 14, color: "#fff", flex: 1 }}>AI Health Alerts</span>
                  <span style={{ width: 8, height: 8, background: "#7EFFA0", borderRadius: "50%", animation: "pulse 2s infinite" }} />
                </div>
                <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { sev: T.critical, icon:"🚨", name:"Ganga · Cow #TMP-004", text:"Fever 39.8°C + milk drop 40% in 3 days. High probability of mastitis.", action:"→ Schedule vet visit", id:"TMP-004" },
                    { sev: T.warning,  icon:"💉", name:"Kali · Buffalo #TMP-008", text:"FMD vaccination overdue by 2 days. Schedule immediately.", action:"→ Book vaccination", id:"TMP-008" },
                    { sev: T.sage,     icon:"🌾", name:"3 Goats · Shed B", text:"Optimal feed increase recommended before summer heat. ↑ 15% roughage.", action:"→ View feed plan", id:null },
                  ].map((alert, i) => (
                    <div key={i} onClick={() => { const found = animals.find(a => a.id === alert.id); if (found) setProfile(found); }} style={{ display: "flex", gap: 9, padding: 11, borderRadius: 10, border: `1px solid ${T.border}`, cursor: "pointer", transition: "all .15s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = T.sage; e.currentTarget.style.background = "rgba(168,197,172,.05)"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = "transparent"; }}>
                      <div style={{ width: 4, borderRadius: 2, background: alert.sev, flexShrink: 0, minHeight: 40 }} />
                      <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{alert.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: T.dark }}>{alert.name}</div>
                        <div style={{ fontSize: 10, color: T.soft, lineHeight: 1.5, marginTop: 2 }}>{alert.text}</div>
                        <div style={{ fontSize: 10, color: T.meadow, fontWeight: 600, marginTop: 4 }}>{alert.action}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Tasks */}
              <div style={{ background: T.white, border: `1.5px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
                <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center" }}>
                  <span style={{ fontFamily: "'Fraunces', serif", fontSize: 15, fontWeight: 500, flex: 1 }}>Today's Tasks</span>
                  <span style={{ fontSize: 12, color: T.soft, cursor: "pointer" }}>View all →</span>
                </div>
                <div style={{ padding: "4px 18px 14px" }}>
                  {tasks.map(task => (
                    <div key={task.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderBottom: `1px solid rgba(74,44,23,.05)` }}>
                      <button onClick={() => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, done: !t.done } : t))} style={{ width: 18, height: 18, border: `2px solid ${task.done ? T.meadow : T.border}`, borderRadius: 5, background: task.done ? T.meadow : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: "#fff", flexShrink: 0 }}>
                        {task.done ? "✓" : ""}
                      </button>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, color: task.done ? T.soft : T.dark, textDecoration: task.done ? "line-through" : "none" }}>{task.label}</div>
                        <div style={{ fontSize: 10, color: T.soft }}>{task.meta}</div>
                      </div>
                      {task.due && <span style={{ fontSize: 10, color: task.due === "Overdue" || task.due === "Today" ? T.rust : T.soft, fontWeight: task.due === "Overdue" ? 600 : 400 }}>{task.due}</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI FAB + Chat */}
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 150 }}>
        <ChatPanel open={chat} onClose={() => setChat(false)} />
        <button onClick={() => setChat(c => !c)} style={{ width: 52, height: 52, background: `linear-gradient(135deg, ${T.meadow}, ${T.meadowDk})`, borderRadius: "50%", fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(61,107,69,.4)", transition: "all .2s" }}
          onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.08)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ""; }}>
          🤖
        </button>
      </div>

      {/* Overlays */}
      <ProfilePanel animal={profile} onClose={() => setProfile(null)} onEdit={a => { setProfile(null); setModal({ open:true, data:a }); }} onDelete={handleDelete} />
      <AnimalModal open={modal.open} editData={modal.data} onClose={() => setModal({ open:false, data:null })} onSave={handleSave} />
      <ConfirmModal open={confirm.open} name={confirm.animal?.name} id={confirm.animal?.id} onCancel={() => setConfirm({ open:false, animal:null })} onConfirm={confirmDelete} />
      <Toast message={toast.msg} visible={toast.visible} />
    </div>
  );
}

// ─── ANIMAL ROW (extracted to avoid re-render issues) ─────────
function AnimalRow({ animal: a, idx, onView, onEdit, onDelete }) {
  const [hovered, setHovered] = useState(false);
  return (
    <tr onClick={onView} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ borderBottom: `1px solid rgba(74,44,23,.05)`, background: hovered ? "rgba(212,168,67,.03)" : "transparent", cursor: "pointer", transition: "background .12s" }}>
      <td style={{ padding: "11px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: a.species==="cow" ? "rgba(212,168,67,.14)" : a.species==="buffalo" ? "rgba(45,27,14,.08)" : "rgba(122,158,126,.14)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>{SPECIES_EMOJI[a.species]}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{a.name}</div>
            <div style={{ fontSize: 11, color: T.soft }}>{a.id}</div>
          </div>
        </div>
      </td>
      <td style={{ padding: "11px 14px" }}><SpeciesTag species={a.species} /></td>
      <td style={{ padding: "11px 14px", fontSize: 13, color: T.soft }}>{a.age}</td>
      <td style={{ padding: "11px 14px" }}><HealthBadge status={a.health} /></td>
      <td style={{ padding: "11px 14px", fontSize: 12, color: T.soft }}>{a.location}</td>
      <td style={{ padding: "11px 14px", fontSize: 12, color: T.soft }}>{fmtDate(a.date)}</td>
      <td style={{ padding: "11px 14px" }}>
        <div style={{ display: "flex", gap: 5, opacity: hovered ? 1 : 0, transition: "opacity .15s" }}>
          {[["👁", "View", onView], ["✏️", "Edit", (e) => { e.stopPropagation(); onEdit(); }], ["🗑", "Delete", (e) => { e.stopPropagation(); onDelete(); }]].map(([icon, title, fn]) => (
            <button key={title} title={title} onClick={fn} style={{ width: 28, height: 28, borderRadius: 7, border: `1px solid ${T.border}`, background: T.white, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</button>
          ))}
        </div>
      </td>
    </tr>
  );
}
