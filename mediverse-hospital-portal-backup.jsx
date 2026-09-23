import React, { useState } from "react";
import {
  LayoutDashboard, Building2, Users, UserPlus, BedDouble, Activity, Syringe, Wallet,
  Boxes, FileBarChart, BarChart3, Settings, Search, Bell, ChevronDown, ChevronRight,
  ChevronLeft, Menu, X, Plus, Download, TrendingUp, TrendingDown, AlertTriangle,
  Stethoscope, User, LogOut, Home, Filter, Eye, Edit, Sparkles, HeartPulse, Cross,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";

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

const hospital = { name: "Apollo Hospital, Bandra", id: "MV-HSP-0091", type: "Multi-specialty · 320 beds", admin: "Sunita Rao (Admin)" };

const departments = [
  { name: "Cardiology", doctors: 12, patients: 84, occupancy: 78 },
  { name: "Neurology", doctors: 8, patients: 46, occupancy: 61 },
  { name: "Orthopedics", doctors: 10, patients: 59, occupancy: 55 },
  { name: "Pediatrics", doctors: 9, patients: 37, occupancy: 42 },
  { name: "Oncology", doctors: 6, patients: 28, occupancy: 70 },
  { name: "Emergency", doctors: 14, patients: 21, occupancy: 88 },
];

const bedData = [
  { ward: "General Ward", total: 120, occupied: 94 },
  { ward: "ICU", total: 40, occupied: 35 },
  { ward: "Pediatric Ward", total: 30, occupied: 12 },
  { ward: "Maternity Ward", total: 25, occupied: 18 },
  { ward: "Operation Theatre", total: 8, occupied: 5 },
];

const doctorsList = [
  { name: "Dr. Rohan Mehta", dept: "Cardiology", status: "On duty", patients: 12 },
  { name: "Dr. Kavita Iyer", dept: "Dermatology", status: "On duty", patients: 8 },
  { name: "Dr. Aditya Rao", dept: "General Medicine", status: "Off duty", patients: 0 },
  { name: "Dr. Neha Kulkarni", dept: "Endocrinology", status: "On duty", patients: 6 },
];

const nursesList = [
  { name: "Sr. Meena Pillai", ward: "ICU", shift: "Day", status: "On duty" },
  { name: "Sr. Anita George", ward: "General Ward", shift: "Night", status: "On duty" },
  { name: "Sr. Farida Khan", ward: "Maternity", shift: "Day", status: "Off duty" },
];

const staffList = [
  { name: "Ramesh Gowda", role: "Lab Technician", dept: "Pathology", status: "On duty" },
  { name: "Sunil Yadav", role: "Pharmacist", dept: "Pharmacy", status: "On duty" },
  { name: "Divya Menon", role: "Receptionist", dept: "Front Desk", status: "On duty" },
];

const revenueTrend = [
  { month: "Feb", revenue: 42 }, { month: "Mar", revenue: 45 }, { month: "Apr", revenue: 49 },
  { month: "May", revenue: 47 }, { month: "Jun", revenue: 53 }, { month: "Jul", revenue: 58 },
];

const inventory = [
  { item: "Surgical Gloves (box)", stock: 420, reorder: 100, status: "In stock" },
  { item: "IV Fluid (500ml)", stock: 85, reorder: 100, status: "Low stock" },
  { item: "Paracetamol 500mg", stock: 1200, reorder: 300, status: "In stock" },
  { item: "Oxygen Cylinders", stock: 18, reorder: 20, status: "Low stock" },
];

const billing = [
  { patient: "Ananya Sharma", invoice: "INV-88231", amount: "₹12,400", status: "Paid" },
  { patient: "Suresh Nair", invoice: "INV-88232", amount: "₹48,900", status: "Pending" },
  { patient: "Priya Menon", invoice: "INV-88233", amount: "₹1,25,000", status: "Insurance claim" },
];

const otSchedule = [
  { room: "OT 1", surgery: "CABG", surgeon: "Dr. Rohan Mehta", time: "8:00 AM – 12:00 PM", status: "In progress" },
  { room: "OT 2", surgery: "Knee replacement", surgeon: "Dr. Vivek Suri", time: "9:30 AM – 11:30 AM", status: "Scheduled" },
  { room: "OT 3", surgery: "Appendectomy", surgeon: "Dr. Aditya Rao", time: "1:00 PM – 2:00 PM", status: "Scheduled" },
];

const NAV = [
  { group: "Overview", items: [{ id: "dashboard", label: "Hospital Overview", icon: LayoutDashboard }, { id: "departments", label: "Departments", icon: Building2 }] },
  { group: "People", items: [{ id: "doctors", label: "Doctors", icon: Stethoscope }, { id: "nurses", label: "Nurses", icon: HeartPulse }, { id: "staff", label: "Staff", icon: Users }] },
  { group: "Capacity", items: [{ id: "beds", label: "Bed Management", icon: BedDouble }, { id: "icu", label: "ICU", icon: Activity }, { id: "ward", label: "Ward", icon: Cross }, { id: "ot", label: "Operation Theatre", icon: Syringe }] },
  { group: "Operations", items: [{ id: "billing", label: "Billing", icon: Wallet }, { id: "inventory", label: "Inventory", icon: Boxes }, { id: "reports", label: "Reports", icon: FileBarChart }, { id: "analytics", label: "Analytics", icon: BarChart3 }, { id: "settings", label: "Settings", icon: Settings }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = { blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100", amber: "bg-amber-50 text-amber-700 border-amber-100", red: "bg-red-50 text-red-700 border-red-100", slate: "bg-slate-100 text-slate-600 border-slate-200", cyan: "bg-cyan-50 text-cyan-700 border-cyan-100" };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function statusTone(s) { return { "On duty": "emerald", "Off duty": "slate", "In stock": "emerald", "Low stock": "amber", Paid: "emerald", Pending: "amber", "Insurance claim": "blue", "In progress": "amber", Scheduled: "blue" }[s] || "blue"; }
function Card({ children, className = "" }) { return <div className={`bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}<div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div></div>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "blue" }) {
  const tones = { blue: "from-blue-500 to-blue-600", cyan: "from-cyan-500 to-cyan-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500", red: "from-red-500 to-red-600" };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} />
      <div className="flex items-center justify-between"><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm`}><Icon size={18} /></div>{trend !== undefined && <span className={`text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : "text-red-500"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}</div>
      <p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p><p className="text-xs text-slate-500 mt-1">{label}</p>{sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}
    </Card>
  );
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-slate-600">{title}</p>{detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" detail="Records will appear here once available." />;
  return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[640px]"><thead><tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">{columns.map((c) => <th key={c} className="py-2 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>;
}
function PrimaryButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>; }
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up"><div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>{action}</div>; }
function ProgressBar({ value, tone = "blue" }) {
  const tones = { blue: "bg-blue-600", amber: "bg-amber-500", red: "bg-red-500", emerald: "bg-emerald-500" };
  return <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${tones[tone]} rounded-full`} style={{ width: `${value}%` }} /></div>;
}
function Avatar({ name, size = 10 }) { const initials = name.replace(/^(Dr\.|Sr\.)\s*/, "").split(" ").map((n) => n[0]).slice(0, 2).join(""); return <div className={`h-${size} w-${size} rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center font-bold text-xs mv-display shrink-0`}>{initials}</div>; }

function DashboardPage({ go }) {
  const occPct = Math.round((bedData.reduce((s, b) => s + b.occupied, 0) / bedData.reduce((s, b) => s + b.total, 0)) * 100);
  return (
    <div className="space-y-6">
      <PageHeader title={hospital.name} subtitle={`${hospital.type} · ${hospital.admin}`} action={<PrimaryButton icon={Plus} onClick={() => go("doctors")}>Add staff</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BedDouble} label="Bed occupancy" value={`${occPct}%`} sub={`${bedData.reduce((s, b) => s + b.occupied, 0)} / ${bedData.reduce((s, b) => s + b.total, 0)} beds`} tone="blue" />
        <StatCard icon={Stethoscope} label="Doctors on duty" value="34" trend={4} tone="cyan" />
        <StatCard icon={Users} label="Patients admitted" value="275" trend={-2} tone="emerald" />
        <StatCard icon={Wallet} label="Revenue (MTD)" value="₹58L" trend={9} tone="amber" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Revenue trend" subtitle="Last 6 months, ₹ in lakhs" icon={TrendingUp} className="lg:col-span-2">
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={revenueTrend} margin={{ left: -20, right: 10, top: 5 }}><defs><linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} /><stop offset="100%" stopColor="#2563EB" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={25} /><Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} /><Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#revGrad)" /></AreaChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title="Department load" icon={Building2}>
          <div className="space-y-3">{departments.slice(0, 4).map((d) => (<div key={d.name}><div className="flex justify-between text-xs mb-1"><span className="font-medium text-slate-600">{d.name}</span><span className="text-slate-400">{d.occupancy}%</span></div><ProgressBar value={d.occupancy} tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "blue"} /></div>))}</div>
        </SectionCard>
      </div>
      <SectionCard title="Bed availability by ward" icon={BedDouble} action={<button onClick={() => go("beds")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">Manage <ChevronRight size={13} /></button>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {bedData.map((b) => (<div key={b.ward} className="p-3 rounded-xl border border-slate-100"><p className="text-xs font-semibold text-slate-600">{b.ward}</p><p className="text-lg font-bold text-slate-800 mv-display mt-1">{b.occupied}<span className="text-xs text-slate-400 font-normal">/{b.total}</span></p><ProgressBar value={(b.occupied / b.total) * 100} tone={b.occupied / b.total > 0.85 ? "red" : "blue"} /></div>))}
        </div>
      </SectionCard>
    </div>
  );
}

function DepartmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Departments" subtitle="Staffing and patient load per department" action={<PrimaryButton icon={Plus}>Add department</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((d) => (
          <Card key={d.name} className="p-5 mv-fade-up">
            <div className="flex items-center justify-between"><div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Building2 size={18} /></div><Badge tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "emerald"}>{d.occupancy}% load</Badge></div>
            <p className="text-sm font-semibold text-slate-700 mt-3">{d.name}</p>
            <p className="text-xs text-slate-400">{d.doctors} doctors · {d.patients} patients</p>
            <div className="mt-3"><ProgressBar value={d.occupancy} tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "blue"} /></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function PeoplePage({ title, subtitle, rows, columns, extraCols }) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} subtitle={subtitle} action={<PrimaryButton icon={UserPlus}>Add {title.toLowerCase().slice(0, -1)}</PrimaryButton>} />
      <SectionCard title="Directory" icon={Users}>
        <Table columns={columns} rows={rows} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3"><div className="flex items-center gap-2.5"><Avatar name={r.name} size={8} /><span className="font-medium text-slate-700">{r.name}</span></div></td>
            {extraCols.map((c) => <td key={c} className="py-3 px-3 text-slate-500">{r[c]}</td>)}
            <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function BedsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Bed Management" subtitle="Live occupancy across all wards" action={<GhostButton icon={Filter}>Filter by ward</GhostButton>} />
      <SectionCard title="Ward occupancy" icon={BedDouble}>
        <Table columns={["Ward", "Total beds", "Occupied", "Available", "Occupancy"]} rows={bedData} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.ward}</td>
            <td className="py-3 px-3 text-slate-500">{r.total}</td>
            <td className="py-3 px-3 text-slate-500">{r.occupied}</td>
            <td className="py-3 px-3 text-slate-500">{r.total - r.occupied}</td>
            <td className="py-3 px-3 w-40"><ProgressBar value={(r.occupied / r.total) * 100} tone={r.occupied / r.total > 0.85 ? "red" : "blue"} /></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function ICUPage() {
  const icu = bedData.find((b) => b.ward === "ICU");
  return (
    <div className="space-y-6">
      <PageHeader title="ICU" subtitle="Intensive care capacity and critical patients" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Activity} label="ICU beds occupied" value={`${icu.occupied}/${icu.total}`} tone="red" />
        <StatCard icon={HeartPulse} label="Critical patients" value="9" tone="amber" />
        <StatCard icon={AlertTriangle} label="Ventilators in use" value="14 / 20" tone="blue" />
      </div>
      <SectionCard title="ICU occupancy" icon={Activity}><ProgressBar value={(icu.occupied / icu.total) * 100} tone="red" /><p className="text-xs text-slate-400 mt-2">{icu.total - icu.occupied} beds available</p></SectionCard>
    </div>
  );
}

function WardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Ward" subtitle="General, pediatric and maternity ward status" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {bedData.filter((b) => b.ward.includes("Ward")).map((b) => (
          <Card key={b.ward} className="p-5 mv-fade-up"><p className="text-sm font-semibold text-slate-700">{b.ward}</p><p className="text-2xl font-bold text-slate-800 mv-display mt-2">{b.occupied}<span className="text-sm text-slate-400 font-normal">/{b.total}</span></p><ProgressBar value={(b.occupied / b.total) * 100} tone="blue" /></Card>
        ))}
      </div>
    </div>
  );
}

function OTPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Operation Theatre" subtitle="Today's surgery schedule across all OTs" action={<PrimaryButton icon={Plus}>Schedule surgery</PrimaryButton>} />
      <SectionCard title="OT schedule" icon={Syringe}>
        <Table columns={["OT", "Surgery", "Surgeon", "Time", "Status"]} rows={otSchedule} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.room}</td><td className="py-3 px-3 text-slate-500">{r.surgery}</td><td className="py-3 px-3 text-slate-500">{r.surgeon}</td><td className="py-3 px-3 text-slate-500">{r.time}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function BillingPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Billing" subtitle="Invoices and insurance claims" action={<PrimaryButton icon={Plus}>New invoice</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-2">
        <StatCard icon={Wallet} label="Collected (MTD)" value="₹58L" tone="emerald" />
        <StatCard icon={AlertTriangle} label="Pending dues" value="₹6.2L" tone="amber" />
        <StatCard icon={FileBarChart} label="Open invoices" value="42" tone="blue" />
      </div>
      <SectionCard title="Recent invoices" icon={Wallet}>
        <Table columns={["Patient", "Invoice", "Amount", "Status", ""]} rows={billing} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.patient}</td><td className="py-3 px-3 text-slate-500">{r.invoice}</td><td className="py-3 px-3 text-slate-500">{r.amount}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td><td className="py-3 px-3 text-right"><button className="text-blue-600"><Eye size={15} /></button></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function InventoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" subtitle="Medical supplies and stock levels" action={<PrimaryButton icon={Plus}>Add item</PrimaryButton>} />
      <SectionCard title="Stock overview" icon={Boxes}>
        <Table columns={["Item", "Stock", "Reorder level", "Status"]} rows={inventory} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.item}</td><td className="py-3 px-3 text-slate-500">{r.stock}</td><td className="py-3 px-3 text-slate-500">{r.reorder}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Downloadable operational reports" action={<GhostButton icon={Filter}>Filter by date</GhostButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {["Monthly Revenue Report", "Bed Occupancy Report", "Staff Attendance Report", "Patient Admission Report"].map((r) => (
          <Card key={r} className="p-5 flex items-center justify-between mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><FileBarChart size={18} /></div><p className="text-sm font-semibold text-slate-700">{r}</p></div><button className="text-blue-600"><Download size={16} /></button></Card>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPage() {
  const bedPie = bedData.map((b) => ({ name: b.ward, value: b.occupied }));
  const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B", "#8B5CF6"];
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Hospital-wide performance metrics" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Revenue trend" icon={TrendingUp} className="lg:col-span-2">
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={revenueTrend} margin={{ left: -20, top: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={25} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Bar dataKey="revenue" fill="#2563EB" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title="Bed distribution" icon={BedDouble}>
          <div className="h-48"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={bedPie} dataKey="value" innerRadius={40} outerRadius={65} paddingAngle={2} stroke="none">{bedPie.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer></div>
        </SectionCard>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [toggles, setToggles] = useState({ autoAssign: true, alerts: true });
  const flip = (k) => setToggles((t) => ({ ...t, [k]: !t[k] }));
  const Toggle = ({ k, label, detail }) => (<div className="flex items-center justify-between py-3"><div><p className="text-sm font-medium text-slate-700">{label}</p>{detail && <p className="text-xs text-slate-400 mt-0.5">{detail}</p>}</div><button onClick={() => flip(k)} className={`h-6 w-11 rounded-full transition-colors relative shrink-0 ${toggles[k] ? "bg-blue-600" : "bg-slate-200"}`}><span className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-transform ${toggles[k] ? "translate-x-5" : "translate-x-0.5"}`} /></button></div>);
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Hospital configuration and preferences" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Hospital profile" icon={Building2}><div className="space-y-2 text-sm text-slate-600"><p><span className="text-slate-400">Name:</span> {hospital.name}</p><p><span className="text-slate-400">ID:</span> {hospital.id}</p><p><span className="text-slate-400">Type:</span> {hospital.type}</p></div><GhostButton icon={Edit} className="w-full justify-center mt-4">Edit details</GhostButton></SectionCard>
        <SectionCard title="Operational preferences" icon={Settings}><div className="divide-y divide-slate-50"><Toggle k="autoAssign" label="Auto-assign beds" detail="Automatically assign available beds on admission" /><Toggle k="alerts" label="Capacity alerts" detail="Notify admins when occupancy exceeds 90%" /></div></SectionCard>
      </div>
    </div>
  );
}

const PAGES = {
  dashboard: DashboardPage, departments: DepartmentsPage,
  doctors: () => <PeoplePage title="Doctors" subtitle="All doctors across departments" rows={doctorsList} columns={["Name", "Department", "Patients", "Status"]} extraCols={["dept", "patients"]} />,
  nurses: () => <PeoplePage title="Nurses" subtitle="Nursing staff by ward and shift" rows={nursesList} columns={["Name", "Ward", "Shift", "Status"]} extraCols={["ward", "shift"]} />,
  staff: () => <PeoplePage title="Staff" subtitle="Support and administrative staff" rows={staffList} columns={["Name", "Role", "Department", "Status"]} extraCols={["role", "dept"]} />,
  beds: BedsPage, icu: ICUPage, ward: WardPage, ot: OTPage,
  billing: BillingPage, inventory: InventoryPage, reports: ReportsPage, analytics: AnalyticsPage, settings: SettingsPage,
};

function Logo({ collapsed }) {
  return (
    <div className="flex items-center gap-2.5 px-1">
      <svg width="30" height="30" viewBox="0 0 30 30" className="shrink-0"><circle cx="15" cy="15" r="15" fill="#2563EB" /><path className="mv-pulse-path" d="M4 15 L10 15 L12.5 8 L16 22 L18.5 15 L26 15" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {!collapsed && <span className="mv-display font-extrabold text-white text-[15px] tracking-tight">MediVerse <span className="text-cyan-400">AI</span></span>}
    </div>
  );
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen bg-slate-900 z-50 flex flex-col transition-all duration-300 ${collapsed ? "w-20" : "w-72"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0"><Logo collapsed={collapsed} /><button className="lg:hidden text-white/60" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-6">
          {NAV.map((group) => (
            <div key={group.group}>
              {!collapsed && <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold px-3 mb-2">{group.group}</p>}
              <div className="space-y-1">{group.items.map((item) => { const isActive = active === item.id; return (<button key={item.id} onClick={() => { go(item.id); setMobileOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors relative ${isActive ? "bg-white/10 text-white font-semibold" : "text-white/60 hover:bg-white/5 hover:text-white/90"}`}>{isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 bg-cyan-400 rounded-r-full" />}<item.icon size={17} className="shrink-0" />{!collapsed && <span className="truncate">{item.label}</span>}</button>); })}</div>
            </div>
          ))}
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
      <div className="flex items-center gap-3 min-w-0">
        <button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
        <div className="hidden sm:block min-w-0"><p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> Hospital Admin <ChevronRight size={11} /> {meta?.group}</p><p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p></div>
      </div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-slate-400" /><input placeholder="Search doctors, patients, invoices…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button className="relative h-9 w-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-50"><Bell size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">5</span></button>
        <div className="relative">
          <button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50"><div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center text-xs font-bold mv-display">SR</div><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up"><p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">admin@apollobandra.in</p><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><User size={14} /> Profile</button><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><Settings size={14} /> Settings</button><button className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Sign out</button></div>)}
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
