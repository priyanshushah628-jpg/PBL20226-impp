import React, { useState } from "react";
import {
  LayoutDashboard, Building2, Users, UserPlus, BedDouble, Activity, Syringe, Wallet,
  Boxes, FileBarChart, BarChart3, Settings, Search, Bell, ChevronDown, ChevronRight,
  ChevronLeft, Menu, X, Plus, Download, TrendingUp, TrendingDown, AlertTriangle,
  Stethoscope, User, LogOut, Home, Filter, Eye, Edit, Sparkles, HeartPulse, Cross, CalendarDays, ListOrdered, Droplet, ArrowLeft, ArrowRight, AlertCircle, Ambulance
} from "lucide-react";
import MediVerseFooter from "./mediverse-footer.jsx";
import { BACKEND_URL } from "./apiConfig";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif; }
`;

export const BED_TYPES = ['General Ward', 'ICU', 'Emergency', 'Private Room', 'Pediatric Ward', 'Maternity Ward'];

export function getBedRecords() {
  try {
    const s = getHospitalSession();
    const email = s?.email || "chittorgarhjts@gmail.com";
    const raw = localStorage.getItem(`mediverse_bed_records_${email}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch(e) {}
  
  return [
    { id: 'BED-ICU-01', ward: 'ICU', room: 'ICU Wing A', type: 'ICU', status: 'OCCUPIED', patient: 'Vikram Mehta' },
    { id: 'BED-ICU-02', ward: 'ICU', room: 'ICU Wing A', type: 'ICU', status: 'AVAILABLE', patient: null },
    { id: 'BED-ICU-03', ward: 'ICU', room: 'ICU Wing B', type: 'ICU', status: 'CLEANING', patient: null },
    { id: 'BED-EMG-01', ward: 'Emergency', room: 'Trauma Bay 1', type: 'Emergency', status: 'OCCUPIED', patient: 'Amitabh Sen' },
    { id: 'BED-EMG-02', ward: 'Emergency', room: 'Trauma Bay 2', type: 'Emergency', status: 'AVAILABLE', patient: null },
    { id: 'BED-GW-101', ward: 'General Ward', room: 'Ward 3A', type: 'General', status: 'OCCUPIED', patient: 'Ramesh Pawar' },
    { id: 'BED-GW-102', ward: 'General Ward', room: 'Ward 3A', type: 'General', status: 'AVAILABLE', patient: null },
    { id: 'BED-GW-103', ward: 'General Ward', room: 'Ward 3B', type: 'General', status: 'RESERVED', patient: null },
    { id: 'BED-GW-104', ward: 'General Ward', room: 'Ward 3B', type: 'General', status: 'AVAILABLE', patient: null },
    { id: 'BED-PVT-201', ward: 'Private Room', room: 'Deluxe Suite 201', type: 'Private Room', status: 'OCCUPIED', patient: 'Sunita Jain' },
    { id: 'BED-PVT-202', ward: 'Private Room', room: 'Deluxe Suite 202', type: 'Private Room', status: 'AVAILABLE', patient: null },
    { id: 'BED-PED-301', ward: 'Pediatric Ward', room: 'Pediatric Bay 1', type: 'Pediatric', status: 'AVAILABLE', patient: null }
  ];
}

async function apiCall(endpoint, payload = null) {
  const url = `${BACKEND_URL}/api` + endpoint;
  const options = {
    method: payload ? "POST" : "GET",
    headers: { "Content-Type": "application/json" }
  };
  if (payload) options.body = JSON.stringify(payload);
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.error || "API Error");
  return data;
}

function getHospitalSession() {
  try {
    const s = JSON.parse(localStorage.getItem("mediverse_session"));
    if (s && typeof s === "object") {
      const emailLower = (s.email || "").toLowerCase().trim();
      if (emailLower === "chittorgarhjts@gmail.com") {
        const fixed = {
          ...s,
          email: "chittorgarhjts@gmail.com",
          role: "hospital",
          name: s.name || s.hospitalName || "Surana Hospital",
          hospitalName: s.hospitalName || s.name || "Surana Hospital",
          hospitalId: s.hospitalId || "HOSP-3",
          admin: s.admin || "Surana (Admin)",
          type: s.type || "Multi-specialty · 320 beds"
        };
        localStorage.setItem("mediverse_session", JSON.stringify(fixed));
        return fixed;
      }
      if (s.role === "hospital" || s.hospitalName) {
        return {
          ...s,
          email: s.email || "chittorgarhjts@gmail.com",
          name: s.hospitalName || s.name || "Surana Hospital",
          hospitalName: s.hospitalName || s.name || "Surana Hospital",
          hospitalId: s.hospitalId || "HOSP-3",
          admin: s.admin || s.name || "Surana (Admin)",
          type: s.type || "Multi-specialty · 320 beds",
          role: "hospital"
        };
      }
    }
  } catch (e) {}
  return {
    email: "chittorgarhjts@gmail.com",
    name: "Surana Hospital",
    hospitalName: "Surana Hospital",
    hospitalId: "HOSP-3",
    admin: "Surana (Admin)",
    type: "Multi-specialty · 320 beds",
    role: "hospital"
  };
}

const session = getHospitalSession();
const hospital = {
  name: String(session?.hospitalName || session?.name || "Surana Hospital"),
  id: String(session?.hospitalId || "HOSP-3"),
  type: String(session?.type || "Multi-specialty · 320 beds"),
  admin: String(session?.admin || session?.name || "Surana (Admin)"),
  email: String(session?.email || "chittorgarhjts@gmail.com")
};

const departments = [
  { name: "Cardiology", doctors: 8, patients: 45, occupancy: 82 },
  { name: "Neurology", doctors: 6, patients: 32, occupancy: 70 },
  { name: "Pediatrics", doctors: 5, patients: 28, occupancy: 55 },
  { name: "Orthopedics", doctors: 7, patients: 39, occupancy: 78 },
  { name: "Emergency Care", doctors: 10, patients: 62, occupancy: 90 },
];

const revenueTrend = [
  { month: "Jan", revenue: 42 },
  { month: "Feb", revenue: 48 },
  { month: "Mar", revenue: 51 },
  { month: "Apr", revenue: 49 },
  { month: "May", revenue: 55 },
  { month: "Jun", revenue: 58 },
];

const doctorsList = [
  { id: "DOC-101", name: "Dr. Rohan Mehta", dept: "Cardiology", role: "Chief Cardiologist", status: "On duty", patients: 14, attendance: "Present", email: "rohan.mehta@apollobandra.in", phone: "+91 98200 12345" },
  { id: "DOC-102", name: "Dr. Kavita Iyer", dept: "Dermatology", role: "Senior Consultant", status: "On duty", patients: 9, attendance: "Present", email: "kavita.iyer@apollobandra.in", phone: "+91 98200 23456" },
  { id: "DOC-103", name: "Dr. Aditya Rao", dept: "Neurology", role: "Head of Neuro", status: "On duty", patients: 11, attendance: "Present", email: "aditya.rao@apollobandra.in", phone: "+91 98200 34567" },
  { id: "DOC-104", name: "Dr. Rajesh Sharma", dept: "General Medicine", role: "Attending Physician", status: "Off duty", patients: 0, attendance: "Leave", email: "rajesh.sharma@apollobandra.in", phone: "+91 98200 45678" }
];

const nursesList = [
  { id: "NUR-201", name: "Sister Deepa Menon", dept: "ICU", role: "Head ICU Nurse", status: "On duty", patients: 6, attendance: "Present", email: "deepa.menon@apollobandra.in", phone: "+91 98111 22334" },
  { id: "NUR-202", name: "Pooja Jadhav", dept: "Emergency", role: "Senior Triage Nurse", status: "On duty", patients: 8, attendance: "Present", email: "pooja.jadhav@apollobandra.in", phone: "+91 98111 33445" },
  { id: "NUR-203", name: "Ancy Thomas", dept: "General Ward", role: "Staff Nurse", status: "Off duty", patients: 0, attendance: "Leave", email: "ancy.thomas@apollobandra.in", phone: "+91 98111 44556" }
];

const staffList = [
  { id: "STF-301", name: "Suresh Patil", dept: "Radiology", role: "CT/MRI Technician", status: "On duty", patients: 12, attendance: "Present", email: "suresh.patil@apollobandra.in", phone: "+91 98333 11223" },
  { id: "STF-302", name: "Ganesh Shinde", dept: "Pathology Lab", role: "Senior Lab Biochemist", status: "On duty", patients: 24, attendance: "Present", email: "ganesh.shinde@apollobandra.in", phone: "+91 98333 22334" },
  { id: "STF-303", name: "Ramesh More", dept: "Facility", role: "Biomedical Engineer", status: "On duty", patients: 0, attendance: "Present", email: "ramesh.more@apollobandra.in", phone: "+91 98333 33445" }
];

const otSchedule = [
  { room: "OT 1 (Cardiac)", surgery: "Coronary Angioplasty", surgeon: "Dr. Rohan Mehta", time: "09:30 AM", status: "Scheduled" },
  { room: "OT 2 (Neuro)", surgery: "Craniotomy Hematoma", surgeon: "Dr. Aditya Rao", time: "11:00 AM", status: "In progress" },
  { room: "OT 3 (General)", surgery: "Laparoscopic Appendectomy", surgeon: "Dr. Rajesh Sharma", time: "02:00 PM", status: "Scheduled" }
];

const billing = [
  { patient: "Rajesh Khanna", invoice: "INV-9821", amount: "₹45,000", status: "Paid" },
  { patient: "Sunita Deshmukh", invoice: "INV-9822", amount: "₹18,500", status: "Insurance claim" },
  { patient: "Anand Verma", invoice: "INV-9823", amount: "₹8,200", status: "Paid" },
  { patient: "Meera Nair", invoice: "INV-9824", amount: "₹62,000", status: "Pending" }
];

const bedData = []; // fallback

const NAV = [
  { group: "Overview", items: [{ id: "dashboard", label: "Hospital Overview", icon: LayoutDashboard }, { id: "departments", label: "Departments", icon: Building2 }] },
  { group: "People", items: [{ id: "doctors", label: "Doctors", icon: Stethoscope }, { id: "nurses", label: "Nurses", icon: HeartPulse }, { id: "staff", label: "Staff", icon: Users }, { id: "schedules", label: "Doctor Schedules", icon: CalendarDays }] },
  { group: "Capacity", items: [{ id: "beds", label: "Bed Management", icon: BedDouble }, { id: "icu", label: "ICU", icon: Activity }, { id: "ward", label: "Ward", icon: Cross }, { id: "ot", label: "Operation Theatre", icon: Syringe }] },
  { group: "Operations", items: [{ id: "billing", label: "Billing", icon: Wallet }, { id: "inventory", label: "Inventory", icon: Boxes }, { id: "blood", label: "Blood Bank", icon: Droplet }, { id: "reports", label: "Reports", icon: FileBarChart }, { id: "analytics", label: "Analytics", icon: BarChart3 }, { id: "settings", label: "Settings", icon: Settings }] },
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
function Avatar({ name, size = 10 }) {
  const safeName = String(name || "Surana Admin").trim();
  const initials = safeName
    .replace(/^(Dr\.|Sr\.)\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0] || "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className={`h-${size} w-${size} rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center font-bold text-xs mv-display shrink-0`}>
      {initials || "MV"}
    </div>
  );
}


function DashboardPage({ go, bedRecords, departments }) {
  const safeBeds = Array.isArray(bedRecords) ? bedRecords : [];
  const total = safeBeds.length;
  const occupied = safeBeds.filter(b => b && (b.status === 'OCCUPIED' || b.status === 'RESERVED')).length;
  const occPct = total ? Math.round((occupied / total) * 100) : 0;
  
  const getAggregatedData = () => {
    const wards = [...new Set(safeBeds.map(b => b?.ward).filter(Boolean))];
    return wards.map(w => {
      const wardBeds = safeBeds.filter(b => b?.ward === w);
      return {
        ward: w,
        total: wardBeds.length,
        occupied: wardBeds.filter(b => b && (b.status === 'OCCUPIED' || b.status === 'RESERVED')).length,
      };
    });
  };
  const dynamicBedData = getAggregatedData();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="relative overflow-hidden bg-white rounded-3xl p-8 border border-slate-200/60 shadow-xl shadow-slate-200/40">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 opacity-70 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold tracking-wide uppercase mb-4 border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> System Status: Online
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{String(hospital?.admin || "Surana Admin").split(' ')[0]}</span>
            </h2>
            <p className="text-slate-500 mt-2 text-sm font-medium max-w-lg">Your hospital command center. Review bed occupancy, staff duty roster, and revenue trends below.</p>
          </div>
          <div className="flex gap-3">
            <PrimaryButton icon={Plus} onClick={() => go("doctors")}>Add Staff</PrimaryButton>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all"><BedDouble size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bed Occupancy</p>
              </div>
              <p className="text-2xl font-black text-slate-800">{occPct}% <span className="text-sm font-semibold text-slate-400 ml-1">{dynamicBedData.reduce((s, b) => s + b.occupied, 0)} / {dynamicBedData.reduce((s, b) => s + b.total, 0)}</span></p>
            </div>
          </div>
          
          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-cyan-50 text-cyan-600 rounded-xl group-hover:scale-110 group-hover:bg-cyan-600 group-hover:text-white transition-all"><Stethoscope size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Doctors on Duty</p>
              </div>
              <p className="text-2xl font-black text-slate-800">34 <span className="text-sm font-semibold text-emerald-500 ml-1">+4%</span></p>
            </div>
          </div>
          
          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all"><Users size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Patients Admitted</p>
              </div>
              <p className="text-2xl font-black text-slate-800">275 <span className="text-sm font-semibold text-red-500 ml-1">-2%</span></p>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition-all"><Wallet size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Revenue (MTD)</p>
              </div>
              <p className="text-2xl font-black text-slate-800">₹58L <span className="text-sm font-semibold text-emerald-500 ml-1">+9%</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6 border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2"><TrendingUp className="text-blue-500" size={20}/> Revenue Trend</h3>
            <span className="text-xs font-bold bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg border border-slate-200">Last 6 Months</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueTrend} margin={{ left: -20, right: 10, top: 5 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={3} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2"><Building2 className="text-emerald-500" size={20}/> Department Load</h3>
          </div>
          <div className="space-y-4">
            {(departments || []).slice(0, 5).map((d) => (
              <div key={d.name}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700">{d.name}</span>
                  <span className="text-slate-500 font-medium">{d.occupancy}%</span>
                </div>
                <ProgressBar value={d.occupancy} tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "blue"} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <SectionCard title="Bed availability by ward" icon={BedDouble} action={<button onClick={() => go("beds")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">Manage <ChevronRight size={13} /></button>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {dynamicBedData.map((b) => (
            <div key={b.ward} className="p-4 rounded-2xl border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-colors bg-white shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{b.ward}</p>
              <p className="text-2xl font-black text-slate-800 mv-display mt-2 mb-3">{b.occupied}<span className="text-xs text-slate-400 font-semibold">/{b.total}</span></p>
              <ProgressBar value={(b.occupied / b.total) * 100} tone={b.occupied / b.total > 0.85 ? "red" : "blue"} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function DepartmentsPage({ departments, refreshData }) {
  const [modalOpen, setModalOpen] = React.useState(false);
  return (
    <div className="space-y-6">
      <AddDepartmentModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={refreshData} />
      <PageHeader title="Departments" subtitle="Staffing and patient load per department" action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>Add department</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(departments || []).map((d) => (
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

function EnhancedPeoplePage({ type, rows: initialRows }) {
  const [activeTab, setActiveTab] = React.useState("directory");
  const [rows, setRows] = React.useState(initialRows);
  const [loading, setLoading] = React.useState(type === "Doctors");

  React.useEffect(() => {
    if (type === "Doctors") {
      apiCall('/admin/doctors').then(data => {
        if (Array.isArray(data)) {
          setRows(data.map(d => ({
            name: String(d.name || "Doctor"),
            dept: d.specialty || "General",
            status: "On duty",
            patients: 0,
            id: d.doctorId || "DR-MV-100",
            joiningDate: (d.createdAt && !isNaN(new Date(d.createdAt).getTime())) 
              ? new Date(d.createdAt).toISOString().split('T')[0] 
              : new Date().toISOString().split('T')[0],
            attendance: "Present",
            email: d.email || "",
            phone: d.phone || ""
          })));
        }
        setLoading(false);
      }).catch(err => {
        console.error("Failed to load doctors", err);
        setLoading(false);
      });
    }
  }, [type]);

  const [formData, setFormData] = React.useState({
    name: "", id: "", role: "", dept: "", joiningDate: "", baseSalary: "", email: "", phone: "", age: "", gender: "Male", address: "", password: ""
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.name) return;
    
    if (type === "Doctors") {
      try {
        const result = await apiCall('/admin/doctors', {
          name: formData.name,
          specialty: formData.dept || "General Medicine",
          age: formData.age || 35,
          gender: formData.gender || "Male",
          phone: formData.phone || "",
          address: formData.address || "",
          email: formData.email,
          password: formData.password || "Doctor@1234",
          department: formData.dept || "General Medicine",
          joiningDate: formData.joiningDate || new Date().toISOString().split('T')[0],
          baseSalary: formData.baseSalary || 120000
        });
        
        const docId = result?.doctorId || `DR-MV-${Math.floor(1000 + Math.random() * 9000)}`;

        // Also save to registered accounts for offline instant login recognition
        try {
          const regKey = "mediverse_registered_accounts";
          const raw = localStorage.getItem(regKey);
          const regList = raw ? JSON.parse(raw) : [];
          // Remove existing entry with same email if any
          const filtered = regList.filter(a => a.email?.toLowerCase() !== formData.email.toLowerCase());
          filtered.push({
            role: "doctor",
            name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
            doctorId: docId,
            specialty: formData.dept || "General Medicine",
            age: formData.age,
            gender: formData.gender,
            address: formData.address
          });
          localStorage.setItem(regKey, JSON.stringify(filtered));
        } catch(e) {}

        const newRow = {
          name: formData.name,
          dept: formData.dept || "General Medicine",
          status: "On duty",
          patients: 0,
          id: docId,
          age: formData.age,
          gender: formData.gender,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          joiningDate: formData.joiningDate || new Date().toISOString().split('T')[0],
          attendance: "Present",
          baseSalary: formData.baseSalary || "120000"
        };
        setRows([newRow, ...rows]);
        setActiveTab("directory");
        alert("Hospital Doctor added successfully! Login Email: " + formData.email);
      } catch (err) {
        alert("Failed to add doctor: " + err.message);
      }
    } else {
      const newRow = {
        name: formData.name,
        dept: formData.dept || formData.role || "General",
        status: "On duty",
        patients: type === "Doctors" ? 0 : undefined,
        ward: type === "Nurses" ? formData.dept : undefined,
        shift: type === "Nurses" ? "Day" : undefined,
        role: type === "Staff" ? formData.role : undefined,
        id: formData.id || `MV-${type.slice(0,2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
        joiningDate: formData.joiningDate || new Date().toISOString().split('T')[0],
        baseSalary: formData.baseSalary || 50000,
        attendance: "Present"
      };
      setRows([newRow, ...rows]);
      setActiveTab("directory");
    }
    setFormData({name: "", id: "", role: "", dept: "", joiningDate: "", baseSalary: "", email: "", phone: "", age: "", gender: "Male", address: "", password: ""});
  };

  if (loading) return <div className="p-8 text-center text-slate-500 animate-pulse">Loading {type}...</div>;

  const updateAttendance = (index, status) => {
    const newRows = [...rows];
    newRows[index] = { ...newRows[index], attendance: status };
    setRows(newRows);
  };

  const updateSalaryStatus = (index, status) => {
    const newRows = [...rows];
    newRows[index] = { ...newRows[index], salaryStatus: status };
    setRows(newRows);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader title={type} subtitle={`Manage ${type.toLowerCase()} directory, attendance, and payroll`} />
      
      <div className="flex gap-2 overflow-x-auto pb-2 mv-scroll border-b border-slate-200">
        {["directory", "attendance", "salary", "add"].map((tab) => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? "border-amber-600 text-amber-700 bg-amber-50/50" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"}`}
          >
            {tab === "add" ? `+ Add ${type.slice(0, -1)}` : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === "directory" && (
        <SectionCard title="Directory" icon={Users}>
          <Table columns={type === "Doctors" ? ["Doctor Details", "Specialization", "Contact & Credentials", "Age / Gender", "Status"] : ["Name", "Role / Ward", "Status"]} rows={rows} renderRow={(r, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="py-3 px-3">
                <div className="flex items-center gap-3">
                  <Avatar name={r.name} size={10} />
                  <div>
                    <span className="font-semibold text-slate-800 block">{r.name}</span>
                    <span className="text-[11px] text-slate-400 font-mono">ID: {r.id || `DR-MV-${1000+i}`}</span>
                  </div>
                </div>
              </td>
              <td className="py-3 px-3 text-slate-700 font-medium">{r.dept || r.role || r.ward}</td>
              {type === "Doctors" ? (
                <>
                  <td className="py-3 px-3 text-xs text-slate-600">
                    <div>{r.email || "No email"}</div>
                    <div className="text-slate-400 text-[11px]">{r.phone || "No phone"}</div>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">
                    {r.age ? `${r.age} yrs` : "—"} / {r.gender || "—"}
                  </td>
                </>
              ) : null}
              <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            </tr>
          )} />
        </SectionCard>
      )}

      {activeTab === "attendance" && (
        <SectionCard title="Today's Attendance" icon={CalendarDays}>
          <Table columns={["Name", "Attendance Status", "Action"]} rows={rows} renderRow={(r, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="py-3 px-3 font-medium text-slate-700">{r.name}</td>
              <td className="py-3 px-3">
                <Badge tone={r.attendance === "Absent" ? "red" : r.attendance === "Present" ? "emerald" : r.attendance === "Leave" ? "amber" : "blue"}>
                  {r.attendance || "Present"}
                </Badge>
              </td>
              <td className="py-3 px-3">
                <select 
                  className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-600 focus:outline-none focus:border-amber-500"
                  value={r.attendance || "Present"}
                  onChange={(e) => updateAttendance(i, e.target.value)}
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Leave">Leave</option>
                  <option value="Late">Late</option>
                  <option value="Week Off">Week Off</option>
                  <option value="Holiday">Holiday</option>
                </select>
              </td>
            </tr>
          )} />
        </SectionCard>
      )}

      {activeTab === "salary" && (
        <SectionCard title="Payroll & Salary Management" icon={Wallet}>
          <Table columns={["Name", "Base Salary", "Status", "Action"]} rows={rows} renderRow={(r, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="py-3 px-3 font-medium text-slate-700">{r.name}</td>
              <td className="py-3 px-3 text-slate-600 font-medium">₹{r.baseSalary || "85,000"}</td>
              <td className="py-3 px-3">
                <Badge tone={r.salaryStatus === "Paid" ? "emerald" : "amber"}>
                  {r.salaryStatus || "Pending"}
                </Badge>
              </td>
              <td className="py-3 px-3">
                {r.salaryStatus !== "Paid" && (
                  <button 
                    onClick={() => updateSalaryStatus(i, "Paid")}
                    className="text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md"
                  >
                    Process Pay
                  </button>
                )}
              </td>
            </tr>
          )} />
        </SectionCard>
      )}

      {activeTab === "add" && (
        <Card className="p-6 sm:p-8 max-w-2xl mx-auto mv-fade-up border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <UserPlus className="text-amber-600" size={20} /> Add New {type.slice(0, -1)}
          </h3>
          <form onSubmit={handleAdd} className="space-y-4">
            {type === "Doctors" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Doctor Full Name *</label>
                  <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white" placeholder="Dr. Rohan Mehta" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Specialization *</label>
                  <input required value={formData.dept} onChange={e=>setFormData({...formData, dept: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white" placeholder="Cardiology / General Medicine" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Age *</label>
                  <input type="number" min="22" max="99" required value={formData.age} onChange={e=>setFormData({...formData, age: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white" placeholder="38" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Gender *</label>
                  <select value={formData.gender} onChange={e=>setFormData({...formData, gender: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Mobile Number *</label>
                  <input type="tel" required value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white" placeholder="9876543210" />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Clinic / Residential Address *</label>
                  <input required value={formData.address} onChange={e=>setFormData({...formData, address: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white" placeholder="Room 304, OPD Wing B, Hospital Campus" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Doctor Login Email *</label>
                  <input type="email" required value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-amber-50/30" placeholder="doctor.rohan@hospital.com" />
                  <p className="text-[11px] text-slate-500">Used by doctor to log into Hospital Doctor portal</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Doctor Login Password *</label>
                  <input type="password" required value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-amber-50/30" placeholder="Set doctor password" />
                  <p className="text-[11px] text-slate-500">Hospital-provisioned password for this doctor</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Joining Date</label>
                  <input type="date" value={formData.joiningDate} onChange={e=>setFormData({...formData, joiningDate: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Base Salary (₹)</label>
                  <input type="number" value={formData.baseSalary} onChange={e=>setFormData({...formData, baseSalary: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-white" placeholder="150000" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Full Name</label>
                  <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-100 focus:border-amber-500 bg-slate-50/50" placeholder="e.g. Nurse Sunita" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">User ID</label>
                  <input required value={formData.id} onChange={e=>setFormData({...formData, id: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-100 focus:border-amber-500 bg-slate-50/50" placeholder={`e.g. MV-${type.slice(0,2).toUpperCase()}-1042`} />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Role / Department</label>
                  <input required value={formData.dept} onChange={e=>setFormData({...formData, dept: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-100 focus:border-amber-500 bg-slate-50/50" placeholder="e.g. ICU Nurse" />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Joining Date</label>
                  <input type="date" required value={formData.joiningDate} onChange={e=>setFormData({...formData, joiningDate: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-100 focus:border-amber-500 bg-slate-50/50" />
                </div>
                
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Base Salary (₹)</label>
                  <input type="number" required value={formData.baseSalary} onChange={e=>setFormData({...formData, baseSalary: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-100 focus:border-amber-500 bg-slate-50/50" placeholder="e.g. 45000" />
                </div>
              </div>
            )}
            
            <div className="pt-4 flex justify-end border-t border-slate-100 mt-6">
              <PrimaryButton type="submit" icon={Plus}>Add {type.slice(0, -1)}</PrimaryButton>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}


function BedsPage({ bedRecords, setBedRecords, go }) {
  const [activeTab, setActiveTab] = React.useState('overview');
  const [filterWard, setFilterWard] = React.useState('All');
  const toast = useToast();
  
  const getAggregatedData = () => {
    const wards = [...new Set(bedRecords.map(b => b.ward))];
    return wards.map(w => {
      const wardBeds = bedRecords.filter(b => b.ward === w);
      return {
        ward: w,
        total: wardBeds.length,
        occupied: wardBeds.filter(b => b.status === 'OCCUPIED').length,
        reserved: wardBeds.filter(b => b.status === 'RESERVED').length,
        available: wardBeds.filter(b => b.status === 'AVAILABLE').length,
        cleaning: wardBeds.filter(b => b.status === 'CLEANING').length,
      };
    });
  };
  
  const aggregatedData = getAggregatedData();
  
  const [form, setForm] = React.useState({ ward: 'General Ward', room: '', type: 'General', patientName: '' });
  
  const handleAddBed = () => {
    const newBed = {
      id: `B-${Date.now().toString().slice(-4)}`,
      ward: form.ward,
      room: form.room || 'Rm X',
      type: form.type,
      status: 'AVAILABLE',
      patient: null
    };
    const updated = [newBed, ...bedRecords];
    setBedRecords(updated);
    localStorage.setItem(`mediverse_bed_records_${session.email}`, JSON.stringify(updated));
  };
  
  const updateBedStatus = (id, newStatus, patient = undefined) => {
    const updated = bedRecords.map(b => {
      if (b.id === id) {
        return { ...b, status: newStatus, patient: patient !== undefined ? patient : b.patient };
      }
      return b;
    });
    setBedRecords(updated);
    localStorage.setItem(`mediverse_bed_records_${session.email}`, JSON.stringify(updated));
  };

  const handleAssign = (id) => {
    const pName = prompt('Enter Patient Name:');
    if (!pName) return;
    const existing = bedRecords.find(b => b.patient === pName && b.status === 'OCCUPIED');
    if (existing) {
      toast('Patient is already assigned to ' + existing.id, 'error');
      return;
    }
    updateBedStatus(id, 'OCCUPIED', pName);
  };
  
  const filteredBeds = filterWard === 'All' ? bedRecords : bedRecords.filter(b => b.ward === filterWard);
  
  return (
    <div className="space-y-6">
      <PageHeader title="Bed Management" subtitle="Comprehensive view and control over bed inventory" action={<div className="flex gap-2"><PrimaryButton onClick={() => setActiveTab(activeTab === 'manage' ? 'overview' : 'manage')} icon={activeTab === 'manage' ? LayoutDashboard : Settings}>{activeTab === 'manage' ? 'Overview' : 'Manage Beds'}</PrimaryButton></div>} />
      
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard icon={BedDouble} label="Total Beds" value={bedRecords.length} tone="blue" />
            <StatCard icon={Activity} label="Available" value={bedRecords.filter(b => b.status === 'AVAILABLE').length} tone="emerald" />
            <StatCard icon={User} label="Occupied" value={bedRecords.filter(b => b.status === 'OCCUPIED').length} tone="red" />
            <StatCard icon={Sparkles} label="Cleaning/Maint" value={bedRecords.filter(b => ['CLEANING', 'MAINTENANCE'].includes(b.status)).length} tone="amber" />
          </div>
          
          <SectionCard title="Live Occupancy by Ward" icon={BedDouble}>
            <Table columns={["Ward", "Total Beds", "Available", "Occupied", "Cleaning", "Occupancy %"]} rows={aggregatedData} renderRow={(r, i) => {
              const occPct = r.total ? ((r.occupied / r.total) * 100) : 0;
              return (
              <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="py-3 px-3 font-medium text-slate-700">{r.ward}</td>
                <td className="py-3 px-3 text-slate-500">{r.total}</td>
                <td className="py-3 px-3 font-bold text-emerald-600">{r.available}</td>
                <td className="py-3 px-3 font-bold text-red-600">{r.occupied}</td>
                <td className="py-3 px-3 text-slate-500">{r.cleaning}</td>
                <td className="py-3 px-3 w-40"><ProgressBar value={occPct} tone={occPct > 85 ? 'red' : occPct > 60 ? 'amber' : 'blue'} /></td>
              </tr>
            )}} />
          </SectionCard>
        </>
      )}

      {activeTab === 'manage' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-5">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">Add New Bed</h3>
              <div className="space-y-3">
                <select value={form.ward} onChange={e => setForm({...form, ward: e.target.value})} className="w-full text-sm p-2 rounded-lg border border-slate-200">
                  {BED_TYPES.map(w => <option key={w} value={w==='General'?'General Ward':w}>{w==='General'?'General Ward':w}</option>)}
                </select>
                <input placeholder="Room (e.g. 101)" value={form.room} onChange={e => setForm({...form, room: e.target.value})} className="w-full text-sm p-2 rounded-lg border border-slate-200" />
                <PrimaryButton onClick={handleAddBed} className="w-full justify-center">Add Bed</PrimaryButton>
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">Filters</h3>
              <select value={filterWard} onChange={e => setFilterWard(e.target.value)} className="w-full text-sm p-2 rounded-lg border border-slate-200">
                <option value="All">All Wards</option>
                {[...new Set(bedRecords.map(b => b.ward))].map(w => <option key={w} value={w}>{w}</option>)}
              </select>
            </Card>
          </div>
          
          <div className="lg:col-span-3">
            <SectionCard title="Bed List" icon={ListOrdered}>
              <Table columns={["ID", "Room", "Ward", "Status", "Patient", "Actions"]} rows={filteredBeds.slice(0, 50)} renderRow={(b, i) => (
                <tr key={b.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-semibold text-slate-700">{b.id}</td>
                  <td className="py-3 px-3 text-slate-600">{b.room}</td>
                  <td className="py-3 px-3 text-slate-600">{b.ward}</td>
                  <td className="py-3 px-3"><Badge tone={{AVAILABLE: 'emerald', OCCUPIED: 'red', RESERVED: 'blue', CLEANING: 'amber', MAINTENANCE: 'slate', UNAVAILABLE: 'slate'}[b.status]}>{b.status}</Badge></td>
                  <td className="py-3 px-3 text-slate-600">{b.patient || '-'}</td>
                  <td className="py-3 px-3">
                    <select value="" onChange={(e) => {
                      const act = e.target.value;
                      if (act === 'Assign') handleAssign(b.id);
                      else if (act === 'Release') updateBedStatus(b.id, 'CLEANING', null);
                      else if (act === 'Mark Clean') updateBedStatus(b.id, 'AVAILABLE', null);
                      else if (act === 'Reserve') updateBedStatus(b.id, 'RESERVED');
                    }} className="text-xs p-1 rounded border border-slate-200 bg-white text-slate-700">
                      <option value="">Action...</option>
                      {b.status === 'AVAILABLE' && <option value="Assign">Assign Patient</option>}
                      {b.status === 'AVAILABLE' && <option value="Reserve">Reserve</option>}
                      {b.status === 'OCCUPIED' && <option value="Release">Release Bed</option>}
                      {b.status === 'CLEANING' && <option value="Mark Clean">Mark Clean</option>}
                    </select>
                  </td>
                </tr>
              )} />
              {filteredBeds.length > 50 && <p className="text-xs text-slate-500 mt-4 text-center">Showing 50 of {filteredBeds.length} records...</p>}
            </SectionCard>
          </div>
        </div>
      )}
    </div>
  );
}

function ICUPage({ bedRecords }) {
  const icuBeds = bedRecords.filter(b => b.ward === 'ICU');
  const occupied = icuBeds.filter(b => b.status === 'OCCUPIED').length;
  const total = icuBeds.length;
  return (
    <div className="space-y-6">
      <PageHeader title="ICU" subtitle="Intensive care capacity and critical patients" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Activity} label="ICU beds occupied" value={`${occupied}/${total}`} tone="red" />
        <StatCard icon={HeartPulse} label="Critical patients" value={occupied} tone="amber" />
        <StatCard icon={AlertTriangle} label="Ventilators in use" value={Math.floor(occupied * 0.7)} tone="blue" />
      </div>
      <SectionCard title="ICU occupancy" icon={Activity}><ProgressBar value={(occupied / total) * 100} tone="red" /><p className="text-xs text-slate-400 mt-2">{total - occupied} beds available</p></SectionCard>
    </div>
  );
}

function WardPage({ bedRecords }) {
  const wards = [...new Set(bedRecords.filter(b => b.ward.includes('Ward')).map(b => b.ward))];
  return (
    <div className="space-y-6">
      <PageHeader title="Ward" subtitle="General, pediatric and maternity ward status" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {wards.map((w) => {
          const wBeds = bedRecords.filter(b => b.ward === w);
          const occ = wBeds.filter(b => b.status === 'OCCUPIED').length;
          const tot = wBeds.length;
          return (
          <Card key={w} className="p-5 mv-fade-up"><p className="text-sm font-semibold text-slate-700">{w}</p><p className="text-2xl font-bold text-slate-800 mv-display mt-2">{occ}<span className="text-sm text-slate-400 font-normal">/{tot}</span></p><ProgressBar value={(occ / tot) * 100} tone="blue" /></Card>
          )
        })}
      </div>
    </div>
  );
}


function OTPage({ otSchedule, refreshData }) {
  const [modalOpen, setModalOpen] = React.useState(false);
  return (
    <div className="space-y-6">
      <SurgeryModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={refreshData} />
      <PageHeader title="Operation Theatre" subtitle="Today's surgery schedule across all OTs" action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>Schedule surgery</PrimaryButton>} />
      <SectionCard title="OT schedule" icon={Syringe}>
        <Table columns={["OT", "Surgery", "Surgeon", "Time", "Status"]} rows={otSchedule || []} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.room}</td><td className="py-3 px-3 text-slate-500">{r.surgery}</td><td className="py-3 px-3 text-slate-500">{r.surgeon}</td><td className="py-3 px-3 text-slate-500">{r.time}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function BillingPage({ billing, refreshData }) {
  const [modalOpen, setModalOpen] = React.useState(false);
  const handleDownloadReceipt = (r) => {
    const htmlContent = `
      <html>
        <head>
          <title>Receipt_${r.invoice}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: 800; color: #2563EB; }
            .row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f8f9fa; }
            .label { color: #64748b; font-weight: 500; }
            .value { font-weight: 600; color: #0f172a; }
            .total { font-size: 20px; font-weight: 800; color: #2563EB; margin-top: 20px; padding-top: 20px; border-top: 2px solid #eee; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">MediVerse Hospital</div>
            <div style="color: #64748b; margin-top: 5px;">Official Payment Receipt</div>
          </div>
          <div class="row"><span class="label">Invoice Number:</span><span class="value">${r.invoice}</span></div>
          <div class="row"><span class="label">Patient Name:</span><span class="value">${r.patient}</span></div>
          <div class="row"><span class="label">Payment Status:</span><span class="value" style="color: #10B981;">${r.status}</span></div>
          <div class="row total"><span class="label">Total Amount Paid:</span><span class="value">${r.amount}</span></div>
          
          <div style="margin-top: 60px; text-align: center; color: #94a3b8; font-size: 14px;">
            Thank you for trusting MediVerse.<br/>Generated automatically by MediVerse Billing System.
          </div>
          <script>
            window.onload = () => { window.print(); }
          </script>
        </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt_${r.invoice}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <NewInvoiceModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={refreshData} />
      <PageHeader title="Billing" subtitle="Invoices and insurance claims" action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>New invoice</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-2">
        <StatCard icon={Wallet} label="Collected (MTD)" value="₹58L" tone="emerald" />
        <StatCard icon={AlertTriangle} label="Pending dues" value="₹6.2L" tone="amber" />
        <StatCard icon={FileBarChart} label="Open invoices" value="42" tone="blue" />
      </div>
      <SectionCard title="Recent invoices" icon={Wallet}>
        <Table columns={["Patient", "Invoice", "Amount", "Status", "Actions"]} rows={billing || []} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.patient}</td>
            <td className="py-3 px-3 text-slate-500">{r.invoice}</td>
            <td className="py-3 px-3 text-slate-500">{r.amount}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            <td className="py-3 px-3 text-right flex justify-end gap-3">
              <button className="text-slate-400 hover:text-blue-600 transition-colors" title="View Details"><Eye size={16} /></button>
              <button 
                className="text-slate-400 hover:text-emerald-600 transition-colors" 
                title="Download Receipt"
                onClick={() => handleDownloadReceipt(r)}
              >
                <Download size={16} />
              </button>
            </td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

const initialUnifiedInventory = [
  { id: "INV-101", item: "Surgical Face Masks N95", category: "PPE", stock: 1200, reorder: 300, status: "In stock" },
  { id: "INV-102", item: "Sterile Latex Gloves (M)", category: "PPE", stock: 850, reorder: 200, status: "In stock" },
  { id: "INV-103", item: "Normal Saline IV 500ml", category: "Hospital Supply", stock: 45, reorder: 100, status: "Low stock" },
  { id: "INV-104", item: "Paracetamol IV Infusion", category: "Pharmacy", stock: 160, reorder: 50, status: "In stock" },
  { id: "INV-105", item: "Rapid Troponin-I Test Kits", category: "Reagents", stock: 25, reorder: 50, status: "Low stock" },
  { id: "INV-106", item: "Endotracheal Tubes 7.5mm", category: "Hospital Supply", stock: 95, reorder: 30, status: "In stock" }
];

const initialTransactions = [
  { id: "TX-901", date: "2026-09-23 10:15", item: "Surgical Face Masks N95", type: "RECEIVED", qty: 500, user: "Dr. Sunita Rao" },
  { id: "TX-902", date: "2026-09-22 14:30", item: "Normal Saline IV 500ml", type: "USED", qty: -20, user: "ICU Ward Staff" },
  { id: "TX-903", date: "2026-09-21 09:00", item: "Rapid Troponin-I Test Kits", type: "USED", qty: -15, user: "Emergency Triage" }
];

function InventoryPage() {
  const [inventoryList, setInventoryList] = useState(initialUnifiedInventory);
  const [txList, setTxList] = useState(initialTransactions);
  const [activeTab, setActiveTab] = useState("stock");
  const [filterCat, setFilterCat] = useState("All");
  
  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newCategory, setNewCategory] = useState("Pharmacy");
  const [newStock, setNewStock] = useState("100");

  const categories = ["All", ...new Set(inventoryList.map(i => i.category))];
  const filtered = filterCat === "All" ? inventoryList : inventoryList.filter(i => i.category === filterCat);

  const submitAddItem = (e) => {
    e.preventDefault();
    if (!newItemName) return;
    const stockQty = parseInt(newStock, 10) || 0;
    
    const newItem = {
      id: `INV-${Math.floor(Math.random() * 900) + 100}`,
      item: newItemName, 
      category: newCategory, 
      stock: stockQty, 
      reorder: 50, 
      status: stockQty <= 50 ? "Low stock" : "In stock"
    };
    
    setInventoryList([newItem, ...inventoryList]);
    setTxList([{ id: `TX-${Math.floor(Math.random() * 900) + 100}`, date: new Date().toLocaleString(), item: newItemName, type: "RECEIVED", qty: stockQty, user: "Admin" }, ...txList]);
    setShowAddModal(false);
    setNewItemName("");
    setNewStock("100");
  };

  return (
    <div className="space-y-6 relative">
      <PageHeader title="Unified Inventory" subtitle="Hospital Supply, Pharmacy, Reagents, and PPE" action={<PrimaryButton icon={Plus} onClick={() => setShowAddModal(true)}>Add item</PrimaryButton>} />
      
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-up">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Add New Inventory Item</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <form onSubmit={submitAddItem} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Item Name</label>
                <input required value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="e.g. Surgical Masks" className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Category</label>
                  <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option>Pharmacy</option>
                    <option>PPE</option>
                    <option>Reagents</option>
                    <option>Hospital Supply</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Initial Stock</label>
                  <input type="number" required value={newStock} onChange={e => setNewStock(e.target.value)} className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="pt-2">
                <PrimaryButton type="submit" className="w-full justify-center py-2.5">Add to Inventory</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-200">
        {["stock", "transactions"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${activeTab === tab ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-transparent text-slate-500"}`}>
            {tab === "stock" ? "Current Stock" : "Transaction Log"}
          </button>
        ))}
      </div>

      {activeTab === "stock" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="text-sm p-2 rounded-lg border border-slate-200 bg-white">
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <SectionCard title="Stock overview" icon={Boxes}>
            <Table columns={["ID", "Item", "Category", "Stock", "Reorder level", "Status"]} rows={filtered} renderRow={(r, i) => (
              <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="py-3 px-3 text-xs text-slate-400">{r.id}</td>
                <td className="py-3 px-3 font-medium text-slate-700">{r.item}</td>
                <td className="py-3 px-3 text-slate-500">{r.category}</td>
                <td className="py-3 px-3 text-slate-500">{r.stock}</td>
                <td className="py-3 px-3 text-slate-500">{r.reorder}</td>
                <td className="py-3 px-3"><Badge tone={r.stock <= r.reorder ? "amber" : "emerald"}>{r.stock <= r.reorder ? "Low stock" : "In stock"}</Badge></td>
              </tr>
            )} />
          </SectionCard>
        </div>
      )}

      {activeTab === "transactions" && (
        <SectionCard title="Recent Transactions" icon={FileBarChart}>
          <Table columns={["TX ID", "Date", "Item", "Type", "Qty", "User"]} rows={txList} renderRow={(r, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="py-3 px-3 text-xs text-slate-400">{r.id}</td>
              <td className="py-3 px-3 text-slate-500">{r.date}</td>
              <td className="py-3 px-3 font-medium text-slate-700">{r.item}</td>
              <td className="py-3 px-3"><Badge tone={{RECEIVED: 'emerald', USED: 'blue', ADJUSTED: 'amber'}[r.type]}>{r.type}</Badge></td>
          <td className="py-3 px-3 font-semibold text-slate-600">{r.qty > 0 ? `+${r.qty}` : r.qty}</td>
              <td className="py-3 px-3 text-slate-500">{r.user}</td>
            </tr>
          )} />
        </SectionCard>
      )}
    </div>
  );
}

function BloodDashboardPage() {
  const [bloodAlerts] = useState([
    { type: "O-", units: 38, capacity: 100, message: "Critical shortage of O-" },
    { type: "AB-", units: 9, capacity: 50, message: "Low stock for AB-" }
  ]);
  const [modalOpen, setModalOpen] = useState(false);
  const toast = useToast();
  return (
    <div className="space-y-6">
      <RequestBloodModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={() => {}} />
      <PageHeader title="Blood Bank Dashboard" subtitle="Quick view of Blood Bank status for Hospital Admins" action={<PrimaryButton icon={Droplet} onClick={() => setModalOpen(true)}>Request Blood</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Droplet} label="Total units available" value="456" tone="red" />
        <StatCard icon={AlertTriangle} label="Critical alerts" value={bloodAlerts.length} tone="amber" />
      </div>
      <SectionCard title="Low Stock Alerts from Blood Bank" icon={AlertTriangle}>
        <div className="space-y-3">
          {bloodAlerts.map(a => (
            <div key={a.type} className="p-4 rounded-xl border border-red-100 bg-red-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold">{a.type}</div>
                <div>
                  <p className="text-sm font-bold text-red-800">{a.message}</p>
                  <p className="text-xs text-red-600 mt-1">{a.units} units remaining (Target: {a.capacity})</p>
                </div>
              </div>
              <PrimaryButton onClick={() => toast("Urgency Broadcast Sent to Network.")}>Broadcast Urgency</PrimaryButton>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function ReportsPage() {
  const toast = useToast();
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Downloadable operational reports" action={<GhostButton icon={Filter} onClick={() => toast("Date Picker Filter Opening...")}>Filter by date</GhostButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {["Monthly Revenue Report", "Bed Occupancy Report", "Staff Attendance Report", "Patient Admission Report"].map((r) => (
          <Card key={r} className="p-5 flex items-center justify-between mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><FileBarChart size={18} /></div><p className="text-sm font-semibold text-slate-700">{r}</p></div><button className="text-blue-600"><Download size={16} /></button></Card>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPage() {
  const bedPie = [
    { name: "General Ward", value: 45 },
    { name: "ICU", value: 12 },
    { name: "Maternity", value: 15 },
    { name: "Pediatrics", value: 8 }
  ];
  const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B", "#8B5CF6"];
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Hospital-wide performance metrics" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Revenue trend" icon={TrendingUp} className="lg:col-span-2">
          <div className="h-56"><ResponsiveContainer width="100%" height={220}><BarChart data={revenueTrend} margin={{ left: -20, top: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={25} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Bar dataKey="revenue" fill="#2563EB" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title="Bed distribution" icon={BedDouble}>
          <div className="h-48"><ResponsiveContainer width="100%" height={190}><PieChart><Pie data={bedPie} dataKey="value" innerRadius={40} outerRadius={65} paddingAngle={2} stroke="none">{bedPie.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer></div>
        </SectionCard>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [toggles, setToggles] = useState({ autoAssign: true, alerts: true });
  const toast = useToast();
  const flip = (k) => setToggles((t) => ({ ...t, [k]: !t[k] }));
  const Toggle = ({ k, label, detail }) => (<div className="flex items-center justify-between py-3"><div><p className="text-sm font-medium text-slate-700">{label}</p>{detail && <p className="text-xs text-slate-400 mt-0.5">{detail}</p>}</div><button onClick={() => flip(k)} className={`h-6 w-11 rounded-full transition-colors relative shrink-0 ${toggles[k] ? "bg-blue-600" : "bg-slate-200"}`}><span className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-transform ${toggles[k] ? "translate-x-5" : "translate-x-0.5"}`} /></button></div>);
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Hospital configuration and preferences" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Hospital profile" icon={Building2}><div className="space-y-2 text-sm text-slate-600"><p><span className="text-slate-400">Name:</span> {hospital.name}</p><p><span className="text-slate-400">ID:</span> {hospital.id}</p><p><span className="text-slate-400">Type:</span> {hospital.type}</p></div><GhostButton icon={Edit} className="w-full justify-center mt-4" onClick={() => toast("Profile Editor Opening...")}>Edit details</GhostButton></SectionCard>
        <SectionCard title="Operational preferences" icon={Settings}><div className="divide-y divide-slate-50"><Toggle k="autoAssign" label="Auto-assign beds" detail="Automatically assign available beds on admission" /><Toggle k="alerts" label="Capacity alerts" detail="Notify admins when occupancy exceeds 90%" /></div></SectionCard>
      </div>
    </div>
  );
}

function DoctorSchedulesPage() {
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    async function loadDoctors() {
      try {
        const data = await apiCall('/admin/doctors');
        // Map the backend user objects into the table format
        setSchedules(data.map(d => ({
          id: d.id,
          doctorId: d.doctorId,
          name: d.name,
          specialty: d.specialty || 'General',
          slots: 'View Calendar',
          available: 'N/A',
          booked: 'N/A',
          status: 'Active'
        })));
      } catch(err) {
        console.error('Failed to load doctors:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDoctors();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 animate-pulse">Loading real doctors...</div>;
  }

  if (schedules.length === 0) {
    return <div className="p-8 text-center text-slate-500">No doctors have been created for this hospital yet. Add them in the 'People &gt; Doctors' tab!</div>;
  }

  if (selectedDoctor) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return (
      <div className="space-y-6">
        <PageHeader 
          title={`${selectedDoctor.name}'s Calendar`} 
          subtitle={`${selectedDoctor.specialty} • ${selectedDoctor.status}`} 
          action={<GhostButton icon={ArrowLeft} onClick={() => setSelectedDoctor(null)}>Back to Overview</GhostButton>} 
        />
        
        <div className="flex items-center justify-between mb-2">
          <div className="flex gap-2">
            <GhostButton icon={ArrowLeft} onClick={() => setCurrentWeek(w => w - 1)}>Prev Week</GhostButton>
            <GhostButton onClick={() => setCurrentWeek(0)}>This Week</GhostButton>
            <GhostButton rightIcon={ArrowRight} onClick={() => setCurrentWeek(w => w + 1)}>Next Week</GhostButton>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-400"></div> Available</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-400"></div> Booked</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-slate-300"></div> Blocked</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {days.map((day, idx) => {
            const date = new Date();
            date.setDate(date.getDate() - date.getDay() + 1 + idx + (currentWeek * 7));
            const isPast = date < new Date(new Date().setHours(0,0,0,0));
            
            return (
              <div key={day} className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-4 ${isPast ? 'opacity-50' : ''}`}>
                <div className="text-center mb-4 pb-3 border-b border-slate-100">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{day}</div>
                  <div className={`text-xl font-black mt-1 ${isPast ? 'text-slate-400' : 'text-slate-700'}`}>{date.getDate()}</div>
                </div>

                {selectedDoctor.status === "On Leave" ? (
                  <div className="py-8 text-center text-slate-400 text-sm font-semibold flex flex-col items-center gap-2">
                    <AlertCircle size={20} className="text-amber-500" />
                    On Leave
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[9, 10, 11, 14, 15, 16].map(hour => {
                      const hash = (idx * 7 + hour + currentWeek) % 10;
                      const isBooked = hash < 4;
                      const isAvailable = hash >= 4 && hash < 9;
                      
                      const timeStr = hour > 12 ? `${hour-12}:00 PM` : `${hour}:00 AM`;
                      
                      let bgClass = "bg-slate-50 text-slate-400 border border-slate-100";
                      if (isBooked) bgClass = "bg-blue-50 text-blue-700 border border-blue-100 font-medium";
                      if (isAvailable) bgClass = "bg-emerald-50 text-emerald-700 border border-emerald-100 font-medium cursor-pointer hover:bg-emerald-100 transition-colors";
                      if (isPast) bgClass = "bg-slate-50 text-slate-300 border border-transparent";
                      
                      return (
                        <div key={hour} className={`text-xs p-2.5 rounded-xl text-center ${bgClass}`}>
                          {timeStr}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Schedules" subtitle="View and manage calendars for all doctors" />
      <SectionCard title="Calendar Overview" icon={CalendarDays}>
        <Table columns={["Doctor", "Specialty", "Total Slots", "Available", "Booked", "Status", "Action"]} rows={schedules} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3">
              <div className="flex items-center gap-3">
                <Avatar name={r.name} size={8} />
                <span className="font-semibold text-slate-700">{r.name}</span>
              </div>
            </td>
            <td className="py-3 px-3 text-slate-600">{r.specialty}</td>
            <td className="py-3 px-3 text-slate-600">{r.slots}</td>
            <td className="py-3 px-3 font-semibold text-emerald-600">{r.available}</td>
            <td className="py-3 px-3 font-semibold text-blue-600">{r.booked}</td>
            <td className="py-3 px-3"><Badge tone={r.status === "Active" ? "emerald" : "amber"}>{r.status}</Badge></td>
            <td className="py-3 px-3">
              <GhostButton icon={CalendarDays} onClick={() => { setSelectedDoctor(r); setCurrentWeek(0); }}>View Calendar</GhostButton>
            </td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

const PAGES = {
  dashboard: DashboardPage, departments: DepartmentsPage,
  doctors: () => <EnhancedPeoplePage type="Doctors" rows={doctorsList} />,
  nurses: () => <EnhancedPeoplePage type="Nurses" rows={nursesList} />,
  staff: () => <EnhancedPeoplePage type="Staff" rows={staffList} />,
  schedules: DoctorSchedulesPage,
  beds: BedsPage, icu: ICUPage, ward: WardPage, ot: OTPage,
  billing: BillingPage, inventory: InventoryPage, blood: BloodDashboardPage, reports: ReportsPage, analytics: AnalyticsPage, settings: SettingsPage,
};

function Logo({ collapsed }) {
  return (
    <div className="flex items-center gap-3 px-1 select-none">
      <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-md shadow-amber-500/20 shrink-0">
        <Activity size={20} />
      </div>
      {!collapsed && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 leading-none">
            <span className="font-black text-slate-900 text-[17px] tracking-tight">
              MediVerse
            </span>
            <span className="font-black text-amber-500 text-[17px]">
              Ai
            </span>
          </div>
          <span className="text-[9px] uppercase tracking-wider font-extrabold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded-full border border-orange-200 mt-1 w-fit">
            Hospital Command
          </span>
        </div>
      )}
    </div>
  );
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden" 
          onClick={() => setMobileOpen(false)} 
        />
      )}
      <aside className={`fixed lg:sticky top-0 h-screen mv-sidebar-matching z-50 flex flex-col transition-all duration-300 shadow-sm ${
        collapsed ? "w-20" : "w-72"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200/80 shrink-0">
          <Logo collapsed={collapsed} />
          <button 
            type="button"
            className="lg:hidden text-slate-400 hover:text-slate-700 p-1 rounded-lg" 
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Group Items */}
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-5">
          {NAV.map((group) => (
            <div key={group.group}>
              {!collapsed && (
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold px-3 mb-2 flex items-center justify-between">
                  <span>{group.group}</span>
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => { 
                  const isActive = active === item.id; 
                  return (
                    <button 
                      key={item.id} 
                      onClick={() => { go(item.id); setMobileOpen(false); }} 
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
                        isActive 
                          ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-extrabold shadow-md shadow-blue-500/25" 
                          : "text-slate-600 hover:bg-blue-50/70 hover:text-blue-600"
                      }`}
                    >
                      <item.icon size={17} className={`shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  ); 
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* SOS Emergency Direct Launcher in Sidebar */}
        {!collapsed && (
          <div className="p-3 mx-3 mb-2 rounded-2xl bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-200/80 shadow-xs shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-extrabold uppercase text-rose-700 tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></span>
                Emergency Ops
              </span>
              <span className="text-[9px] font-bold text-rose-600 bg-rose-100/80 px-1.5 py-0.5 rounded">24/7</span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium leading-snug">
              Rapid ambulance GPS dispatch & live trauma triage.
            </p>
            <a
              href="/emergency.html"
              className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-extrabold transition-all shadow-sm shadow-rose-500/20"
            >
              <Ambulance size={13} /> Launch SOS Dispatch
            </a>
          </div>
        )}

        {/* Footer Actions */}
        <div className="p-3 border-t border-slate-200/80 shrink-0 space-y-1">
          <button 
            type="button"
            onClick={() => setCollapsed((c) => !c)} 
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 text-xs font-semibold cursor-pointer transition-colors"
          >
            {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse Sidebar</>}
          </button>
          
          <button 
            type="button"
            onClick={() => { 
              localStorage.removeItem("mediverse_session"); 
              window.location.href = "/auth.html"; 
            }} 
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold cursor-pointer transition-colors"
          >
            <LogOut size={16} /> {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ active, setMobileOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = PAGE_TITLES[active];
  
  const handleSignOut = () => {
    localStorage.removeItem("mediverse_session");
    window.location.href = "/auth.html";
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 gap-3">
      {/* Mobile toggle & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button 
          type="button"
          className="lg:hidden text-slate-500 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer" 
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold text-slate-400 truncate">
            <Home size={12} className="text-blue-600" />
            <span>MediVerse</span>
            <ChevronRight size={11} className="text-slate-300" />
            <span className="text-blue-600">{String(hospital?.name || "Surana Hospital").split(",")[0]}</span>
            <ChevronRight size={11} className="text-slate-300" />
            <span>{meta?.group || "Overview"}</span>
          </div>
          <p className="text-sm sm:text-base font-black text-slate-900 tracking-tight truncate">
            {meta?.label || "Hospital Overview"}
          </p>
        </div>
      </div>

      {/* Global Interactive Search Input */}
      <div className="hidden md:flex items-center flex-1 max-w-sm mx-2">
        <div className="relative w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input 
            type="text"
            placeholder="Search doctors, ward beds, invoices..." 
            className="w-full bg-slate-100/90 focus:bg-white text-xs border border-transparent focus:border-blue-400 rounded-xl pl-9 pr-3 py-2.5 text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:shadow-xs" 
          />
        </div>
      </div>

      {/* Quick Action Badges */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Live ICU Telemetry Pill */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          ICU: 35/40 Occupied
        </div>

        {/* SOS Emergency button */}
        <a 
          href="/emergency.html" 
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold transition-all"
        >
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></span>
          <Ambulance size={14} className="text-rose-600" /> SOS 108
        </a>

        {/* Notifications */}
        <button 
          type="button"
          className="relative h-10 w-10 rounded-xl border border-slate-200/90 hover:border-slate-300 text-slate-600 flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Bell size={18} />
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center font-black animate-pulse">
            5
          </span>
        </button>

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            type="button"
            onClick={() => setMenuOpen((m) => !m)} 
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-black shadow-xs">
              {String(hospital?.admin || "Surana Admin").split(/\s+/).filter(Boolean).map(n => n[0] || "").slice(0, 2).join("") || "SA"}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-black text-slate-900 leading-tight">
                {String(hospital?.admin || "Surana Admin").split(" ")[0]}
              </p>
              <p className="text-[10px] font-bold text-slate-400">
                Command Admin
              </p>
            </div>
            <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
          </button>

          {menuOpen && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 mv-fade-up z-[9999]"
            >
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-extrabold text-slate-900">{hospital.admin}</p>
                <p className="text-[10px] text-slate-400 truncate">{hospital.email}</p>
              </div>
              <button 
                type="button"
                onClick={() => { setMenuOpen(false); }} 
                className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
              >
                <User size={15} className="text-slate-400" /> Admin Profile
              </button>
              <button 
                type="button"
                onClick={() => { setMenuOpen(false); }} 
                className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
              >
                <Settings size={15} className="text-slate-400" /> Hospital Config
              </button>
              <div className="pt-1 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={handleSignOut} 
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

const ToastContext = React.createContext();
export const useToast = () => React.useContext(ToastContext) || (() => {});

function ToastProvider({ children }) {
  const [toasts, setToasts] = React.useState([]);
  const addToast = (msg, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };
  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(t => (
          <div key={t.id} className={`px-4 py-2 rounded-lg shadow-lg text-white text-sm font-semibold animate-in slide-in-from-right-4 ${t.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function getHospitalAuthHeaders() {
  const token = session?.token || localStorage.getItem("mediverse_token") || localStorage.getItem(`token_${session?.email}`) || "";
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

function SurgeryModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = React.useState({ patientName: '', surgery: '', surgeon: '', room: '', date: '', time: '', duration: '', priority: 'Normal' });
  const [error, setError] = React.useState('');
  const toast = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/surgeries`, {
        method: 'POST',
        headers: getHospitalAuthHeaders(),
        body: JSON.stringify(form)
      });
      if (res.status === 409) {
        setError('Conflict: The OT is already booked for this time.');
        return;
      }
      if (!res.ok) throw new Error('Failed to schedule surgery');
      
      toast('Surgery scheduled successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="p-6 w-full max-w-lg">
        <h2 className="text-xl font-bold mb-4">Schedule Surgery</h2>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full border p-2 rounded" placeholder="Patient Name" required value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value})} />
          <input className="w-full border p-2 rounded" placeholder="Procedure" required value={form.surgery} onChange={e => setForm({...form, surgery: e.target.value})} />
          <input className="w-full border p-2 rounded" placeholder="Surgeon" required value={form.surgeon} onChange={e => setForm({...form, surgeon: e.target.value})} />
          <input className="w-full border p-2 rounded" placeholder="OT Room" required value={form.room} onChange={e => setForm({...form, room: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <input type="date" className="w-full border p-2 rounded" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            <input type="time" className="w-full border p-2 rounded" required value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input type="text" className="w-full border p-2 rounded" placeholder="Duration (e.g. 2 hours)" required value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} />
            <select className="w-full border p-2 rounded" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
              <option>Normal</option>
              <option>High</option>
              <option>Emergency</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <GhostButton onClick={onClose} type="button">Cancel</GhostButton>
            <PrimaryButton type="submit">Schedule</PrimaryButton>
          </div>
        </form>
      </Card>
    </div>
  );
}

function AddDepartmentModal({ isOpen, onClose, onSuccess }) {
  const [name, setName] = React.useState('');
  const toast = useToast();
  if (!isOpen) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${BACKEND_URL}/api/hospital/departments`, { method: 'POST', headers: getHospitalAuthHeaders(), body: JSON.stringify({ name }) });
      toast('Department added successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch(err) {}
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><Card className="p-6 w-full max-w-sm"><h2 className="text-xl font-bold mb-4">Add Department</h2><form onSubmit={handleSubmit}><input required className="w-full border p-2 rounded mb-4" placeholder="Department Name" value={name} onChange={e=>setName(e.target.value)} /><div className="flex justify-end gap-2"><GhostButton type="button" onClick={onClose}>Cancel</GhostButton><PrimaryButton type="submit">Add</PrimaryButton></div></form></Card></div>
  );
}

function NewInvoiceModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = React.useState({ patient: '', amount: '' });
  const toast = useToast();
  if (!isOpen) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${BACKEND_URL}/api/hospital/invoices`, { method: 'POST', headers: getHospitalAuthHeaders(), body: JSON.stringify(form) });
      toast('Invoice created successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch(err) {}
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><Card className="p-6 w-full max-w-sm"><h2 className="text-xl font-bold mb-4">New Invoice</h2><form onSubmit={handleSubmit}><input required className="w-full border p-2 rounded mb-2" placeholder="Patient Name" value={form.patient} onChange={e=>setForm({...form, patient: e.target.value})} /><input required type="number" className="w-full border p-2 rounded mb-4" placeholder="Amount" value={form.amount} onChange={e=>setForm({...form, amount: e.target.value})} /><div className="flex justify-end gap-2"><GhostButton type="button" onClick={onClose}>Cancel</GhostButton><PrimaryButton type="submit">Generate</PrimaryButton></div></form></Card></div>
  );
}

function RequestBloodModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = React.useState({ type: 'O+', units: 1, urgency: 'Normal' });
  const toast = useToast();
  if (!isOpen) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${BACKEND_URL}/api/hospital/blood-requests`, { method: 'POST', headers: getHospitalAuthHeaders(), body: JSON.stringify(form) });
      toast('Blood request submitted!');
      if (onSuccess) onSuccess();
      onClose();
    } catch(err) {}
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><Card className="p-6 w-full max-w-sm"><h2 className="text-xl font-bold mb-4">Request Blood</h2><form onSubmit={handleSubmit}><select className="w-full border p-2 rounded mb-2" value={form.type} onChange={e=>setForm({...form, type: e.target.value})}><option>A+</option><option>O+</option><option>B+</option><option>AB+</option><option>A-</option><option>O-</option><option>B-</option><option>AB-</option></select><input required type="number" className="w-full border p-2 rounded mb-2" placeholder="Units" value={form.units} onChange={e=>setForm({...form, units: e.target.value})} /><select className="w-full border p-2 rounded mb-4" value={form.urgency} onChange={e=>setForm({...form, urgency: e.target.value})}><option>Normal</option><option>Urgent</option><option>Critical</option></select><div className="flex justify-end gap-2"><GhostButton type="button" onClick={onClose}>Cancel</GhostButton><PrimaryButton type="submit">Submit Request</PrimaryButton></div></form></Card></div>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  
  React.useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("mediverse_session"));
      if (s) {
        const emailLower = (s.email || "").toLowerCase().trim();
        if (emailLower === "priyanshushah628@gmail.com" || (s.role === "patient" && emailLower !== "chittorgarhjts@gmail.com")) {
          window.location.replace("/patient.html");
          return;
        }
        if (emailLower === "priyanshu.shah@somaiya.edu" || s.role === "medical") {
          window.location.replace("/medical.html");
          return;
        }
        if (emailLower === "purvishah855@gmail.com" || s.role === "clinic") {
          window.location.replace("/clinic.html");
          return;
        }
        if (s.role === "doctor") {
          window.location.replace("/doctor.html");
          return;
        }
      }
    } catch (e) {}
  }, []);

  const [bedRecords, setBedRecords] = useState([]);
  React.useEffect(() => { setBedRecords(getBedRecords()); }, []);
  const [departmentsData, setDepartmentsData] = useState(departments);
  const [otScheduleData, setOtScheduleData] = useState(otSchedule);
  const [billingData, setBillingData] = useState(billing);
  const [loading, setLoading] = useState(false);
  
  const fetchData = React.useCallback(async () => {
    try {
      const [depRes, otRes, billRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/hospital/departments`, { headers: getHospitalAuthHeaders() }).then(r => r.ok ? r.json() : null).catch(()=>null),
        fetch(`${BACKEND_URL}/api/hospital/surgeries`, { headers: getHospitalAuthHeaders() }).then(r => r.ok ? r.json() : null).catch(()=>null),
        fetch(`${BACKEND_URL}/api/hospital/invoices`, { headers: getHospitalAuthHeaders() }).then(r => r.ok ? r.json() : null).catch(()=>null)
      ]);
      if (depRes && Array.isArray(depRes) && depRes.length > 0) setDepartmentsData(depRes); else setDepartmentsData(departments);
      if (otRes && Array.isArray(otRes) && otRes.length > 0) setOtScheduleData(otRes); else setOtScheduleData(otSchedule);
      if (billRes && Array.isArray(billRes) && billRes.length > 0) setBillingData(billRes); else setBillingData(billing);
    } catch(e) {
      console.log(e);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Listen for changes from emergency portal if any
  React.useEffect(() => {
    const onStorage = () => setBedRecords(getBedRecords());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const Page = PAGES[active] || DashboardPage;
  return (
    <ToastProvider>
    <div className="mv-root min-h-screen mv-bg-canvas flex relative overflow-x-clip">
      {/* Decorative ambient glowing orbs */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-cyan-400/12 via-blue-500/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-64 w-[450px] h-[450px] bg-gradient-to-tr from-teal-400/8 via-indigo-500/8 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24"><div key={active} className="mv-fade-up">
          {loading ? <div className="p-8 text-center text-slate-500">Loading data...</div> : <Page go={setActive} bedRecords={bedRecords} setBedRecords={setBedRecords} departments={departmentsData} otSchedule={otScheduleData} billing={billingData} refreshData={fetchData} />}
        </div></main>
        <MediVerseFooter />
      </div>
    </div>
    </ToastProvider>
  );
}







