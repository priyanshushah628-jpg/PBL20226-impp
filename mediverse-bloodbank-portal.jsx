import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, Droplet, Users, Tent, ClipboardList, Siren, BarChart3, Search,
  Bell, ChevronDown, ChevronRight, ChevronLeft, Menu, X, Plus, User, LogOut, Home,
  Filter, TrendingUp, TrendingDown, Phone, MapPin, Calendar, Eye, Activity,
} from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { BACKEND_URL } from "./apiConfig";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif; color: #181C1A; background-color: #F6F3EC; }
.mv-serif, .mv-display { font-family: 'Cormorant Garamond', Georgia, serif !important; letter-spacing: -0.015em; }
.mv-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important; font-variant-numeric: tabular-nums; }
@layer base {
  .mv-root h1, .mv-root h2, .mv-root .mv-serif, .mv-root .mv-display {
    font-family: 'Cormorant Garamond', Georgia, serif !important;
    letter-spacing: -0.015em;
  }
}
.mv-root .mv-bg-canvas { background-color: #F6F3EC !important; background-image: none !important; }
.mv-root .mv-sidebar-matching { background: #FCFBF8 !important; border-right: 1px solid #DFD9CE !important; box-shadow: none !important; }
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #CFC8BA; border-radius: 8px; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 240; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 240; animation: mv-pulse-line 2.6s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
`;

const ROLE_PORTAL_MAP = {
  patient: "/patient.html",
  medical: "/medical.html",
  clinic: "/clinic.html",
  hospital: "/hospital.html",
  doctor: "/doctor.html",
  bloodbank: "/bloodbank.html",
};

function getRawBloodBankSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && typeof s === "object" ? s : null;
  } catch (e) {
    return null;
  }
}

function getBloodBankAuthHeaders() {
  const s = getRawBloodBankSession();
  const token = s?.token || localStorage.getItem("mediverse_token") || (s?.email ? localStorage.getItem(`token_${s.email}`) : "") || "";
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function isBagExpired(expiryStr) {
  if (!expiryStr) return false;
  const parts = String(expiryStr).trim().split("-");
  let d;
  if (parts.length === 3 && parts[0].length === 4) {
    d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  } else {
    d = new Date(expiryStr);
  }
  if (Number.isNaN(d.getTime())) return false;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  return d.getTime() < todayStart.getTime();
}

function normalizeBloodBags(bags) {
  return (bags || []).map(b => {
    if (b.status !== "ISSUED" && isBagExpired(b.expiry)) {
      return { ...b, status: "EXPIRED" };
    }
    return b;
  });
}

const BLOOD_GROUP_META = [
  { type: "O+", capacity: 10 },
  { type: "O-", capacity: 8 },
  { type: "A+", capacity: 10 },
  { type: "A-", capacity: 8 },
  { type: "B+", capacity: 10 },
  { type: "B-", capacity: 8 },
  { type: "AB+", capacity: 6 },
  { type: "AB-", capacity: 6 },
];

function computeInventoryFromBags(bags) {
  const normalized = normalizeBloodBags(bags);
  return BLOOD_GROUP_META.map(meta => ({
    type: meta.type,
    capacity: meta.capacity,
    units: normalized.filter(b => b.type === meta.type && b.status === "AVAILABLE").length,
  }));
}

const INITIAL_BLOOD_BAGS = [
  { id: "BAG-1001", type: "O+", component: "Whole Blood", expiry: "2027-02-15", status: "AVAILABLE" },
  { id: "BAG-1002", type: "O+", component: "RBC", expiry: "2027-01-25", status: "AVAILABLE" },
  { id: "BAG-1003", type: "O+", component: "Plasma", expiry: "2027-03-10", status: "AVAILABLE" },
  { id: "BAG-1004", type: "O+", component: "Whole Blood", expiry: "2027-03-18", status: "AVAILABLE" },
  { id: "BAG-1005", type: "O+", component: "RBC", expiry: "2027-04-05", status: "AVAILABLE" },
  { id: "BAG-1006", type: "O-", component: "Whole Blood", expiry: "2027-01-20", status: "AVAILABLE" },
  { id: "BAG-1007", type: "O-", component: "Whole Blood", expiry: "2026-08-10", status: "AVAILABLE" }, // auto-marked EXPIRED
  { id: "BAG-1008", type: "A+", component: "Whole Blood", expiry: "2027-02-12", status: "AVAILABLE" },
  { id: "BAG-1009", type: "A+", component: "RBC", expiry: "2027-03-01", status: "AVAILABLE" },
  { id: "BAG-1010", type: "A+", component: "Plasma", expiry: "2027-04-14", status: "AVAILABLE" },
  { id: "BAG-1011", type: "A+", component: "Platelets", expiry: "2027-01-30", status: "AVAILABLE" },
  { id: "BAG-1012", type: "A-", component: "Platelets", expiry: "2027-02-22", status: "RESERVED", requestId: "BR-2292" },
  { id: "BAG-1013", type: "A-", component: "Whole Blood", expiry: "2027-03-15", status: "AVAILABLE" },
  { id: "BAG-1014", type: "B+", component: "Plasma", expiry: "2027-04-10", status: "AVAILABLE" },
  { id: "BAG-1015", type: "B+", component: "Whole Blood", expiry: "2027-02-28", status: "AVAILABLE" },
  { id: "BAG-1016", type: "B+", component: "RBC", expiry: "2027-03-22", status: "AVAILABLE" },
  { id: "BAG-1017", type: "B-", component: "Whole Blood", expiry: "2027-02-11", status: "AVAILABLE" },
  { id: "BAG-1018", type: "B-", component: "RBC", expiry: "2026-10-30", status: "AVAILABLE" }, // auto-marked EXPIRED
  { id: "BAG-1019", type: "AB+", component: "Whole Blood", expiry: "2027-03-20", status: "ISSUED", requestId: "BR-2293" },
  { id: "BAG-1020", type: "AB+", component: "Plasma", expiry: "2027-04-18", status: "AVAILABLE" },
  { id: "BAG-1021", type: "AB+", component: "Whole Blood", expiry: "2027-02-05", status: "AVAILABLE" },
  { id: "BAG-1022", type: "AB-", component: "Whole Blood", expiry: "2027-01-29", status: "AVAILABLE" },
];

const INITIAL_DONORS = [
  { name: "Arjun Kapoor", bloodGroup: "O+", lastDonation: "12 May 2026", eligible: "Eligible", phone: "+91 98330 11234" },
  { name: "Sneha Patil", bloodGroup: "A-", lastDonation: "02 Feb 2026", eligible: "Eligible", phone: "+91 98330 22345" },
  { name: "Rahul Verma", bloodGroup: "B+", lastDonation: "18 Jul 2026", eligible: "Not yet", phone: "+91 98330 33456" },
  { name: "Ismail Khan", bloodGroup: "AB+", lastDonation: "05 Apr 2026", eligible: "Eligible", phone: "+91 98330 44567" },
];

const INITIAL_CAMPS = [
  { name: "Bandra Community Camp", date: "15 Aug 2026", location: "St. Andrew's Auditorium, Bandra", target: 150, registered: 112 },
  { name: "Corporate Drive — TCS Powai", date: "22 Aug 2026", location: "TCS Campus, Powai", target: 200, registered: 168 },
  { name: "College Drive — Mumbai University", date: "29 Aug 2026", location: "MU Campus, Kalina", target: 120, registered: 54 },
];

const INITIAL_REQUESTS = [
  { id: "BR-2291", hospital: "Apollo Hospital, Bandra", type: "O-", units: 1, urgency: "Critical", status: "Pending", reservedBags: [] },
  { id: "BR-2292", hospital: "Lilavati Hospital", type: "A-", units: 1, urgency: "High", status: "Fulfilling", reservedBags: ["BAG-1012"] },
  { id: "BR-2293", hospital: "Kokilaben Hospital", type: "AB+", units: 1, urgency: "Medium", status: "Fulfilled", reservedBags: ["BAG-1019"] },
];

const donationTrend = [
  { month: "Feb", units: 210 }, { month: "Mar", units: 245 }, { month: "Apr", units: 198 },
  { month: "May", units: 260 }, { month: "Jun", units: 288 }, { month: "Jul", units: 302 },
];

const NAV = [
  { group: "Overview", items: [{ id: "dashboard", label: "Overview", icon: LayoutDashboard }, { id: "inventory", label: "Inventory", icon: Droplet }] },
  { group: "Donors", items: [{ id: "donors", label: "Donors", icon: Users }, { id: "camps", label: "Donation Camps", icon: Tent }] },
  { group: "Requests", items: [{ id: "requests", label: "Blood Requests", icon: ClipboardList }, { id: "emergency", label: "Emergency Requests", icon: Siren }, { id: "analytics", label: "Analytics", icon: BarChart3 }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = {
    blue: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    emerald: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    amber: "bg-[#F7F1E8] text-[#9A6B42] border-[#E3D2BE]",
    red: "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]",
    slate: "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]",
  };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone] || tones.blue}`}>{children}</span>;
}
function statusTone(s) { return { Eligible: "emerald", "Not yet": "amber", Critical: "red", High: "amber", Medium: "blue", Fulfilling: "amber", Pending: "slate", Fulfilled: "emerald" }[s] || "blue"; }

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#181C1A]/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl w-full max-w-md p-6 mv-fade-up">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#DFD9CE]">
          <h3 className="mv-serif font-semibold text-xl text-[#181C1A]">{title}</h3>
          <button onClick={onClose} className="text-[#575B56] hover:text-[#181C1A] cursor-pointer"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toast({ message, type = "success", onClose }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);
  
  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#181C1A] text-[#FCFBF8] border border-[#2F5D50]/40 rounded-xl mv-fade-up">
      {type === "success" ? <div className="h-2.5 w-2.5 rounded-full bg-[#2F5D50]" /> : <div className="h-2.5 w-2.5 rounded-full bg-[#A95335]" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 text-[#DFD9CE] hover:text-[#FCFBF8] cursor-pointer"><X size={15} /></button>
    </div>
  );
}

function Card({ children, className = "" }) { return <div className={`bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (<Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>{(title || action) && (<div className="flex items-start justify-between mb-5"><div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center shrink-0"><Icon size={17} /></div>}<div><h3 className="mv-serif font-semibold text-[#181C1A] text-lg leading-tight">{title}</h3>{subtitle && <p className="text-xs text-[#575B56] mt-0.5">{subtitle}</p>}</div></div>{action}</div>)}{children}</Card>);
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "red" }) {
  const tones = {
    red: "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]",
    blue: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    emerald: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    amber: "bg-[#F7F1E8] text-[#9A6B42] border-[#E3D2BE]",
  };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className="flex items-center justify-between">
        <div className={`h-10 w-10 rounded-xl border ${tones[tone] || tones.red} flex items-center justify-center`}><Icon size={18} /></div>
        {trend !== undefined && <span className={`mv-mono text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-[#2F5D50]" : "text-[#A95335]"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}
      </div>
      <p className="mv-mono text-2xl font-bold text-[#181C1A] mt-3.5">{value}</p>
      <p className="text-xs font-medium text-[#575B56] mt-1">{label}</p>
      {sub && <p className="text-[11px] text-[#9A6B42] font-medium mt-1">{sub}</p>}
    </Card>
  );
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-[#EDE8DF] text-[#575B56] flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-[#181C1A]">{title}</p>{detail && <p className="text-xs text-[#575B56] mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) { if (!rows.length) return <EmptyState title="Nothing to show yet" />; return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[620px]"><thead><tr className="text-left text-[#575B56] text-[11px] uppercase tracking-wider border-b border-[#DFD9CE]">{columns.map((c) => <th key={c} className="py-2.5 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>; }
function PrimaryButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${className}`}>{Icon && <Icon size={16} />} {children}</button>; }
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm font-medium hover:bg-[#EDE8DF] active:scale-[0.98] transition-all cursor-pointer ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#DFD9CE] mv-fade-up"><div><h1 className="mv-serif text-3xl font-semibold text-[#181C1A]">{title}</h1>{subtitle && <p className="text-sm text-[#575B56] mt-1">{subtitle}</p>}</div>{action}</div>; }
function ProgressBar({ value, tone = "red" }) { const tones = { red: "bg-[#A95335]", amber: "bg-[#9A6B42]", emerald: "bg-[#2F5D50]", blue: "bg-[#181C1A]" }; return <div className="h-2 w-full bg-[#EDE8DF] rounded-full overflow-hidden"><div className={`h-full ${tones[tone] || tones.emerald} rounded-full`} style={{ width: `${value}%` }} /></div>; }

function DashboardPage({ go, bloodInventory, donors, camps }) {
  const totalUnits = bloodInventory.reduce((s, b) => s + b.units, 0);
  const lowStock = bloodInventory.filter((b) => b.capacity && (b.units / b.capacity) < 0.3);
  return (
    <div className="space-y-6">
      <PageHeader title="Blood Bank" subtitle="Central inventory and donor management" action={<PrimaryButton icon={Plus} onClick={() => go("donors")}>Register donor</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Droplet} label="Total units in stock" value={totalUnits} tone="red" />
        <StatCard icon={Users} label="Registered donors" value={donors.length} trend={6} tone="blue" />
        <StatCard icon={Siren} label="Critical shortages" value={lowStock.length} sub={lowStock.map((b) => b.type).join(", ") || "None"} tone="amber" />
        <StatCard icon={Tent} label="Upcoming camps" value={camps.length} tone="emerald" />
      </div>
      <SectionCard title="Inventory by blood type" icon={Droplet} action={<button type="button" onClick={() => go("inventory")} className="text-xs font-semibold text-[#2F5D50] hover:text-[#181C1A] flex items-center gap-1 cursor-pointer">Manage <ChevronRight size={13} /></button>}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {bloodInventory.map((b) => (<div key={b.type} className="p-3.5 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC]/60"><div className="flex items-center justify-between"><span className="font-bold text-[#181C1A] mv-mono">{b.type}</span><Droplet size={14} className="text-[#A95335]" /></div><p className="text-lg font-bold text-[#181C1A] mv-mono mt-1">{b.units}<span className="text-xs text-[#575B56] font-sans font-normal"> units</span></p><div className="mt-2"><ProgressBar value={b.capacity ? Math.min(100, (b.units / b.capacity) * 100) : 0} tone={b.units / b.capacity < 0.3 ? "red" : b.units / b.capacity < 0.6 ? "amber" : "emerald"} /></div></div>))}
        </div>
      </SectionCard>
      <SectionCard title="Donation trend" subtitle="Units collected per month" icon={TrendingUp}>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={donationTrend} margin={{ left: 10, right: 16, top: 10, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} width={40} /><Tooltip contentStyle={{ backgroundColor: "#FCFBF8", border: "1px solid #DFD9CE", borderRadius: 12, fontSize: 12, color: "#181C1A" }} /><Bar dataKey="units" fill="#A95335" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </SectionCard>
    </div>
  );
}

function InventoryPage({ bloodBags = [], setBloodBags, showToast }) {
  const [filterType, setFilterType] = useState("All");
  const [bagOpen, setBagOpen] = useState(false);
  const [newBag, setNewBag] = useState({ type: "O+", component: "Whole Blood", expiry: "" });

  const normalizedBags = useMemo(() => normalizeBloodBags(bloodBags), [bloodBags]);
  const filtered = filterType === "All" ? normalizedBags : normalizedBags.filter(b => b.type === filterType);
  const types = ["All", ...BLOOD_GROUP_META.map(m => m.type)];

  const handleLogBag = () => {
    if (!newBag.expiry) return;
    const status = isBagExpired(newBag.expiry) ? "EXPIRED" : "AVAILABLE";
    const entry = { id: `BAG-${1000 + normalizedBags.length + 1}`, status, requestId: null, ...newBag };
    setBloodBags(prev => normalizeBloodBags([entry, ...prev]));
    setBagOpen(false);
    setNewBag({ type: "O+", component: "Whole Blood", expiry: "" });
    showToast(status === "EXPIRED" ? "Bag logged (automatically flagged EXPIRED due to past expiry date)" : "New blood bag logged successfully!");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Bag Inventory" subtitle="Track individual blood units and their status" action={<PrimaryButton icon={Plus} onClick={() => setBagOpen(true)}>Log New Bag</PrimaryButton>} />
      <div className="flex justify-end">
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]">
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <SectionCard title="Individual Bags" icon={Droplet}>
        <Table columns={["Bag ID", "Group", "Component", "Expiry Date", "Status", "Request"]} rows={filtered} renderRow={(r, i) => (
          <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3 px-3 text-xs text-[#575B56] mv-mono font-medium">{r.id}</td>
            <td className="py-3 px-3 font-bold text-[#181C1A] mv-mono">{r.type}</td>
            <td className="py-3 px-3 text-[#575B56]">{r.component}</td>
            <td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{r.expiry}</td>
            <td className="py-3 px-3">
              <Badge tone={{AVAILABLE: 'emerald', RESERVED: 'amber', ISSUED: 'blue', EXPIRED: 'red'}[r.status]}>{r.status}</Badge>
            </td>
            <td className="py-3 px-3 text-xs text-[#575B56] mv-mono">{r.requestId || "-"}</td>
          </tr>
        )} />
      </SectionCard>

      <Modal isOpen={bagOpen} onClose={() => setBagOpen(false)} title="Log New Blood Bag">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Blood Type</label>
              <select value={newBag.type} onChange={e => setNewBag({...newBag, type: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Component</label>
              <select value={newBag.component} onChange={e => setNewBag({...newBag, component: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]"><option>Whole Blood</option><option>RBC</option><option>Platelets</option><option>Plasma</option></select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#575B56]">Expiry Date</label>
            <input type="date" value={newBag.expiry} onChange={e => setNewBag({...newBag, expiry: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] mv-mono" />
          </div>
          <PrimaryButton onClick={handleLogBag} className="w-full justify-center">Add Bag</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}

function DonorsPage({ donors = [], setDonors, showToast }) {
  const [donorOpen, setDonorOpen] = useState(false);
  const [newDonor, setNewDonor] = useState({ name: "", bloodGroup: "O+", phone: "" });
  
  const handleRegister = () => {
    if (!newDonor.name.trim()) return;
    const entry = { ...newDonor, name: newDonor.name.trim(), lastDonation: "Never", eligible: "Eligible" };
    setDonors(prev => [entry, ...prev]);
    setNewDonor({ name: "", bloodGroup: "O+", phone: "" });
    setDonorOpen(false);
    showToast("Donor registered successfully!");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Donors" subtitle="Registered donor directory" action={<PrimaryButton icon={Plus} onClick={() => setDonorOpen(true)}>Register donor</PrimaryButton>} />
      <SectionCard title="Donor list" icon={Users}>
        <Table columns={["Name", "Blood group", "Last donation", "Status", "Phone"]} rows={donors} renderRow={(r, i) => (
          <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors"><td className="py-3 px-3 font-semibold text-[#181C1A]">{r.name}</td><td className="py-3 px-3 font-bold text-[#A95335] mv-mono">{r.bloodGroup}</td><td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{r.lastDonation}</td><td className="py-3 px-3"><Badge tone={statusTone(r.eligible)}>{r.eligible}</Badge></td><td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{r.phone}</td></tr>
        )} />
      </SectionCard>
      
      <Modal isOpen={donorOpen} onClose={() => setDonorOpen(false)} title="Register Donor">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#575B56]">Full Name</label>
            <input type="text" value={newDonor.name} onChange={e => setNewDonor({...newDonor, name: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Blood Group</label>
              <select value={newDonor.bloodGroup} onChange={e => setNewDonor({...newDonor, bloodGroup: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Phone</label>
              <input type="tel" value={newDonor.phone} onChange={e => setNewDonor({...newDonor, phone: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]" />
            </div>
          </div>
          <PrimaryButton onClick={handleRegister} className="w-full justify-center">Register</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}

function CampsPage({ camps = [], setCamps, showToast }) {
  const [campOpen, setCampOpen] = useState(false);
  const [newCamp, setNewCamp] = useState({ name: "", date: "", location: "", target: 100 });

  const handleSchedule = () => {
    if (!newCamp.name.trim()) return;
    const entry = { ...newCamp, name: newCamp.name.trim(), registered: 0 };
    setCamps(prev => [entry, ...prev]);
    setNewCamp({ name: "", date: "", location: "", target: 100 });
    setCampOpen(false);
    showToast("Camp scheduled successfully!");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Donation Camps" subtitle="Upcoming and past donation drives" action={<PrimaryButton icon={Plus} onClick={() => setCampOpen(true)}>Schedule camp</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {camps.map((c) => (
          <Card key={c.name} className="p-5 mv-fade-up"><div className="flex items-center justify-between"><div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center"><Tent size={18} /></div><Badge tone="amber"><span className="mv-mono">{Math.round((c.registered / c.target) * 100)}%</span> filled</Badge></div>
            <p className="text-sm font-semibold text-[#181C1A] mt-3">{c.name}</p>
            <p className="text-xs text-[#575B56] flex items-center gap-1.5 mt-1 mv-mono"><Calendar size={11} className="text-[#9A6B42]" /> {c.date}</p>
            <p className="text-xs text-[#575B56] flex items-center gap-1.5 mt-0.5"><MapPin size={11} className="text-[#9A6B42]" /> {c.location}</p>
            <div className="mt-3"><ProgressBar value={(c.registered / c.target) * 100} tone="emerald" /><p className="text-[11px] text-[#575B56] mt-1.5 mv-mono">{c.registered} / {c.target} registered</p></div>
          </Card>
        ))}
      </div>

      <Modal isOpen={campOpen} onClose={() => setCampOpen(false)} title="Schedule New Camp">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#575B56]">Camp Name</label>
            <input type="text" value={newCamp.name} onChange={e => setNewCamp({...newCamp, name: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Date</label>
              <input type="date" value={newCamp.date} onChange={e => setNewCamp({...newCamp, date: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] mv-mono" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Target (Units)</label>
              <input type="number" value={newCamp.target} onChange={e => setNewCamp({...newCamp, target: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] mv-mono" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#575B56]">Location</label>
            <input type="text" value={newCamp.location} onChange={e => setNewCamp({...newCamp, location: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]" />
          </div>
          <PrimaryButton onClick={handleSchedule} className="w-full justify-center">Schedule</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}

function RequestsPage({ bloodRequests = [], setBloodRequests, bloodBags = [], setBloodBags, showToast }) {
  const [requestOpen, setRequestOpen] = useState(false);
  const [newRequest, setNewRequest] = useState({ hospital: "", type: "O+", units: 1, urgency: "Medium" });

  const handleReserve = async (reqId, type, needed) => {
    const normalized = normalizeBloodBags(bloodBags);
    const available = normalized.filter(b => b.type === type && b.status === "AVAILABLE");
    if (available.length < needed) {
      showToast("Not enough valid non-expired units available.", "error");
      return;
    }
    const toReserve = available.slice(0, needed);
    const bagIds = toReserve.map(b => b.id);
    
    setBloodBags(bags => normalizeBloodBags(bags.map(b => bagIds.includes(b.id) ? { ...b, status: "RESERVED", requestId: reqId } : b)));
    setBloodRequests(reqs => reqs.map(r => r.id === reqId ? { ...r, status: "Fulfilling", reservedBags: bagIds } : r));
    if (typeof reqId === "number") {
      fetch(`${BACKEND_URL}/api/hospital/blood-requests/${reqId}`, {
        method: "PUT",
        headers: getBloodBankAuthHeaders(),
        body: JSON.stringify({ status: "Fulfilling" })
      }).catch(() => {});
    }
    showToast(`Reserved ${needed} units for request ${reqId}`);
  };

  const handleIssue = async (reqId) => {
    setBloodBags(bags => normalizeBloodBags(bags.map(b => b.requestId === reqId ? { ...b, status: "ISSUED" } : b)));
    setBloodRequests(reqs => reqs.map(r => r.id === reqId ? { ...r, status: "Fulfilled" } : r));
    if (typeof reqId === "number") {
      fetch(`${BACKEND_URL}/api/hospital/blood-requests/${reqId}`, {
        method: "PUT",
        headers: getBloodBankAuthHeaders(),
        body: JSON.stringify({ status: "Fulfilled" })
      }).catch(() => {});
    }
    showToast(`Request ${reqId} fulfilled successfully`);
  };

  const handleNewRequest = async () => {
    if (!newRequest.hospital.trim()) return;
    const entry = { id: `BR-${2300 + bloodRequests.length}`, ...newRequest, hospital: newRequest.hospital.trim(), status: "Pending", reservedBags: [] };
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/blood-requests`, {
        method: "POST",
        headers: getBloodBankAuthHeaders(),
        body: JSON.stringify({ bloodGroup: entry.type, units: entry.units, urgency: entry.urgency, status: "Pending" })
      });
      if (res.ok) {
        const created = await res.json().catch(() => null);
        if (created?.id) entry.id = created.id;
      }
    } catch (e) {}
    setBloodRequests(prev => [entry, ...prev]);
    setNewRequest({ hospital: "", type: "O+", units: 1, urgency: "Medium" });
    setRequestOpen(false);
    showToast("New request created successfully!");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Blood Requests & Fulfilment" subtitle="Manage blood requests from partner hospitals" action={<PrimaryButton icon={Plus} onClick={() => setRequestOpen(true)}>New request</PrimaryButton>} />
      <SectionCard title="All requests" icon={ClipboardList}>
        <Table columns={["Request ID", "Hospital", "Type", "Units", "Urgency", "Status", "Actions"]} rows={bloodRequests} renderRow={(r, i) => (
          <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3 px-3 font-medium text-[#181C1A] mv-mono text-xs">{r.id}</td>
            <td className="py-3 px-3 text-[#575B56]">{r.hospital}</td>
            <td className="py-3 px-3 font-bold text-[#181C1A] mv-mono">{r.type}</td>
            <td className="py-3 px-3 text-[#575B56] mv-mono">{r.units}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.urgency)}>{r.urgency}</Badge></td>
            <td className="py-3 px-3">
              <Badge tone={statusTone(r.status)}>{r.status}</Badge>
              {r.reservedBags?.length > 0 && <div className="text-[10px] text-[#575B56] mv-mono mt-1">{r.reservedBags.join(", ")}</div>}
            </td>
            <td className="py-3 px-3">
              {r.status === "Pending" && <GhostButton onClick={() => handleReserve(r.id, r.type, r.units)} className="text-xs px-2.5 py-1">Reserve</GhostButton>}
              {r.status === "Fulfilling" && <PrimaryButton onClick={() => handleIssue(r.id)} className="text-xs px-2.5 py-1">Issue</PrimaryButton>}
            </td>
          </tr>
        )} />
      </SectionCard>

      <Modal isOpen={requestOpen} onClose={() => setRequestOpen(false)} title="New Blood Request">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#575B56]">Hospital Name</label>
            <input type="text" value={newRequest.hospital} onChange={e => setNewRequest({...newRequest, hospital: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Blood Type</label>
              <select value={newRequest.type} onChange={e => setNewRequest({...newRequest, type: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#575B56]">Units Needed</label>
              <input type="number" value={newRequest.units} onChange={e => setNewRequest({...newRequest, units: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] mv-mono" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#575B56]">Urgency</label>
            <select value={newRequest.urgency} onChange={e => setNewRequest({...newRequest, urgency: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50]"><option>Critical</option><option>High</option><option>Medium</option></select>
          </div>
          <PrimaryButton onClick={handleNewRequest} className="w-full justify-center">Submit Request</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}

function EmergencyPage({ bloodRequests, showToast }) {
  const handleBroadcast = () => {
    showToast("Urgency Broadcast Sent! Donors have been notified via SMS/Push.");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Requests" subtitle="Critical, time-sensitive blood requests" action={<PrimaryButton icon={Siren} onClick={handleBroadcast} className="bg-[#A95335] hover:bg-[#8E432A]">Broadcast to donors</PrimaryButton>} />
      <div className="space-y-3">
        {bloodRequests.filter((r) => r.urgency === "Critical").map((r) => (
          <Card key={r.id} className="p-4 flex items-center justify-between border-[#E8CFC5] bg-[#FBF2EE]/60 mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-[#FBF2EE] border border-[#E8CFC5] text-[#A95335] flex items-center justify-center"><Siren size={18} /></div><div><p className="text-sm font-semibold text-[#181C1A]">{r.hospital}</p><p className="text-xs text-[#575B56]"><span className="mv-mono font-semibold text-[#A95335]">{r.units}</span> units of <span className="mv-mono font-bold">{r.type}</span> needed urgently</p></div></div><Badge tone="red">{r.status}</Badge></Card>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPage({ bloodInventory = [] }) {
  const pie = bloodInventory.map((b) => ({ name: b.type, value: b.units }));
  const COLORS = ["#2F5D50", "#9A6B42", "#A95335", "#181C1A", "#6E7670", "#4A7A6D", "#B28258", "#BC6A4D"];
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Donation and inventory trends" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Monthly donations" icon={TrendingUp}><div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={donationTrend} margin={{ left: 10, right: 16, top: 10, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} width={40} /><Tooltip contentStyle={{ backgroundColor: "#FCFBF8", border: "1px solid #DFD9CE", borderRadius: 12, fontSize: 12, color: "#181C1A" }} /><Bar dataKey="units" fill="#A95335" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></SectionCard>
        <SectionCard title="Stock by type" icon={Droplet}><div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} dataKey="value" nameKey="name" cx="50%" cy="44%" innerRadius={42} outerRadius={72} paddingAngle={2} stroke="none" label={({ value }) => value > 0 ? `${value}` : ""}>{pie.map((e, i) => <Cell key={e.name || i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ backgroundColor: "#FCFBF8", border: "1px solid #DFD9CE", borderRadius: 12, fontSize: 12, color: "#181C1A" }} /><Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 11, color: "#575B56" }} /></PieChart></ResponsiveContainer></div></SectionCard>
      </div>
    </div>
  );
}

const PAGES = { dashboard: DashboardPage, inventory: InventoryPage, donors: DonorsPage, camps: CampsPage, requests: RequestsPage, emergency: EmergencyPage, analytics: AnalyticsPage };

function Logo({ collapsed }) {
  return (
    <div className="flex items-center gap-3 px-1 select-none">
      <div className="h-10 w-10 rounded-xl bg-[#181C1A] flex items-center justify-center text-[#FCFBF8] shrink-0">
        <Activity size={19} />
      </div>
      {!collapsed && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 leading-none">
            <span className="mv-serif font-bold text-[#181C1A] text-xl tracking-tight">
              MediVerse
            </span>
            <span className="mv-serif font-semibold italic text-[#9A6B42] text-xl">
              Ai
            </span>
          </div>
          <span className="text-[9px] uppercase tracking-wider font-bold text-[#A95335] bg-[#FBF2EE] px-2 py-0.5 rounded-full border border-[#E8CFC5] mt-1 w-fit">
            Blood Network
          </span>
        </div>
      )}
    </div>
  );
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-[#181C1A]/40 backdrop-blur-xs z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen bg-[#FCFBF8] border-r border-[#DFD9CE] mv-sidebar-matching z-50 flex flex-col transition-all duration-300 ${collapsed ? "w-20" : "w-72"} ${mobileOpen ? "translate-x-0 visible pointer-events-auto" : "max-lg:-translate-x-full max-lg:invisible max-lg:pointer-events-none lg:translate-x-0 lg:visible lg:pointer-events-auto"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#DFD9CE] shrink-0"><Logo collapsed={collapsed} /><button type="button" aria-label="Close navigation menu" className="lg:hidden text-[#575B56] hover:text-[#181C1A] p-1 rounded-lg cursor-pointer" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-6">
          {NAV.map((group) => (<div key={group.group}>{!collapsed && <p className="text-[10px] uppercase tracking-widest text-[#575B56] font-bold px-3 mb-2">{group.group}</p>}<div className="space-y-1">{group.items.map((item) => { const isActive = active === item.id; return (<button type="button" key={item.id} onClick={() => { go(item.id); setMobileOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${isActive ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"}`}><item.icon size={17} className={`shrink-0 ${isActive ? "text-[#2F5D50]" : "text-[#575B56]"}`} />{!collapsed && <span className="truncate">{item.label}</span>}</button>); })}</div></div>))}
        </nav>
        <div className="p-3 border-t border-[#DFD9CE] shrink-0 space-y-1">
          <button type="button" onClick={() => setCollapsed((c) => !c)} className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-[#575B56] hover:bg-[#EDE8DF]/60 hover:text-[#181C1A] text-xs font-semibold cursor-pointer transition-colors">{collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}</button>
          <button type="button" onClick={() => { localStorage.removeItem("mediverse_session"); window.location.href = "/auth.html?role=bloodbank"; }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[#575B56] hover:bg-[#FBF2EE] hover:text-[#A95335] text-xs font-semibold cursor-pointer transition-colors"><LogOut size={16} /> {!collapsed && "Sign out"}</button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ active, setMobileOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = PAGE_TITLES[active];
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#DFD9CE] flex items-center justify-between px-4 sm:px-6 gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0"><button type="button" aria-label="Open navigation menu" className="lg:hidden text-[#575B56] hover:text-[#181C1A] p-1.5 rounded-xl hover:bg-[#EDE8DF] cursor-pointer" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="min-w-0"><p className="hidden sm:flex text-[11px] text-[#575B56] items-center gap-1 truncate"><Home size={11} className="text-[#2F5D50]" /> Blood Bank <ChevronRight size={11} /> {meta?.group}</p><p className="text-base font-semibold text-[#181C1A] mv-serif truncate">{meta?.label}</p></div></div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-[#575B56]" /><input placeholder="Search donors, requests…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] text-sm text-[#181C1A] placeholder:text-[#575B56]/70 focus:outline-none focus:border-[#2F5D50]" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button type="button" aria-label="Notifications" className="relative h-9 w-9 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] flex items-center justify-center hover:bg-[#EDE8DF] cursor-pointer"><Bell size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#A95335] text-[#FCFBF8] text-[9px] mv-mono flex items-center justify-center font-bold">2</span></button>
        <div className="relative"><button type="button" onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-[#EDE8DF]/70 cursor-pointer"><div className="h-8 w-8 rounded-lg bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center text-xs font-bold mv-mono">BB</div><ChevronDown size={14} className="text-[#575B56] hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] py-1.5 mv-fade-up z-50"><p className="px-3 py-2 text-xs text-[#575B56] border-b border-[#DFD9CE]">bloodbank@mediverse.ai</p><button type="button" className="w-full text-left px-3 py-2 text-sm text-[#181C1A] hover:bg-[#EDE8DF] flex items-center gap-2 cursor-pointer"><User size={14} /> Profile</button><button type="button" onClick={() => { localStorage.removeItem("mediverse_session"); window.location.href = "/auth.html?role=bloodbank"; }} className="w-full text-left px-3 py-2 text-sm text-[#A95335] hover:bg-[#FBF2EE] flex items-center gap-2 cursor-pointer"><LogOut size={14} /> Sign out</button></div>)}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const rawSession = getRawBloodBankSession();
  const isBloodBankAuthed = Boolean(rawSession && (rawSession.role === "bloodbank" || rawSession.role === "hospital" || rawSession.role === "master_admin"));

  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    const s = getRawBloodBankSession();
    if (!s || !s.role) {
      window.location.replace("/auth.html?role=bloodbank");
      return;
    }
    if (s.role !== "bloodbank" && s.role !== "hospital" && s.role !== "master_admin") {
      window.location.replace(ROLE_PORTAL_MAP[s.role] || "/auth.html?role=bloodbank");
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [bloodBags, setBloodBagsState] = useState(() => {
    try {
      const saved = localStorage.getItem("mediverse_bloodbank_bags");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return normalizeBloodBags(parsed);
      }
    } catch (e) {}
    return normalizeBloodBags(INITIAL_BLOOD_BAGS);
  });

  const setBloodBags = React.useCallback((updater) => {
    setBloodBagsState(prev => {
      const next = normalizeBloodBags(typeof updater === "function" ? updater(prev) : updater);
      try {
        localStorage.setItem("mediverse_bloodbank_bags", JSON.stringify(next));
        localStorage.setItem("mediverse_bloodbank_inventory", JSON.stringify(computeInventoryFromBags(next)));
      } catch (e) {}
      return next;
    });
  }, []);

  const bloodInventory = useMemo(() => computeInventoryFromBags(bloodBags), [bloodBags]);

  useEffect(() => {
    try {
      localStorage.setItem("mediverse_bloodbank_inventory", JSON.stringify(bloodInventory));
    } catch (e) {}
  }, [bloodInventory]);

  const [donors, setDonorsState] = useState(() => {
    try {
      const saved = localStorage.getItem("mediverse_bloodbank_donors");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return INITIAL_DONORS;
  });
  const setDonors = React.useCallback((updater) => {
    setDonorsState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try { localStorage.setItem("mediverse_bloodbank_donors", JSON.stringify(next)); } catch (e) {}
      return next;
    });
  }, []);

  const [camps, setCampsState] = useState(() => {
    try {
      const saved = localStorage.getItem("mediverse_bloodbank_camps");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return INITIAL_CAMPS;
  });
  const setCamps = React.useCallback((updater) => {
    setCampsState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try { localStorage.setItem("mediverse_bloodbank_camps", JSON.stringify(next)); } catch (e) {}
      return next;
    });
  }, []);

  const [reqs, setReqsState] = useState(() => {
    try {
      const saved = localStorage.getItem("mediverse_bloodbank_requests");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return INITIAL_REQUESTS;
  });
  const setReqs = React.useCallback((updater) => {
    setReqsState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try { localStorage.setItem("mediverse_bloodbank_requests", JSON.stringify(next)); } catch (e) {}
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isBloodBankAuthed) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    fetch(`${BACKEND_URL}/api/hospital/blood-requests`, {
      headers: getBloodBankAuthHeaders(),
      signal: controller.signal
    })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map(r => ({
            id: r.id,
            hospital: r.hospitalName || (r.hospitalId ? `Hospital ${r.hospitalId}` : "Partner Hospital"),
            type: r.bloodGroup || r.type,
            units: r.units || 1,
            urgency: r.urgency || "Medium",
            status: r.status || "Pending",
            reservedBags: []
          }));
          setReqs(prev => {
            const seen = new Set(mapped.map(x => String(x.id)));
            return [...mapped, ...prev.filter(x => !seen.has(String(x.id)))];
          });
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isBloodBankAuthed]);

  if (!isBloodBankAuthed) {
    return null;
  }

  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen bg-[#F6F3EC] text-[#181C1A] mv-bg-canvas flex relative overflow-x-clip">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pt-6"><div key={active} className="mv-fade-up"><Page go={setActive} bloodInventory={bloodInventory} bloodBags={bloodBags} setBloodBags={setBloodBags} donors={donors} setDonors={setDonors} camps={camps} setCamps={setCamps} bloodRequests={reqs} setBloodRequests={setReqs} showToast={showToast} /></div></main>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

