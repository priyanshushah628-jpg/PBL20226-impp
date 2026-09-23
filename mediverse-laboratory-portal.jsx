import React, { useState } from "react";
import {
  LayoutDashboard, TestTube2, CalendarPlus, Beaker, FileBarChart, Upload, Brain,
  GitCompare, User, Stethoscope, Search, Bell, ChevronDown, ChevronRight, ChevronLeft,
  Menu, X, Plus, LogOut, Home, Filter, Eye, Download, Clock, CheckCircle2,
  TrendingUp, TrendingDown, Microscope,
} from "lucide-react";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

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

const bookings = [
  { id: "LB-9021", patient: "Ananya Sharma", test: "Lipid Profile", date: "10 Aug 2026", time: "8:00 AM", status: "Confirmed" },
  { id: "LB-9022", patient: "Suresh Nair", test: "Cardiac Enzymes", date: "10 Aug 2026", time: "9:30 AM", status: "Confirmed" },
  { id: "LB-9023", patient: "Priya Menon", test: "Complete Blood Count", date: "11 Aug 2026", time: "7:45 AM", status: "Pending" },
];

const samples = [
  { id: "SM-4471", patient: "Ananya Sharma", test: "Lipid Profile", collected: "10 Aug, 8:05 AM", status: "In lab" },
  { id: "SM-4472", patient: "Suresh Nair", test: "Cardiac Enzymes", collected: "10 Aug, 9:35 AM", status: "Processing" },
  { id: "SM-4473", patient: "Farhan Ali", test: "Thyroid Panel", collected: "09 Aug, 7:15 AM", status: "Completed" },
];

const labReports = [
  { name: "Lipid Profile", patient: "Ananya Sharma", date: "02 Jul 2026", status: "Reviewed", flagged: false },
  { name: "Cardiac Enzymes", patient: "Suresh Nair", date: "10 Aug 2026", status: "Pending review", flagged: true },
  { name: "Complete Blood Count", patient: "Priya Menon", date: "01 Aug 2026", status: "Reviewed", flagged: false },
  { name: "Thyroid Panel", patient: "Farhan Ali", date: "09 Aug 2026", status: "Reviewed", flagged: false },
];

const turnaroundTrend = [
  { day: "Mon", hrs: 5.2 }, { day: "Tue", hrs: 4.8 }, { day: "Wed", hrs: 6.1 },
  { day: "Thu", hrs: 4.5 }, { day: "Fri", hrs: 5.6 }, { day: "Sat", hrs: 3.9 }, { day: "Sun", hrs: 4.1 },
];

const comparisonValues = [
  { month: "Jan", cholesterol: 210 }, { month: "Mar", cholesterol: 198 }, { month: "May", cholesterol: 205 }, { month: "Jul", cholesterol: 188 },
];

const NAV = [
  { group: "Overview", items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  { group: "Workflow", items: [{ id: "booking", label: "Test Booking", icon: CalendarPlus }, { id: "samples", label: "Sample Collection", icon: Beaker }, { id: "reports", label: "Reports", icon: FileBarChart }, { id: "upload", label: "Upload Reports", icon: Upload }] },
  { group: "Intelligence", items: [{ id: "ai", label: "AI Analysis", icon: Brain }, { id: "compare", label: "Comparison", icon: GitCompare }] },
  { group: "Access", items: [{ id: "patientAccess", label: "Patient Access", icon: User }, { id: "doctorAccess", label: "Doctor Access", icon: Stethoscope }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = { blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100", amber: "bg-amber-50 text-amber-700 border-amber-100", red: "bg-red-50 text-red-700 border-red-100", slate: "bg-slate-100 text-slate-600 border-slate-200", cyan: "bg-cyan-50 text-cyan-700 border-cyan-100" };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function statusTone(s) { return { Confirmed: "emerald", Pending: "amber", "In lab": "blue", Processing: "amber", Completed: "emerald", Reviewed: "emerald", "Pending review": "amber" }[s] || "blue"; }
function Card({ children, className = "" }) { return <div className={`bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (<Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>{(title || action) && (<div className="flex items-start justify-between mb-5"><div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}<div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div></div>{action}</div>)}{children}</Card>);
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "blue" }) {
  const tones = { blue: "from-blue-500 to-blue-600", cyan: "from-cyan-500 to-cyan-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500" };
  return (<Card className="p-5 relative overflow-hidden mv-fade-up"><div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} /><div className="flex items-center justify-between"><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm`}><Icon size={18} /></div>{trend !== undefined && <span className={`text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : "text-red-500"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}</div><p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p><p className="text-xs text-slate-500 mt-1">{label}</p>{sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}</Card>);
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-slate-600">{title}</p>{detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) { if (!rows.length) return <EmptyState title="Nothing to show yet" />; return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[620px]"><thead><tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">{columns.map((c) => <th key={c} className="py-2 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>; }
function PrimaryButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>; }
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up"><div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>{action}</div>; }

function DashboardPage({ go }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Laboratory" subtitle="Test bookings, samples and reports" action={<PrimaryButton icon={CalendarPlus} onClick={() => go("booking")}>Book a test</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CalendarPlus} label="Today's bookings" value={bookings.length} tone="blue" />
        <StatCard icon={Beaker} label="Samples in processing" value="14" tone="cyan" />
        <StatCard icon={FileBarChart} label="Reports pending review" value={labReports.filter((r) => r.flagged).length} tone="amber" />
        <StatCard icon={Clock} label="Avg. turnaround" value="4.9 hrs" trend={-6} tone="emerald" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Turnaround time" subtitle="Average hours per day" icon={Clock}>
          <div className="h-52"><ResponsiveContainer width="100%" height="100%"><AreaChart data={turnaroundTrend} margin={{ left: -20, right: 5, top: 5 }}><defs><linearGradient id="tatGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} /><stop offset="100%" stopColor="#2563EB" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={25} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Area type="monotone" dataKey="hrs" stroke="#2563EB" strokeWidth={2.5} fill="url(#tatGrad)" /></AreaChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title="Samples in the lab" icon={Beaker} action={<button onClick={() => go("samples")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">View all <ChevronRight size={13} /></button>}>
          <div className="space-y-2">{samples.map((s) => (<div key={s.id} className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100"><div><p className="text-sm font-semibold text-slate-700">{s.test}</p><p className="text-xs text-slate-400">{s.patient} · {s.id}</p></div><Badge tone={statusTone(s.status)}>{s.status}</Badge></div>))}</div>
        </SectionCard>
      </div>
    </div>
  );
}

function BookingPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Test Booking" subtitle="Schedule a diagnostic test" action={<PrimaryButton icon={Plus}>New booking</PrimaryButton>} />
      <SectionCard title="Upcoming bookings" icon={CalendarPlus}>
        <Table columns={["Booking ID", "Patient", "Test", "Date", "Time", "Status"]} rows={bookings} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-medium text-slate-700">{r.id}</td><td className="py-3 px-3 text-slate-500">{r.patient}</td><td className="py-3 px-3 text-slate-500">{r.test}</td><td className="py-3 px-3 text-slate-500">{r.date}</td><td className="py-3 px-3 text-slate-500">{r.time}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td></tr>
        )} />
      </SectionCard>
    </div>
  );
}

function SamplesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Sample Collection" subtitle="Track samples from collection to lab processing" action={<GhostButton icon={Filter}>Filter</GhostButton>} />
      <SectionCard title="Sample tracking" icon={Beaker}>
        <Table columns={["Sample ID", "Patient", "Test", "Collected", "Status"]} rows={samples} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-medium text-slate-700">{r.id}</td><td className="py-3 px-3 text-slate-500">{r.patient}</td><td className="py-3 px-3 text-slate-500">{r.test}</td><td className="py-3 px-3 text-slate-500">{r.collected}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td></tr>
        )} />
      </SectionCard>
    </div>
  );
}

function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Lab reports awaiting or completing review" action={<GhostButton icon={Filter}>Filter</GhostButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {labReports.map((r) => (
          <Card key={r.name + r.patient} className={`p-5 flex items-center justify-between mv-fade-up ${r.flagged ? "border-amber-200" : ""}`}>
            <div className="flex items-center gap-3"><div className={`h-10 w-10 rounded-xl flex items-center justify-center ${r.flagged ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"}`}><Microscope size={18} /></div><div><p className="text-sm font-semibold text-slate-700">{r.name}</p><p className="text-xs text-slate-400">{r.patient} · {r.date}</p></div></div>
            <div className="flex items-center gap-2"><Badge tone={statusTone(r.status)}>{r.status}</Badge><button className="text-blue-600"><Download size={15} /></button></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function UploadPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Upload Reports" subtitle="Add completed reports to the patient record" />
      <SectionCard title="Upload" icon={Upload}>
        <div className="border-2 border-dashed border-slate-200 rounded-xl py-12 flex flex-col items-center justify-center text-center">
          <Upload size={28} className="text-slate-300 mb-3" />
          <p className="text-sm font-semibold text-slate-600">Drag and drop report files here</p>
          <p className="text-xs text-slate-400 mt-1">Supports PDF, JPG, PNG up to 10MB</p>
          <GhostButton className="mt-4">Browse files</GhostButton>
        </div>
      </SectionCard>
    </div>
  );
}

function AIAnalysisPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="AI Analysis" subtitle="Automated flagging and interpretation of lab results" />
      <SectionCard title="Cardiac Enzymes — Suresh Nair" subtitle="Flagged for review" icon={Brain}>
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100">
          <Brain size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Elevated troponin levels detected</p>
            <p className="text-xs text-amber-700 mt-1">Value is above the reference range and consistent with the patient's presenting symptoms. Recommend urgent physician review and correlation with ECG findings.</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4"><PrimaryButton icon={CheckCircle2}>Confirm & notify doctor</PrimaryButton><GhostButton icon={Eye}>View full report</GhostButton></div>
      </SectionCard>
    </div>
  );
}

function ComparePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Comparison" subtitle="Track a value across multiple reports over time" />
      <SectionCard title="Cholesterol — Ananya Sharma" subtitle="mg/dL across past visits" icon={GitCompare}>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={comparisonValues} margin={{ left: -20, right: 10, top: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={30} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Line type="monotone" dataKey="cholesterol" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></div>
      </SectionCard>
    </div>
  );
}

function PatientAccessPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Patient Access" subtitle="Reports visible to patients through their portal" />
      <SectionCard title="Shared with patients" icon={User}>
        <Table columns={["Report", "Patient", "Date", "Status"]} rows={labReports.filter((r) => r.status === "Reviewed")} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-medium text-slate-700">{r.name}</td><td className="py-3 px-3 text-slate-500">{r.patient}</td><td className="py-3 px-3 text-slate-500">{r.date}</td><td className="py-3 px-3"><Badge tone="emerald">Visible to patient</Badge></td></tr>
        )} />
      </SectionCard>
    </div>
  );
}

function DoctorAccessPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Access" subtitle="Reports routed to the ordering physician" />
      <SectionCard title="Routed to doctors" icon={Stethoscope}>
        <Table columns={["Report", "Patient", "Ordering doctor", "Status"]} rows={[
          { name: "Cardiac Enzymes", patient: "Suresh Nair", doctor: "Dr. Rohan Mehta", status: "Pending review" },
          { name: "Lipid Profile", patient: "Ananya Sharma", doctor: "Dr. Rohan Mehta", status: "Reviewed" },
        ]} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60"><td className="py-3 px-3 font-medium text-slate-700">{r.name}</td><td className="py-3 px-3 text-slate-500">{r.patient}</td><td className="py-3 px-3 text-slate-500">{r.doctor}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td></tr>
        )} />
      </SectionCard>
    </div>
  );
}

const PAGES = { dashboard: DashboardPage, booking: BookingPage, samples: SamplesPage, reports: ReportsPage, upload: UploadPage, ai: AIAnalysisPage, compare: ComparePage, patientAccess: PatientAccessPage, doctorAccess: DoctorAccessPage };

function Logo({ collapsed }) {
  return (<div className="flex items-center gap-2.5 px-1"><svg width="30" height="30" viewBox="0 0 30 30" className="shrink-0"><circle cx="15" cy="15" r="15" fill="#2563EB" /><path className="mv-pulse-path" d="M4 15 L10 15 L12.5 8 L16 22 L18.5 15 L26 15" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{!collapsed && <span className="mv-display font-extrabold text-white text-[15px] tracking-tight">MediVerse <span className="text-cyan-400">Lab</span></span>}</div>);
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
      <div className="flex items-center gap-3 min-w-0"><button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="hidden sm:block min-w-0"><p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> Laboratory <ChevronRight size={11} /> {meta?.group}</p><p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p></div></div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-slate-400" /><input placeholder="Search bookings, samples, reports…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button className="relative h-9 w-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-50"><Bell size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">1</span></button>
        <div className="relative"><button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50"><div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center text-xs font-bold mv-display">LT</div><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up"><p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">lab@mediverse.ai</p><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><User size={14} /> Profile</button><button className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Sign out</button></div>)}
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
