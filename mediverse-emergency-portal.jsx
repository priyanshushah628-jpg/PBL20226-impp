import React, { useState } from "react";
import {
  LayoutDashboard, Siren, Ambulance, Map as MapIcon, Building2, ListOrdered,
  HeartCrack, Flag, BellRing, Phone, Search, Bell, ChevronDown, ChevronRight,
  ChevronLeft, Menu, X, Plus, User, LogOut, Home, Filter, Eye, Clock, MapPin,
  AlertTriangle, Activity, Users, TrendingUp, TrendingDown, Navigation, Radio,
} from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-display { font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; }
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 240; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 240; animation: mv-pulse-line 2.6s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
@keyframes mv-ping-dot { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(2.4); opacity: 0; } }
.mv-ping::before { content: ''; position: absolute; inset: 0; border-radius: 9999px; background: currentColor; animation: mv-ping-dot 1.6s ease-out infinite; }
`;

const sosRequests = [
  { id: "SOS-4821", caller: "Vikram Sharma", location: "Bandra West, Mumbai", priority: "Critical", type: "Cardiac arrest", eta: "4 min", status: "Dispatched" },
  { id: "SOS-4822", caller: "Meena Iyer", location: "Andheri East, Mumbai", priority: "High", type: "Road accident", eta: "7 min", status: "En route" },
  { id: "SOS-4823", caller: "Farhan Sheikh", location: "Powai, Mumbai", priority: "Medium", type: "Fall injury", eta: "11 min", status: "Queued" },
  { id: "SOS-4824", caller: "Kavya Reddy", location: "Worli, Mumbai", priority: "Low", type: "Fever, non-urgent", eta: "18 min", status: "Queued" },
];

const ambulances = [
  { id: "MH-04-AB-1123", driver: "Ravi Pawar", zone: "Bandra–Andheri", status: "En route", eta: "4 min" },
  { id: "MH-04-AB-2298", driver: "Sanjay Kadam", zone: "Powai–Vikhroli", status: "Available", eta: "—" },
  { id: "MH-04-AB-3341", driver: "Imran Sheikh", zone: "Worli–Dadar", status: "En route", eta: "9 min" },
  { id: "MH-04-AB-4405", driver: "Deepak Rane", zone: "Bandra–Andheri", status: "At scene", eta: "0 min" },
];


const getBedRecords = () => {
  try {
    const saved = localStorage.getItem('mediverse_bed_records');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return [];
};

const defaultHospitalCapacity = [
  { name: "Apollo Hospital, Bandra", er: 82, icu: 90, distance: "2.1 km" },
  { name: "Lilavati Hospital, Bandra", er: 58, icu: 65, distance: "3.4 km" },
  { name: "Kokilaben Hospital, Andheri", er: 71, icu: 74, distance: "6.8 km" },
  { name: "Hinduja Hospital, Khar", er: 45, icu: 50, distance: "4.2 km" },
];


const traumaCases = [
  { id: "TR-102", patient: "Unidentified male, ~40y", injury: "Multiple trauma, RTA", severity: "Critical", arrived: "10 min ago" },
  { id: "TR-103", patient: "Sunita Deshmukh, 29y", injury: "Head injury", severity: "Serious", arrived: "22 min ago" },
];

const emergencyContactsDir = [
  { name: "Mumbai Police Control", phone: "100" }, { name: "Fire Brigade", phone: "101" },
  { name: "National Emergency Number", phone: "112" }, { name: "MediVerse Central Dispatch", phone: "+91 22 6000 1234" },
];

const alertsTrend = [
  { hour: "6am", calls: 3 }, { hour: "9am", calls: 8 }, { hour: "12pm", calls: 12 },
  { hour: "3pm", calls: 9 }, { hour: "6pm", calls: 15 }, { hour: "9pm", calls: 11 },
];

const NAV = [
  { group: "Live ops", items: [{ id: "dashboard", label: "Overview", icon: LayoutDashboard }, { id: "sos", label: "SOS Requests", icon: Siren }, { id: "ambulances", label: "Live Ambulances", icon: Ambulance }, { id: "map", label: "Google Maps", icon: MapIcon }] },
  { group: "Capacity", items: [{ id: "capacity", label: "Hospital Capacity", icon: Building2 }, { id: "queue", label: "Emergency Queue", icon: ListOrdered }, { id: "trauma", label: "Trauma Cases", icon: HeartCrack }] },
  { group: "Response", items: [{ id: "priority", label: "Priority Levels", icon: Flag }, { id: "alerts", label: "Alerts", icon: BellRing }, { id: "contacts", label: "Emergency Contacts", icon: Phone }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = { blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100", amber: "bg-amber-50 text-amber-700 border-amber-100", red: "bg-red-50 text-red-700 border-red-100", slate: "bg-slate-100 text-slate-600 border-slate-200", cyan: "bg-cyan-50 text-cyan-700 border-cyan-100" };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function statusTone(s) { return { Critical: "red", High: "amber", Medium: "blue", Low: "slate", Dispatched: "blue", "En route": "amber", Queued: "slate", Available: "emerald", "At scene": "cyan", Serious: "amber" }[s] || "blue"; }
function Card({ children, className = "" }) { return <div className={`bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (<div className="flex items-start justify-between mb-5"><div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}<div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div></div>{action}</div>)}
      {children}
    </Card>
  );
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "blue", live }) {
  const tones = { blue: "from-blue-500 to-blue-600", cyan: "from-cyan-500 to-cyan-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500", red: "from-red-500 to-red-600" };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} />
      <div className="flex items-center justify-between"><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm relative`}>{live && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 relative text-red-500 mv-ping" />}<Icon size={18} /></div>{trend !== undefined && <span className={`text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : "text-red-500"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}</div>
      <p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p><p className="text-xs text-slate-500 mt-1">{label}</p>{sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}
    </Card>
  );
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-slate-600">{title}</p>{detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" />;
  return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[640px]"><thead><tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">{columns.map((c) => <th key={c} className="py-2 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>;
}
function PrimaryButton({ children, icon: Icon, onClick, className = "", tone = "blue" }) {
  const tones = { blue: "from-blue-600 to-blue-700 shadow-blue-200", red: "from-red-600 to-red-700 shadow-red-200" };
  return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br ${tones[tone]} text-white text-sm font-semibold shadow-sm hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>;
}
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up"><div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>{action}</div>; }
function ProgressBar({ value, tone = "blue" }) { const tones = { blue: "bg-blue-600", amber: "bg-amber-500", red: "bg-red-500", emerald: "bg-emerald-500" }; return <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${tones[tone]} rounded-full`} style={{ width: `${value}%` }} /></div>; }

function MapPlaceholder({ height = "h-72" }) {
  return (
    <div className={`relative ${height} rounded-xl overflow-hidden bg-slate-100 border border-slate-200`}>
      <svg width="100%" height="100%" viewBox="0 0 400 240" preserveAspectRatio="none">
        <rect width="400" height="240" fill="#eef2f7" />
        {[40, 90, 150, 210, 270, 330].map((x) => <line key={x} x1={x} y1="0" x2={x - 30} y2="240" stroke="#e2e8f0" strokeWidth="2" />)}
        {[40, 90, 140, 190].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#e2e8f0" strokeWidth="2" />)}
      </svg>
      {[{ x: "30%", y: "40%", c: "bg-red-500" }, { x: "55%", y: "65%", c: "bg-blue-600" }, { x: "70%", y: "30%", c: "bg-blue-600" }, { x: "42%", y: "22%", c: "bg-emerald-500" }].map((p, i) => (
        <span key={i} className={`absolute h-3 w-3 rounded-full ${p.c} border-2 border-white shadow`} style={{ left: p.x, top: p.y }} />
      ))}
      <div className="absolute bottom-3 left-3 bg-white/90 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-500 flex items-center gap-1.5"><MapPin size={12} /> Live map view (Google Maps)</div>
    </div>
  );
}


function DashboardPage({ go, bedRecords }) {
  const apolloBeds = bedRecords || [];
  const erBeds = apolloBeds.filter(b => b.ward === 'Emergency');
  const icuBeds = apolloBeds.filter(b => b.ward === 'ICU');
  
  const erOcc = erBeds.length ? (erBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / erBeds.length) * 100 : 82;
  const icuOcc = icuBeds.length ? (icuBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / icuBeds.length) * 100 : 90;
  
  const avgCapacity = Math.round((erOcc + icuOcc) / 2);


  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Response Center" subtitle="Real-time SOS, ambulance and hospital capacity overview" action={<PrimaryButton icon={Siren} tone="red" onClick={() => go("sos")}>View active SOS</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Siren} label="Active SOS requests" value={sosRequests.length} tone="red" live />
        <StatCard icon={Ambulance} label="Ambulances en route" value={ambulances.filter((a) => a.status === "En route").length} tone="blue" />
        <StatCard icon={Building2} label="Avg. ER capacity" value={`${avgCapacity}%`} trend={-3} tone="amber" />
        <StatCard icon={Clock} label="Avg. response time" value="6.4 min" trend={-8} tone="emerald" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Live map" subtitle="Active incidents and ambulance positions" icon={MapIcon} className="lg:col-span-2"><MapPlaceholder /></SectionCard>
        <SectionCard title="Call volume today" icon={Activity}>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={alertsTrend} margin={{ left: -20, right: 5, top: 5 }}><defs><linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EF4444" stopOpacity={0.25} /><stop offset="100%" stopColor="#EF4444" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={20} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Area type="monotone" dataKey="calls" stroke="#EF4444" strokeWidth={2.5} fill="url(#callGrad)" /></AreaChart></ResponsiveContainer></div>
        </SectionCard>
      </div>
      <SectionCard title="Priority queue" icon={Siren} action={<button onClick={() => go("sos")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">View all <ChevronRight size={13} /></button>}>
        <div className="space-y-2">{sosRequests.map((r) => (<div key={r.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100"><div className="flex items-center gap-3"><Badge tone={statusTone(r.priority)}>{r.priority}</Badge><div><p className="text-sm font-semibold text-slate-700">{r.type}</p><p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={11} /> {r.location}</p></div></div><div className="flex items-center gap-3"><span className="text-xs font-semibold text-slate-600">ETA {r.eta}</span><Badge tone={statusTone(r.status)}>{r.status}</Badge></div></div>))}</div>
      </SectionCard>
    </div>
  );
}

function SOSPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="SOS Requests" subtitle="Live incoming emergency calls, sorted by priority" action={<GhostButton icon={Filter}>Filter</GhostButton>} />
      <div className="space-y-3">
        {sosRequests.map((r) => (
          <Card key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mv-fade-up">
            <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center relative"><span className="absolute inset-0 rounded-xl" /><Siren size={18} /></div><div><p className="text-sm font-semibold text-slate-700">{r.type} <span className="text-xs text-slate-400 font-normal">· {r.id}</span></p><p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={11} /> {r.location} · caller {r.caller}</p></div></div>
            <div className="flex items-center gap-3"><Badge tone={statusTone(r.priority)}>{r.priority}</Badge><span className="text-xs font-semibold text-slate-600">ETA {r.eta}</span><Badge tone={statusTone(r.status)}>{r.status}</Badge><GhostButton icon={Navigation}>Track</GhostButton></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AmbulancesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Live Ambulances" subtitle="Fleet status and live positions" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Fleet map" icon={MapIcon} className="lg:col-span-2"><MapPlaceholder /></SectionCard>
        <SectionCard title="Fleet status" icon={Ambulance}>
          <div className="space-y-3">{ambulances.map((a) => (<div key={a.id} className="p-3 rounded-xl border border-slate-100"><div className="flex justify-between items-start"><p className="text-sm font-semibold text-slate-700">{a.id}</p><Badge tone={statusTone(a.status)}>{a.status}</Badge></div><p className="text-xs text-slate-400 mt-1">{a.driver} · {a.zone}</p>{a.eta !== "—" && <p className="text-xs text-blue-600 font-semibold mt-1">ETA {a.eta}</p>}</div>))}</div>
        </SectionCard>
      </div>
    </div>
  );
}

function MapPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Google Maps" subtitle="City-wide live view of incidents, ambulances and hospitals" />
      <SectionCard title="Live coverage map" icon={MapIcon}><MapPlaceholder height="h-[420px]" /></SectionCard>
    </div>
  );
}


function CapacityPage({ bedRecords }) {
  const erBeds = bedRecords.filter(b => b.ward === 'Emergency');
  const icuBeds = bedRecords.filter(b => b.ward === 'ICU');
  
  const liveErPct = erBeds.length ? Math.round((erBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / erBeds.length) * 100) : 82;
  const liveIcuPct = icuBeds.length ? Math.round((icuBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / icuBeds.length) * 100) : 90;
  
  const hospitalCapacity = defaultHospitalCapacity.map(h => {
    if (h.name.includes("Apollo")) {
      return { ...h, er: liveErPct, icu: liveIcuPct, erLiveBeds: erBeds.length - erBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length, icuLiveBeds: icuBeds.length - icuBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length };
    }
    return h;
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Hospital Capacity" subtitle="Nearby ER and ICU capacity for routing decisions" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {hospitalCapacity.map((h) => (
          <Card key={h.name} className={`p-5 mv-fade-up ${h.name.includes('Apollo') ? 'border-2 border-blue-400/50 shadow-md shadow-blue-100' : ''}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                {h.name} {h.name.includes('Apollo') && <span className="bg-blue-100 text-blue-700 text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">Live Sync</span>}
              </p>
              <Badge tone="slate">{h.distance}</Badge>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-600">ER Capacity</span>
                  <span className="font-bold text-slate-800">{h.er}% {h.erLiveBeds !== undefined && <span className="text-slate-400 font-normal ml-1">({h.erLiveBeds} beds avail)</span>}</span>
                </div>
                <ProgressBar value={h.er} tone={h.er > 85 ? "red" : h.er > 70 ? "amber" : "emerald"} />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-600">ICU Capacity</span>
                  <span className="font-bold text-slate-800">{h.icu}% {h.icuLiveBeds !== undefined && <span className="text-slate-400 font-normal ml-1">({h.icuLiveBeds} beds avail)</span>}</span>
                </div>
                <ProgressBar value={h.icu} tone={h.icu > 85 ? "red" : h.icu > 70 ? "amber" : "emerald"} />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function QueuePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Queue" subtitle="Cases waiting to be triaged or assigned" />
      <SectionCard title="Queue" icon={ListOrdered}>
        <Table columns={["ID", "Type", "Location", "Priority", "ETA", "Status"]} rows={sosRequests} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.id}</td><td className="py-3 px-3 text-slate-500">{r.type}</td><td className="py-3 px-3 text-slate-500">{r.location}</td><td className="py-3 px-3"><Badge tone={statusTone(r.priority)}>{r.priority}</Badge></td><td className="py-3 px-3 text-slate-500">{r.eta}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function TraumaPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Trauma Cases" subtitle="Active trauma bay patients" action={<PrimaryButton icon={Plus} tone="red">Log new case</PrimaryButton>} />
      <div className="space-y-3">
        {traumaCases.map((t) => (
          <Card key={t.id} className="p-4 flex items-center justify-between mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center"><HeartCrack size={18} /></div><div><p className="text-sm font-semibold text-slate-700">{t.patient} <span className="text-xs text-slate-400 font-normal">· {t.id}</span></p><p className="text-xs text-slate-400">{t.injury} · arrived {t.arrived}</p></div></div><Badge tone={statusTone(t.severity)}>{t.severity}</Badge></Card>
        ))}
      </div>
    </div>
  );
}

function PriorityPage() {
  const levels = [
    { level: "Critical", desc: "Immediate life threat — cardiac arrest, severe trauma, respiratory failure", color: "red", eta: "< 5 min" },
    { level: "High", desc: "Serious but stable — major injuries, chest pain, stroke symptoms", color: "amber", eta: "< 10 min" },
    { level: "Medium", desc: "Urgent, not immediately life-threatening — fractures, moderate injuries", color: "blue", eta: "< 20 min" },
    { level: "Low", desc: "Non-urgent — minor complaints, can be scheduled", color: "slate", eta: "< 40 min" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Priority Levels" subtitle="Triage classification used across the response network" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {levels.map((l) => (<Card key={l.level} className="p-5 mv-fade-up"><div className="flex items-center justify-between mb-2"><Badge tone={l.color}>{l.level}</Badge><span className="text-xs text-slate-400 font-semibold">Target: {l.eta}</span></div><p className="text-sm text-slate-600">{l.desc}</p></Card>))}
      </div>
    </div>
  );
}

function AlertsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Alerts" subtitle="System and capacity alerts requiring attention" />
      <div className="space-y-3">
        {[
          { title: "ICU capacity above 90%", detail: "Apollo Hospital, Bandra — consider diverting non-critical cases", tone: "red" },
          { title: "Ambulance MH-04-AB-2298 idle 20+ min", detail: "Powai–Vikhroli zone — confirm availability", tone: "amber" },
          { title: "Call volume spike detected", detail: "38% above average for this hour", tone: "blue" },
        ].map((a, i) => (
          <Card key={i} className="p-4 flex items-start gap-3 mv-fade-up"><div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${{ red: "bg-red-50 text-red-500", amber: "bg-amber-50 text-amber-600", blue: "bg-blue-50 text-blue-600" }[a.tone]}`}><AlertTriangle size={16} /></div><div><p className="text-sm font-semibold text-slate-700">{a.title}</p><p className="text-xs text-slate-500 mt-0.5">{a.detail}</p></div></Card>
        ))}
      </div>
    </div>
  );
}

function ContactsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Contacts" subtitle="Quick-dial directory for dispatch" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {emergencyContactsDir.map((c) => (<Card key={c.name} className="p-4 flex items-center justify-between mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center"><Phone size={16} /></div><p className="text-sm font-semibold text-slate-700">{c.name}</p></div><a href="#" className="text-sm font-bold text-blue-600">{c.phone}</a></Card>))}
      </div>
    </div>
  );
}

const PAGES = { dashboard: DashboardPage, sos: SOSPage, ambulances: AmbulancesPage, map: MapPage, capacity: CapacityPage, queue: QueuePage, trauma: TraumaPage, priority: PriorityPage, alerts: AlertsPage, contacts: ContactsPage };

function Logo({ collapsed }) {
  return (<div className="flex items-center gap-2.5 px-1"><svg width="30" height="30" viewBox="0 0 30 30" className="shrink-0"><circle cx="15" cy="15" r="15" fill="#DC2626" /><path className="mv-pulse-path" d="M4 15 L10 15 L12.5 8 L16 22 L18.5 15 L26 15" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{!collapsed && <span className="mv-display font-extrabold text-white text-[15px] tracking-tight">MediVerse <span className="text-red-400">Emergency</span></span>}</div>);
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen bg-slate-900 z-50 flex flex-col transition-all duration-300 ${collapsed ? "w-20" : "w-72"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0"><Logo collapsed={collapsed} /><button className="lg:hidden text-white/60" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-6">
          {NAV.map((group) => (<div key={group.group}>{!collapsed && <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold px-3 mb-2">{group.group}</p>}<div className="space-y-1">{group.items.map((item) => { const isActive = active === item.id; return (<button key={item.id} onClick={() => { go(item.id); setMobileOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors relative ${isActive ? "bg-white/10 text-white font-semibold" : "text-white/60 hover:bg-white/5 hover:text-white/90"}`}>{isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 bg-red-400 rounded-r-full" />}<item.icon size={17} className="shrink-0" />{!collapsed && <span className="truncate">{item.label}</span>}</button>); })}</div></div>))}
        </nav>
        <div className="p-3 border-t border-white/10 shrink-0">
          <button onClick={() => setCollapsed((c) => !c)} className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-white/50 hover:bg-white/5 hover:text-white/80 text-xs font-medium">{collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/50 hover:bg-white/5 hover:text-red-300 text-sm"><LogOut size={17} /> {!collapsed && "Sign out"}</button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ active, setMobileOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = PAGE_TITLES[active];
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/70 flex items-center justify-between px-4 sm:px-6 gap-3">
      <div className="flex items-center gap-3 min-w-0"><button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="hidden sm:block min-w-0"><p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> Emergency <ChevronRight size={11} /> {meta?.group}</p><p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p></div></div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-slate-400" /><input placeholder="Search SOS ID, ambulance, hospital…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button className="relative h-9 w-9 rounded-xl border border-red-200 bg-red-50 text-red-600 flex items-center justify-center"><Radio size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">{sosRequests.length}</span></button>
        <div className="relative">
          <button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50"><div className="h-8 w-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white flex items-center justify-center text-xs font-bold mv-display">DC</div><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up"><p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">dispatch@mediverse.ai</p><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><User size={14} /> Profile</button><button className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Sign out</button></div>)}
        </div>
      </div>
    </header>
  );
}


export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  
  const [bedRecords, setBedRecords] = useState(getBedRecords());
  React.useEffect(() => {
    const onStorage = () => setBedRecords(getBedRecords());
    window.addEventListener('storage', onStorage);
    // initial fetch
    onStorage();
    // mock interval update for demo sync
    const interval = setInterval(onStorage, 2000);
    return () => {
      window.removeEventListener('storage', onStorage);
      clearInterval(interval);
    };
  }, []);

  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up">
          <Page go={setActive} bedRecords={bedRecords} />
        </div></main>
      </div>
    </div>
  );
}
