import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard, User, Users, FileText, Bell, Settings, Search, ChevronDown,
  ChevronRight, ChevronLeft, Menu, X, Plus, Download, Heart, Activity, Droplet,
  TrendingUp, TrendingDown, CheckCircle2, AlertCircle, AlertTriangle, MapPin, Mail,
  Phone, Shield, ShieldCheck, Sparkles, Stethoscope, Edit, Eye, MoreVertical, Filter,
  ArrowRight, ClipboardList, CreditCard, UserPlus, LogOut, Star, Home,
  Check, Info, Building2, CalendarDays, Clock, FileBarChart, Video, PenTool, Brain,
  ListChecks, History as HistoryIcon, BarChart3, QrCode, RefreshCw
} from "lucide-react";
import { io } from "socket.io-client";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import MediVerseFooter from "./mediverse-footer.jsx";
import { BACKEND_URL } from "./apiConfig";

const session = { doctorId: "MV-DR-004512", email: "rohan.mehta@mediverse.ai" };

/* ------------------------------------------------------------------ */
/* DESIGN TOKENS (shared system — see patient portal for base)         */
/* ------------------------------------------------------------------ */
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

/* ------------------------------------------------------------------ */
/* MOCK DATA                                                            */
/* ------------------------------------------------------------------ */
const doctor = {
  name: "Dr. Rohan Mehta",
  id: "MV-DR-004512",
  specialty: "Cardiologist",
  hospital: "Apollo Hospital, Bandra",
  experience: "14 yrs",
  rating: 4.8,
  email: "rohan.mehta@mediverse.ai",
  phone: "+91 98220 55671",
};

const initialAppointments = [
  { id: 1, patient: "Ananya Sharma", age: 32, time: "9:00 AM", reason: "Follow-up — Hypertension", mode: "In-person", status: "CONFIRMED" },
  { id: 2, patient: "Suresh Nair", age: 54, time: "9:30 AM", reason: "Chest pain evaluation", mode: "In-person", status: "BOOKED" },
  { id: 3, patient: "Priya Menon", age: 41, time: "10:15 AM", reason: "Post-op review", mode: "Video", status: "COMPLETED" },
  { id: 4, patient: "Farhan Ali", age: 29, time: "11:00 AM", reason: "Routine ECG", mode: "In-person", status: "NO_SHOW" },
  { id: 5, patient: "Leela Krishnan", age: 63, time: "11:45 AM", reason: "Medication review", mode: "Video", status: "BOOKED" },
];

const initialSlots = [
  { id: 's1', time: "9:00 AM", status: "Booked", appointmentId: 1, day: "Today" },
  { id: 's2', time: "9:30 AM", status: "Booked", appointmentId: 2, day: "Today" },
  { id: 's3', time: "10:00 AM", status: "Blocked", appointmentId: null, day: "Today" },
  { id: 's4', time: "10:15 AM", status: "Booked", appointmentId: 3, day: "Today" },
  { id: 's5', time: "11:00 AM", status: "Booked", appointmentId: 4, day: "Today" },
  { id: 's6', time: "11:45 AM", status: "Booked", appointmentId: 5, day: "Today" },
  { id: 's7', time: "12:30 PM", status: "Available", appointmentId: null, day: "Today" },
  { id: 's8', time: "1:00 PM", status: "Available", appointmentId: null, day: "Today" },
  { id: 's9', time: "1:30 PM", status: "Available", appointmentId: null, day: "Today" },
  { id: 's10', time: "2:00 PM", status: "Blocked", appointmentId: null, day: "Today" },
];

const patientsList = [
  { name: "Ananya Sharma", age: 32, gender: "F", condition: "Hypertension", lastVisit: "02 Jul 2026", risk: "Low" },
  { name: "Suresh Nair", age: 54, gender: "M", condition: "CAD, evaluation", lastVisit: "Today", risk: "High" },
  { name: "Priya Menon", age: 41, gender: "F", condition: "Post-cardiac surgery", lastVisit: "Today", risk: "Medium" },
  { name: "Farhan Ali", age: 29, gender: "M", condition: "Palpitations", lastVisit: "20 Jul 2026", risk: "Low" },
  { name: "Leela Krishnan", age: 63, gender: "F", condition: "Arrhythmia", lastVisit: "15 Jul 2026", risk: "Medium" },
];

const weeklyPatientLoad = [
  { day: "Mon", patients: 12 }, { day: "Tue", patients: 15 }, { day: "Wed", patients: 9 },
  { day: "Thu", patients: 14 }, { day: "Fri", patients: 17 }, { day: "Sat", patients: 8 }, { day: "Sun", patients: 3 },
];

const outcomeSplit = [
  { name: "Recovered", value: 62 }, { name: "Ongoing care", value: 28 }, { name: "Referred", value: 10 },
];
const OUTCOME_COLORS = ["#10B981", "#2563EB", "#F59E0B"];

const treatmentHistory = [
  { patient: "Ananya Sharma", date: "02 Jul 2026", diagnosis: "Mild hypertension", treatment: "Amlodipine 5mg started", outcome: "Improving" },
  { patient: "Suresh Nair", date: "01 Jul 2026", diagnosis: "Suspected CAD", treatment: "Angiography scheduled", outcome: "Under evaluation" },
  { patient: "Priya Menon", date: "28 Jun 2026", diagnosis: "Post-CABG recovery", treatment: "Cardiac rehab plan", outcome: "Stable" },
];

const availabilitySlots = [
  { day: "Monday", slots: "9:00 AM – 1:00 PM", status: "Open" },
  { day: "Tuesday", slots: "9:00 AM – 1:00 PM", status: "Open" },
  { day: "Wednesday", slots: "2:00 PM – 6:00 PM", status: "Open" },
  { day: "Thursday", slots: "9:00 AM – 1:00 PM", status: "Open" },
  { day: "Friday", slots: "Fully booked", status: "Closed" },
  { day: "Saturday", slots: "10:00 AM – 12:00 PM", status: "Open" },
];

/* ------------------------------------------------------------------ */
/* NAVIGATION                                                           */
/* ------------------------------------------------------------------ */
const NAV = [
  { group: "Overview", items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }, { id: "today", label: "Today's Appointments", icon: Clock }, { id: "calendar", label: "Calendar", icon: CalendarDays }] },
  { group: "Patients", items: [{ id: "patients", label: "Patients", icon: Users }, { id: "treatment", label: "Treatment History", icon: HistoryIcon }, { id: "notes", label: "Medical Notes", icon: FileText }] },
  { group: "Clinical tools", items: [{ id: "prescription", label: "Prescription Generator", icon: PenTool }, { id: "signature", label: "Digital Signature", icon: Edit }, { id: "video", label: "Video Consultation", icon: Video }, { id: "ai", label: "AI Assistant", icon: Brain }] },
  { group: "Practice", items: [{ id: "availability", label: "Doctor Availability", icon: ListChecks }, { id: "analytics", label: "Analytics", icon: BarChart3 }, { id: "settings", label: "Settings", icon: Settings }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

/* ------------------------------------------------------------------ */
/* UI PRIMITIVES (shared)                                               */
/* ------------------------------------------------------------------ */
function Badge({ children, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100", red: "bg-red-50 text-red-700 border-red-100",
    slate: "bg-slate-100 text-slate-600 border-slate-200", cyan: "bg-cyan-50 text-cyan-700 border-cyan-100",
  };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function statusTone(status) {
  const map = { 
    CONFIRMED: "emerald", BOOKED: "blue", COMPLETED: "slate", CANCELLED: "red", NO_SHOW: "amber",
    Available: "emerald", Booked: "blue", Blocked: "red",
    "Checked-in": "emerald", Waiting: "amber", Scheduled: "blue", Open: "emerald", Closed: "slate", Low: "emerald", Medium: "amber", High: "red", Improving: "emerald", "Under evaluation": "amber", Stable: "blue" 
  };
  return map[status] || "blue";
}
function Card({ children, className = "" }) {
  return <div className={`bg-white/60 backdrop-blur-xl border border-white/40 rounded-3xl shadow-xl shadow-blue-900/5 ${className}`}>{children}</div>;
}
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            {Icon && <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}
            <div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div>
          </div>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "blue" }) {
  const tones = { blue: "from-blue-500 to-blue-600", cyan: "from-cyan-500 to-cyan-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500" };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} />
      <div className="flex items-center justify-between">
        <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm`}><Icon size={18} /></div>
        {trend !== undefined && <span className={`text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : "text-red-500"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}
      </div>
      <p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
      {sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}
    </Card>
  );
}
function EmptyState({ icon: Icon = Info, title, detail }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon size={20} /></div>
      <p className="text-sm font-semibold text-slate-600">{title}</p>
      {detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}
    </div>
  );
}
function Table({ columns, rows, renderRow }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" detail="Records will appear here once available." />;
  return (
    <div className="overflow-x-auto mv-scroll -mx-1">
      <table className="w-full text-sm min-w-[640px]">
        <thead><tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">{columns.map((c) => <th key={c} className="py-2 px-3 font-semibold">{c}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => renderRow(row, i))}</tbody>
      </table>
    </div>
  );
}
function PrimaryButton({ children, icon: Icon, onClick, className = "" }) {
  return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>;
}
function GhostButton({ children, icon: Icon, onClick, className = "" }) {
  return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>;
}
function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up">
      <div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>
      {action}
    </div>
  );
}
function Avatar({ name, size = 10, tone = "blue" }) {
  const tones = { blue: "from-blue-500 to-cyan-500", slate: "bg-slate-100 text-slate-500" };
  const initials = name.split(" ").filter((w) => w[0] === w[0].toUpperCase()).slice(-2).map((n) => n[0]).join("");
  return <div className={`h-${size} w-${size} rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center font-bold text-xs mv-display shrink-0`}>{initials || name[0]}</div>;
}

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-md p-6 mv-fade-up">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg text-slate-800">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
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
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 bg-slate-800 text-white rounded-xl shadow-lg mv-fade-up">
      {type === "success" ? <CheckCircle2 size={18} className="text-emerald-400" /> : <AlertCircle size={18} className="text-red-400" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 text-slate-400 hover:text-white"><X size={16} /></button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PAGES                                                                 */
/* ------------------------------------------------------------------ */
function DashboardPage({ go, appointments }) {
  return (
    <div className="space-y-6">
      <PageHeader title={`Good morning, ${doctor.name}`} subtitle={`${doctor.specialty} · ${doctor.hospital}`} action={<PrimaryButton icon={Video} onClick={() => go("video")}>Start consultation</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Clock} label="Today's appointments" value={appointments.length} sub="2 checked in" tone="blue" />
        <StatCard icon={Users} label="Active patients" value="238" trend={5} tone="cyan" />
        <StatCard icon={AlertTriangle} label="High-risk cases" value="4" tone="amber" />
        <StatCard icon={Star} label="Patient rating" value={doctor.rating} sub="Based on 312 reviews" tone="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Weekly patient load" icon={BarChart3} className="lg:col-span-2">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyPatientLoad} margin={{ left: -20, right: 10, top: 5 }}>
                <defs><linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} /><stop offset="100%" stopColor="#2563EB" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={25} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Area type="monotone" dataKey="patients" stroke="#2563EB" strokeWidth={2.5} fill="url(#loadGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
        <SectionCard title="Case outcomes" subtitle="Last 30 days" icon={Sparkles}>
          <div className="h-40"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={outcomeSplit} dataKey="value" innerRadius={40} outerRadius={65} paddingAngle={2} stroke="none">{outcomeSplit.map((e, i) => <Cell key={i} fill={OUTCOME_COLORS[i]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer></div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">{outcomeSplit.map((e, i) => <span key={e.name} className="text-[11px] text-slate-500 flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: OUTCOME_COLORS[i] }} />{e.name}</span>)}</div>
        </SectionCard>
      </div>

      <SectionCard title="Today's queue" icon={Clock} action={<button onClick={() => go("today")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">View all <ArrowRight size={13} /></button>}>
        <div className="space-y-2">
          {appointments.slice(0, 4).map((a) => (
            <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20/60">
              <div className="flex items-center gap-3"><Avatar name={a.patient} /><div><p className="text-sm font-semibold text-slate-700">{a.patient} <span className="text-xs text-slate-400 font-normal">· {a.age}y</span></p><p className="text-xs text-slate-400">{a.reason}</p></div></div>
              <div className="flex items-center gap-3"><span className="text-xs font-semibold text-slate-600">{a.time}</span><Badge tone={statusTone(a.status)}>{a.status}</Badge></div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function TodayPage({ appointments, setAppointments, setSlots, showToast }) {
  const [queueData, setQueueData] = useState({ currentlyServing: null, nextPatient: null, totalWaiting: 0, queue: [] });
  const [isLoading, setIsLoading] = useState(true);

  // Resolve Doctor ID
  const activeDoctorId = useMemo(() => {
    try {
      const s = JSON.parse(localStorage.getItem("mediverse_session"));
      if (s && s.doctorId) return s.doctorId;
    } catch (e) {}
    return "DOC-201";
  }, []);

  const loadQueue = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/clinic/queue?doctorId=${activeDoctorId}`);
      if (res.ok) {
        const data = await res.json();
        setQueueData(data);
      }
    } catch (e) {
      console.warn("Queue load warning:", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Real-time Socket.IO Connection for Doctor Queue
  useEffect(() => {
    loadQueue();
    let socket;
    try {
      socket = io(BACKEND_URL, { transports: ["websocket", "polling"] });
      socket.on("connect", () => {
        console.log("Doctor portal socket connected");
      });
      socket.on("queue-updated", () => {
        loadQueue();
      });
      socket.on("patient-turn-called", (payload) => {
        showToast(`Calling Queue Ticket #${payload.queueNumber} - ${payload.patientName}`, "info");
        loadQueue();
      });
    } catch (e) {
      console.warn("Doctor portal socket init error:", e);
    }
    return () => {
      if (socket) socket.disconnect();
    };
  }, [activeDoctorId]);

  const handleAction = async (action, queueId = null) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/clinic/queue/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          queueId,
          doctorId: activeDoctorId,
          clinicId: "CLINIC-1"
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      showToast(data.message || `Action ${action} successful!`, "success");
      loadQueue();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const serving = queueData.currentlyServing;
  const roster = queueData.queue || [];

  const getSourceBadge = (item) => {
    const isOnline = item.source === "ONLINE_APPOINTMENT" || item.type === "online";
    if (isOnline) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
          <CalendarDays size={10} /> Online Appt {item.appointmentSlot ? `(${item.appointmentSlot})` : ""}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
        <QrCode size={10} /> Physical QR
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const s = String(status || "").toUpperCase();
    switch (s) {
      case "IN_CONSULTATION":
      case "SERVING":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 animate-pulse">In Room</span>;
      case "CALLED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">Turn Called</span>;
      case "CHECKED_IN":
      case "CHECKED-IN":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">Checked In</span>;
      case "WAITING":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800">Waiting</span>;
      case "BOOKED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">Booked (Pending Arrival)</span>;
      case "SKIPPED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-300">Skipped</span>;
      case "NO_SHOW":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">No Show</span>;
      case "COMPLETED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">Completed</span>;
      case "CANCELLED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-400 line-through">Cancelled</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Live OPD Engine (Socket.IO Connected)</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mt-1">Today's Live Queue</h2>
          <p className="text-xs text-slate-500">Unified queue engine: online appointments and physical QR entries ordered by fair FIFO sequence.</p>
        </div>

        <div className="flex items-center gap-2">
          <GhostButton icon={RefreshCw} onClick={loadQueue}>Refresh</GhostButton>
          <PrimaryButton icon={ArrowRight} onClick={() => handleAction("CALL_NEXT")}>Call Next Patient</PrimaryButton>
        </div>
      </div>

      {/* TOP CARDS: NOW SERVING & NEXT IN LINE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Serving Banner */}
        <div className="p-6 bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl text-white shadow-lg shadow-emerald-600/15 relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/20 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
                {serving?.status === "called" || serving?.status === "CALLED" ? "TURN CALLED · WAITING AT RECEPTION" : "NOW SERVING · IN CONSULTATION"}
              </span>
              {serving && getSourceBadge(serving)}
            </div>

            {serving ? (
              <div className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-black tracking-tight">{serving.queueNumber}</span>
                  <div className="truncate">
                    <span className="text-xl font-bold text-emerald-50 block truncate">{serving.patientName}</span>
                    <span className="text-xs text-emerald-200">{serving.patientMobile || serving.patientPhone}</span>
                  </div>
                </div>

                {serving.appointmentSlot && (
                  <p className="text-xs text-emerald-100">
                    Appointment Window: <strong className="text-white">{serving.appointmentSlot}</strong>
                  </p>
                )}

                <div className="pt-2 flex flex-wrap gap-2">
                  {serving.status === "called" || serving.status === "CALLED" ? (
                    <button
                      onClick={() => handleAction("START_CONSULTATION", serving.id)}
                      className="px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={15} /> Start Consultation
                    </button>
                  ) : (
                    <button
                      onClick={() => handleAction("COMPLETE", serving.id)}
                      className="px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={15} /> Complete Consultation
                    </button>
                  )}
                  <button
                    onClick={() => handleAction("SKIP", serving.id)}
                    className="px-3.5 py-2 bg-amber-500/80 hover:bg-amber-500 text-white text-xs font-bold rounded-xl border border-white/20 cursor-pointer"
                  >
                    Skip
                  </button>
                  <button
                    onClick={() => handleAction("NO_SHOW", serving.id)}
                    className="px-3.5 py-2 bg-rose-500/80 hover:bg-rose-500 text-white text-xs font-bold rounded-xl border border-white/20 cursor-pointer"
                  >
                    No Show
                  </button>
                  <button
                    onClick={() => handleAction("CALL_NEXT")}
                    className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl border border-white/20 cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowRight size={14} /> Call Next
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center space-y-3">
                <p className="text-base font-bold text-emerald-100">Consultation Room Available</p>
                <button
                  onClick={() => handleAction("CALL_NEXT")}
                  className="px-5 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold rounded-xl shadow-md cursor-pointer inline-flex items-center gap-2 active:scale-95 transition-all"
                >
                  <ArrowRight size={15} /> Call Next Patient
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Next Patient */}
        <div className="p-6 bg-white border border-slate-200/80 rounded-3xl shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Next Up
              </span>
              {queueData.nextPatient && getSourceBadge(queueData.nextPatient)}
            </div>

            {queueData.nextPatient ? (
              <div className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-black text-amber-600">{queueData.nextPatient.queueNumber}</span>
                  <div className="truncate">
                    <span className="text-lg font-bold text-slate-800 block truncate">{queueData.nextPatient.patientName}</span>
                    <span className="text-xs text-slate-400">{queueData.nextPatient.patientMobile || queueData.nextPatient.patientPhone}</span>
                  </div>
                </div>
                <div className="p-3.5 bg-amber-50/70 border border-amber-200/60 rounded-2xl text-xs space-y-1.5">
                  <p className="text-amber-800 font-semibold flex items-center gap-1.5">
                    <Clock size={13} /> Estimated wait: <strong>{queueData.nextPatient.estimatedWait || "Immediate / Up Next"}</strong>
                  </p>
                  {queueData.nextPatient.appointmentSlot && (
                    <p className="text-[11px] text-amber-700">
                      Slot: <strong>{queueData.nextPatient.appointmentSlot}</strong>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                No checked-in patients waiting
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Patients Waiting: <strong className="text-slate-800">{queueData.totalWaiting || 0}</strong></span>
            <button
              onClick={() => handleAction("CALL_NEXT")}
              className="text-amber-600 hover:text-amber-700 font-extrabold flex items-center gap-1 hover:underline cursor-pointer"
            >
              Call Next Patient →
            </button>
          </div>
        </div>

      </div>

      {/* UNIFIED QUEUE ROSTER */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900">Patient Roster (FIFO Order)</h3>
          <span className="text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            {roster.length} Entries Today
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3 px-3">Ticket</th>
                <th className="py-3 px-3">Source & Window</th>
                <th className="py-3 px-3">Patient</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Position</th>
                <th className="py-3 px-3">Est. Wait</th>
                <th className="py-3 px-3 text-right">Action Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {roster.map((item) => {
                const s = String(item.status || "").toLowerCase();
                const isServingNow = s === "in_consultation" || s === "serving";
                const isCalled = s === "called";
                const isSkipped = s === "skipped";
                const isWaiting = s === "waiting" || s === "checked-in" || s === "checked_in";

                return (
                  <tr key={item.id} className={`hover:bg-slate-50/70 transition-colors ${isServingNow ? "bg-emerald-50/40" : isCalled ? "bg-amber-50/40" : ""}`}>
                    <td className="py-3 px-3">
                      <span className="px-3 py-1 rounded-xl font-black text-xs bg-amber-100 text-amber-900 border border-amber-200">
                        {item.queueNumber}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      {getSourceBadge(item)}
                    </td>

                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-900">{item.patientName}</p>
                      <p className="text-[11px] text-slate-400">{item.patientMobile || item.patientPhone || "—"}</p>
                    </td>

                    <td className="py-3 px-3">
                      {getStatusBadge(item.status)}
                    </td>

                    <td className="py-3 px-3 font-semibold text-slate-600">
                      {isServingNow ? "Now Serving" : isCalled ? "Turn Called" : item.patientsAhead === 0 ? "Next Up" : `${item.patientsAhead} ahead`}
                    </td>

                    <td className="py-3 px-3">
                      <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50 text-[11px]">
                        {item.estimatedWait || "15 mins"}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {isWaiting && (
                          <>
                            <button
                              onClick={() => handleAction("CALL_NEXT", item.id)}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Call
                            </button>
                            <button
                              onClick={() => handleAction("SKIP", item.id)}
                              className="px-2 py-1 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              Skip
                            </button>
                            <button
                              onClick={() => handleAction("NO_SHOW", item.id)}
                              className="px-2 py-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              No Show
                            </button>
                          </>
                        )}

                        {isCalled && (
                          <>
                            <button
                              onClick={() => handleAction("START_CONSULTATION", item.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Start
                            </button>
                            <button
                              onClick={() => handleAction("SKIP", item.id)}
                              className="px-2 py-1 text-amber-700 hover:bg-amber-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              Skip
                            </button>
                            <button
                              onClick={() => handleAction("NO_SHOW", item.id)}
                              className="px-2 py-1 text-rose-600 hover:bg-rose-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              No Show
                            </button>
                          </>
                        )}

                        {isServingNow && (
                          <button
                            onClick={() => handleAction("COMPLETE", item.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1"
                          >
                            <CheckCircle2 size={12} /> Complete
                          </button>
                        )}

                        {isSkipped && (
                          <button
                            onClick={() => handleAction("RECALL", item.id)}
                            className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-[10px] font-bold border border-blue-200 cursor-pointer"
                          >
                            Recall
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {roster.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No patients waiting in queue today
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CalendarPage({ slots, setSlots, showToast }) {
  const [view, setView] = useState("Day");
  const [blockOpen, setBlockOpen] = useState(false);
  const [blockTime, setBlockTime] = useState("");
  
  const handleBlock = () => {
    if (!blockTime) return;
    setSlots([...slots, { id: Date.now().toString(), time: blockTime, status: "Blocked", appointmentId: null, day: "Today" }]);
    setBlockOpen(false);
    showToast(`Time slot ${blockTime} blocked successfully`);
  };
  
  return (
    <div className="space-y-6">
      <PageHeader title="Calendar & Scheduling" subtitle="Manage your availability and upcoming sessions" action={<PrimaryButton icon={Plus} onClick={() => setBlockOpen(true)}>Block time</PrimaryButton>} />
      
      <div className="flex gap-2 mb-4 bg-white/50 p-1.5 rounded-2xl w-fit border border-slate-200/60 shadow-sm">
        {["Day", "Week", "Month"].map(v => (
          <button key={v} onClick={() => setView(v)} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${view === v ? "bg-white shadow-sm text-blue-600" : "text-slate-500 hover:text-slate-700"}`}>
            {v}
          </button>
        ))}
      </div>

      {view === "Day" && (
        <SectionCard title="Today's Schedule" icon={Clock}>
          <div className="space-y-3">
            {slots.map(s => (
              <div key={s.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${s.status === 'Available' ? 'border-emerald-200 bg-emerald-50/30 hover:bg-emerald-50' : s.status === 'Booked' ? 'border-blue-200 bg-blue-50/30' : 'border-red-200 bg-red-50/30'}`}>
                <div className="flex items-center gap-4">
                  <span className="w-20 text-sm font-bold text-slate-700">{s.time}</span>
                  <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                </div>
                {s.status === 'Available' && <button className="text-xs font-bold text-emerald-600 bg-emerald-100 px-3 py-1.5 rounded-lg hover:bg-emerald-200">Book slot</button>}
                {s.status === 'Booked' && <button className="text-xs font-bold text-blue-600 bg-blue-100 px-3 py-1.5 rounded-lg hover:bg-blue-200">View Appt</button>}
                {s.status === 'Blocked' && <button className="text-xs font-bold text-red-600 bg-red-100 px-3 py-1.5 rounded-lg hover:bg-red-200" onClick={() => setSlots(slots.filter(sl => sl.id !== s.id))}>Unblock</button>}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {view === "Week" && (
        <SectionCard title="Weekly View" icon={CalendarDays}>
          <div className="grid grid-cols-5 gap-4 min-h-[400px]">
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map(d => (
              <div key={d} className="border-r border-slate-100 last:border-0 pr-4">
                <h4 className="font-bold text-slate-700 mb-4 text-center border-b border-slate-100 pb-2">{d}</h4>
                <div className="space-y-2">
                  <div className="h-16 rounded-xl bg-blue-50 border border-blue-100 p-2 text-xs text-blue-700 font-medium">9:00 - Booked</div>
                  <div className="h-16 rounded-xl bg-emerald-50 border border-emerald-100 p-2 text-xs text-emerald-700 font-medium">10:00 - Available</div>
                  <div className="h-16 rounded-xl bg-red-50 border border-red-100 p-2 text-xs text-red-700 font-medium">11:00 - Blocked</div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {view === "Month" && (
        <SectionCard title="August 2026" icon={CalendarDays}>
          <div className="grid grid-cols-7 gap-2 text-center text-[11px] text-slate-400 font-semibold mb-2">{["S","M","T","W","T","F","S"].map((d,i) => <div key={i}>{d}</div>)}</div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <div key={d} className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium border ${[3, 8, 15, 22].includes(d) ? "bg-blue-50 border-blue-100 text-blue-700" : "border-slate-100 text-slate-500"} ${d === 20 ? "ring-2 ring-blue-500 bg-white" : ""}`}>
                {d}
                {[3, 8, 15, 22].includes(d) && <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1"></span>}
              </div>
            ))}
          </div>
        </SectionCard>
      )}
      
      <Modal isOpen={blockOpen} onClose={() => setBlockOpen(false)} title="Block Time Slot">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600">Select Time</label>
            <input type="time" value={blockTime} onChange={e => setBlockTime(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <PrimaryButton onClick={handleBlock} className="w-full justify-center">Block Slot</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}

function PatientsPage({ showToast }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  return (
    <div className="space-y-6">
      <PageHeader title="Patients" subtitle="Everyone under your care" action={<GhostButton icon={Search} onClick={() => setSearchOpen(true)}>Search patients</GhostButton>} />
      <SectionCard title="Patient list" icon={Users}>
        <Table columns={["Patient", "Age/Gender", "Condition", "Last visit", "Risk", ""]} rows={patientsList} renderRow={(p, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20/60">
            <td className="py-3 px-3"><div className="flex items-center gap-2.5"><Avatar name={p.name} size={8} /><span className="font-medium text-slate-700">{p.name}</span></div></td>
            <td className="py-3 px-3 text-slate-500">{p.age} / {p.gender}</td>
            <td className="py-3 px-3 text-slate-500">{p.condition}</td>
            <td className="py-3 px-3 text-slate-500">{p.lastVisit}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(p.risk)}>{p.risk}</Badge></td>
            <td className="py-3 px-3 text-right"><button className="text-blue-600"><Eye size={15} /></button></td>
          </tr>
        )} />
      </SectionCard>
      
      <Modal isOpen={searchOpen} onClose={() => setSearchOpen(false)} title="Search Patients">
        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="Search by name, condition, or ID..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <PrimaryButton onClick={() => { setSearchOpen(false); showToast("Search completed"); }} className="w-full justify-center">Search</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}

function TreatmentHistoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Treatment History" subtitle="Diagnosis and treatment records across your patients" />
      <SectionCard title="Recent records" icon={HistoryIcon}>
        <Table columns={["Patient", "Date", "Diagnosis", "Treatment", "Outcome"]} rows={treatmentHistory} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.patient}</td>
            <td className="py-3 px-3 text-slate-500">{r.date}</td>
            <td className="py-3 px-3 text-slate-500">{r.diagnosis}</td>
            <td className="py-3 px-3 text-slate-500">{r.treatment}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.outcome)}>{r.outcome}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function NotesPage() {
  const [note, setNote] = useState("");
  return (
    <div className="space-y-6">
      <PageHeader title="Medical Notes" subtitle="Quick clinical notes, linked to the patient record" />
      <SectionCard title="New note" icon={FileText}>
        <select className="w-full mb-3 px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-200">
          {patientsList.map((p) => <option key={p.name}>{p.name}</option>)}
        </select>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={6} placeholder="Document findings, observations, or care instructions…" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
        <div className="flex justify-end mt-3"><PrimaryButton icon={CheckCircle2}>Save note</PrimaryButton></div>
      </SectionCard>
    </div>
  );
}

function PrescriptionPage({ showToast }) {
  const [meds, setMeds] = useState([{ name: "Amlodipine", dosage: "5mg", freq: "Once daily", duration: "30 days" }]);
  const addMed = () => setMeds([...meds, { name: "", dosage: "", freq: "", duration: "" }]);
  
  const generatePDF = () => {
    // Build a dummy HTML blob and download it
    const content = `<html><body><h1>E-Prescription</h1><p>Doctor: ${doctor.name}</p><ul>${meds.map(m => `<li>${m.name} - ${m.dosage} - ${m.freq}</li>`).join('')}</ul></body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'e-prescription.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("PDF Generated successfully!");
  };
  
  return (
    <div className="space-y-6">
      <PageHeader title="Prescription Generator" subtitle="Create a digital prescription for a patient" action={<PrimaryButton icon={Download} onClick={generatePDF}>Generate PDF</PrimaryButton>} />
      <SectionCard title="Prescription details" icon={PenTool}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <select className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600"><option>Select patient</option>{patientsList.map((p) => <option key={p.name}>{p.name}</option>)}</select>
          <input placeholder="Diagnosis" className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600" />
        </div>
        <div className="space-y-2">
          {meds.map((m, i) => (
            <div key={i} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input defaultValue={m.name} placeholder="Medicine" className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input defaultValue={m.dosage} placeholder="Dosage" className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input defaultValue={m.freq} placeholder="Frequency" className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input defaultValue={m.duration} placeholder="Duration" className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
            </div>
          ))}
        </div>
        <GhostButton icon={Plus} onClick={addMed} className="mt-3">Add medicine</GhostButton>
      </SectionCard>
    </div>
  );
}

function SignaturePage({ showToast }) {
  const [signatureOpen, setSignatureOpen] = useState(false);
  const [kycOpen, setKycOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader title="Digital Signature" subtitle="Manage your verified signature for prescriptions and reports" />
      <SectionCard title="Current signature" icon={Edit}>
        <div className="h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center mb-4">
          <span className="text-3xl italic text-slate-400" style={{ fontFamily: "cursive" }}>R. Mehta</span>
        </div>
        <div className="flex gap-2">
          <GhostButton icon={Edit} onClick={() => setSignatureOpen(true)}>Redraw signature</GhostButton>
          <GhostButton icon={ShieldCheck} onClick={() => setKycOpen(true)}>Verify with e-KYC</GhostButton>
        </div>
      </SectionCard>
      
      <Modal isOpen={signatureOpen} onClose={() => setSignatureOpen(false)} title="Redraw Signature">
        <div className="space-y-4">
          <div className="h-40 border-2 border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 text-sm">
            [ Digital Canvas Area ]
          </div>
          <PrimaryButton onClick={() => { setSignatureOpen(false); showToast("Signature saved!"); }} className="w-full justify-center">Save Signature</PrimaryButton>
        </div>
      </Modal>

      <Modal isOpen={kycOpen} onClose={() => setKycOpen(false)} title="Aadhaar/Gov e-KYC Verification">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Enter your Aadhaar or Medical License ID for secure verification.</p>
          <input type="text" placeholder="ID Number" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          <PrimaryButton onClick={() => { setKycOpen(false); showToast("e-KYC Verification Successful!"); }} className="w-full justify-center">Verify Identity</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}

function VideoPage({ appointments }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Video Consultation" subtitle="Join or start a secure video visit" />
      <Card className="p-0 overflow-hidden mv-fade-up">
        <div className="aspect-video bg-slate-900 flex items-center justify-center relative">
          <div className="text-center text-white/70"><Video size={36} className="mx-auto mb-2 opacity-60" /><p className="text-sm">No active call</p></div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
            <button className="h-11 w-11 rounded-full bg-white/10 text-white flex items-center justify-center"><User size={18} /></button>
            <button className="h-11 w-11 rounded-full bg-red-500 text-white flex items-center justify-center"><Phone size={18} /></button>
          </div>
        </div>
        <div className="p-5"><p className="text-sm font-semibold text-slate-700 mb-3">Up next</p>
          {appointments.filter((a) => a.mode === "Video").map((a) => (
            <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 mb-2 last:mb-0">
              <div className="flex items-center gap-3"><Avatar name={a.patient} /><div><p className="text-sm font-semibold text-slate-700">{a.patient}</p><p className="text-xs text-slate-400">{a.time}</p></div></div>
              <PrimaryButton icon={Video}>Start</PrimaryButton>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function AIAssistantPage() {
  const [messages, setMessages] = useState([{ from: "ai", text: "Hi Dr. Mehta — I can help summarize patient history, check drug interactions, or draft notes. What do you need?" }]);
  const [input, setInput] = useState("");
  const send = () => {
    if (!input.trim()) return;
    setMessages((m) => [...m, { from: "doc", text: input }, { from: "ai", text: "Based on the patient's history, no major drug interactions were found. Consider monitoring blood pressure weekly." }]);
    setInput("");
  };
  return (
    <div className="space-y-6">
      <PageHeader title="AI Assistant" subtitle="Clinical decision support, powered by MediVerse AI" />
      <Card className="p-5 mv-fade-up">
        <div className="h-72 overflow-y-auto mv-scroll space-y-3 mb-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.from === "doc" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${m.from === "doc" ? "bg-blue-600 text-white rounded-br-md" : "bg-slate-100 text-slate-700 rounded-bl-md"}`}>{m.text}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about a patient, drug interaction, or guideline…" className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          <PrimaryButton icon={Brain} onClick={send}>Ask</PrimaryButton>
        </div>
      </Card>
    </div>
  );
}

function AvailabilityPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Availability" subtitle="Set your weekly consultation hours" action={<PrimaryButton icon={Edit}>Edit hours</PrimaryButton>} />
      <SectionCard title="Weekly schedule" icon={ListChecks}>
        <Table columns={["Day", "Hours", "Status"]} rows={availabilitySlots} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.day}</td>
            <td className="py-3 px-3 text-slate-500">{r.slots}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Your practice performance at a glance" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Users} label="Total patients (YTD)" value="1,204" trend={8} tone="blue" />
        <StatCard icon={CalendarDays} label="Appointments (30d)" value="186" trend={3} tone="cyan" />
        <StatCard icon={Star} label="Avg. satisfaction" value="4.8/5" trend={2} tone="emerald" />
      </div>
      <SectionCard title="Weekly patient load" icon={BarChart3}>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={weeklyPatientLoad} margin={{ left: -20, top: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={25} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Bar dataKey="patients" fill="#2563EB" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </SectionCard>
    </div>
  );
}

function SettingsPage() {
  const [toggles, setToggles] = useState({ email: true, sms: true, autoConfirm: false });
  const flip = (k) => setToggles((t) => ({ ...t, [k]: !t[k] }));
  const Toggle = ({ k, label, detail }) => (
    <div className="flex items-center justify-between py-3">
      <div><p className="text-sm font-medium text-slate-700">{label}</p>{detail && <p className="text-xs text-slate-400 mt-0.5">{detail}</p>}</div>
      <button onClick={() => flip(k)} className={`h-6 w-11 rounded-full transition-colors relative shrink-0 ${toggles[k] ? "bg-blue-600" : "bg-slate-200"}`}><span className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-transform ${toggles[k] ? "translate-x-5" : "translate-x-0.5"}`} /></button>
    </div>
  );
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage your account and preferences" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Profile" icon={User}>
          <div className="flex items-center gap-3 mb-4"><Avatar name={doctor.name} size={14} /><div><p className="font-semibold text-slate-700">{doctor.name}</p><p className="text-xs text-slate-400">{doctor.specialty} · {doctor.experience}</p></div></div>
          <GhostButton icon={Edit} className="w-full justify-center">Edit profile</GhostButton>
        </SectionCard>
        <SectionCard title="Notification preferences" icon={Bell}>
          <div className="divide-y divide-slate-50"><Toggle k="email" label="Email notifications" /><Toggle k="sms" label="SMS alerts" detail="New appointment bookings" /><Toggle k="autoConfirm" label="Auto-confirm appointments" /></div>
        </SectionCard>
      </div>
    </div>
  );
}

const PAGES = {
  dashboard: DashboardPage, today: TodayPage, calendar: CalendarPage, patients: PatientsPage,
  treatment: TreatmentHistoryPage, notes: NotesPage, prescription: PrescriptionPage, signature: SignaturePage,
  video: VideoPage, ai: AIAssistantPage, availability: AvailabilityPage, analytics: AnalyticsPage, settings: SettingsPage,
};

/* ------------------------------------------------------------------ */
/* SHELL                                                                 */
/* ------------------------------------------------------------------ */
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
          <span className="text-[9px] uppercase tracking-wider font-extrabold text-cyan-700 bg-cyan-50 px-1.5 py-0.5 rounded-full border border-cyan-200 mt-1 w-fit">
            Physician Portal
          </span>
        </div>
      )}
    </div>
  );
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen mv-sidebar-matching z-50 flex flex-col transition-all duration-300 shadow-sm ${collapsed ? "w-20" : "w-72"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200/80 shrink-0"><Logo collapsed={collapsed} /><button className="lg:hidden text-slate-400 hover:text-slate-700" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-6">
          {NAV.map((group) => (
            <div key={group.group}>
              {!collapsed && <p className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold px-3 mb-2">{group.group}</p>}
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
        <div className="p-3 border-t border-slate-200/80 shrink-0 space-y-1">
          <button onClick={() => setCollapsed((c) => !c)} className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 text-xs font-semibold cursor-pointer transition-colors">{collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}</button>
          <button onClick={() => { localStorage.removeItem("mediverse_session"); window.location.href = "/auth.html"; }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold cursor-pointer transition-colors"><LogOut size={16} /> {!collapsed && "Sign out"}</button>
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
        <div className="hidden sm:block min-w-0">
          <p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> Doctor Portal <ChevronRight size={11} /> {meta?.group}</p>
          <p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p>
        </div>
      </div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative">
        <Search size={15} className="absolute left-3 text-slate-400" />
        <input placeholder="Search patients, records…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" />
      </div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button className="relative h-9 w-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20"><Bell size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">3</span></button>
        <div className="relative">
          <button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20"><Avatar name={doctor.name} size={8} /><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up">
              <p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">{doctor.email}</p>
              <button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center gap-2"><User size={14} /> Profile</button>
              <button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center gap-2"><Settings size={14} /> Settings</button>
              <button onClick={() => { localStorage.removeItem("mediverse_session"); window.location.href = "/auth.html"; }} className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 cursor-pointer"><LogOut size={14} /> Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [slots, setSlots] = useState(initialSlots);
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState(null);
  
  const showToast = (message, type = "success") => setToast({ message, type });

  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen mv-bg-canvas flex relative overflow-x-hidden">
      {/* Decorative ambient glowing orbs */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-cyan-400/12 via-blue-500/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-64 w-[450px] h-[450px] bg-gradient-to-tr from-teal-400/8 via-indigo-500/8 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up"><Page go={setActive} appointments={appointments} setAppointments={setAppointments} slots={slots} setSlots={setSlots} showToast={showToast} /></div></main>
        <MediVerseFooter />
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}



