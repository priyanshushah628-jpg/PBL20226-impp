import React, { useState } from "react";
import {
  LayoutDashboard, Droplet, Users, Tent, ClipboardList, Siren, BarChart3, Search,
  Bell, ChevronDown, ChevronRight, ChevronLeft, Menu, X, Plus, User, LogOut, Home,
  Filter, TrendingUp, TrendingDown, Phone, MapPin, Calendar, Eye,
} from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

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
`;

const bloodInventory = [
  { type: "O+", units: 142, capacity: 200 }, { type: "O-", units: 38, capacity: 100 },
  { type: "A+", units: 96, capacity: 150 }, { type: "A-", units: 22, capacity: 80 },
  { type: "B+", units: 88, capacity: 150 }, { type: "B-", units: 19, capacity: 80 },
  { type: "AB+", units: 41, capacity: 70 }, { type: "AB-", units: 9, capacity: 50 },
];

const donors = [
  { name: "Arjun Kapoor", bloodGroup: "O+", lastDonation: "12 May 2026", eligible: "Eligible", phone: "+91 98330 11234" },
  { name: "Sneha Patil", bloodGroup: "A-", lastDonation: "02 Feb 2026", eligible: "Eligible", phone: "+91 98330 22345" },
  { name: "Rahul Verma", bloodGroup: "B+", lastDonation: "18 Jul 2026", eligible: "Not yet", phone: "+91 98330 33456" },
  { name: "Ismail Khan", bloodGroup: "AB+", lastDonation: "05 Apr 2026", eligible: "Eligible", phone: "+91 98330 44567" },
];

const camps = [
  { name: "Bandra Community Camp", date: "15 Aug 2026", location: "St. Andrew's Auditorium, Bandra", target: 150, registered: 112 },
  { name: "Corporate Drive — TCS Powai", date: "22 Aug 2026", location: "TCS Campus, Powai", target: 200, registered: 168 },
  { name: "College Drive — Mumbai University", date: "29 Aug 2026", location: "MU Campus, Kalina", target: 120, registered: 54 },
];

const bloodRequests = [
  { id: "BR-2291", hospital: "Apollo Hospital, Bandra", type: "O-", units: 4, urgency: "Critical", status: "Fulfilling" },
  { id: "BR-2292", hospital: "Lilavati Hospital", type: "A+", units: 2, urgency: "High", status: "Pending" },
  { id: "BR-2293", hospital: "Kokilaben Hospital", type: "B+", units: 3, urgency: "Medium", status: "Fulfilled" },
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
  const tones = { blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100", amber: "bg-amber-50 text-amber-700 border-amber-100", red: "bg-red-50 text-red-700 border-red-100", slate: "bg-slate-100 text-slate-600 border-slate-200" };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function statusTone(s) { return { Eligible: "emerald", "Not yet": "amber", Critical: "red", High: "amber", Medium: "blue", Fulfilling: "amber", Pending: "slate", Fulfilled: "emerald" }[s] || "blue"; }
function Card({ children, className = "" }) { return <div className={`bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (<Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>{(title || action) && (<div className="flex items-start justify-between mb-5"><div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}<div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div></div>{action}</div>)}{children}</Card>);
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "red" }) {
  const tones = { red: "from-red-500 to-red-600", blue: "from-blue-500 to-blue-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500" };
  return (<Card className="p-5 relative overflow-hidden mv-fade-up"><div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} /><div className="flex items-center justify-between"><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm`}><Icon size={18} /></div>{trend !== undefined && <span className={`text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : "text-red-500"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}</div><p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p><p className="text-xs text-slate-500 mt-1">{label}</p>{sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}</Card>);
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-slate-600">{title}</p>{detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) { if (!rows.length) return <EmptyState title="Nothing to show yet" />; return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[620px]"><thead><tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">{columns.map((c) => <th key={c} className="py-2 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>; }
function PrimaryButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-red-600 to-red-700 text-white text-sm font-semibold shadow-sm shadow-red-200 hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>; }
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up"><div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>{action}</div>; }
function ProgressBar({ value, tone = "red" }) { const tones = { red: "bg-red-600", amber: "bg-amber-500", emerald: "bg-emerald-500", blue: "bg-blue-600" }; return <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${tones[tone]} rounded-full`} style={{ width: `${value}%` }} /></div>; }

function DashboardPage({ go }) {
  const totalUnits = bloodInventory.reduce((s, b) => s + b.units, 0);
  const lowStock = bloodInventory.filter((b) => b.units / b.capacity < 0.3);
  return (
    <div className="space-y-6">
      <PageHeader title="Blood Bank" subtitle="Central inventory and donor management" action={<PrimaryButton icon={Plus} onClick={() => go("donors")}>Register donor</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Droplet} label="Total units in stock" value={totalUnits} tone="red" />
        <StatCard icon={Users} label="Registered donors" value="3,842" trend={6} tone="blue" />
        <StatCard icon={Siren} label="Critical shortages" value={lowStock.length} sub={lowStock.map((b) => b.type).join(", ") || "None"} tone="amber" />
        <StatCard icon={Tent} label="Upcoming camps" value={camps.length} tone="emerald" />
      </div>
      <SectionCard title="Inventory by blood type" icon={Droplet} action={<button onClick={() => go("inventory")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">Manage <ChevronRight size={13} /></button>}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {bloodInventory.map((b) => (<div key={b.type} className="p-3 rounded-xl border border-slate-100"><div className="flex items-center justify-between"><span className="font-bold text-slate-700 mv-display">{b.type}</span><Droplet size={14} className="text-red-400" /></div><p className="text-lg font-bold text-slate-800 mv-display mt-1">{b.units}<span className="text-xs text-slate-400 font-normal"> units</span></p><ProgressBar value={(b.units / b.capacity) * 100} tone={b.units / b.capacity < 0.3 ? "red" : b.units / b.capacity < 0.6 ? "amber" : "emerald"} /></div>))}
        </div>
      </SectionCard>
      <SectionCard title="Donation trend" subtitle="Units collected per month" icon={TrendingUp}>
        <div className="h-52"><ResponsiveContainer width="100%" height="100%"><BarChart data={donationTrend} margin={{ left: -20, top: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={30} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Bar dataKey="units" fill="#DC2626" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </SectionCard>
    </div>
  );
}

function InventoryPage({ bloodBags = [] }) {
  const [filterType, setFilterType] = useState("All");
  const filtered = filterType === "All" ? bloodBags : bloodBags.filter(b => b.type === filterType);
  const types = ["All", ...new Set(bloodBags.map(b => b.type))];
  return (
    <div className="space-y-6">
      <PageHeader title="Bag Inventory" subtitle="Track individual blood units and their status" action={<PrimaryButton icon={Plus}>Log New Bag</PrimaryButton>} />
      <div className="flex justify-end">
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="text-sm p-2 rounded-lg border border-slate-200 bg-white">
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <SectionCard title="Individual Bags" icon={Droplet}>
        <Table columns={["Bag ID", "Group", "Component", "Expiry Date", "Status", "Request"]} rows={filtered} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 text-xs text-slate-400 font-mono">{r.id}</td>
            <td className="py-3 px-3 font-bold text-slate-700">{r.type}</td>
            <td className="py-3 px-3 text-slate-500">{r.component}</td>
            <td className="py-3 px-3 text-slate-500">{r.expiry}</td>
            <td className="py-3 px-3">
              <Badge tone={{AVAILABLE: 'emerald', RESERVED: 'amber', ISSUED: 'blue', EXPIRED: 'red'}[r.status]}>{r.status}</Badge>
            </td>
            <td className="py-3 px-3 text-xs text-slate-400">{r.requestId || "-"}</td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function DonorsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Donors" subtitle="Registered donor directory" action={<PrimaryButton icon={Plus}>Register donor</PrimaryButton>} />
      <SectionCard title="Donor list" icon={Users}>
        <Table columns={["Name", "Blood group", "Last donation", "Status", "Phone"]} rows={donors} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-medium text-slate-700">{r.name}</td><td className="py-3 px-3 text-slate-500">{r.bloodGroup}</td><td className="py-3 px-3 text-slate-500">{r.lastDonation}</td><td className="py-3 px-3"><Badge tone={statusTone(r.eligible)}>{r.eligible}</Badge></td><td className="py-3 px-3 text-slate-500">{r.phone}</td></tr>
        )} />
      </SectionCard>
    </div>
  );
}

function CampsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Donation Camps" subtitle="Upcoming and past donation drives" action={<PrimaryButton icon={Plus}>Schedule camp</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {camps.map((c) => (
          <Card key={c.name} className="p-5 mv-fade-up"><div className="flex items-center justify-between"><div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center"><Tent size={18} /></div><Badge tone="blue">{Math.round((c.registered / c.target) * 100)}% filled</Badge></div>
            <p className="text-sm font-semibold text-slate-700 mt-3">{c.name}</p>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-1"><Calendar size={11} /> {c.date}</p>
            <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={11} /> {c.location}</p>
            <div className="mt-3"><ProgressBar value={(c.registered / c.target) * 100} tone="red" /><p className="text-[11px] text-slate-400 mt-1">{c.registered} / {c.target} registered</p></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function RequestsPage({ bloodRequests = [], setBloodRequests, bloodBags = [], setBloodBags }) {
  const handleReserve = (reqId, type, needed) => {
    // find available units
    const available = bloodBags.filter(b => b.type === type && b.status === "AVAILABLE" && new Date(b.expiry) > new Date());
    if (available.length < needed) {
      alert("Not enough valid units available.");
      return;
    }
    const toReserve = available.slice(0, needed);
    const bagIds = toReserve.map(b => b.id);
    
    setBloodBags(bags => bags.map(b => bagIds.includes(b.id) ? { ...b, status: "RESERVED", requestId: reqId } : b));
    setBloodRequests(reqs => reqs.map(r => r.id === reqId ? { ...r, status: "Fulfilling", reservedBags: bagIds } : r));
  };

  const handleIssue = (reqId) => {
    setBloodBags(bags => bags.map(b => b.requestId === reqId ? { ...b, status: "ISSUED" } : b));
    setBloodRequests(reqs => reqs.map(r => r.id === reqId ? { ...r, status: "Fulfilled" } : r));
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Blood Requests & Fulfilment" subtitle="Manage blood requests from partner hospitals" action={<PrimaryButton icon={Plus}>New request</PrimaryButton>} />
      <SectionCard title="All requests" icon={ClipboardList}>
        <Table columns={["Request ID", "Hospital", "Type", "Units", "Urgency", "Status", "Actions"]} rows={bloodRequests} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.id}</td>
            <td className="py-3 px-3 text-slate-500">{r.hospital}</td>
            <td className="py-3 px-3 font-bold text-slate-700">{r.type}</td>
            <td className="py-3 px-3 text-slate-500">{r.units}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.urgency)}>{r.urgency}</Badge></td>
            <td className="py-3 px-3">
              <Badge tone={statusTone(r.status)}>{r.status}</Badge>
              {r.reservedBags?.length > 0 && <div className="text-[10px] text-slate-400 mt-1">{r.reservedBags.join(", ")}</div>}
            </td>
            <td className="py-3 px-3">
              {r.status === "Pending" && <GhostButton onClick={() => handleReserve(r.id, r.type, r.units)} className="text-xs px-2 py-1">Reserve</GhostButton>}
              {r.status === "Fulfilling" && <PrimaryButton onClick={() => handleIssue(r.id)} className="text-xs px-2 py-1">Issue</PrimaryButton>}
            </td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function EmergencyPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Requests" subtitle="Critical, time-sensitive blood requests" action={<PrimaryButton icon={Siren}>Broadcast to donors</PrimaryButton>} />
      <div className="space-y-3">
        {bloodRequests.filter((r) => r.urgency === "Critical").map((r) => (
          <Card key={r.id} className="p-4 flex items-center justify-between border-red-200 mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center"><Siren size={18} /></div><div><p className="text-sm font-semibold text-slate-700">{r.hospital}</p><p className="text-xs text-slate-400">{r.units} units of {r.type} needed urgently</p></div></div><Badge tone="red">{r.status}</Badge></Card>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPage() {
  const pie = bloodInventory.map((b) => ({ name: b.type, value: b.units }));
  const COLORS = ["#DC2626", "#EF4444", "#F87171", "#FCA5A5", "#2563EB", "#60A5FA", "#F59E0B", "#FBBF24"];
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Donation and inventory trends" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Monthly donations" icon={TrendingUp}><div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={donationTrend} margin={{ left: -20, top: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={30} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Bar dataKey="units" fill="#DC2626" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></SectionCard>
        <SectionCard title="Stock by type" icon={Droplet}><div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} dataKey="value" innerRadius={45} outerRadius={75} paddingAngle={2} stroke="none">{pie.map((e, i) => <Cell key={i} fill={COLORS[i]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer></div></SectionCard>
      </div>
    </div>
  );
}

const PAGES = { dashboard: DashboardPage, inventory: InventoryPage, donors: DonorsPage, camps: CampsPage, requests: RequestsPage, emergency: EmergencyPage, analytics: AnalyticsPage };

function Logo({ collapsed }) {
  return (<div className="flex items-center gap-2.5 px-1"><svg width="30" height="30" viewBox="0 0 30 30" className="shrink-0"><circle cx="15" cy="15" r="15" fill="#DC2626" /><path d="M15 8 C11 13 8 16.5 8 19.5 C8 22.5 11 25 15 25 C19 25 22 22.5 22 19.5 C22 16.5 19 13 15 8 Z" fill="#fff" /></svg>{!collapsed && <span className="mv-display font-extrabold text-white text-[15px] tracking-tight">MediVerse <span className="text-red-400">Blood</span></span>}</div>);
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
      <div className="flex items-center gap-3 min-w-0"><button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="hidden sm:block min-w-0"><p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> Blood Bank <ChevronRight size={11} /> {meta?.group}</p><p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p></div></div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-slate-400" /><input placeholder="Search donors, requests…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button className="relative h-9 w-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-50"><Bell size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">2</span></button>
        <div className="relative"><button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50"><div className="h-8 w-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-400 text-white flex items-center justify-center text-xs font-bold mv-display">BB</div><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up"><p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">bloodbank@mediverse.ai</p><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><User size={14} /> Profile</button><button className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Sign out</button></div>)}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  
  const [bloodBags, setBloodBags] = useState([
    { id: "BAG-1001", type: "O+", component: "Whole Blood", expiry: "2026-09-15", status: "AVAILABLE" },
    { id: "BAG-1002", type: "O+", component: "RBC", expiry: "2026-08-25", status: "AVAILABLE" },
    { id: "BAG-1003", type: "A-", component: "Platelets", expiry: "2026-08-22", status: "RESERVED", requestId: "BR-2292" },
    { id: "BAG-1004", type: "B+", component: "Plasma", expiry: "2026-12-10", status: "AVAILABLE" },
    { id: "BAG-1005", type: "O-", component: "Whole Blood", expiry: "2026-08-10", status: "EXPIRED" },
    { id: "BAG-1006", type: "AB+", component: "Whole Blood", expiry: "2026-09-20", status: "ISSUED", requestId: "BR-2293" },
    { id: "BAG-1007", type: "O-", component: "Whole Blood", expiry: "2026-09-01", status: "AVAILABLE" },
    { id: "BAG-1008", type: "O-", component: "RBC", expiry: "2026-09-05", status: "AVAILABLE" },
  ]);

  const [reqs, setReqs] = useState([
    { id: "BR-2291", hospital: "Apollo Hospital, Bandra", type: "O-", units: 2, urgency: "Critical", status: "Pending", reservedBags: [] },
    { id: "BR-2292", hospital: "Lilavati Hospital", type: "A-", units: 1, urgency: "High", status: "Fulfilling", reservedBags: ["BAG-1003"] },
    { id: "BR-2293", hospital: "Kokilaben Hospital", type: "AB+", units: 1, urgency: "Medium", status: "Fulfilled", reservedBags: ["BAG-1006"] },
  ]);

  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up"><Page go={setActive} bloodBags={bloodBags} setBloodBags={setBloodBags} bloodRequests={reqs} setBloodRequests={setReqs} /></div></main>
      </div>
    </div>
  );
}

