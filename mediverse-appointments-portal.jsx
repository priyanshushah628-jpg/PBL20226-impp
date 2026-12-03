import React, { useState } from "react";
import {
  LayoutDashboard, CalendarDays, CalendarPlus, Stethoscope, ListOrdered, Ticket,
  RotateCcw, BellRing, Search, Bell, ChevronDown, ChevronRight, ChevronLeft, Menu,
  X, Plus, User, LogOut, Home, Filter, Clock, MapPin, Video, CheckCircle2,
} from "lucide-react";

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

const doctorsDirectory = [
  { name: "Dr. Rohan Mehta", specialty: "Cardiologist", nextSlot: "Today, 4:00 PM", rating: 4.8 },
  { name: "Dr. Kavita Iyer", specialty: "Dermatologist", nextSlot: "Tomorrow, 10:00 AM", rating: 4.7 },
  { name: "Dr. Aditya Rao", specialty: "General Physician", nextSlot: "Today, 6:30 PM", rating: 4.9 },
  { name: "Dr. Neha Kulkarni", specialty: "Endocrinologist", nextSlot: "13 Aug, 9:00 AM", rating: 4.6 },
];

const queue = [
  { token: "A-042", patient: "Ananya Sharma", doctor: "Dr. Rohan Mehta", waiting: "5 min", status: "Being seen" },
  { token: "A-043", patient: "Suresh Nair", doctor: "Dr. Rohan Mehta", waiting: "12 min", status: "Waiting" },
  { token: "A-044", patient: "Priya Menon", doctor: "Dr. Rohan Mehta", waiting: "24 min", status: "Waiting" },
];

const followUps = [
  { patient: "Ananya Sharma", doctor: "Dr. Rohan Mehta", reason: "Blood pressure recheck", due: "18 Aug 2026" },
  { patient: "Priya Menon", doctor: "Dr. Rohan Mehta", reason: "Post-surgery review", due: "22 Aug 2026" },
];

const upcoming = [
  { doctor: "Dr. Rohan Mehta", specialty: "Cardiologist", date: "12 Aug 2026", time: "10:30 AM", mode: "In-person", status: "Confirmed" },
  { doctor: "Dr. Kavita Iyer", specialty: "Dermatologist", date: "18 Aug 2026", time: "4:00 PM", mode: "Video", status: "Pending" },
];

const NAV = [
  { group: "Overview", items: [{ id: "dashboard", label: "Overview", icon: LayoutDashboard }, { id: "calendar", label: "Calendar", icon: CalendarDays }] },
  { group: "Booking", items: [{ id: "book", label: "Book Appointment", icon: CalendarPlus }, { id: "schedule", label: "Doctor Schedule", icon: Stethoscope }] },
  { group: "Live queue", items: [{ id: "queue", label: "Queue Management", icon: ListOrdered }, { id: "token", label: "Token System", icon: Ticket }] },
  { group: "Follow-up", items: [{ id: "followup", label: "Follow-up", icon: RotateCcw }, { id: "notify", label: "Notifications", icon: BellRing }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = { blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100", amber: "bg-amber-50 text-amber-700 border-amber-100", slate: "bg-slate-100 text-slate-600 border-slate-200" };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function statusTone(s) { return { Confirmed: "emerald", Pending: "amber", "Being seen": "blue", Waiting: "amber" }[s] || "blue"; }
function Card({ children, className = "" }) { return <div className={`bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (<Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>{(title || action) && (<div className="flex items-start justify-between mb-5"><div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}<div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div></div>{action}</div>)}{children}</Card>);
}
function StatCard({ icon: Icon, label, value, sub, tone = "blue" }) {
  const tones = { blue: "from-blue-500 to-blue-600", cyan: "from-cyan-500 to-cyan-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500" };
  return (<Card className="p-5 relative overflow-hidden mv-fade-up"><div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} /><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm`}><Icon size={18} /></div><p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p><p className="text-xs text-slate-500 mt-1">{label}</p>{sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}</Card>);
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-slate-600">{title}</p>{detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) { if (!rows.length) return <EmptyState title="Nothing to show yet" />; return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[600px]"><thead><tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">{columns.map((c) => <th key={c} className="py-2 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>; }
function PrimaryButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>; }
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up"><div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>{action}</div>; }

function DashboardPage({ go }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Appointment Management" subtitle="Bookings, live queues and follow-ups in one place" action={<PrimaryButton icon={CalendarPlus} onClick={() => go("book")}>Book appointment</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CalendarDays} label="Today's appointments" value="46" tone="blue" />
        <StatCard icon={ListOrdered} label="Patients in queue" value={queue.length} tone="cyan" />
        <StatCard icon={RotateCcw} label="Follow-ups due" value={followUps.length} tone="amber" />
        <StatCard icon={CheckCircle2} label="Completed today" value="31" tone="emerald" />
      </div>
      <SectionCard title="Upcoming appointments" icon={CalendarDays}>
        <div className="space-y-2">{upcoming.map((a, i) => (<div key={i} className="flex items-center justify-between p-3 rounded-xl border border-slate-100"><div><p className="text-sm font-semibold text-slate-700">{a.doctor}</p><p className="text-xs text-slate-400">{a.specialty} · {a.mode}</p></div><div className="flex items-center gap-3"><span className="text-xs font-semibold text-slate-600">{a.date}, {a.time}</span><Badge tone={statusTone(a.status)}>{a.status}</Badge></div></div>))}</div>
      </SectionCard>
    </div>
  );
}

function CalendarPage() {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const busy = [3, 4, 8, 12, 18, 22, 27];
  return (
    <div className="space-y-6">
      <PageHeader title="Calendar" subtitle="August 2026 — all appointments" action={<GhostButton icon={Filter}>Filter by doctor</GhostButton>} />
      <SectionCard title="Month view" icon={CalendarDays}>
        <div className="grid grid-cols-7 gap-2 text-center text-[11px] text-slate-400 font-semibold mb-2">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i}>{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-2">{days.map((d) => (<div key={d} className={`aspect-square rounded-xl flex items-center justify-center text-sm font-medium border ${busy.includes(d) ? "bg-blue-50 border-blue-100 text-blue-700" : "border-slate-100 text-slate-500"} ${d === 12 ? "ring-2 ring-blue-500" : ""}`}>{d}</div>))}</div>
      </SectionCard>
    </div>
  );
}

function BookPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Book Appointment" subtitle="Find a doctor and pick a slot" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {doctorsDirectory.map((d) => (
          <Card key={d.name} className="p-5 mv-fade-up">
            <div className="flex items-center gap-3"><div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Stethoscope size={18} /></div><div><p className="text-sm font-semibold text-slate-700">{d.name}</p><p className="text-xs text-slate-400">{d.specialty} · Rating {d.rating}</p></div></div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100"><span className="text-xs text-slate-500 flex items-center gap-1"><Clock size={12} /> Next: {d.nextSlot}</span><PrimaryButton className="!px-3 !py-1.5 text-xs">Book</PrimaryButton></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SchedulePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Schedule" subtitle="Availability across your medical team" />
      <SectionCard title="Doctors" icon={Stethoscope}>
        <Table columns={["Doctor", "Specialty", "Next slot", "Rating"]} rows={doctorsDirectory} renderRow={(r, i) => (<tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-medium text-slate-700">{r.name}</td><td className="py-3 px-3 text-slate-500">{r.specialty}</td><td className="py-3 px-3 text-slate-500">{r.nextSlot}</td><td className="py-3 px-3 text-slate-500">{r.rating} / 5</td></tr>)} />
      </SectionCard>
    </div>
  );
}

function QueuePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Queue Management" subtitle="Live patient queue by doctor" />
      <SectionCard title="Dr. Rohan Mehta — Cardiology" icon={ListOrdered}>
        <Table columns={["Token", "Patient", "Waiting", "Status"]} rows={queue} renderRow={(r, i) => (<tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-bold text-slate-700">{r.token}</td><td className="py-3 px-3 text-slate-500">{r.patient}</td><td className="py-3 px-3 text-slate-500">{r.waiting}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td></tr>)} />
      </SectionCard>
    </div>
  );
}

function TokenPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Token System" subtitle="Your live token status" />
      <Card className="p-8 text-center mv-fade-up">
        <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Your token</p>
        <p className="text-5xl font-extrabold text-blue-600 mv-display mt-2">A-043</p>
        <p className="text-sm text-slate-500 mt-3">2 patients ahead · estimated wait 12 min</p>
        <div className="mt-5"><Badge tone="amber">Waiting</Badge></div>
      </Card>
    </div>
  );
}

function FollowupPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Follow-up" subtitle="Patients due for a follow-up visit" action={<PrimaryButton icon={Plus}>Schedule follow-up</PrimaryButton>} />
      <SectionCard title="Due for follow-up" icon={RotateCcw}>
        <Table columns={["Patient", "Doctor", "Reason", "Due date"]} rows={followUps} renderRow={(r, i) => (<tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-medium text-slate-700">{r.patient}</td><td className="py-3 px-3 text-slate-500">{r.doctor}</td><td className="py-3 px-3 text-slate-500">{r.reason}</td><td className="py-3 px-3 text-slate-500">{r.due}</td></tr>)} />
      </SectionCard>
    </div>
  );
}

function NotifyPage() {
  const items = [
    { title: "Appointment confirmed", detail: "Dr. Rohan Mehta, 12 Aug 10:30 AM", time: "1h ago" },
    { title: "Queue update", detail: "You're now 2nd in line for Dr. Mehta", time: "5 min ago" },
    { title: "Follow-up reminder", detail: "Blood pressure recheck due 18 Aug", time: "1d ago" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle="Appointment-related updates" />
      <div className="space-y-2">{items.map((n, i) => (<Card key={i} className="p-4 flex items-start gap-3 mv-fade-up"><div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><BellRing size={16} /></div><div className="flex-1"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-700">{n.title}</p><span className="text-[11px] text-slate-400">{n.time}</span></div><p className="text-xs text-slate-500 mt-0.5">{n.detail}</p></div></Card>))}</div>
    </div>
  );
}

const PAGES = { dashboard: DashboardPage, calendar: CalendarPage, book: BookPage, schedule: SchedulePage, queue: QueuePage, token: TokenPage, followup: FollowupPage, notify: NotifyPage };

function Logo({ collapsed }) {
  return (<div className="flex items-center gap-2.5 px-1"><svg width="30" height="30" viewBox="0 0 30 30" className="shrink-0"><circle cx="15" cy="15" r="15" fill="#2563EB" /><path className="mv-pulse-path" d="M4 15 L10 15 L12.5 8 L16 22 L18.5 15 L26 15" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{!collapsed && <span className="mv-display font-extrabold text-white text-[15px] tracking-tight">MediVerse <span className="text-cyan-400">AI</span></span>}</div>);
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen bg-slate-900 z-50 flex flex-col transition-all duration-300 ${collapsed ? "w-20" : "w-72"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0"><Logo collapsed={collapsed} /><button className="lg:hidden text-white/60" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-6">
          {NAV.map((group) => (<div key={group.group}>{!collapsed && <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold px-3 mb-2">{group.group}</p>}<div className="space-y-1">{group.items.map((item) => { const isActive = active === item.id; return (<button key={item.id} onClick={() => { go(item.id); setMobileOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors relative ${isActive ? "bg-white/10 text-white font-semibold" : "text-white/60 hover:bg-white/5 hover:text-white/90"}`}>{isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 bg-cyan-400 rounded-r-full" />}<item.icon size={17} className="shrink-0" />{!collapsed && <span className="truncate">{item.label}</span>}</button>); })}</div></div>))}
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
      <div className="flex items-center gap-3 min-w-0"><button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="hidden sm:block min-w-0"><p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> Appointments <ChevronRight size={11} /> {meta?.group}</p><p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p></div></div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-slate-400" /><input placeholder="Search doctors, tokens…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button className="relative h-9 w-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-50"><Bell size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">3</span></button>
        <div className="relative"><button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50"><div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center text-xs font-bold mv-display">FD</div><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up"><p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">frontdesk@mediverse.ai</p><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><User size={14} /> Profile</button><button className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Sign out</button></div>)}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up"><Page go={setActive} /></div></main>
      </div>
    </div>
  );
}
