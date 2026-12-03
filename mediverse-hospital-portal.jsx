import React, { useState } from "react";
import {
  LayoutDashboard, Building2, Users, UserPlus, BedDouble, Activity, Syringe, Wallet,
  Boxes, FileBarChart, BarChart3, Settings, Search, Bell, ChevronDown, ChevronRight,
  ChevronLeft, Menu, X, Plus, Download, TrendingUp, TrendingDown, AlertTriangle,
  Stethoscope, User, LogOut, Home, Filter, Eye, Edit, Sparkles, HeartPulse, Cross, CalendarDays, ListOrdered, Droplet, ArrowLeft, ArrowRight, AlertCircle, Ambulance, Siren, ClipboardList
} from "lucide-react";
import { BACKEND_URL } from "./apiConfig";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";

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
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
`;

export const BED_TYPES = ['General Ward', 'ICU', 'Emergency', 'Private Room', 'Pediatric Ward', 'Maternity Ward'];

const ROLE_PORTAL_MAP = {
  patient: "/patient.html",
  medical: "/medical.html",
  clinic: "/clinic.html",
  hospital: "/hospital.html",
  doctor: "/doctor.html",
  bloodbank: "/bloodbank.html",
};

function getRawSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (e) {
    return null;
  }
}

function getHospitalSession() {
  const s = getRawSession();
  if (!s || s.role !== "hospital") return null;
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
      type: s.type && !s.type.includes("320 beds") ? s.type : "Multi-specialty Hospital",
    };
    try { localStorage.setItem("mediverse_session", JSON.stringify(fixed)); } catch (e) {}
    return fixed;
  }
  return {
    ...s,
    email: s.email || "",
    name: s.hospitalName || s.name || "Hospital Command",
    hospitalName: s.hospitalName || s.name || "Hospital Command",
    hospitalId: s.hospitalId || "HOSP-3",
    admin: s.admin || s.name || "Hospital Admin",
    type: s.type && !s.type.includes("320 beds") ? s.type : "Multi-specialty Hospital",
    role: "hospital",
  };
}

function getHospitalAuthHeaders() {
  const s = getHospitalSession();
  const token = s?.token || localStorage.getItem("mediverse_token") || (s?.email ? localStorage.getItem(`token_${s.email}`) : "") || "";
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function apiCall(endpoint, payload = null, method = null) {
  const url = `${BACKEND_URL}/api` + endpoint;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const options = {
      method: method || (payload ? "POST" : "GET"),
      headers: getHospitalAuthHeaders(),
      signal: controller.signal,
    };
    if (payload) options.body = JSON.stringify(payload);
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || data.error || `HTTP ${res.status}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function readLocalHospitalList(keySuffix, fallback = []) {
  try {
    const s = getHospitalSession();
    const email = s?.email || "default";
    const raw = localStorage.getItem(`mediverse_hospital_${keySuffix}_${email}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return fallback;
}

function writeLocalHospitalList(keySuffix, list) {
  try {
    const s = getHospitalSession();
    const email = s?.email || "default";
    localStorage.setItem(`mediverse_hospital_${keySuffix}_${email}`, JSON.stringify(list));
  } catch (e) {}
}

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

const session = getHospitalSession();
const hospital = {
  name: String(session?.hospitalName || session?.name || "Surana Hospital"),
  id: String(session?.hospitalId || "HOSP-3"),
  type: String(session?.type || "Multi-specialty Hospital"),
  admin: String(session?.admin || session?.name || "Surana (Admin)"),
  email: String(session?.email || "")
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
  { group: "Operations", items: [{ id: "emergency", label: "SOS & Ambulance", icon: Ambulance }, { id: "billing", label: "Billing", icon: Wallet }, { id: "inventory", label: "Inventory", icon: Boxes }, { id: "blood", label: "Blood Bank", icon: Droplet }, { id: "reports", label: "Reports", icon: FileBarChart }, { id: "analytics", label: "Analytics", icon: BarChart3 }, { id: "settings", label: "Settings", icon: Settings }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = {
    blue: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    emerald: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    amber: "bg-[#F7F1E8] text-[#9A6B42] border-[#E3D2BE]",
    red: "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]",
    slate: "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]",
    cyan: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
  };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone] || tones.blue}`}>{children}</span>;
}
function statusTone(s) { return { "On duty": "emerald", "Off duty": "slate", "In stock": "emerald", "Low stock": "amber", Paid: "emerald", Pending: "amber", "Insurance claim": "blue", "In progress": "amber", Scheduled: "blue" }[s] || "blue"; }
function Card({ children, className = "" }) { return <div className={`bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center shrink-0"><Icon size={17} /></div>}<div><h3 className="mv-serif font-semibold text-[#181C1A] text-lg leading-tight">{title}</h3>{subtitle && <p className="text-xs text-[#575B56] mt-0.5">{subtitle}</p>}</div></div>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "blue" }) {
  const tones = {
    blue: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    cyan: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    emerald: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    amber: "bg-[#F7F1E8] text-[#9A6B42] border-[#E3D2BE]",
    red: "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]",
  };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className="flex items-center justify-between"><div className={`h-10 w-10 rounded-xl border ${tones[tone] || tones.blue} flex items-center justify-center`}><Icon size={18} /></div>{trend !== undefined && <span className={`mv-mono text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-[#2F5D50]" : "text-[#A95335]"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}</div>
      <p className="mv-mono text-2xl font-bold text-[#181C1A] mt-3.5">{value}</p><p className="text-xs font-medium text-[#575B56] mt-1">{label}</p>{sub && <p className="text-[11px] text-[#9A6B42] font-medium mt-1">{sub}</p>}
    </Card>
  );
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-[#EDE8DF] text-[#575B56] flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-[#181C1A]">{title}</p>{detail && <p className="text-xs text-[#575B56] mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" detail="Records will appear here once available." />;
  return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[640px]"><thead><tr className="text-left text-[#575B56] text-[11px] uppercase tracking-wider border-b border-[#DFD9CE]">{columns.map((c) => <th key={c} className="py-2.5 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>;
}
function PrimaryButton({ children, icon: Icon, onClick, className = "", type = "button" }) { return <button type={type} onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${className}`}>{Icon && <Icon size={16} />} {children}</button>; }
function GhostButton({ children, icon: Icon, onClick, className = "", type = "button" }) { return <button type={type} onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-sm font-medium hover:bg-[#EDE8DF] active:scale-[0.98] transition-all cursor-pointer ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#DFD9CE] mv-fade-up"><div><h1 className="mv-serif text-3xl font-semibold text-[#181C1A]">{title}</h1>{subtitle && <p className="text-sm text-[#575B56] mt-1">{subtitle}</p>}</div>{action}</div>; }
function ProgressBar({ value, tone = "blue" }) {
  const tones = { blue: "bg-[#2F5D50]", amber: "bg-[#9A6B42]", red: "bg-[#A95335]", emerald: "bg-[#2F5D50]" };
  return <div className="h-2 w-full bg-[#EDE8DF] rounded-full overflow-hidden"><div className={`h-full ${tones[tone] || tones.blue} rounded-full`} style={{ width: `${value}%` }} /></div>;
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
    <div className={`h-${size} w-${size} rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center font-bold text-xs mv-mono shrink-0`}>
      {initials || "MV"}
    </div>
  );
}


function parseRupeeAmount(val) {
  if (typeof val === "number" && !Number.isNaN(val)) return val;
  const num = parseFloat(String(val || "0").replace(/[^0-9.]/g, ""));
  return Number.isNaN(num) ? 0 : num;
}

function formatINRCompact(num) {
  if (num >= 100000) return `₹${(num / 100000).toFixed(2).replace(/\.00$/, "")}L`;
  return `₹${num.toLocaleString("en-IN")}`;
}

function DashboardPage({ go, bedRecords, departments, billing, doctorsCount }) {
  const safeBeds = Array.isArray(bedRecords) ? bedRecords : [];
  const total = safeBeds.length;
  const occupied = safeBeds.filter(b => b && b.status === 'OCCUPIED').length;
  const occPct = total ? Math.round((occupied / total) * 100) : 0;

  const paidMtd = (billing || []).filter(b => b.status === "Paid").reduce((s, b) => s + parseRupeeAmount(b.amount), 0);
  const onDutyDoctors = typeof doctorsCount === "number" ? doctorsCount : doctorsList.filter(d => d.status === "On duty").length;
  
  const getAggregatedData = () => {
    const wards = [...new Set(safeBeds.map(b => b?.ward).filter(Boolean))];
    return wards.map(w => {
      const wardBeds = safeBeds.filter(b => b?.ward === w);
      return {
        ward: w,
        total: wardBeds.length,
        occupied: wardBeds.filter(b => b && b.status === 'OCCUPIED').length,
      };
    });
  };
  const dynamicBedData = getAggregatedData();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="relative overflow-hidden bg-[#FCFBF8] rounded-2xl p-6 sm:p-8 border border-[#DFD9CE]">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#EEF4F1] text-[#2F5D50] rounded-full text-xs font-bold tracking-wide uppercase mb-4 border border-[#C8DDD4]">
              <span className="w-2 h-2 rounded-full bg-[#2F5D50] animate-pulse" /> System Status: Online
            </div>
            <h2 className="mv-serif text-3xl sm:text-4xl font-semibold text-[#181C1A] tracking-tight">
              Welcome back, <span className="text-[#2F5D50] italic">{String(hospital?.admin || "Surana Admin").split(' ')[0]}</span>
            </h2>
            <p className="text-[#575B56] mt-2 text-sm font-medium max-w-lg">Your hospital command center. Review bed occupancy, staff duty roster, and revenue trends below.</p>
          </div>
          <div className="flex gap-3">
            <PrimaryButton icon={Plus} onClick={() => go("doctors")}>Add Staff</PrimaryButton>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="p-5 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl group transition-colors hover:border-[#2F5D50]/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4] rounded-xl"><BedDouble size={18} /></div>
              <p className="text-xs font-bold text-[#575B56] uppercase tracking-wider">Bed Occupancy</p>
            </div>
            <p className="mv-mono text-2xl font-bold text-[#181C1A]">{occPct}% <span className="text-sm font-medium text-[#575B56] ml-1">{occupied}/{total}</span></p>
          </div>
          
          <div className="p-5 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl group transition-colors hover:border-[#2F5D50]/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] rounded-xl"><Stethoscope size={18} /></div>
              <p className="text-xs font-bold text-[#575B56] uppercase tracking-wider">Doctors on Duty</p>
            </div>
            <p className="mv-mono text-2xl font-bold text-[#181C1A]">{onDutyDoctors} <span className="text-xs font-sans font-semibold text-[#2F5D50] ml-1">Active</span></p>
          </div>
          
          <div className="p-5 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl group transition-colors hover:border-[#2F5D50]/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4] rounded-xl"><Users size={18} /></div>
              <p className="text-xs font-bold text-[#575B56] uppercase tracking-wider">Patients Admitted</p>
            </div>
            <p className="mv-mono text-2xl font-bold text-[#181C1A]">{occupied} <span className="text-xs font-sans font-medium text-[#575B56] ml-1">in {total} beds</span></p>
          </div>

          <div className="p-5 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl group transition-colors hover:border-[#2F5D50]/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE] rounded-xl"><Wallet size={18} /></div>
              <p className="text-xs font-bold text-[#575B56] uppercase tracking-wider">Revenue (MTD)</p>
            </div>
            <p className="mv-mono text-2xl font-bold text-[#181C1A]">{formatINRCompact(paidMtd)} <span className="text-xs font-sans font-semibold text-[#2F5D50] ml-1">Collected</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="mv-serif font-semibold text-[#181C1A] text-xl flex items-center gap-2"><TrendingUp className="text-[#2F5D50]" size={20}/> Revenue Trend (₹ Lakhs)</h3>
            <span className="text-xs font-semibold bg-[#EDE8DF] text-[#575B56] px-3 py-1.5 rounded-lg border border-[#DFD9CE]">Last 6 Months</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueTrend} margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2F5D50" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#2F5D50" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D7" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => `₹${v}L`} />
                <Tooltip contentStyle={{ backgroundColor: "#FCFBF8", borderRadius: 12, border: "1px solid #DFD9CE", fontSize: 12, color: "#181C1A" }} />
                <Area type="monotone" dataKey="revenue" stroke="#2F5D50" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="mv-serif font-semibold text-[#181C1A] text-xl flex items-center gap-2"><Building2 className="text-[#9A6B42]" size={20}/> Department Load</h3>
          </div>
          <div className="space-y-4">
            {(departments || []).slice(0, 5).map((d) => (
              <div key={d.name}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-[#181C1A]">{d.name}</span>
                  <span className="mv-mono text-[#575B56] font-medium">{d.occupancy}%</span>
                </div>
                <ProgressBar value={d.occupancy} tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "blue"} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <SectionCard title="Bed availability by ward" icon={BedDouble} action={<button onClick={() => go("beds")} className="text-xs font-semibold text-[#2F5D50] hover:text-[#181C1A] flex items-center gap-1 cursor-pointer">Manage <ChevronRight size={13} /></button>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {dynamicBedData.map((b) => (
            <div key={b.ward} className="p-4 rounded-2xl border border-[#DFD9CE] hover:border-[#2F5D50]/50 transition-colors bg-[#F6F3EC]/60">
              <p className="text-xs font-bold text-[#575B56] uppercase tracking-wider">{b.ward}</p>
              <p className="text-2xl font-bold text-[#181C1A] mv-mono mt-2 mb-3">{b.occupied}<span className="text-xs text-[#575B56] font-semibold">/{b.total}</span></p>
              <ProgressBar value={(b.occupied / b.total) * 100} tone={b.occupied / b.total > 0.85 ? "red" : "blue"} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function DepartmentsPage({ departments, onAddDepartment }) {
  const [modalOpen, setModalOpen] = React.useState(false);
  return (
    <div className="space-y-6">
      <AddDepartmentModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={onAddDepartment} />
      <PageHeader title="Departments" subtitle="Staffing and patient load per department" action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>Add department</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(departments || []).map((d) => (
          <Card key={d.name} className="p-5 mv-fade-up">
            <div className="flex items-center justify-between"><div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center"><Building2 size={18} /></div><Badge tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "emerald"}><span className="mv-mono">{d.occupancy ?? 0}%</span> load</Badge></div>
            <p className="text-sm font-semibold text-[#181C1A] mt-3">{d.name}</p>
            <p className="text-xs text-[#575B56] mt-0.5">{d.headDoctor ? `${d.headDoctor} · ` : ""}<span className="mv-mono">{d.doctors ?? 1}</span> doctors · <span className="mv-mono">{d.patients ?? 0}/{d.capacity ?? 30}</span> beds</p>
            <div className="mt-3"><ProgressBar value={d.occupancy ?? 0} tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "blue"} /></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function EnhancedPeoplePage({ type, rows: initialRows, onDoctorsLoaded }) {
  const [activeTab, setActiveTab] = React.useState("directory");
  const [rows, setRows] = React.useState(() => {
    if (type === "Doctors") {
      const localDocs = readLocalHospitalList("doctors", []);
      const seen = new Set(localDocs.map(d => (d.email || d.id || d.name || "").toLowerCase()));
      return [...localDocs, ...initialRows.filter(d => !seen.has((d.email || d.id || d.name || "").toLowerCase()))];
    }
    return readLocalHospitalList(`staff_${type.toLowerCase()}`, initialRows);
  });
  const [loading, setLoading] = React.useState(false);
  const toast = useToast();

  React.useEffect(() => {
    let activeFlag = true;
    if (type === "Doctors") {
      setLoading(true);
      apiCall('/admin/doctors').then(data => {
        if (!activeFlag) return;
        const localDocs = readLocalHospitalList("doctors", []);
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map(d => ({
            name: String(d.name || "Doctor"),
            dept: d.specialty || d.department || "General",
            status: d.accountStatus === "inactive" ? "Off duty" : "On duty",
            patients: 0,
            id: d.doctorId || `DR-MV-${d.id || 100}`,
            joiningDate: (d.createdAt && !isNaN(new Date(d.createdAt).getTime()))
              ? new Date(d.createdAt).toISOString().split('T')[0]
              : new Date().toISOString().split('T')[0],
            attendance: "Present",
            email: d.email || "",
            phone: d.phone || "",
            age: d.age || "",
            gender: d.gender || ""
          }));
          const seen = new Set(mapped.map(d => (d.email || d.id).toLowerCase()));
          const merged = [...mapped, ...localDocs.filter(d => !seen.has((d.email || d.id || "").toLowerCase()))];
          setRows(merged);
          if (onDoctorsLoaded) onDoctorsLoaded(merged);
        }
      }).catch(err => {
        console.warn("Using local/default doctors list:", err?.message || err);
      }).finally(() => {
        if (activeFlag) setLoading(false);
      });
    } else {
      setRows(readLocalHospitalList(`staff_${type.toLowerCase()}`, initialRows));
      setLoading(false);
    }
    return () => { activeFlag = false; };
  }, [type]);

  const [formData, setFormData] = React.useState({
    name: "", id: "", role: "", dept: "", joiningDate: "", baseSalary: "", email: "", phone: "", age: "", gender: "Male", address: "", password: ""
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.name) return;

    if (type === "Doctors") {
      let docId = `DR-MV-${Math.floor(1000 + Math.random() * 9000)}`;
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
        if (result?.doctorId) docId = result.doctorId;
      } catch (err) {
        console.warn("Backend doctor creation fallback to local persistence:", err?.message);
      }

      // Safely save to registered accounts whether stored as Object or Array
      try {
        const regKey = "mediverse_registered_accounts";
        const raw = localStorage.getItem(regKey);
        const parsed = raw ? JSON.parse(raw) : {};
        const emailLower = (formData.email || "").trim().toLowerCase();
        const docAccount = {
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
        };
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(a => a?.email?.toLowerCase() !== emailLower);
          filtered.push(docAccount);
          localStorage.setItem(regKey, JSON.stringify(filtered));
        } else if (parsed && typeof parsed === "object") {
          const updatedMap = { ...parsed };
          if (emailLower) updatedMap[emailLower] = docAccount;
          localStorage.setItem(regKey, JSON.stringify(updatedMap));
        } else {
          localStorage.setItem(regKey, JSON.stringify(emailLower ? { [emailLower]: docAccount } : [docAccount]));
        }
      } catch (e) {}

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
      const updatedRows = [newRow, ...rows];
      setRows(updatedRows);
      writeLocalHospitalList("doctors", updatedRows);
      if (onDoctorsLoaded) onDoctorsLoaded(updatedRows);
      setActiveTab("directory");
      toast(`Hospital Doctor added! Login Email: ${formData.email}`);
    } else {
      const newRow = {
        name: formData.name,
        dept: formData.dept || formData.role || "General",
        status: "On duty",
        ward: type === "Nurses" ? formData.dept : undefined,
        shift: type === "Nurses" ? "Day" : undefined,
        role: type === "Staff" ? (formData.role || formData.dept) : undefined,
        id: formData.id || `MV-${type.slice(0,2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
        joiningDate: formData.joiningDate || new Date().toISOString().split('T')[0],
        baseSalary: formData.baseSalary || 50000,
        attendance: "Present"
      };
      const updatedRows = [newRow, ...rows];
      setRows(updatedRows);
      writeLocalHospitalList(`staff_${type.toLowerCase()}`, updatedRows);
      setActiveTab("directory");
      toast(`${type.slice(0, -1)} added successfully!`);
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
      
      <div className="flex gap-2 overflow-x-auto pb-2 mv-scroll border-b border-[#DFD9CE]">
        {["directory", "attendance", "salary", "add"].map((tab) => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors whitespace-nowrap cursor-pointer ${activeTab === tab ? "border-[#2F5D50] text-[#181C1A] bg-[#EDE8DF]/70" : "border-transparent text-[#575B56] hover:text-[#181C1A] hover:border-[#DFD9CE]"}`}
          >
            {tab === "add" ? `+ Add ${type.slice(0, -1)}` : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === "directory" && (
        <SectionCard title="Directory" icon={Users}>
          <Table columns={type === "Doctors" ? ["Doctor Details", "Specialization", "Contact & Credentials", "Age / Gender", "Status"] : ["Name", "Role / Ward", "Status"]} rows={rows} renderRow={(r, i) => (
            <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
              <td className="py-3 px-3">
                <div className="flex items-center gap-3">
                  <Avatar name={r.name} size={10} />
                  <div>
                    <span className="font-semibold text-[#181C1A] block">{r.name}</span>
                    <span className="text-[11px] text-[#575B56] mv-mono">ID: {r.id || `DR-MV-${1000+i}`}</span>
                  </div>
                </div>
              </td>
              <td className="py-3 px-3 text-[#181C1A] font-medium">{r.dept || r.role || r.ward}</td>
              {type === "Doctors" ? (
                <>
                  <td className="py-3 px-3 text-xs text-[#575B56]">
                    <div>{r.email || "No email"}</div>
                    <div className="text-[#575B56] mv-mono text-[11px]">{r.phone || "No phone"}</div>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#575B56]">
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
            <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
              <td className="py-3 px-3 font-medium text-[#181C1A]">{r.name}</td>
              <td className="py-3 px-3">
                <Badge tone={r.attendance === "Absent" ? "red" : r.attendance === "Present" ? "emerald" : r.attendance === "Leave" ? "amber" : "blue"}>
                  {r.attendance || "Present"}
                </Badge>
              </td>
              <td className="py-3 px-3">
                <select 
                  className="text-xs border border-[#DFD9CE] rounded-lg px-2 py-1 bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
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
            <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
              <td className="py-3 px-3 font-medium text-[#181C1A]">{r.name}</td>
              <td className="py-3 px-3 text-[#181C1A] mv-mono font-semibold">₹{r.baseSalary || "85,000"}</td>
              <td className="py-3 px-3">
                <Badge tone={r.salaryStatus === "Paid" ? "emerald" : "amber"}>
                  {r.salaryStatus || "Pending"}
                </Badge>
              </td>
              <td className="py-3 px-3">
                {r.salaryStatus !== "Paid" && (
                  <button 
                    onClick={() => updateSalaryStatus(i, "Paid")}
                    className="text-xs font-bold text-[#2F5D50] hover:text-[#FCFBF8] bg-[#EEF4F1] hover:bg-[#2F5D50] border border-[#C8DDD4] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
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
        <Card className="p-6 sm:p-8 max-w-2xl mx-auto mv-fade-up">
          <h3 className="mv-serif text-xl font-semibold text-[#181C1A] mb-6 flex items-center gap-2">
            <UserPlus className="text-[#2F5D50]" size={20} /> Add New {type.slice(0, -1)}
          </h3>
          <form onSubmit={handleAdd} className="space-y-4">
            {type === "Doctors" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Doctor Full Name *</label>
                  <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]" placeholder="Dr. Rohan Mehta" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Specialization *</label>
                  <input required value={formData.dept} onChange={e=>setFormData({...formData, dept: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]" placeholder="Cardiology / General Medicine" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Age *</label>
                  <input type="number" min="22" max="99" required value={formData.age} onChange={e=>setFormData({...formData, age: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] mv-mono" placeholder="38" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Gender *</label>
                  <select value={formData.gender} onChange={e=>setFormData({...formData, gender: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Mobile Number *</label>
                  <input type="tel" required value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] mv-mono" placeholder="9876543210" />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Clinic / Residential Address *</label>
                  <input required value={formData.address} onChange={e=>setFormData({...formData, address: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]" placeholder="Room 304, OPD Wing B, Hospital Campus" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#9A6B42] uppercase tracking-wide">Doctor Login Email *</label>
                  <input type="email" required value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#E3D2BE] focus:outline-none focus:border-[#2F5D50] bg-[#F7F1E8]/50 text-[#181C1A]" placeholder="doctor.rohan@hospital.com" />
                  <p className="text-[11px] text-[#575B56]">Used by doctor to log into Hospital Doctor portal</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#9A6B42] uppercase tracking-wide">Doctor Login Password *</label>
                  <input type="password" required value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#E3D2BE] focus:outline-none focus:border-[#2F5D50] bg-[#F7F1E8]/50 text-[#181C1A]" placeholder="Set doctor password" />
                  <p className="text-[11px] text-[#575B56]">Hospital-provisioned password for this doctor</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Joining Date</label>
                  <input type="date" value={formData.joiningDate} onChange={e=>setFormData({...formData, joiningDate: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] mv-mono" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Base Salary (₹)</label>
                  <input type="number" value={formData.baseSalary} onChange={e=>setFormData({...formData, baseSalary: e.target.value})} className="w-full text-sm px-3.5 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] mv-mono" placeholder="150000" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Full Name</label>
                  <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#F6F3EC]/60 text-[#181C1A]" placeholder="e.g. Nurse Sunita" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">User ID</label>
                  <input required value={formData.id} onChange={e=>setFormData({...formData, id: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#F6F3EC]/60 text-[#181C1A] mv-mono" placeholder={`e.g. MV-${type.slice(0,2).toUpperCase()}-1042`} />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Role / Department</label>
                  <input required value={formData.dept} onChange={e=>setFormData({...formData, dept: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#F6F3EC]/60 text-[#181C1A]" placeholder="e.g. ICU Nurse" />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Joining Date</label>
                  <input type="date" required value={formData.joiningDate} onChange={e=>setFormData({...formData, joiningDate: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#F6F3EC]/60 text-[#181C1A] mv-mono" />
                </div>
                
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-[#575B56] uppercase tracking-wide">Base Salary (₹)</label>
                  <input type="number" required value={formData.baseSalary} onChange={e=>setFormData({...formData, baseSalary: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#F6F3EC]/60 text-[#181C1A] mv-mono" placeholder="e.g. 45000" />
                </div>
              </div>
            )}
            
            <div className="pt-4 flex justify-end border-t border-[#DFD9CE] mt-6">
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
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <StatCard icon={BedDouble} label="Total Beds" value={bedRecords.length} tone="blue" />
            <StatCard icon={Activity} label="Available" value={bedRecords.filter(b => b.status === 'AVAILABLE').length} tone="emerald" />
            <StatCard icon={User} label="Occupied" value={bedRecords.filter(b => b.status === 'OCCUPIED').length} tone="red" />
            <StatCard icon={ListOrdered} label="Reserved" value={bedRecords.filter(b => b.status === 'RESERVED').length} tone="cyan" />
            <StatCard icon={Sparkles} label="Cleaning/Maint" value={bedRecords.filter(b => ['CLEANING', 'MAINTENANCE'].includes(b.status)).length} tone="amber" />
          </div>
          
          <SectionCard title="Live Occupancy by Ward" icon={BedDouble}>
            <Table columns={["Ward", "Total Beds", "Available", "Occupied", "Reserved", "Cleaning", "Occupancy %"]} rows={aggregatedData} renderRow={(r, i) => {
              const occPct = r.total ? ((r.occupied / r.total) * 100) : 0;
              return (
              <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
                <td className="py-3 px-3 font-medium text-[#181C1A]">{r.ward}</td>
                <td className="py-3 px-3 text-[#575B56] mv-mono">{r.total}</td>
                <td className="py-3 px-3 font-bold text-[#2F5D50] mv-mono">{r.available}</td>
                <td className="py-3 px-3 font-bold text-[#A95335] mv-mono">{r.occupied}</td>
                <td className="py-3 px-3 font-bold text-[#9A6B42] mv-mono">{r.reserved}</td>
                <td className="py-3 px-3 text-[#575B56] mv-mono">{r.cleaning}</td>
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
              <h3 className="mv-serif font-semibold text-[#181C1A] mb-4 text-base">Add New Bed</h3>
              <div className="space-y-3">
                <select value={form.ward} onChange={e => setForm({...form, ward: e.target.value})} className="w-full text-sm p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]">
                  {BED_TYPES.map(w => <option key={w} value={w==='General'?'General Ward':w}>{w==='General'?'General Ward':w}</option>)}
                </select>
                <input placeholder="Room (e.g. 101)" value={form.room} onChange={e => setForm({...form, room: e.target.value})} className="w-full text-sm p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]" />
                <PrimaryButton onClick={handleAddBed} className="w-full justify-center">Add Bed</PrimaryButton>
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="mv-serif font-semibold text-[#181C1A] mb-4 text-base">Filters</h3>
              <select value={filterWard} onChange={e => setFilterWard(e.target.value)} className="w-full text-sm p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]">
                <option value="All">All Wards</option>
                {[...new Set(bedRecords.map(b => b.ward))].map(w => <option key={w} value={w}>{w}</option>)}
              </select>
            </Card>
          </div>
          
          <div className="lg:col-span-3">
            <SectionCard title="Bed List" icon={ListOrdered}>
              <Table columns={["ID", "Room", "Ward", "Status", "Patient", "Actions"]} rows={filteredBeds.slice(0, 50)} renderRow={(b, i) => (
                <tr key={b.id} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
                  <td className="py-3 px-3 font-semibold text-[#181C1A] mv-mono text-xs">{b.id}</td>
                  <td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{b.room}</td>
                  <td className="py-3 px-3 text-[#181C1A]">{b.ward}</td>
                  <td className="py-3 px-3"><Badge tone={{AVAILABLE: 'emerald', OCCUPIED: 'red', RESERVED: 'blue', CLEANING: 'amber', MAINTENANCE: 'slate', UNAVAILABLE: 'slate'}[b.status]}>{b.status}</Badge></td>
                  <td className="py-3 px-3 text-[#575B56]">{b.patient || '-'}</td>
                  <td className="py-3 px-3">
                    <select value="" onChange={(e) => {
                      const act = e.target.value;
                      if (act === 'Assign') handleAssign(b.id);
                      else if (act === 'Release') updateBedStatus(b.id, 'CLEANING', null);
                      else if (act === 'Mark Clean') updateBedStatus(b.id, 'AVAILABLE', null);
                      else if (act === 'Reserve') updateBedStatus(b.id, 'RESERVED');
                    }} className="text-xs px-2 py-1 rounded-lg border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]">
                      <option value="">Action...</option>
                      {b.status === 'AVAILABLE' && <option value="Assign">Assign Patient</option>}
                      {b.status === 'AVAILABLE' && <option value="Reserve">Reserve</option>}
                      {b.status === 'OCCUPIED' && <option value="Release">Release Bed</option>}
                      {b.status === 'CLEANING' && <option value="Mark Clean">Mark Clean</option>}
                    </select>
                  </td>
                </tr>
              )} />
              {filteredBeds.length > 50 && <p className="text-xs text-[#575B56] mt-4 text-center">Showing 50 of {filteredBeds.length} records...</p>}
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
      <SectionCard title="ICU occupancy" icon={Activity}><ProgressBar value={(occupied / total) * 100} tone="red" /><p className="text-xs text-[#575B56] mv-mono mt-2">{total - occupied} beds available</p></SectionCard>
    </div>
  );
}

function WardPage({ bedRecords }) {
  const wards = [...new Set(bedRecords.filter(b => b.ward && b.ward !== 'ICU').map(b => b.ward))];
  return (
    <div className="space-y-6">
      <PageHeader title="Ward" subtitle="General, pediatric, private, and emergency ward status" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {wards.map((w) => {
          const wBeds = bedRecords.filter(b => b.ward === w);
          const occ = wBeds.filter(b => b.status === 'OCCUPIED').length;
          const tot = wBeds.length;
          return (
          <Card key={w} className="p-5 mv-fade-up"><p className="text-sm font-semibold text-[#181C1A]">{w}</p><p className="text-2xl font-bold text-[#181C1A] mv-mono mt-2 mb-3">{occ}<span className="text-sm text-[#575B56] font-normal">/{tot}</span></p><ProgressBar value={tot ? (occ / tot) * 100 : 0} tone="blue" /></Card>
          )
        })}
      </div>
    </div>
  );
}


function OTPage({ otSchedule, onAddSurgery }) {
  const [modalOpen, setModalOpen] = React.useState(false);
  return (
    <div className="space-y-6">
      <SurgeryModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={onAddSurgery} />
      <PageHeader title="Operation Theatre" subtitle="Today's surgery schedule across all OTs" action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>Schedule surgery</PrimaryButton>} />
      <SectionCard title="OT schedule" icon={Syringe}>
        <Table columns={["OT", "Surgery", "Surgeon", "Time", "Status"]} rows={otSchedule || []} renderRow={(r, i) => (
          <tr key={r.id || i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3 px-3 font-medium text-[#181C1A]">{r.room}</td><td className="py-3 px-3 text-[#575B56]">{r.surgery}</td><td className="py-3 px-3 text-[#575B56]">{r.surgeon}</td><td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{r.time}</td><td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function BillingPage({ billing, onAddInvoice }) {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [selectedInvoice, setSelectedInvoice] = React.useState(null);
  const rows = billing || [];
  const collectedMtd = rows.filter(r => r.status === "Paid").reduce((s, r) => s + parseRupeeAmount(r.amount), 0);
  const pendingRows = rows.filter(r => r.status !== "Paid");
  const pendingDues = pendingRows.reduce((s, r) => s + parseRupeeAmount(r.amount), 0);

  const handleDownloadReceipt = (r) => {
    const htmlContent = `
      <html>
        <head>
          <title>Receipt_${r.invoice}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #DFD9CE; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: 800; color: #181C1A; }
            .row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #EDE8DF; }
            .label { color: #575B56; font-weight: 500; }
            .value { font-weight: 600; color: #181C1A; }
            .total { font-size: 20px; font-weight: 800; color: #2F5D50; margin-top: 20px; padding-top: 20px; border-top: 2px solid #DFD9CE; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">MediVerse Hospital</div>
            <div style="color: #575B56; margin-top: 5px;">Official Payment Receipt</div>
          </div>
          <div class="row"><span class="label">Invoice Number:</span><span class="value">${r.invoice}</span></div>
          <div class="row"><span class="label">Patient Name:</span><span class="value">${r.patient}</span></div>
          <div class="row"><span class="label">Payment Status:</span><span class="value" style="color: #2F5D50;">${r.status}</span></div>
          <div class="row total"><span class="label">Total Amount Paid:</span><span class="value">${r.amount}</span></div>
          
          <div style="margin-top: 60px; text-align: center; color: #575B56; font-size: 14px;">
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
      <NewInvoiceModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={onAddInvoice} />
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-[#181C1A]/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setSelectedInvoice(null)}>
          <Card className="p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#DFD9CE]">
              <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Invoice <span className="mv-mono text-base">{selectedInvoice.invoice}</span></h3>
              <button type="button" onClick={() => setSelectedInvoice(null)} className="text-[#575B56] hover:text-[#181C1A] cursor-pointer"><X size={18} /></button>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between py-2 border-b border-[#DFD9CE]/60"><span className="text-[#575B56]">Patient</span><span className="font-semibold text-[#181C1A]">{selectedInvoice.patient}</span></div>
              <div className="flex justify-between py-2 border-b border-[#DFD9CE]/60"><span className="text-[#575B56]">Amount</span><span className="mv-mono font-bold text-[#181C1A]">{selectedInvoice.amount}</span></div>
              <div className="flex justify-between py-2 border-b border-[#DFD9CE]/60"><span className="text-[#575B56]">Status</span><Badge tone={statusTone(selectedInvoice.status)}>{selectedInvoice.status}</Badge></div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <GhostButton onClick={() => setSelectedInvoice(null)}>Close</GhostButton>
              <PrimaryButton icon={Download} onClick={() => handleDownloadReceipt(selectedInvoice)}>Download Receipt</PrimaryButton>
            </div>
          </Card>
        </div>
      )}
      <PageHeader title="Billing" subtitle="Invoices and insurance claims" action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>New invoice</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-2">
        <StatCard icon={Wallet} label="Collected (MTD)" value={formatINRCompact(collectedMtd)} tone="emerald" />
        <StatCard icon={AlertTriangle} label="Pending dues" value={formatINRCompact(pendingDues)} tone="amber" />
        <StatCard icon={FileBarChart} label="Open invoices" value={pendingRows.length} tone="blue" />
      </div>
      <SectionCard title="Recent invoices" icon={Wallet}>
        <Table columns={["Patient", "Invoice", "Amount", "Status", "Actions"]} rows={rows} renderRow={(r, i) => (
          <tr key={r.invoice || i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3 px-3 font-medium text-[#181C1A]">{r.patient}</td>
            <td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{r.invoice}</td>
            <td className="py-3 px-3 text-[#181C1A] mv-mono font-semibold">{r.amount}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            <td className="py-3 px-3 text-right flex justify-end gap-3">
              <button type="button" aria-label={`View invoice ${r.invoice}`} onClick={() => setSelectedInvoice(r)} className="text-[#575B56] hover:text-[#2F5D50] transition-colors cursor-pointer" title="View Details"><Eye size={16} /></button>
              <button 
                type="button"
                aria-label={`Download receipt ${r.invoice}`}
                className="text-[#575B56] hover:text-[#2F5D50] transition-colors cursor-pointer" 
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C1A]/50 backdrop-blur-xs p-4">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl w-full max-w-md overflow-hidden mv-fade-up">
            <div className="p-5 border-b border-[#DFD9CE] flex justify-between items-center">
              <h3 className="mv-serif font-semibold text-xl text-[#181C1A]">Add New Inventory Item</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#575B56] hover:text-[#181C1A] cursor-pointer"><X size={20}/></button>
            </div>
            <form onSubmit={submitAddItem} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Item Name</label>
                <input required value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="e.g. Surgical Masks" className="w-full text-sm p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Category</label>
                  <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full text-sm p-2.5 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]">
                    <option>Pharmacy</option>
                    <option>PPE</option>
                    <option>Reagents</option>
                    <option>Hospital Supply</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Initial Stock</label>
                  <input type="number" required value={newStock} onChange={e => setNewStock(e.target.value)} className="w-full text-sm p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] mv-mono focus:outline-none focus:border-[#2F5D50]" />
                </div>
              </div>
              <div className="pt-2">
                <PrimaryButton type="submit" className="w-full justify-center py-2.5">Add to Inventory</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-[#DFD9CE]">
        {["stock", "transactions"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors cursor-pointer ${activeTab === tab ? "border-[#2F5D50] text-[#181C1A] bg-[#EDE8DF]/70" : "border-transparent text-[#575B56] hover:text-[#181C1A]"}`}>
            {tab === "stock" ? "Current Stock" : "Transaction Log"}
          </button>
        ))}
      </div>

      {activeTab === "stock" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]">
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <SectionCard title="Stock overview" icon={Boxes}>
            <Table columns={["ID", "Item", "Category", "Stock", "Reorder level", "Status"]} rows={filtered} renderRow={(r, i) => (
              <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
                <td className="py-3 px-3 text-xs text-[#575B56] mv-mono">{r.id}</td>
                <td className="py-3 px-3 font-medium text-[#181C1A]">{r.item}</td>
                <td className="py-3 px-3 text-[#575B56]">{r.category}</td>
                <td className="py-3 px-3 text-[#181C1A] mv-mono font-semibold">{r.stock}</td>
                <td className="py-3 px-3 text-[#575B56] mv-mono">{r.reorder}</td>
                <td className="py-3 px-3"><Badge tone={r.stock <= r.reorder ? "amber" : "emerald"}>{r.stock <= r.reorder ? "Low stock" : "In stock"}</Badge></td>
              </tr>
            )} />
          </SectionCard>
        </div>
      )}

      {activeTab === "transactions" && (
        <SectionCard title="Recent Transactions" icon={FileBarChart}>
          <Table columns={["TX ID", "Date", "Item", "Type", "Qty", "User"]} rows={txList} renderRow={(r, i) => (
            <tr key={i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
              <td className="py-3 px-3 text-xs text-[#575B56] mv-mono">{r.id}</td>
              <td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{r.date}</td>
              <td className="py-3 px-3 font-medium text-[#181C1A]">{r.item}</td>
              <td className="py-3 px-3"><Badge tone={{RECEIVED: 'emerald', USED: 'blue', ADJUSTED: 'amber'}[r.type]}>{r.type}</Badge></td>
              <td className="py-3 px-3 font-semibold text-[#181C1A] mv-mono">{r.qty > 0 ? `+${r.qty}` : r.qty}</td>
              <td className="py-3 px-3 text-[#575B56]">{r.user}</td>
            </tr>
          )} />
        </SectionCard>
      )}
    </div>
  );
}

const DEFAULT_BLOOD_STOCK = [
  { type: "O+", units: 5, capacity: 10 },
  { type: "O-", units: 1, capacity: 8 },
  { type: "A+", units: 4, capacity: 10 },
  { type: "A-", units: 1, capacity: 8 },
  { type: "B+", units: 3, capacity: 10 },
  { type: "B-", units: 1, capacity: 8 },
  { type: "AB+", units: 2, capacity: 6 },
  { type: "AB-", units: 1, capacity: 6 },
];

function getUnifiedBloodInventory() {
  try {
    const raw = localStorage.getItem("mediverse_bloodbank_inventory");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return DEFAULT_BLOOD_STOCK;
}

function BloodDashboardPage() {
  const [bloodStock, setBloodStock] = useState(getUnifiedBloodInventory);
  const [requests, setRequests] = useState(() => readLocalHospitalList("blood_requests", []));
  const [modalOpen, setModalOpen] = useState(false);
  const toast = useToast();

  React.useEffect(() => {
    const syncStock = () => setBloodStock(getUnifiedBloodInventory());
    window.addEventListener("storage", syncStock);
    apiCall("/hospital/blood-requests").then(data => {
      if (Array.isArray(data) && data.length > 0) {
        const localReqs = readLocalHospitalList("blood_requests", []);
        const mapped = data.map(r => ({
          id: r.id,
          bloodGroup: r.bloodGroup || r.type,
          units: r.units,
          urgency: r.urgency,
          status: r.status || "Pending"
        }));
        const seen = new Set(mapped.map(x => `${x.bloodGroup}-${x.units}-${x.urgency}`));
        setRequests([...mapped, ...localReqs.filter(x => !seen.has(`${x.bloodGroup}-${x.units}-${x.urgency}`))]);
      }
    }).catch(() => {});
    return () => window.removeEventListener("storage", syncStock);
  }, []);

  const totalUnits = bloodStock.reduce((sum, b) => sum + (Number(b.units) || 0), 0);
  const bloodAlerts = bloodStock
    .filter(b => b.capacity && (b.units / b.capacity) < 0.3)
    .map(b => ({
      type: b.type,
      units: b.units,
      capacity: b.capacity,
      message: `Critical shortage of ${b.type}`
    }));

  const handleRequestAdded = (newReq) => {
    const updated = [newReq, ...requests];
    setRequests(updated);
    writeLocalHospitalList("blood_requests", updated);
  };

  return (
    <div className="space-y-6">
      <RequestBloodModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSuccess={handleRequestAdded} />
      <PageHeader title="Blood Bank Dashboard" subtitle="Unified blood bank inventory & hospital blood requests" action={<PrimaryButton icon={Droplet} onClick={() => setModalOpen(true)}>Request Blood</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Droplet} label="Total units available" value={totalUnits} tone="red" />
        <StatCard icon={AlertTriangle} label="Critical alerts" value={bloodAlerts.length} sub={bloodAlerts.map(a => a.type).join(", ") || "All groups stable"} tone="amber" />
        <StatCard icon={ClipboardList} label="Hospital requests" value={requests.length} tone="blue" />
      </div>
      <SectionCard title="Low Stock Alerts from Blood Bank" icon={AlertTriangle}>
        <div className="space-y-3">
          {bloodAlerts.length === 0 ? (
            <EmptyState title="No critical shortages" detail="All blood groups are currently above 30% capacity." />
          ) : bloodAlerts.map(a => (
            <div key={a.type} className="p-4 rounded-xl border border-[#E8CFC5] bg-[#FBF2EE]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#FBF2EE] border border-[#E8CFC5] text-[#A95335] flex items-center justify-center font-bold mv-mono">{a.type}</div>
                <div>
                  <p className="text-sm font-bold text-[#181C1A]">{a.message}</p>
                  <p className="text-xs text-[#A95335] mt-1 mv-mono">{a.units} units remaining (Target: {a.capacity})</p>
                </div>
              </div>
              <PrimaryButton onClick={() => toast(`Urgency Broadcast Sent for ${a.type}.`)} className="bg-[#A95335] hover:bg-[#8E432A]">Broadcast Urgency</PrimaryButton>
            </div>
          ))}
        </div>
      </SectionCard>
      {requests.length > 0 && (
        <SectionCard title="Submitted Blood Requests" icon={Droplet}>
          <Table columns={["Blood Group", "Units", "Urgency", "Status"]} rows={requests} renderRow={(r, i) => (
            <tr key={r.id || i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
              <td className="py-3 px-3 font-bold text-[#181C1A] mv-mono">{r.bloodGroup || r.type}</td>
              <td className="py-3 px-3 text-[#575B56] mv-mono">{r.units}</td>
              <td className="py-3 px-3"><Badge tone={r.urgency === "Critical" ? "red" : r.urgency === "Urgent" ? "amber" : "blue"}>{r.urgency}</Badge></td>
              <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            </tr>
          )} />
        </SectionCard>
      )}
    </div>
  );
}

function ReportsPage({ bedRecords, billing }) {
  const toast = useToast();
  const handleDownloadReport = (title) => {
    const csv = `Report,${title}\nGenerated,${new Date().toISOString()}\nHospital,${hospital.name}\nTotal Beds,${(bedRecords || []).length}\nTotal Invoices,${(billing || []).length}\n`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, "_")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast(`${title} downloaded`);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Downloadable operational reports" action={<GhostButton icon={Filter} onClick={() => toast("Showing current cycle reports")}>Filter by date</GhostButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {["Monthly Revenue Report", "Bed Occupancy Report", "Staff Attendance Report", "Patient Admission Report"].map((r) => (
          <Card key={r} className="p-5 flex items-center justify-between mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center"><FileBarChart size={18} /></div><p className="text-sm font-semibold text-[#181C1A]">{r}</p></div><button type="button" aria-label={`Download ${r}`} onClick={() => handleDownloadReport(r)} className="text-[#2F5D50] hover:text-[#181C1A] p-2 rounded-lg hover:bg-[#EDE8DF] cursor-pointer"><Download size={16} /></button></Card>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPage({ bedRecords }) {
  const safeBeds = Array.isArray(bedRecords) ? bedRecords : [];
  const wardCounts = {};
  safeBeds.forEach(b => {
    if (b?.ward) wardCounts[b.ward] = (wardCounts[b.ward] || 0) + 1;
  });
  const bedPie = Object.entries(wardCounts).map(([name, value]) => ({ name, value }));
  const COLORS = ["#2F5D50", "#9A6B42", "#A95335", "#181C1A", "#6E7670"];
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Hospital-wide performance metrics" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Revenue trend (₹ Lakhs)" icon={TrendingUp} className="lg:col-span-2">
          <div className="h-64"><ResponsiveContainer width="100%" height={240}><BarChart data={revenueTrend} margin={{ left: 10, right: 16, top: 10, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => `₹${v}L`} /><Tooltip contentStyle={{ backgroundColor: "#FCFBF8", border: "1px solid #DFD9CE", borderRadius: 12, fontSize: 12, color: "#181C1A" }} /><Bar dataKey="revenue" fill="#2F5D50" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title="Bed distribution" icon={BedDouble}>
          <div className="h-64"><ResponsiveContainer width="100%" height={240}><PieChart><Pie data={bedPie} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={42} outerRadius={68} paddingAngle={2} stroke="none" label={({ name, value }) => `${value}`}>{bedPie.map((e, i) => <Cell key={e.name || i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ backgroundColor: "#FCFBF8", border: "1px solid #DFD9CE", borderRadius: 12, fontSize: 12, color: "#181C1A" }} /><Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 11, color: "#575B56" }} /></PieChart></ResponsiveContainer></div>
        </SectionCard>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [toggles, setToggles] = useState({ autoAssign: true, alerts: true });
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({ name: hospital.name, type: hospital.type, admin: hospital.admin });
  const toast = useToast();
  const flip = (k) => setToggles((t) => ({ ...t, [k]: !t[k] }));
  const Toggle = ({ k, label, detail }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-[#181C1A]">{label}</p>
        {detail && <p className="text-xs text-[#575B56] mt-0.5">{detail}</p>}
      </div>
      <button type="button" role="switch" aria-checked={toggles[k]} aria-label={label} onClick={() => flip(k)} className={`h-6 w-11 rounded-full transition-colors relative shrink-0 cursor-pointer ${toggles[k] ? "bg-[#2F5D50]" : "bg-[#DFD9CE]"}`}>
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 bg-[#FCFBF8] rounded-full transition-transform ${toggles[k] ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );
  const saveProfile = (e) => {
    e.preventDefault();
    try {
      const s = getRawSession() || {};
      localStorage.setItem("mediverse_session", JSON.stringify({ ...s, hospitalName: profile.name, name: profile.name, type: profile.type, admin: profile.admin }));
    } catch (err) {}
    setEditing(false);
    toast("Hospital profile updated!");
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Hospital configuration and preferences" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Hospital profile" icon={Building2}>
          {editing ? (
            <form onSubmit={saveProfile} className="space-y-3">
              <input className="w-full text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Hospital Name" required />
              <input className="w-full text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]" value={profile.type} onChange={e => setProfile({ ...profile, type: e.target.value })} placeholder="Hospital Type" required />
              <input className="w-full text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]" value={profile.admin} onChange={e => setProfile({ ...profile, admin: e.target.value })} placeholder="Admin Name" required />
              <div className="flex gap-2">
                <GhostButton type="button" onClick={() => setEditing(false)}>Cancel</GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          ) : (
            <>
              <div className="space-y-2 text-sm text-[#181C1A]"><p><span className="text-[#575B56]">Name:</span> {profile.name}</p><p><span className="text-[#575B56]">ID:</span> <span className="mv-mono">{hospital.id}</span></p><p><span className="text-[#575B56]">Type:</span> {profile.type}</p><p><span className="text-[#575B56]">Admin:</span> {profile.admin}</p></div>
              <GhostButton icon={Edit} className="w-full justify-center mt-4" onClick={() => setEditing(true)}>Edit details</GhostButton>
            </>
          )}
        </SectionCard>
        <SectionCard title="Operational preferences" icon={Settings}><div className="divide-y divide-[#DFD9CE]/60"><Toggle k="autoAssign" label="Auto-assign beds" detail="Automatically assign available beds on admission" /><Toggle k="alerts" label="Capacity alerts" detail="Notify admins when occupancy exceeds 90%" /></div></SectionCard>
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
    let mounted = true;
    async function loadDoctors() {
      const localDocs = readLocalHospitalList("doctors", []);
      const fallbackCombined = [...localDocs, ...doctorsList.filter(d => !localDocs.some(l => (l.email || l.name) === (d.email || d.name)))];
      try {
        const data = await apiCall('/admin/doctors');
        if (!mounted) return;
        const apiMapped = Array.isArray(data) ? data.map(d => ({
          id: d.id,
          doctorId: d.doctorId,
          name: d.name,
          specialty: d.specialty || d.department || 'General',
          slots: 'View Calendar',
          available: '6 / day',
          booked: '2 / day',
          status: 'Active'
        })) : [];
        const combined = apiMapped.length > 0 ? apiMapped : fallbackCombined.map((d, idx) => ({
          id: d.id || idx + 1,
          doctorId: d.id,
          name: d.name,
          specialty: d.dept || 'General',
          slots: 'View Calendar',
          available: '6 / day',
          booked: '2 / day',
          status: d.status === 'Off duty' ? 'On Leave' : 'Active'
        }));
        setSchedules(combined);
      } catch(err) {
        if (!mounted) return;
        console.warn('DoctorSchedules fallback to local/default list:', err?.message || err);
        setSchedules(fallbackCombined.map((d, idx) => ({
          id: d.id || idx + 1,
          doctorId: d.id,
          name: d.name,
          specialty: d.dept || 'General',
          slots: 'View Calendar',
          available: '6 / day',
          booked: '2 / day',
          status: d.status === 'Off duty' ? 'On Leave' : 'Active'
        })));
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadDoctors();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 animate-pulse">Loading doctor schedules...</div>;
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
        
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex gap-2">
            <GhostButton icon={ArrowLeft} onClick={() => setCurrentWeek(w => w - 1)}>Prev Week</GhostButton>
            <GhostButton onClick={() => setCurrentWeek(0)}>This Week</GhostButton>
            <GhostButton icon={ArrowRight} onClick={() => setCurrentWeek(w => w + 1)}>Next Week</GhostButton>
          </div>
          <div className="flex gap-3 text-sm text-[#181C1A]">
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-[#2F5D50]"></div> Available</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-[#9A6B42]"></div> Booked</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-[#DFD9CE]"></div> Blocked</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {days.map((day, idx) => {
            const date = new Date();
            date.setDate(date.getDate() - date.getDay() + 1 + idx + (currentWeek * 7));
            const isPast = date < new Date(new Date().setHours(0,0,0,0));
            
            return (
              <div key={day} className={`bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-4 ${isPast ? 'opacity-50' : ''}`}>
                <div className="text-center mb-4 pb-3 border-b border-[#DFD9CE]">
                  <div className="text-xs font-bold text-[#575B56] uppercase tracking-wider">{day}</div>
                  <div className={`mv-mono text-xl font-bold mt-1 ${isPast ? 'text-[#575B56]' : 'text-[#181C1A]'}`}>{date.getDate()}</div>
                </div>

                {selectedDoctor.status === "On Leave" ? (
                  <div className="py-8 text-center text-[#575B56] text-sm font-semibold flex flex-col items-center gap-2">
                    <AlertCircle size={20} className="text-[#9A6B42]" />
                    On Leave
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[9, 10, 11, 14, 15, 16].map(hour => {
                      const hash = (idx * 7 + hour + currentWeek) % 10;
                      const isBooked = hash < 4;
                      const isAvailable = hash >= 4 && hash < 9;
                      
                      const timeStr = hour > 12 ? `${hour-12}:00 PM` : `${hour}:00 AM`;
                      
                      let bgClass = "bg-[#EDE8DF]/60 text-[#575B56] border border-[#DFD9CE]";
                      if (isBooked) bgClass = "bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE] font-semibold";
                      if (isAvailable) bgClass = "bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4] font-semibold cursor-pointer hover:bg-[#DFECE6] transition-colors";
                      if (isPast) bgClass = "bg-[#EDE8DF]/40 text-[#575B56]/50 border border-transparent";
                      
                      return (
                        <div key={hour} className={`mv-mono text-xs p-2.5 rounded-xl text-center ${bgClass}`}>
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
          <tr key={r.id || i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3 px-3">
              <div className="flex items-center gap-3">
                <Avatar name={r.name} size={8} />
                <span className="font-semibold text-[#181C1A]">{r.name}</span>
              </div>
            </td>
            <td className="py-3 px-3 text-[#575B56]">{r.specialty}</td>
            <td className="py-3 px-3 text-[#575B56]">{r.slots}</td>
            <td className="py-3 px-3 font-semibold text-[#2F5D50] mv-mono">{r.available}</td>
            <td className="py-3 px-3 font-semibold text-[#9A6B42] mv-mono">{r.booked}</td>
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

function EmergencyDispatchPage({ bedRecords, go }) {
  const toast = useToast();
  const [dispatches, setDispatches] = useState(() => readLocalHospitalList("dispatches", [
    { id: "SOS-108-01", patient: "Trauma Case — Western Express Hwy", unit: "AMB-01 (ALS)", priority: "Critical", status: "En Route", eta: "6 mins", time: "10:12 AM" },
    { id: "SOS-108-02", patient: "Cardiac Transfer — Bandra West", unit: "AMB-03 (Cardiac)", priority: "Urgent", status: "Dispatched", eta: "9 mins", time: "10:25 AM" },
  ]));
  const [form, setForm] = useState({ patient: "", location: "", unit: "AMB-02 (ALS)", priority: "Critical" });

  const emergencyBeds = (bedRecords || []).filter(b => b.ward === "Emergency");
  const availTrauma = emergencyBeds.filter(b => b.status === "AVAILABLE").length;

  const handleDispatch = (e) => {
    e.preventDefault();
    if (!form.patient.trim() || !form.location.trim()) return;
    const entry = {
      id: `SOS-108-${Math.floor(10 + Math.random() * 89)}`,
      patient: `${form.patient.trim()} — ${form.location.trim()}`,
      unit: form.unit,
      priority: form.priority,
      status: "Dispatched",
      eta: "8 mins",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    const updated = [entry, ...dispatches];
    setDispatches(updated);
    writeLocalHospitalList("dispatches", updated);
    setForm({ patient: "", location: "", unit: "AMB-02 (ALS)", priority: "Critical" });
    toast(`Ambulance ${entry.unit} dispatched (${entry.id})`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SOS 108 & Ambulance Dispatch"
        subtitle="Rapid GPS ambulance dispatch, trauma bay readiness, and live emergency triage"
        action={<GhostButton icon={BedDouble} onClick={() => go("beds")}>Manage Trauma Beds</GhostButton>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Ambulance} label="Active Dispatches" value={dispatches.length} tone="red" />
        <StatCard icon={HeartPulse} label="Trauma Bays Available" value={`${availTrauma}/${emergencyBeds.length}`} tone="emerald" />
        <StatCard icon={Activity} label="Ambulance Fleet Ready" value="4 Units" tone="blue" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Dispatch Ambulance" icon={Ambulance}>
          <form onSubmit={handleDispatch} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Patient / Incident Details *</label>
              <input required value={form.patient} onChange={e => setForm({ ...form, patient: e.target.value })} placeholder="e.g. Chest pain / Road trauma" className="w-full text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#A95335]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Pickup Location *</label>
              <input required value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Sion Circle, Mumbai" className="w-full text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#A95335]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Unit</label>
                <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="w-full text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]">
                  <option>AMB-01 (ALS)</option>
                  <option>AMB-02 (ALS)</option>
                  <option>AMB-03 (Cardiac)</option>
                  <option>AMB-04 (BLS)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Priority</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="w-full text-sm px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]">
                  <option>Critical</option>
                  <option>Urgent</option>
                  <option>Standard</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#A95335] hover:bg-[#8E432A] text-[#FCFBF8] text-sm font-bold cursor-pointer transition-colors">
              Dispatch SOS Ambulance
            </button>
          </form>
        </SectionCard>
        <SectionCard title="Live Dispatch Queue" icon={Siren} className="lg:col-span-2">
          <Table columns={["Dispatch ID", "Incident & Location", "Unit", "Priority", "ETA", "Status"]} rows={dispatches} renderRow={(d, i) => (
            <tr key={d.id || i} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
              <td className="py-3 px-3 mv-mono text-xs font-bold text-[#A95335]">{d.id}</td>
              <td className="py-3 px-3 font-medium text-[#181C1A]">{d.patient}</td>
              <td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{d.unit}</td>
              <td className="py-3 px-3"><Badge tone={d.priority === "Critical" ? "red" : d.priority === "Urgent" ? "amber" : "blue"}>{d.priority}</Badge></td>
              <td className="py-3 px-3 text-[#575B56] mv-mono text-xs">{d.eta}</td>
              <td className="py-3 px-3"><Badge tone="emerald">{d.status}</Badge></td>
            </tr>
          )} />
        </SectionCard>
      </div>
    </div>
  );
}

const DoctorsDirectoryPage = (props) => <EnhancedPeoplePage {...props} type="Doctors" rows={doctorsList} />;
const NursesDirectoryPage = (props) => <EnhancedPeoplePage {...props} type="Nurses" rows={nursesList} />;
const StaffDirectoryPage = (props) => <EnhancedPeoplePage {...props} type="Staff" rows={staffList} />;

const PAGES = {
  dashboard: DashboardPage, departments: DepartmentsPage,
  doctors: DoctorsDirectoryPage,
  nurses: NursesDirectoryPage,
  staff: StaffDirectoryPage,
  schedules: DoctorSchedulesPage,
  beds: BedsPage, icu: ICUPage, ward: WardPage, ot: OTPage,
  emergency: EmergencyDispatchPage,
  billing: BillingPage, inventory: InventoryPage, blood: BloodDashboardPage, reports: ReportsPage, analytics: AnalyticsPage, settings: SettingsPage,
};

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
          <span className="text-[9px] uppercase tracking-wider font-bold text-[#9A6B42] bg-[#F7F1E8] px-2 py-0.5 rounded-full border border-[#E3D2BE] mt-1 w-fit">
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
          className="fixed inset-0 bg-[#181C1A]/40 backdrop-blur-xs z-40 lg:hidden" 
          onClick={() => setMobileOpen(false)} 
        />
      )}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen mv-sidebar-matching z-50 flex flex-col transition-all duration-300 ${
        collapsed ? "w-20" : "w-72"
      } ${mobileOpen ? "translate-x-0 visible pointer-events-auto" : "max-lg:-translate-x-full max-lg:invisible max-lg:pointer-events-none lg:translate-x-0 lg:visible lg:pointer-events-auto"}`}>
        
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#DFD9CE] shrink-0">
          <Logo collapsed={collapsed} />
          <button 
            type="button"
            aria-label="Close navigation"
            className="lg:hidden text-[#575B56] hover:text-[#181C1A] p-1 rounded-lg cursor-pointer" 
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
                <p className="text-[10px] uppercase tracking-widest text-[#575B56] font-bold px-3 mb-2 flex items-center justify-between">
                  <span>{group.group}</span>
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => { 
                  const isActive = active === item.id; 
                  return (
                    <button 
                      type="button"
                      key={item.id} 
                      onClick={() => { go(item.id); setMobileOpen(false); }} 
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
                        isActive 
                          ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" 
                          : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
                      }`}
                    >
                      <item.icon size={17} className={`shrink-0 ${isActive ? "text-[#2F5D50]" : "text-[#575B56]"}`} />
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
          <div className="p-3 mx-3 mb-2 rounded-2xl bg-[#FBF2EE] border border-[#E8CFC5] shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase text-[#A95335] tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#A95335] animate-ping"></span>
                Emergency Ops
              </span>
              <span className="mv-mono text-[9px] font-bold text-[#A95335] bg-[#FCFBF8] border border-[#E8CFC5] px-1.5 py-0.5 rounded">24/7</span>
            </div>
            <p className="text-[11px] text-[#575B56] font-medium leading-snug">
              Rapid ambulance GPS dispatch & live trauma triage.
            </p>
            <button
              type="button"
              onClick={() => { go("emergency"); setMobileOpen(false); }}
              className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-[#A95335] hover:bg-[#8E432A] text-[#FCFBF8] text-[11px] font-bold transition-all cursor-pointer"
            >
              <Ambulance size={13} /> Launch SOS Dispatch
            </button>
          </div>
        )}

        {/* Footer Actions */}
        <div className="p-3 border-t border-[#DFD9CE] shrink-0 space-y-1">
          <button 
            type="button"
            onClick={() => setCollapsed((c) => !c)} 
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-[#575B56] hover:bg-[#EDE8DF]/60 hover:text-[#181C1A] text-xs font-semibold cursor-pointer transition-colors"
          >
            {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse Sidebar</>}
          </button>
          
          <button 
            type="button"
            onClick={() => { 
              localStorage.removeItem("mediverse_session"); 
              window.location.href = "/auth.html?role=hospital"; 
            }} 
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#575B56] hover:bg-[#FBF2EE] hover:text-[#A95335] text-xs font-semibold cursor-pointer transition-colors"
          >
            <LogOut size={16} /> {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ active, go, setMobileOpen, bedRecords, departments, billing }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const meta = PAGE_TITLES[active];

  const icuBeds = (bedRecords || []).filter(b => b.ward === "ICU");
  const icuOcc = icuBeds.filter(b => b.status === "OCCUPIED").length;

  const q = searchQuery.trim().toLowerCase();
  const searchResults = q ? [
    ...doctorsList.filter(d => d.name.toLowerCase().includes(q) || d.dept.toLowerCase().includes(q)).map(d => ({ label: d.name, sub: `${d.dept} · Doctor`, target: "doctors" })),
    ...(bedRecords || []).filter(b => b.id.toLowerCase().includes(q) || b.ward.toLowerCase().includes(q) || (b.patient || "").toLowerCase().includes(q)).map(b => ({ label: `${b.id} (${b.ward})`, sub: b.patient || b.status, target: "beds" })),
    ...(departments || []).filter(d => d.name.toLowerCase().includes(q)).map(d => ({ label: d.name, sub: "Department", target: "departments" })),
    ...(billing || []).filter(b => b.patient.toLowerCase().includes(q) || b.invoice.toLowerCase().includes(q)).map(b => ({ label: `${b.invoice} · ${b.patient}`, sub: `${b.amount} · ${b.status}`, target: "billing" })),
  ].slice(0, 6) : [];
  
  const handleSignOut = () => {
    localStorage.removeItem("mediverse_session");
    window.location.href = "/auth.html?role=hospital";
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#DFD9CE] flex items-center justify-between px-4 sm:px-6 gap-3">
      {/* Mobile toggle & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button 
          type="button"
          aria-label="Open navigation menu"
          className="lg:hidden text-[#575B56] hover:text-[#181C1A] p-1.5 rounded-xl hover:bg-[#EDE8DF] cursor-pointer" 
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-[#575B56] truncate">
            <Home size={12} className="text-[#2F5D50]" />
            <span>MediVerse</span>
            <ChevronRight size={11} className="text-[#DFD9CE]" />
            <span className="text-[#2F5D50]">{String(hospital?.name || "Surana Hospital").split(",")[0]}</span>
            <ChevronRight size={11} className="text-[#DFD9CE]" />
            <span>{meta?.group || "Overview"}</span>
          </div>
          <p className="mv-serif text-base sm:text-lg font-semibold text-[#181C1A] tracking-tight truncate">
            {meta?.label || "Hospital Overview"}
          </p>
        </div>
      </div>

      {/* Global Interactive Search Input */}
      <div className="hidden md:flex items-center flex-1 max-w-md lg:max-w-lg mx-2 relative">
        <div className="relative w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#575B56] pointer-events-none" />
          <input 
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search doctors, beds, invoices..." 
            className="w-full bg-[#F6F3EC] focus:bg-[#FCFBF8] text-xs border border-[#DFD9CE] focus:border-[#2F5D50] rounded-xl pl-9 pr-3 py-2.5 text-[#181C1A] outline-none transition-all placeholder:text-[#575B56]/70" 
          />
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] py-1.5 z-50">
              {searchResults.map((res, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => { go(res.target); setSearchQuery(""); }}
                  className="w-full text-left px-4 py-2 hover:bg-[#EDE8DF]/60 flex items-center justify-between text-xs cursor-pointer"
                >
                  <span className="font-bold text-[#181C1A]">{res.label}</span>
                  <span className="text-[11px] text-[#575B56]">{res.sub}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Badges */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Live ICU Telemetry Pill */}
        <button
          type="button"
          onClick={() => go("icu")}
          className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4] text-xs font-bold mv-mono cursor-pointer hover:bg-[#DFECE6] transition-colors"
        >
          <span className="h-2 w-2 rounded-full bg-[#2F5D50] animate-pulse"></span>
          ICU: {icuOcc}/{icuBeds.length} Occupied
        </button>

        {/* SOS Emergency button */}
        <button 
          type="button"
          onClick={() => go("emergency")}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FBF2EE] hover:bg-[#F5E4DD] text-[#A95335] border border-[#E8CFC5] text-xs font-bold mv-mono transition-all cursor-pointer"
        >
          <span className="h-2 w-2 rounded-full bg-[#A95335] animate-ping"></span>
          <Ambulance size={14} className="text-[#A95335]" /> SOS 108
        </button>

        {/* Notifications */}
        <div className="relative">
          <button 
            type="button"
            aria-label="Notifications"
            onClick={() => setNotifOpen(n => !n)}
            className="relative h-10 w-10 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] hover:border-[#9A6B42] text-[#575B56] flex items-center justify-center hover:bg-[#EDE8DF] transition-colors cursor-pointer"
          >
            <Bell size={18} />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#A95335] text-[#FCFBF8] text-[9px] mv-mono flex items-center justify-center font-bold">
              3
            </span>
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-3 z-50 mv-fade-up">
              <p className="text-xs font-bold text-[#181C1A] pb-2 border-b border-[#DFD9CE]">Command Alerts</p>
              <div className="divide-y divide-[#DFD9CE]/60 text-xs text-[#181C1A]">
                <button type="button" onClick={() => { go("icu"); setNotifOpen(false); }} className="w-full text-left py-2 hover:bg-[#EDE8DF]/50 rounded px-1.5 cursor-pointer">ICU occupancy: <span className="mv-mono font-semibold">{icuOcc}/{icuBeds.length}</span> beds occupied</button>
                <button type="button" onClick={() => { go("blood"); setNotifOpen(false); }} className="w-full text-left py-2 hover:bg-[#EDE8DF]/50 rounded px-1.5 cursor-pointer">Blood Bank low stock alerts active</button>
                <button type="button" onClick={() => { go("emergency"); setNotifOpen(false); }} className="w-full text-left py-2 hover:bg-[#EDE8DF]/50 rounded px-1.5 cursor-pointer">SOS 108 telemetry standby</button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            type="button"
            onClick={() => setMenuOpen((m) => !m)} 
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-[#EDE8DF]/60 transition-colors cursor-pointer"
          >
            <div className="h-9 w-9 rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center text-xs font-bold mv-mono">
              {String(hospital?.admin || "Surana Admin").split(/\s+/).filter(Boolean).map(n => n[0] || "").slice(0, 2).join("") || "SA"}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-[#181C1A] leading-tight">
                {String(hospital?.admin || "Surana Admin").split(" ")[0]}
              </p>
              <p className="text-[10px] font-semibold text-[#575B56]">
                Command Admin
              </p>
            </div>
            <ChevronDown size={14} className="text-[#575B56] hidden sm:block" />
          </button>

          {menuOpen && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 mt-2 w-56 bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] py-2 mv-fade-up z-[9999]"
            >
              <div className="px-4 py-2 border-b border-[#DFD9CE]">
                <p className="text-xs font-bold text-[#181C1A]">{hospital.admin}</p>
                <p className="text-[10px] text-[#575B56] truncate">{hospital.email}</p>
              </div>
              <button 
                type="button"
                onClick={() => { setMenuOpen(false); go("settings"); }} 
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#181C1A] hover:bg-[#EDE8DF]/60 flex items-center gap-2.5 cursor-pointer"
              >
                <User size={15} className="text-[#575B56]" /> Admin Profile
              </button>
              <button 
                type="button"
                onClick={() => { setMenuOpen(false); go("settings"); }} 
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#181C1A] hover:bg-[#EDE8DF]/60 flex items-center gap-2.5 cursor-pointer"
              >
                <Settings size={15} className="text-[#575B56]" /> Hospital Config
              </button>
              <div className="pt-1 border-t border-[#DFD9CE]">
                <button 
                  type="button"
                  onClick={handleSignOut} 
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#A95335] hover:bg-[#FBF2EE] flex items-center gap-2.5 cursor-pointer"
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
          <div key={t.id} className={`px-4 py-2.5 rounded-xl text-[#FCFBF8] text-sm font-semibold mv-fade-up ${t.type === 'error' ? 'bg-[#A95335]' : 'bg-[#2F5D50]'}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function parseDurationMinutes(raw) {
  const str = String(raw || "").trim().toLowerCase();
  const num = parseFloat(str);
  if (Number.isNaN(num) || num <= 0) return 60;
  if (str.includes("hr") || str.includes("hour")) return Math.round(num * 60);
  return Math.round(num);
}

function SurgeryModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = React.useState({ patientName: '', surgery: '', surgeon: '', room: '', date: '', time: '', duration: '', priority: 'Normal' });
  const [error, setError] = React.useState('');
  const toast = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const durationMins = parseDurationMinutes(form.duration);
    const payload = {
      patientName: form.patientName.trim(),
      procedureName: form.surgery.trim(),
      surgeonName: form.surgeon.trim(),
      otRoom: form.room.trim(),
      scheduledDate: form.date,
      startTime: form.time,
      estimatedDurationMinutes: durationMins,
      priority: form.priority,
      status: 'Scheduled'
    };
    const localRecord = {
      id: `SURG-${Date.now()}`,
      room: payload.otRoom,
      surgery: payload.procedureName,
      surgeon: payload.surgeonName,
      time: payload.startTime,
      date: payload.scheduledDate,
      status: payload.status
    };
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/surgeries`, {
        method: 'POST',
        headers: getHospitalAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.status === 409) {
        setError('Conflict: The OT or surgeon is already booked for this time.');
        return;
      }
      if (res.ok) {
        const created = await res.json().catch(() => null);
        if (created?.id) localRecord.id = created.id;
      }
    } catch (err) {
      console.warn('Surgery saved locally (offline mode):', err?.message);
    }
    toast('Surgery scheduled successfully!');
    if (onSuccess) onSuccess(localRecord);
    setForm({ patientName: '', surgery: '', surgeon: '', room: '', date: '', time: '', duration: '', priority: 'Normal' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#181C1A]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <Card className="p-6 w-full max-w-lg">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A] mb-4">Schedule Surgery</h2>
        {error && <p className="text-[#A95335] text-sm mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" placeholder="Patient Name" required value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value})} />
          <input className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" placeholder="Procedure" required value={form.surgery} onChange={e => setForm({...form, surgery: e.target.value})} />
          <input className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" placeholder="Surgeon" required value={form.surgeon} onChange={e => setForm({...form, surgeon: e.target.value})} />
          <input className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" placeholder="OT Room" required value={form.room} onChange={e => setForm({...form, room: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <input type="date" className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm mv-mono focus:outline-none focus:border-[#2F5D50]" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            <input type="time" className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm mv-mono focus:outline-none focus:border-[#2F5D50]" required value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input type="text" className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm mv-mono focus:outline-none focus:border-[#2F5D50]" placeholder="Duration (mins, e.g. 90)" required value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} />
            <select className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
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
  const [form, setForm] = React.useState({ name: '', headDoctor: '', capacity: '30' });
  const toast = useToast();
  if (!isOpen) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    const deptName = form.name.trim();
    if (!deptName) return;
    const headDoctor = form.headDoctor.trim() || 'Dr. Duty Head';
    const capacity = parseInt(form.capacity, 10) || 30;
    const payload = { name: deptName, headDoctor, capacity };
    const newDept = { id: `DEPT-${Date.now()}`, name: deptName, headDoctor, capacity, doctors: 1, patients: 0, occupancy: 0 };
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/departments`, {
        method: 'POST',
        headers: getHospitalAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const created = await res.json().catch(() => null);
        if (created?.id) newDept.id = created.id;
      }
    } catch(err) {
      console.warn('Department saved locally (offline mode):', err?.message);
    }
    toast('Department added successfully!');
    if (onSuccess) onSuccess(newDept);
    setForm({ name: '', headDoctor: '', capacity: '30' });
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-[#181C1A]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <Card className="p-6 w-full max-w-sm">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A] mb-4">Add Department</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" placeholder="Department Name (e.g. Oncology)" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} />
          <input className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" placeholder="Head Doctor (e.g. Dr. Mehta)" value={form.headDoctor} onChange={e=>setForm({...form, headDoctor: e.target.value})} />
          <input type="number" min="1" className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm mv-mono focus:outline-none focus:border-[#2F5D50]" placeholder="Bed Capacity (e.g. 30)" value={form.capacity} onChange={e=>setForm({...form, capacity: e.target.value})} />
          <div className="flex justify-end gap-2 pt-2">
            <GhostButton type="button" onClick={onClose}>Cancel</GhostButton>
            <PrimaryButton type="submit">Add</PrimaryButton>
          </div>
        </form>
      </Card>
    </div>
  );
}

function NewInvoiceModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = React.useState({ patient: '', amount: '', status: 'Pending' });
  const toast = useToast();
  if (!isOpen) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(form.amount) || 0;
    const invoiceNumber = `INV-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      patientName: form.patient.trim(),
      invoiceNumber,
      amount: numericAmount,
      status: form.status || 'Pending',
      date: new Date().toISOString()
    };
    const localInv = {
      patient: payload.patientName,
      invoice: payload.invoiceNumber,
      amount: `₹${numericAmount.toLocaleString('en-IN')}`,
      status: payload.status
    };
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/invoices`, {
        method: 'POST',
        headers: getHospitalAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const created = await res.json().catch(() => null);
        if (created?.invoiceNumber) localInv.invoice = created.invoiceNumber;
      }
    } catch(err) {
      console.warn('Invoice saved locally (offline mode):', err?.message);
    }
    toast('Invoice created successfully!');
    if (onSuccess) onSuccess(localInv);
    setForm({ patient: '', amount: '', status: 'Pending' });
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-[#181C1A]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <Card className="p-6 w-full max-w-sm">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A] mb-4">New Invoice</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" placeholder="Patient Name" value={form.patient} onChange={e=>setForm({...form, patient: e.target.value})} />
          <input required type="number" min="1" className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm mv-mono focus:outline-none focus:border-[#2F5D50]" placeholder="Amount (₹)" value={form.amount} onChange={e=>setForm({...form, amount: e.target.value})} />
          <select className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" value={form.status} onChange={e=>setForm({...form, status: e.target.value})}>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Insurance claim">Insurance claim</option>
          </select>
          <div className="flex justify-end gap-2 pt-2">
            <GhostButton type="button" onClick={onClose}>Cancel</GhostButton>
            <PrimaryButton type="submit">Generate</PrimaryButton>
          </div>
        </form>
      </Card>
    </div>
  );
}

function RequestBloodModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = React.useState({ type: 'O+', units: 1, urgency: 'Normal' });
  const toast = useToast();
  if (!isOpen) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    const unitsNum = parseInt(form.units, 10) || 1;
    const payload = {
      bloodGroup: form.type,
      units: unitsNum,
      urgency: form.urgency,
      status: 'Pending'
    };
    const localReq = { id: `BR-${Date.now().toString().slice(-4)}`, ...payload };
    try {
      const res = await fetch(`${BACKEND_URL}/api/hospital/blood-requests`, {
        method: 'POST',
        headers: getHospitalAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const created = await res.json().catch(() => null);
        if (created?.id) localReq.id = created.id;
      }
    } catch(err) {
      console.warn('Blood request saved locally (offline mode):', err?.message);
    }
    toast('Blood request submitted!');
    if (onSuccess) onSuccess(localReq);
    setForm({ type: 'O+', units: 1, urgency: 'Normal' });
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-[#181C1A]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <Card className="p-6 w-full max-w-sm">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A] mb-4">Request Blood</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <select className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" value={form.type} onChange={e=>setForm({...form, type: e.target.value})}><option>A+</option><option>O+</option><option>B+</option><option>AB+</option><option>A-</option><option>O-</option><option>B-</option><option>AB-</option></select>
          <input required type="number" min="1" className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm mv-mono focus:outline-none focus:border-[#2F5D50]" placeholder="Units" value={form.units} onChange={e=>setForm({...form, units: e.target.value})} />
          <select className="w-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] p-2.5 rounded-xl text-sm focus:outline-none focus:border-[#2F5D50]" value={form.urgency} onChange={e=>setForm({...form, urgency: e.target.value})}><option>Normal</option><option>Urgent</option><option>Critical</option></select>
          <div className="flex justify-end gap-2 pt-2">
            <GhostButton type="button" onClick={onClose}>Cancel</GhostButton>
            <PrimaryButton type="submit">Submit Request</PrimaryButton>
          </div>
        </form>
      </Card>
    </div>
  );
}

function mergeByKey(primaryList, secondaryList, keyFn) {
  const seen = new Set();
  const out = [];
  [...primaryList, ...secondaryList].forEach(item => {
    const k = String(keyFn(item) || "").toLowerCase();
    if (!k || seen.has(k)) return;
    seen.add(k);
    out.push(item);
  });
  return out;
}

export default function App() {
  const rawSession = getRawSession();
  const isHospitalAuthed = Boolean(rawSession && rawSession.role === "hospital");

  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  React.useEffect(() => {
    const s = getRawSession();
    if (!s || !s.role) {
      window.location.replace("/auth.html?role=hospital");
      return;
    }
    if (s.role !== "hospital") {
      window.location.replace(ROLE_PORTAL_MAP[s.role] || "/auth.html?role=hospital");
    }
  }, []);

  React.useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [bedRecords, setBedRecords] = useState(() => getBedRecords());
  const [departmentsData, setDepartmentsData] = useState(() => {
    const localDeps = readLocalHospitalList("departments", []);
    return mergeByKey(localDeps, departments, d => d.name);
  });
  const [otScheduleData, setOtScheduleData] = useState(() => {
    const localOts = readLocalHospitalList("surgeries", []);
    return mergeByKey(localOts, otSchedule, s => `${s.room}-${s.surgery}-${s.time}`);
  });
  const [billingData, setBillingData] = useState(() => {
    const localBills = readLocalHospitalList("invoices", []);
    return mergeByKey(localBills, billing, b => b.invoice);
  });
  const [doctorsCount, setDoctorsCount] = useState(() => {
    const localDocs = readLocalHospitalList("doctors", []);
    const merged = mergeByKey(localDocs, doctorsList, d => d.email || d.id || d.name);
    return merged.filter(d => d.status === "On duty").length;
  });
  const [loading, setLoading] = useState(false);

  const fetchData = React.useCallback(async () => {
    if (!isHospitalAuthed) return;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const headers = getHospitalAuthHeaders();
      const [depRes, otRes, billRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/hospital/departments`, { headers, signal: controller.signal }).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`${BACKEND_URL}/api/hospital/surgeries`, { headers, signal: controller.signal }).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`${BACKEND_URL}/api/hospital/invoices`, { headers, signal: controller.signal }).then(r => r.ok ? r.json() : null).catch(() => null)
      ]);
      clearTimeout(timer);

      const localDeps = readLocalHospitalList("departments", []);
      const apiDeps = Array.isArray(depRes) ? depRes.map(d => ({
        id: d.id,
        name: d.name,
        headDoctor: d.headDoctor,
        capacity: d.capacity || 30,
        doctors: d.doctors ?? 1,
        patients: d.patients ?? 0,
        occupancy: d.occupancy ?? 0
      })) : [];
      setDepartmentsData(mergeByKey([...apiDeps, ...localDeps], departments, d => d.name));

      const localOts = readLocalHospitalList("surgeries", []);
      const apiOts = Array.isArray(otRes) ? otRes.map(s => ({
        id: s.id,
        room: s.otRoom || s.room,
        surgery: s.procedureName || s.surgery,
        surgeon: s.surgeonName || s.surgeon,
        time: s.startTime || s.time,
        date: s.scheduledDate || s.date,
        status: s.status || "Scheduled"
      })) : [];
      setOtScheduleData(mergeByKey([...apiOts, ...localOts], otSchedule, s => `${s.room}-${s.surgery}-${s.time}`));

      const localBills = readLocalHospitalList("invoices", []);
      const apiBills = Array.isArray(billRes) ? billRes.map(b => ({
        patient: b.patientName || b.patient,
        invoice: b.invoiceNumber || b.invoice,
        amount: typeof b.amount === "number" ? `₹${b.amount.toLocaleString("en-IN")}` : b.amount,
        status: b.status || "Pending"
      })) : [];
      setBillingData(mergeByKey([...apiBills, ...localBills], billing, b => b.invoice));
    } catch (e) {
      console.warn("Hospital data sync fallback:", e?.message);
    }
  }, [isHospitalAuthed]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  React.useEffect(() => {
    const onStorage = () => setBedRecords(getBedRecords());
    window.addEventListener('storage', onStorage);
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (!isHospitalAuthed) {
    return null;
  }

  const handleAddDepartment = (newDept) => {
    if (!newDept) return;
    const localDeps = readLocalHospitalList("departments", []);
    const updatedLocal = mergeByKey([newDept], localDeps, d => d.name);
    writeLocalHospitalList("departments", updatedLocal);
    setDepartmentsData(prev => mergeByKey([newDept], prev, d => d.name));
  };

  const handleAddSurgery = (newSurg) => {
    if (!newSurg) return;
    const localOts = readLocalHospitalList("surgeries", []);
    const updatedLocal = mergeByKey([newSurg], localOts, s => `${s.room}-${s.surgery}-${s.time}`);
    writeLocalHospitalList("surgeries", updatedLocal);
    setOtScheduleData(prev => mergeByKey([newSurg], prev, s => `${s.room}-${s.surgery}-${s.time}`));
  };

  const handleAddInvoice = (newInv) => {
    if (!newInv) return;
    const localBills = readLocalHospitalList("invoices", []);
    const updatedLocal = mergeByKey([newInv], localBills, b => b.invoice);
    writeLocalHospitalList("invoices", updatedLocal);
    setBillingData(prev => mergeByKey([newInv], prev, b => b.invoice));
  };

  const Page = PAGES[active] || DashboardPage;
  return (
    <ToastProvider>
    <div className="mv-root min-h-screen bg-[#F6F3EC] text-[#181C1A] mv-bg-canvas flex relative overflow-x-clip">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <Topbar active={active} go={setActive} setMobileOpen={setMobileOpen} bedRecords={bedRecords} departments={departmentsData} billing={billingData} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24"><div key={active} className="mv-fade-up">
          {loading ? <div className="p-8 text-center text-slate-500">Loading data...</div> : (
            <Page
              go={setActive}
              bedRecords={bedRecords}
              setBedRecords={setBedRecords}
              departments={departmentsData}
              otSchedule={otScheduleData}
              billing={billingData}
              doctorsCount={doctorsCount}
              onDoctorsLoaded={(list) => setDoctorsCount(list.filter(d => d.status === "On duty").length)}
              onAddDepartment={handleAddDepartment}
              onAddSurgery={handleAddSurgery}
              onAddInvoice={handleAddInvoice}
              refreshData={fetchData}
            />
          )}
        </div></main>
      </div>
    </div>
    </ToastProvider>
  );
}







