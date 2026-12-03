import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  LayoutDashboard, User, Users, FileText, Bell, Search,
  Menu, X, Plus, Download, Activity, CheckCircle2, AlertTriangle, MapPin, Mail,
  Phone, ShieldCheck, Stethoscope, Eye, ClipboardList,
  LogOut, CalendarDays, Clock, PenTool, Printer, Lock, CheckSquare, ShieldAlert,
  MessageSquare, Send, Paperclip, Image as ImageIcon, FileCheck, CheckCheck,
  BellRing, Sliders, Upload, Syringe, Pill, BarChart3, RefreshCw, Check
} from "lucide-react";
import { io } from "socket.io-client";
import {
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell,
  CartesianGrid, XAxis, YAxis, Tooltip, Legend
} from "recharts";
import { BACKEND_URL } from "./apiConfig";

/* ------------------------------------------------------------------ */
/* ATELIER EDITORIAL THEME & STYLES (Zero emojis, SoBo clinical palette) */
/* ------------------------------------------------------------------ */
const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif !important; color: #181C1A; }
.mv-serif { font-family: 'Cormorant Garamond', Georgia, serif !important; letter-spacing: -0.015em; }
.mv-mono { font-family: 'JetBrains Mono', ui-monospace, monospace !important; font-variant-numeric: tabular-nums; }
.mv-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #DFD9CE; border-radius: 9999px; }
.mv-scroll::-webkit-scrollbar-thumb:hover { background: #9A6B42; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.25s ease both; }
`;

/* ------------------------------------------------------------------ */
/* SESSION & AUTH HELPERS                                             */
/* ------------------------------------------------------------------ */
const ROLE_PORTAL_MAP = {
  patient: "/patient.html",
  medical: "/medical.html",
  clinic: "/clinic.html",
  hospital: "/hospital.html",
  doctor: "/doctor.html",
  bloodbank: "/bloodbank.html",
};

const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STATUS_COLORS = ["#2F5D50", "#9A6B42", "#A95335", "#181C1A", "#7A827D"];
const COMMON_DIAGNOSTIC_TESTS = [
  "CBC", "Lipid Profile (Fasting)", "12-Lead Resting ECG",
  "HbA1c", "Liver Function Test (LFT)", "Kidney Function Test (KFT)",
  "TSH / Thyroid Panel", "Chest X-Ray PA"
];

function getRawDoctorSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (!raw) return null;
    const sess = JSON.parse(raw);
    return sess && typeof sess === "object" ? sess : null;
  } catch (e) {
    return null;
  }
}

function getActiveDoctorSession() {
  const sess = getRawDoctorSession();
  if (!sess || sess.role !== "doctor") return null;
  return {
    id: sess.id || 1,
    doctorId: sess.doctorId || `DOC-${sess.id || 1}`,
    name: sess.name || "Dr. Specialist",
    email: (sess.email || "").toLowerCase().trim(),
    phone: sess.phone || "+91 98220 55671",
    specialty: sess.specialty || sess.department || "General Medicine",
    department: sess.department || sess.specialty || "General Medicine",
    hospitalName: sess.hospitalName || "Surana Hospital",
    hospitalId: sess.hospitalId || "HOSP-3",
    age: sess.age || 38,
    gender: sess.gender || "Male",
    address: sess.address || "Room 304, OPD Wing B, Hospital Campus",
    token: sess.token || ""
  };
}

function getDoctorAuthToken() {
  const sess = getRawDoctorSession();
  return (
    sess?.token ||
    localStorage.getItem("mediverse_token") ||
    (sess?.email ? localStorage.getItem(`token_${sess.email}`) : "") ||
    ""
  );
}

function getDoctorAuthHeaders() {
  const token = getDoctorAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function formatTo12Hour(timeStr) {
  if (!timeStr) return "";
  const s = String(timeStr).trim();
  if (/(am|pm)$/i.test(s)) {
    const m = s.match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
    if (m) return `${String(Number(m[1])).padStart(2, "0")}:${m[2]} ${m[3].toUpperCase()}`;
    return s;
  }
  const parts = s.split(":");
  if (parts.length >= 2) {
    const h = parseInt(parts[0], 10);
    const min = parts[1].slice(0, 2);
    if (!Number.isNaN(h)) {
      const period = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 || 12;
      return `${String(h12).padStart(2, "0")}:${min} ${period}`;
    }
  }
  return s;
}

function timeStringToMinutes(timeStr) {
  if (!timeStr) return null;
  const s = String(timeStr).trim();
  const m24 = s.match(/^(\d{1,2}):(\d{2})$/);
  if (m24) return parseInt(m24[1], 10) * 60 + parseInt(m24[2], 10);
  const m12 = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (m12) {
    let h = parseInt(m12[1], 10);
    const min = parseInt(m12[2], 10);
    const mer = m12[3].toUpperCase();
    if (mer === "PM" && h < 12) h += 12;
    if (mer === "AM" && h === 12) h = 0;
    return h * 60 + min;
  }
  return null;
}

function minutesTo12Hour(totalMins) {
  const h24 = Math.floor(totalMins / 60) % 24;
  const mins = totalMins % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(mins).padStart(2, "0")} ${period}`;
}

function buildDefaultSchedule(doctor) {
  return {
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 30,
    lunchStart: "13:00",
    lunchEnd: "14:00",
    maxAppointmentsPerDay: 24,
    room: doctor?.address || "Room 304, OPD Wing B"
  };
}

function generateTimeSlotsFromSchedule(scheduleConfig) {
  const startM = timeStringToMinutes(scheduleConfig?.startTime) ?? 9 * 60;
  const endM = timeStringToMinutes(scheduleConfig?.endTime) ?? 17 * 60;
  const lunchS = timeStringToMinutes(scheduleConfig?.lunchStart);
  const lunchE = timeStringToMinutes(scheduleConfig?.lunchEnd);
  const step = Math.max(10, Number(scheduleConfig?.slotDuration) || 30);

  const slots = [];
  for (let t = startM; t < endM; t += step) {
    if (lunchS !== null && lunchE !== null && t >= lunchS && t < lunchE) {
      continue;
    }
    slots.push(minutesTo12Hour(t));
  }
  return slots.length > 0
    ? slots
    : ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"];
}

function normalizeStatusLabel(status) {
  const s = String(status || "Scheduled").trim().toLowerCase();
  if (s === "completed") return "Completed";
  if (s === "checked-in" || s === "checked_in" || s === "checked in") return "Checked-in";
  if (s === "confirmed") return "Confirmed";
  if (s === "serving" || s === "in_consultation") return "Serving";
  if (s === "cancelled" || s === "canceled") return "Cancelled";
  return "Scheduled";
}

function normalizeDoctorAppointment(a) {
  if (!a || typeof a !== "object") return null;
  return {
    ...a,
    id: a.id || `APT-${Date.now()}`,
    patientId: a.patientId ? String(a.patientId) : "PAT-101",
    patientName: a.patientName || "Patient",
    patientEmail: (a.patientEmail || "").toLowerCase().trim(),
    patientPhone: a.patientPhone || "—",
    patientAge: a.patientAge || a.age || "—",
    patientGender: a.patientGender || a.gender || "—",
    time: formatTo12Hour(a.time || a.startTime) || "09:00 AM",
    date: a.date || new Date().toISOString().split("T")[0],
    reason: a.reason || a.notes || "OPD Consultation",
    type: a.type || "In-Person OPD",
    status: normalizeStatusLabel(a.status),
  };
}

function buildPatientKey(p) {
  if (!p) return "";
  if (p.patientEmail) return `email:${String(p.patientEmail).toLowerCase().trim()}`;
  if (p.email) return `email:${String(p.email).toLowerCase().trim()}`;
  if (p.patientId) return `id:${String(p.patientId).trim()}`;
  if (p.id && !String(p.id).startsWith("APT-") && !String(p.id).startsWith("LOG-")) return `id:${String(p.id).trim()}`;
  if (p.patientName) return `name:${String(p.patientName).toLowerCase().trim()}`;
  if (p.name) return `name:${String(p.name).toLowerCase().trim()}`;
  return "";
}

function normalizeChatMessage(m, fallbackConvId = "") {
  if (!m || typeof m !== "object") return null;
  const senderRole = m.senderRole || m.sender || (m.fromDoctor ? "doctor" : "patient");
  const isDoc = String(senderRole).toLowerCase() === "doctor";
  const ts = m.timestamp || m.createdAt || new Date().toISOString();
  return {
    id: m.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    conversationId: m.conversationId || m.roomId || fallbackConvId,
    roomId: m.roomId || m.conversationId || fallbackConvId,
    sender: isDoc ? "doctor" : "patient",
    senderRole: isDoc ? "doctor" : "patient",
    senderName: m.senderName || (isDoc ? "Doctor" : "Patient"),
    recipientName: m.recipientName || "",
    patientId: m.patientId ? String(m.patientId) : "",
    patientEmail: (m.patientEmail || "").toLowerCase().trim(),
    doctorId: m.doctorId ? String(m.doctorId) : "",
    text: m.text || m.message || m.content || "",
    messageType: m.messageType || (m.attachmentUrl && String(m.attachmentMime || "").startsWith("image/") ? "image" : m.reportData ? "report" : "text"),
    attachmentName: m.attachmentName || m.fileName || "",
    attachmentUrl: m.attachmentUrl || m.dataUrl || "",
    attachmentMime: m.attachmentMime || m.mimeType || "",
    reportData: m.reportData || null,
    timestamp: ts,
    time: m.time || new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    read: Boolean(m.read || m.isRead || m.status === "Read" || m.readAt),
    readAt: m.readAt || null,
    status: m.read || m.isRead || m.status === "Read" ? "Read" : "Sent"
  };
}

function downloadDocumentFile(doc) {
  if (!doc) return;
  const url = doc.dataUrl || doc.attachmentUrl || doc.fileUrl;
  const baseName = (doc.name || doc.title || doc.attachmentName || "MediVerse_Record").replace(/[^a-z0-9_.-]+/gi, "_");
  if (url) {
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.fileName || doc.attachmentName || baseName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }
  const summary = [
    "MEDIVERSE CLINICAL DOCUMENT SUMMARY",
    "==================================",
    `Title: ${doc.name || doc.title || "Clinical Record"}`,
    `Category: ${doc.category || doc.type || "Medical Record"}`,
    `Date: ${doc.date || doc.recordedDate || "—"}`,
    `Source / Lab / Doctor: ${doc.lab || doc.doctor || doc.facility || "MediVerse"}`,
    `Status: ${doc.status || "Verified"}`,
    doc.notes ? `Notes: ${doc.notes}` : ""
  ].filter(Boolean).join("\n");
  const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = `${baseName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

/* ------------------------------------------------------------------ */
/* SEED CLINICAL DATA (Baseline offline fallback for demo accounts)   */
/* ------------------------------------------------------------------ */
const INITIAL_APPOINTMENTS = [
  {
    id: "APT-2026-101",
    patientId: "PAT-801",
    patientName: "Ananya Sharma",
    patientEmail: "ananya.sharma@example.com",
    patientPhone: "+91 98210 11223",
    patientAge: 32,
    patientGender: "Female",
    time: "09:00 AM",
    date: new Date().toISOString().split("T")[0],
    reason: "Hypertension follow-up & BP review",
    type: "In-Person OPD",
    status: "Checked-in"
  },
  {
    id: "APT-2026-102",
    patientId: "PAT-802",
    patientName: "Suresh Nair",
    patientEmail: "suresh.nair@example.com",
    patientPhone: "+91 98210 33445",
    patientAge: 54,
    patientGender: "Male",
    time: "09:30 AM",
    date: new Date().toISOString().split("T")[0],
    reason: "Exertional chest discomfort evaluation",
    type: "In-Person OPD",
    status: "Confirmed"
  },
  {
    id: "APT-2026-103",
    patientId: "PAT-803",
    patientName: "Priya Menon",
    patientEmail: "priya.menon@example.com",
    patientPhone: "+91 98210 55667",
    patientAge: 41,
    patientGender: "Female",
    time: "10:30 AM",
    date: new Date().toISOString().split("T")[0],
    reason: "Post-cardiac intervention follow-up",
    type: "In-Person OPD",
    status: "Scheduled"
  },
  {
    id: "APT-2026-104",
    patientId: "PAT-804",
    patientName: "Farhan Ali",
    patientEmail: "farhan.ali@example.com",
    patientPhone: "+91 98210 77889",
    patientAge: 29,
    patientGender: "Male",
    time: "11:30 AM",
    date: new Date().toISOString().split("T")[0],
    reason: "Palpitations & routine ECG check",
    type: "In-Person OPD",
    status: "Scheduled"
  },
  {
    id: "APT-2026-105",
    patientId: "PAT-805",
    patientName: "Leela Krishnan",
    patientEmail: "leela.krishnan@example.com",
    patientPhone: "+91 98210 99001",
    patientAge: 63,
    patientGender: "Female",
    time: "02:00 PM",
    date: new Date().toISOString().split("T")[0],
    reason: "Arrhythmia assessment & drug titration",
    type: "In-Person OPD",
    status: "Scheduled"
  }
];

const INITIAL_LOGBOOK = [
  {
    id: "LOG-2026-0901",
    appointmentId: "APT-2026-090",
    consultationDate: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    consultationTime: "11:15 AM",
    patientId: "PAT-788",
    patientName: "Vikram Singhania",
    patientEmail: "vikram.s@example.com",
    patientPhone: "+91 98112 33441",
    patientAge: 48,
    patientGender: "Male",
    chiefComplaints: "Occasional dizziness, elevated morning BP readings",
    diagnosis: "Stage 2 Essential Hypertension with mild dyslipidemia",
    vitals: { bp: "142/92 mmHg", pulse: "78 bpm", spo2: "98%", temp: "98.6 F", weight: "74 kg" },
    allergiesNoted: "Sulfa drugs (Moderate allergy - Urticaria)",
    prescriptions: [
      { medicineName: "Telmisartan 40mg", dosage: "1-0-0", frequency: "Once daily", duration: "30 days", instructions: "After breakfast" },
      { medicineName: "Rosuvastatin 10mg", dosage: "0-0-1", frequency: "Once at bedtime", duration: "30 days", instructions: "At bedtime" }
    ],
    labTests: ["Lipid Profile (Fasting)", "Serum Creatinine & Electrolytes", "12-Lead Resting ECG"],
    clinicalNotes: "Monitor home BP morning and evening for 14 days.",
    advice: "Low sodium dietary restriction (under 3g/day). 30 mins brisk walking daily.",
    followUpDate: "2 weeks"
  },
  {
    id: "LOG-2026-0882",
    appointmentId: "APT-2026-088",
    consultationDate: new Date(Date.now() - 172800000).toISOString().split("T")[0],
    consultationTime: "10:00 AM",
    patientId: "PAT-754",
    patientName: "Meenakshi Sundaram",
    patientEmail: "meenakshi.s@example.com",
    patientPhone: "+91 98450 67891",
    patientAge: 56,
    patientGender: "Female",
    chiefComplaints: "Bilateral ankle edema, mild breathlessness on climbing stairs",
    diagnosis: "Chronic Venous Insufficiency, Rule out heart failure",
    vitals: { bp: "130/84 mmHg", pulse: "74 bpm", spo2: "99%", temp: "98.2 F", weight: "69 kg" },
    allergiesNoted: "No known drug allergies",
    prescriptions: [
      { medicineName: "Torsemide 10mg", dosage: "1-0-0", frequency: "Once daily", duration: "10 days", instructions: "Early morning" },
      { medicineName: "Calcium Dobesilate 500mg", dosage: "1-0-1", frequency: "Twice daily", duration: "20 days", instructions: "After meals" }
    ],
    labTests: ["2D Echocardiogram with Doppler", "NT-proBNP", "Renal Function Panel"],
    clinicalNotes: "Re-evaluate edema and NT-proBNP levels on next visit.",
    advice: "Leg elevation while resting. Avoid prolonged standing. Wear Class II compression stockings.",
    followUpDate: "10 days"
  }
];

const INITIAL_BLOCKED_SLOTS = [
  { id: "blk-1", time: "01:00 PM", reason: "Hospital Ward Rounds & ICU Review", duration: "60 mins" },
  { id: "blk-2", time: "04:00 PM", reason: "Department Clinical Case Conference", duration: "60 mins" }
];

const PATIENT_CLINICAL_FILES = {
  "PAT-801": {
    id: "PAT-801",
    name: "Ananya Sharma",
    age: 32,
    gender: "Female",
    bloodGroup: "B+",
    phone: "+91 98210 11223",
    email: "ananya.sharma@example.com",
    address: "Flat 402, Green Glen Towers, Mumbai",
    allergies: [
      { allergen: "Penicillin", severity: "Severe / Anaphylaxis", type: "Drug / Antibiotic", contraindication: "Avoid all Penicillin derivatives, Amoxicillin, Augmentin" },
      { allergen: "Sulfa Antibiotics", severity: "Moderate", type: "Drug / Antibacterial", contraindication: "Causes widespread maculopapular rash" },
      { allergen: "Peanuts", severity: "Mild", type: "Dietary", contraindication: "Oral ingestion triggers pruritus" }
    ],
    currentMedications: [
      { medicineName: "Amlodipine 5mg", strength: "5 mg", dosage: "1-0-0", frequency: "Once daily (Morning)", timing: "After breakfast", purpose: "Hypertension / BP control", duration: "Ongoing (6 months)" },
      { medicineName: "Multivitamin & Zinc", strength: "Standard", dosage: "0-1-0", frequency: "Once daily", timing: "After lunch", purpose: "Nutritional supplement", duration: "1 month" }
    ],
    vaccinations: [
      { vaccine: "COVID-19 Booster (Covishield)", dose: "3rd Booster", date: "12 Jan 2024", center: "Surana Hospital, Mumbai", batch: "COV-9921B" },
      { vaccine: "Hepatitis B", dose: "Complete 3 Doses", date: "15 Mar 2023", center: "Civic Immunization Center", batch: "HEP-4022" },
      { vaccine: "Influenza Quadrivalent", dose: "Annual Dose", date: "05 Nov 2025", center: "Surana Hospital OPD", batch: "FLU-8120" }
    ],
    chronicHistory: [
      "Grade 1 Essential Hypertension (Diagnosed 2024)",
      "Mild Allergic Rhinitis (Seasonal)"
    ],
    recentVitals: {
      bp: "128/84 mmHg",
      pulse: "76 bpm",
      spo2: "99%",
      temp: "98.4 F",
      respRate: "16 /min",
      weight: "58 kg",
      height: "162 cm",
      bmi: "22.1 (Normal)"
    },
    uploadedEhrDocs: [],
    labReports: []
  }
};

/* ------------------------------------------------------------------ */
/* ATOMIC UI COMPONENTS                                               */
/* ------------------------------------------------------------------ */
function Badge({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]",
    amber: "bg-[#F5ECE4] text-[#9A6B42] border-[#9A6B42]/30",
    emerald: "bg-[#E3ECE8] text-[#2F5D50] border-[#2F5D50]/25",
    red: "bg-[#FBF1ED] text-[#A95335] border-[#A95335]/35",
    blue: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tones[tone] || tones.slate}`}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl ${className}`}>
      {children}
    </div>
  );
}

function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-[#DFD9CE]/80 gap-2">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] flex items-center justify-center shrink-0">
                <Icon size={17} strokeWidth={1.5} />
              </div>
            )}
            <div>
              <h3 className="mv-serif font-semibold text-[#181C1A] text-lg leading-tight">{title}</h3>
              {subtitle && <p className="text-xs text-[#575B56] mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}

function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3800);
    return () => clearTimeout(t);
  }, [onClose]);

  const styles = {
    success: "bg-[#121716] text-[#FCFBF8] border-[#2F5D50]",
    error: "bg-[#3A1E15] text-[#FCFBF8] border-[#A95335]",
    info: "bg-[#121716] text-[#FCFBF8] border-[#9A6B42]"
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs font-medium mv-fade-up ${styles[type] || styles.info}`}>
      {type === "success" && <CheckCircle2 size={15} strokeWidth={1.5} className="text-[#8FC0AF]" />}
      {type === "error" && <AlertTriangle size={15} strokeWidth={1.5} className="text-[#E5987E]" />}
      {type === "info" && <BellRing size={15} strokeWidth={1.5} className="text-[#E5D1B8]" />}
      <span>{message}</span>
      <button type="button" onClick={onClose} className="ml-2 hover:opacity-75 cursor-pointer"><X size={14} /></button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MAIN DOCTOR PORTAL COMPONENT                                       */
/* ------------------------------------------------------------------ */
export default function MediVerseDoctorPortal() {
  const rawSession = getRawDoctorSession();
  const isDoctorAuthed = Boolean(rawSession && rawSession.role === "doctor");
  const [doctor] = useState(() => getActiveDoctorSession() || {
    id: 0, doctorId: "", name: "", email: "", phone: "", specialty: "", department: "", hospitalName: "", hospitalId: "", age: "", gender: "", address: ""
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Auth Redirect Guard
  useEffect(() => {
    const s = getRawDoctorSession();
    if (!s || !s.role) {
      window.location.replace("/auth.html?role=doctor");
      return;
    }
    if (s.role !== "doctor") {
      window.location.replace(ROLE_PORTAL_MAP[s.role] || "/auth.html?role=doctor");
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileDrawerOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Core Clinical States
  const [appointments, setAppointments] = useState(() => {
    try {
      const stored = doctor.email ? localStorage.getItem(`doctor_appointments_${doctor.email}`) : null;
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed.map(normalizeDoctorAppointment).filter(Boolean);
      }
    } catch (e) {}
    return INITIAL_APPOINTMENTS.map(normalizeDoctorAppointment);
  });

  const [logBook, setLogBook] = useState(() => {
    try {
      const stored = doctor.email ? localStorage.getItem(`doctor_logbook_${doctor.email}`) : null;
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return INITIAL_LOGBOOK;
  });

  const [blockedSlots, setBlockedSlots] = useState(() => {
    try {
      const stored = doctor.email ? localStorage.getItem(`doctor_blocked_${doctor.email}`) : null;
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return INITIAL_BLOCKED_SLOTS;
  });

  const [scheduleConfig, setScheduleConfig] = useState(() => {
    try {
      const stored = doctor.email ? localStorage.getItem(`doctor_schedule_${doctor.email}`) : null;
      if (stored) return { ...buildDefaultSchedule(doctor), ...JSON.parse(stored) };
    } catch (e) {}
    return buildDefaultSchedule(doctor);
  });
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [backendConnectedPatients, setBackendConnectedPatients] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [patientSearchQuery, setPatientSearchQuery] = useState("");

  // Real-time Notifications & Socket.IO State
  const socketRef = useRef(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [liveBanner, setLiveBanner] = useState(null);

  // Calendar State
  const [calendarView, setCalendarView] = useState("day"); // day | week | availability
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);

  // Selected Patient Clinical Drawer State
  const [selectedPatientFile, setSelectedPatientFile] = useState(null);
  const [patientFileTab, setPatientFileTab] = useState("overview");
  const [loadingPatientFile, setLoadingPatientFile] = useState(false);
  const [previewDocModal, setPreviewDocModal] = useState(null);
  const [privacyAlert, setPrivacyAlert] = useState(null);

  // Active Consultation Workspace State
  const [consultingAppt, setConsultingAppt] = useState(null);
  const [consultationVitals, setConsultationVitals] = useState({ bp: "", pulse: "", spo2: "", temp: "", weight: "" });
  const [chiefComplaints, setChiefComplaints] = useState("");
  const [clinicalDiagnosis, setClinicalDiagnosis] = useState("");
  const [prescriptionsList, setPrescriptionsList] = useState([
    { medicineName: "", dosage: "1-0-1", frequency: "Twice daily", duration: "5 days", instructions: "After food" }
  ]);
  const [labTestsOrdered, setLabTestsOrdered] = useState("");
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [clinicalAdvice, setClinicalAdvice] = useState("");
  const [followUpDate, setFollowUpDate] = useState("1 week");
  const [nextVisitDate, setNextVisitDate] = useState("");
  const [nextVisitTime, setNextVisitTime] = useState("10:00 AM");
  const [showRxPreview, setShowRxPreview] = useState(false);

  // Modals & Filters
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockForm, setBlockForm] = useState({ time: "11:00 AM", duration: "60 mins", reason: "Hospital Ward Rounds" });
  const [showWalkinModal, setShowWalkinModal] = useState(false);
  const [walkinForm, setWalkinForm] = useState({ name: "", email: "", phone: "", age: "", gender: "Male", time: "12:00 PM", reason: "" });
  const [viewLogDetail, setViewLogDetail] = useState(null);
  const [logSearchQuery, setLogSearchQuery] = useState("");
  const [logDateFilter, setLogDateFilter] = useState("all");

  // Native Web Chat State (Zero WhatsApp)
  const [chatConversations, setChatConversations] = useState([]);
  const [selectedChatKey, setSelectedChatKey] = useState("");
  const [chatThreads, setChatThreads] = useState(() => {
    try {
      const stored = doctor.email ? localStorage.getItem(`doctor_chat_threads_${doctor.email}`) : null;
      if (stored) return JSON.parse(stored) || {};
    } catch (e) {}
    return {};
  });
  const [chatInput, setChatInput] = useState("");
  const [typingByKey, setTypingByKey] = useState({});
  const [showReportShareModal, setShowReportShareModal] = useState(false);
  const chatEndRef = useRef(null);
  const chatFileInputRef = useRef(null);
  const selectedChatKeyRef = useRef("");
  const activeTabRef = useRef(activeTab);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    selectedChatKeyRef.current = selectedChatKey;
  }, [selectedChatKey]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  // Toast feedback
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = "success") => setToast({ message, type }), []);

  // Scoped localStorage persistence
  useEffect(() => {
    if (!isDoctorAuthed || !doctor.email) return;
    try { localStorage.setItem(`doctor_appointments_${doctor.email}`, JSON.stringify(appointments)); } catch (e) {}
  }, [appointments, doctor.email, isDoctorAuthed]);

  useEffect(() => {
    if (!isDoctorAuthed || !doctor.email) return;
    try { localStorage.setItem(`doctor_logbook_${doctor.email}`, JSON.stringify(logBook)); } catch (e) {}
  }, [logBook, doctor.email, isDoctorAuthed]);

  useEffect(() => {
    if (!isDoctorAuthed || !doctor.email) return;
    try { localStorage.setItem(`doctor_blocked_${doctor.email}`, JSON.stringify(blockedSlots)); } catch (e) {}
  }, [blockedSlots, doctor.email, isDoctorAuthed]);

  useEffect(() => {
    if (!isDoctorAuthed || !doctor.email) return;
    try { localStorage.setItem(`doctor_schedule_${doctor.email}`, JSON.stringify(scheduleConfig)); } catch (e) {}
  }, [scheduleConfig, doctor.email, isDoctorAuthed]);

  useEffect(() => {
    if (!isDoctorAuthed || !doctor.email) return;
    try { localStorage.setItem(`doctor_chat_threads_${doctor.email}`, JSON.stringify(chatThreads)); } catch (e) {}
  }, [chatThreads, doctor.email, isDoctorAuthed]);

  // Fetch initial & refreshed backend data (appointments, logbook, patients, schedule, analytics, conversations)
  const refreshDoctorBackendData = useCallback(async () => {
    if (!isDoctorAuthed) return;
    const headers = getDoctorAuthHeaders();

    const [apptsRes, logRes, patientsRes, scheduleRes, analyticsRes, convsRes] = await Promise.allSettled([
      fetch(`${BACKEND_URL}/api/doctor/appointments`, { headers }),
      fetch(`${BACKEND_URL}/api/doctor/logbook`, { headers }),
      fetch(`${BACKEND_URL}/api/doctor/patients`, { headers }),
      fetch(`${BACKEND_URL}/api/doctor/schedule`, { headers }),
      fetch(`${BACKEND_URL}/api/doctor/analytics`, { headers }),
      fetch(`${BACKEND_URL}/api/chat/conversations`, { headers })
    ]);

    if (apptsRes.status === "fulfilled" && apptsRes.value.ok) {
      const data = await apptsRes.value.json();
      if (Array.isArray(data)) {
        setAppointments(data.map(normalizeDoctorAppointment).filter(Boolean));
      }
    }

    if (logRes.status === "fulfilled" && logRes.value.ok) {
      const logData = await logRes.value.json();
      if (Array.isArray(logData)) {
        setLogBook(logData);
      }
    }

    if (patientsRes.status === "fulfilled" && patientsRes.value.ok) {
      const pData = await patientsRes.value.json();
      const list = Array.isArray(pData) ? pData : (Array.isArray(pData?.patients) ? pData.patients : []);
      setBackendConnectedPatients(list);
    }

    if (scheduleRes.status === "fulfilled" && scheduleRes.value.ok) {
      const sData = await scheduleRes.value.json();
      const sched = sData?.schedule || sData;
      if (sched && typeof sched === "object" && (sched.workingDays || sched.startTime)) {
        setScheduleConfig((prev) => ({
          ...prev,
          workingDays: Array.isArray(sched.workingDays) ? sched.workingDays : prev.workingDays,
          startTime: sched.startTime || prev.startTime,
          endTime: sched.endTime || prev.endTime,
          slotDuration: Number(sched.slotDuration) || prev.slotDuration,
          lunchStart: sched.lunchStart || prev.lunchStart,
          lunchEnd: sched.lunchEnd || prev.lunchEnd,
          maxAppointmentsPerDay: Number(sched.maxAppointmentsPerDay) || prev.maxAppointmentsPerDay,
          room: sched.room || prev.room
        }));
        if (Array.isArray(sched.blockedSlots)) {
          setBlockedSlots(sched.blockedSlots);
        }
      }
    }

    if (analyticsRes.status === "fulfilled" && analyticsRes.value.ok) {
      const aData = await analyticsRes.value.json();
      if (aData && typeof aData === "object") {
        setAnalyticsData(aData);
      }
    }

    if (convsRes.status === "fulfilled" && convsRes.value.ok) {
      const cData = await convsRes.value.json();
      const list = Array.isArray(cData) ? cData : (Array.isArray(cData?.conversations) ? cData.conversations : []);
      setChatConversations(list);
    }
  }, [isDoctorAuthed]);

  useEffect(() => {
    refreshDoctorBackendData();
  }, [refreshDoctorBackendData]);

  // Derived Connected Patients Directory (backend /api/doctor/patients + appointments + logBook)
  const connectedPatients = useMemo(() => {
    const map = new Map();

    const upsert = (raw) => {
      const key = buildPatientKey(raw);
      if (!key) return;
      const existing = map.get(key) || {
        key,
        patientId: "",
        name: "Patient",
        email: "",
        phone: "—",
        age: "—",
        gender: "—",
        bloodGroup: "—",
        lastVisit: "",
        visitCount: 0,
        lastReason: "",
        source: "Booking"
      };
      map.set(key, {
        ...existing,
        patientId: raw.patientId || raw.id || existing.patientId,
        name: raw.patientName || raw.name || existing.name,
        email: (raw.patientEmail || raw.email || existing.email || "").toLowerCase().trim(),
        phone: (raw.patientPhone || raw.phone) && (raw.patientPhone || raw.phone) !== "—" ? (raw.patientPhone || raw.phone) : existing.phone,
        age: (raw.patientAge || raw.age) && (raw.patientAge || raw.age) !== "—" ? (raw.patientAge || raw.age) : existing.age,
        gender: (raw.patientGender || raw.gender) && (raw.patientGender || raw.gender) !== "—" ? (raw.patientGender || raw.gender) : existing.gender,
        bloodGroup: raw.bloodGroup || existing.bloodGroup,
        lastVisit: raw.lastVisit || raw.date || raw.consultationDate || existing.lastVisit,
        visitCount: (existing.visitCount || 0) + (raw._countInc || 0),
        lastReason: raw.diagnosis || raw.reason || raw.notes || existing.lastReason,
        source: raw.source || existing.source
      });
    };

    backendConnectedPatients.forEach((p) => upsert({ ...p, source: "Connected DB", _countInc: p.visitCount || 1 }));
    appointments.forEach((a) => upsert({ ...a, _countInc: 1 }));
    logBook.forEach((l) => upsert({ ...l, date: l.consultationDate, source: "Attended", _countInc: 1 }));

    return Array.from(map.values()).sort((a, b) => String(b.lastVisit || "").localeCompare(String(a.lastVisit || "")));
  }, [backendConnectedPatients, appointments, logBook]);

  // Unified Chat Conversations List (API conversations merged with connected patients)
  const unifiedConversations = useMemo(() => {
    const convMap = new Map();

    const extractChatPreview = (val) => {
      if (!val) return "";
      if (typeof val === "string") return val;
      if (typeof val === "object") {
        return String(val.content || val.text || (val.attachmentName ? `Attachment: ${val.attachmentName}` : "") || "");
      }
      return String(val);
    };

    const ensureConv = (item) => {
      const key = buildPatientKey(item);
      if (!key) return;
      const existing = convMap.get(key) || {
        key,
        conversationId: item.conversationId || item.roomId || `chat_${key.replace(/[^a-z0-9]+/gi, "_")}_${doctor.doctorId || doctor.id}`,
        patientId: item.patientId || item.id || "",
        patientName: item.patientName || item.name || "Patient",
        patientEmail: (item.patientEmail || item.email || "").toLowerCase().trim(),
        patientPhone: item.patientPhone || item.phone || "",
        lastMessage: extractChatPreview(item.lastMessage),
        lastTimestamp: item.lastTimestamp || item.updatedAt || "",
        unreadCount: Number(item.unreadCount || 0)
      };

      const threadMsgs = chatThreads[key] || [];
      const latestLocal = threadMsgs.length > 0 ? threadMsgs[threadMsgs.length - 1] : null;
      const localUnread = threadMsgs.filter((m) => m.sender === "patient" && !m.read).length;

      convMap.set(key, {
        ...existing,
        conversationId: item.conversationId || item.roomId || existing.conversationId,
        patientId: item.patientId || item.id || existing.patientId,
        patientName: item.patientName || item.name || existing.patientName,
        patientEmail: (item.patientEmail || item.email || existing.patientEmail || "").toLowerCase().trim(),
        patientPhone: item.patientPhone || item.phone || existing.patientPhone,
        lastMessage: extractChatPreview(item.lastMessage) || latestLocal?.text || (latestLocal?.attachmentName ? `Attachment: ${latestLocal.attachmentName}` : extractChatPreview(existing.lastMessage)) || "Click to start secure web chat",
        lastTimestamp: item.lastTimestamp || latestLocal?.timestamp || existing.lastTimestamp,
        unreadCount: Math.max(Number(item.unreadCount || 0), localUnread)
      });
    };

    chatConversations.forEach(ensureConv);
    connectedPatients.forEach(ensureConv);

    return Array.from(convMap.values()).sort((a, b) => {
      if (b.unreadCount !== a.unreadCount) return b.unreadCount - a.unreadCount;
      return String(b.lastTimestamp || "").localeCompare(String(a.lastTimestamp || ""));
    });
  }, [chatConversations, connectedPatients, chatThreads, doctor.doctorId, doctor.id]);

  const totalChatUnread = useMemo(
    () => unifiedConversations.reduce((acc, c) => acc + (Number(c.unreadCount) || 0), 0),
    [unifiedConversations]
  );

  // Mark conversation read helper
  const markConversationRead = useCallback(async (conv) => {
    if (!conv) return;
    const key = conv.key;
    const nowIso = new Date().toISOString();

    setChatThreads((prev) => {
      const list = prev[key] || [];
      if (!list.some((m) => m.sender === "patient" && !m.read)) return prev;
      return {
        ...prev,
        [key]: list.map((m) => (m.sender === "patient" && !m.read ? { ...m, read: true, status: "Read", readAt: nowIso } : m))
      };
    });

    setChatConversations((prev) =>
      prev.map((c) => (buildPatientKey(c) === key ? { ...c, unreadCount: 0 } : c))
    );

    if (socketRef.current) {
      socketRef.current.emit("chat:read", {
        conversationId: conv.conversationId,
        roomId: conv.conversationId,
        doctorId: doctor.doctorId,
        patientId: conv.patientId,
        patientEmail: conv.patientEmail,
        readerRole: "doctor",
        readAt: nowIso
      });
    }

    try {
      await fetch(`${BACKEND_URL}/api/chat/read`, {
        method: "PUT",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify({
          conversationId: conv.conversationId,
          roomId: conv.conversationId,
          patientId: conv.patientId,
          patientEmail: conv.patientEmail
        })
      });
    } catch (e) {}
  }, [doctor.doctorId]);

  // Load chat thread messages from backend
  const loadChatMessagesForConversation = useCallback(async (conv) => {
    if (!conv) return;
    try {
      const params = new URLSearchParams();
      if (conv.conversationId) params.set("conversationId", conv.conversationId);
      if (conv.patientId) params.set("patientId", conv.patientId);
      if (conv.patientEmail) params.set("patientEmail", conv.patientEmail);

      const res = await fetch(`${BACKEND_URL}/api/chat/messages?${params.toString()}`, {
        headers: getDoctorAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : (Array.isArray(data?.messages) ? data.messages : []);
        const normalized = rawList.map((m) => normalizeChatMessage(m, conv.conversationId)).filter(Boolean);
        if (normalized.length > 0) {
          setChatThreads((prev) => ({ ...prev, [conv.key]: normalized }));
        }
      }
    } catch (e) {}
  }, []);

  // Auto-select first conversation when entering chat tab
  useEffect(() => {
    if (activeTab === "chat" && !selectedChatKey && unifiedConversations.length > 0) {
      const first = unifiedConversations[0];
      setSelectedChatKey(first.key);
      loadChatMessagesForConversation(first);
      markConversationRead(first);
      if (socketRef.current && first.conversationId) {
        socketRef.current.emit("join-chat-room", first.conversationId);
      }
    }
  }, [activeTab, selectedChatKey, unifiedConversations, loadChatMessagesForConversation, markConversationRead]);

  // Socket.IO Real-Time Engine
  useEffect(() => {
    if (!isDoctorAuthed) return;
    const token = getDoctorAuthToken();
    let socket;

    try {
      socket = io(BACKEND_URL, {
        auth: { token },
        transports: ["websocket", "polling"]
      });
      socketRef.current = socket;

      const joinRooms = () => {
        setSocketConnected(true);
        if (doctor.doctorId) {
          socket.emit("join-doctor-room", doctor.doctorId);
          socket.emit("join-queue-room", `doctor-${doctor.doctorId}`);
        }
        if (doctor.id) {
          socket.emit("join-doctor-room", String(doctor.id));
          socket.emit("join-queue-room", `doctor-${doctor.id}`);
        }
        if (selectedChatKeyRef.current) {
          const activeConv = unifiedConversations.find((c) => c.key === selectedChatKeyRef.current);
          if (activeConv?.conversationId) {
            socket.emit("join-chat-room", activeConv.conversationId);
          }
        }
      };

      socket.on("connect", joinRooms);
      socket.on("disconnect", () => setSocketConnected(false));

      socket.on("appointment:new", (payload) => {
        const norm = normalizeDoctorAppointment(payload?.appointment || payload);
        if (!norm) return;
        const payloadDocId = payload?.doctorId ? String(payload.doctorId) : "";
        const payloadDocName = (payload?.doctorName || "").toLowerCase();
        const isForMe =
          !payloadDocId ||
          payloadDocId === String(doctor.doctorId) ||
          payloadDocId === String(doctor.id) ||
          (payloadDocName && doctor.name && payloadDocName.includes(doctor.name.toLowerCase().replace(/^dr\.\s*/, "")));

        if (!isForMe) return;

        setAppointments((prev) => {
          const exists = prev.some((a) => String(a.id) === String(norm.id));
          return exists ? prev.map((a) => (String(a.id) === String(norm.id) ? norm : a)) : [norm, ...prev];
        });

        const alertObj = {
          id: `notif-${Date.now()}`,
          type: "appointment",
          title: "New Patient Appointment",
          detail: `${norm.patientName} booked ${norm.date} at ${norm.time}`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          unread: true
        };
        setNotifications((prev) => [alertObj, ...prev].slice(0, 30));
        setLiveBanner(alertObj);
        showToast(`New booking: ${norm.patientName} at ${norm.time}`, "info");
        refreshDoctorBackendData();
      });

      socket.on("appointment:updated", (payload) => {
        const norm = normalizeDoctorAppointment(payload?.appointment || payload);
        if (!norm) return;
        setAppointments((prev) => prev.map((a) => (String(a.id) === String(norm.id) ? norm : a)));
        const alertObj = {
          id: `notif-${Date.now()}`,
          type: "appointment",
          title: "Appointment Updated",
          detail: `${norm.patientName} status changed to ${norm.status}`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          unread: true
        };
        setNotifications((prev) => [alertObj, ...prev].slice(0, 30));
        refreshDoctorBackendData();
      });

      const handleIncomingChat = (rawIncoming) => {
        if (!rawIncoming) return;
        const msg = normalizeChatMessage(rawIncoming);
        if (!msg) return;
        if (msg.sender === "doctor") return;

        const incomingKey =
          buildPatientKey({
            patientEmail: rawIncoming.patientEmail || rawIncoming.senderEmail,
            patientId: rawIncoming.patientId || rawIncoming.senderId,
            patientName: rawIncoming.patientName || rawIncoming.senderName
          }) || selectedChatKeyRef.current;

        if (!incomingKey) return;

        setChatThreads((prev) => {
          const existing = prev[incomingKey] || [];
          if (existing.some((m) => String(m.id) === String(msg.id))) return prev;
          return { ...prev, [incomingKey]: [...existing, msg] };
        });

        const isViewingNow = activeTabRef.current === "chat" && selectedChatKeyRef.current === incomingKey;
        if (isViewingNow) {
          markConversationRead({
            key: incomingKey,
            conversationId: msg.conversationId,
            patientId: msg.patientId,
            patientEmail: msg.patientEmail
          });
        } else {
          const alertObj = {
            id: `notif-chat-${Date.now()}`,
            type: "chat",
            title: `Message from ${msg.senderName || "Patient"}`,
            detail: msg.text || (msg.attachmentName ? `Sent attachment: ${msg.attachmentName}` : "New attachment"),
            time: msg.time,
            unread: true,
            chatKey: incomingKey
          };
          setNotifications((prev) => [alertObj, ...prev].slice(0, 30));
          setLiveBanner(alertObj);
          showToast(`New message from ${msg.senderName || "Patient"}`, "info");
        }
      };

      socket.on("chat:message", handleIncomingChat);
      socket.on("chat-message", handleIncomingChat);

      socket.on("chat:read", (payload) => {
        if (!payload) return;
        const targetKey = buildPatientKey(payload) || selectedChatKeyRef.current;
        if (!targetKey) return;
        const readAt = payload.readAt || new Date().toISOString();
        setChatThreads((prev) => {
          const list = prev[targetKey] || [];
          return {
            ...prev,
            [targetKey]: list.map((m) => (m.sender === "doctor" ? { ...m, read: true, status: "Read", readAt } : m))
          };
        });
      });

      socket.on("chat:typing", (payload) => {
        if (!payload || payload.senderRole === "doctor" || payload.sender === "doctor") return;
        const targetKey = buildPatientKey(payload) || selectedChatKeyRef.current;
        if (!targetKey) return;
        setTypingByKey((prev) => ({ ...prev, [targetKey]: true }));
        setTimeout(() => {
          setTypingByKey((prev) => ({ ...prev, [targetKey]: false }));
        }, 2500);
      });
    } catch (e) {
      console.warn("Doctor Socket.IO error:", e);
    }

    return () => {
      if (socket) socket.disconnect();
      socketRef.current = null;
    };
  }, [isDoctorAuthed, doctor.doctorId, doctor.id, doctor.name, showToast, refreshDoctorBackendData, markConversationRead]);

  // Scroll chat to bottom when messages update
  useEffect(() => {
    if (activeTab === "chat" && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeTab, selectedChatKey, chatThreads]);

  /* ------------------------------------------------------------------ */
  /* OPEN PATIENT CLINICAL RECORD (STRICT 403 PRIVACY + FULL DB SYNC)   */
  /* ------------------------------------------------------------------ */
  const openPatientClinicalRecord = async (patientId, patientName, patientEmail = "") => {
    const resolvedAppt = appointments.find(
      (a) =>
        (patientId && String(a.patientId) === String(patientId)) ||
        (patientEmail && a.patientEmail && a.patientEmail.toLowerCase() === patientEmail.toLowerCase()) ||
        (patientName && a.patientName && a.patientName.toLowerCase().trim() === patientName.toLowerCase().trim())
    );
    const resolvedConn = connectedPatients.find(
      (p) =>
        (patientId && String(p.patientId) === String(patientId)) ||
        (patientEmail && p.email && p.email.toLowerCase() === patientEmail.toLowerCase()) ||
        (patientName && p.name && p.name.toLowerCase().trim() === patientName.toLowerCase().trim())
    );

    const effId = patientId || resolvedAppt?.patientId || resolvedConn?.patientId || "";
    const effEmail = (patientEmail || resolvedAppt?.patientEmail || resolvedConn?.email || "").toLowerCase().trim();
    const effName = patientName || resolvedAppt?.patientName || resolvedConn?.name || "Patient";

    setLoadingPatientFile(true);
    setPatientFileTab("overview");

    try {
      const params = new URLSearchParams();
      if (effId) params.set("patientId", effId);
      if (effEmail) params.set("patientEmail", effEmail);

      const res = await fetch(`${BACKEND_URL}/api/doctor/patient-details?${params.toString()}`, {
        headers: getDoctorAuthHeaders()
      });

      if (res.status === 403) {
        const errBody = await res.json().catch(() => ({}));
        setLoadingPatientFile(false);
        setPrivacyAlert({
          title: "Privacy Restriction Enforced (403 Forbidden)",
          message:
            errBody.message ||
            `Access Denied: Patient health records are strictly confidential and accessible only to doctors with whom ${effName} has an active or past appointment.`
        });
        return;
      }

      let serverPatient = null;
      if (res.ok) {
        const data = await res.json();
        serverPatient = data?.patient || data;
      }

      // Enrich with patient-synced health records (EHR uploads, Lab reports, Allergies, Vaccinations, Medications)
      let rawHealthRecords = [];
      if (res.ok && (effEmail || (/^\d+$/.test(String(effId))))) {
        try {
          const recParams = new URLSearchParams();
          if (effEmail) recParams.set("patientEmail", effEmail);
          else if (/^\d+$/.test(String(effId))) recParams.set("userId", String(effId));

          const recRes = await fetch(`${BACKEND_URL}/api/patient/records?${recParams.toString()}`, {
            headers: getDoctorAuthHeaders()
          });
          if (recRes.ok) {
            const recList = await recRes.json();
            if (Array.isArray(recList)) rawHealthRecords = recList;
          }
        } catch (e) {}
      }

      // Local fallback check only if server was completely offline (res was not reached / non-403 failure)
      if (!serverPatient) {
        const isConnectedLocally = appointments.some(
          (a) =>
            (effId && String(a.patientId) === String(effId)) ||
            (effEmail && a.patientEmail === effEmail) ||
            (effName && a.patientName.toLowerCase().trim() === effName.toLowerCase().trim())
        ) || logBook.some(
          (l) =>
            (effId && String(l.patientId) === String(effId)) ||
            (effEmail && l.patientEmail === effEmail) ||
            (effName && l.patientName.toLowerCase().trim() === effName.toLowerCase().trim())
        );

        if (!isConnectedLocally) {
          setLoadingPatientFile(false);
          setPrivacyAlert({
            title: "Patient Record Access Restricted",
            message: `In compliance with patient privacy and confidentiality rules, records are restricted strictly to consulting doctors with whom ${effName} has a booking.`
          });
          return;
        }
        serverPatient = PATIENT_CLINICAL_FILES[effId] || {
          id: effId || "PAT-101",
          name: effName,
          email: effEmail,
          age: resolvedAppt?.patientAge || resolvedConn?.age || "—",
          gender: resolvedAppt?.patientGender || resolvedConn?.gender || "—",
          bloodGroup: resolvedConn?.bloodGroup || "O+",
          phone: resolvedAppt?.patientPhone || resolvedConn?.phone || "—",
          address: "Mumbai, Maharashtra",
          allergies: [],
          currentMedications: [],
          vaccinations: [],
          chronicHistory: [],
          recentVitals: { bp: "124/80 mmHg", pulse: "74 bpm", spo2: "99%", temp: "98.4 F", weight: "68 kg", height: "170 cm", bmi: "23.5" }
        };
      }

      // Merge PatientHealthRecord rows cleanly
      const ehrDocs = [...(serverPatient.uploadedEhrDocs || serverPatient.ehrDocs || [])];
      const labReports = [...(serverPatient.labReports || serverPatient.reports || [])];
      const extraAllergies = [];
      const extraMeds = [];
      const extraVaccines = [];
      let latestVitalRecord = null;

      rawHealthRecords.forEach((rec) => {
        const d = rec.data && typeof rec.data === "object" ? rec.data : {};
        const rt = String(rec.recordType || "").toLowerCase();
        if (rt === "ehr" || rt === "prescription") {
          ehrDocs.push({
            id: rec.id,
            name: d.name || rec.title || "Uploaded Health Record",
            fileName: d.fileName || d.name || rec.title,
            category: d.category || d.type || (rt === "prescription" ? "Prescription" : "Uploaded EHR"),
            doctor: d.doctor || doctor.name,
            facility: d.facility || "Patient Health Vault",
            date: d.date || rec.recordedDate,
            mimeType: d.mimeType || "application/pdf",
            dataUrl: d.dataUrl || null,
            notes: d.notes || ""
          });
        } else if (rt === "report" || rt === "lab_report") {
          labReports.push({
            id: rec.id,
            name: d.name || rec.title || "Diagnostic Lab Report",
            fileName: d.fileName || d.name || rec.title,
            lab: d.lab || "Patient Uploaded Lab",
            date: d.date || rec.recordedDate,
            status: d.status || "Reviewed",
            mimeType: d.mimeType || "application/pdf",
            dataUrl: d.dataUrl || null
          });
        } else if (rt === "allergy") {
          extraAllergies.push({
            allergen: d.name || d.allergen || rec.title,
            severity: d.severity || "Moderate",
            type: d.type || "Patient Reported",
            contraindication: d.reaction || d.contraindication || d.note || "Reported by patient"
          });
        } else if (rt === "medicine" || rt === "medication" || rt === "reminder") {
          extraMeds.push({
            medicineName: d.name || d.medicine || d.medicineName || rec.title,
            dosage: d.dosage || "As directed",
            frequency: d.frequency || d.time || "Daily",
            timing: d.time || d.timing || "—",
            purpose: d.purpose || "Patient active medication",
            duration: d.duration || "Ongoing"
          });
        } else if (rt === "vaccination") {
          extraVaccines.push({
            vaccine: d.name || d.vaccine || rec.title,
            dose: d.dose || "Completed",
            date: d.date || rec.recordedDate,
            center: d.center || "Immunization Center",
            batch: d.batch || "—"
          });
        } else if (rt === "vital") {
          if (!latestVitalRecord) latestVitalRecord = d;
        }
      });

      const mergedAllergies = [
        ...(extraAllergies.length > 0 ? extraAllergies : []),
        ...(Array.isArray(serverPatient.allergies) ? serverPatient.allergies : [])
      ].map((a) => ({
        allergen: a.allergen || a.name || "Allergen",
        severity: a.severity || "Moderate",
        type: a.type || "Clinical Allergy",
        contraindication: a.contraindication || a.note || a.reaction || "Verify before prescribing"
      }));

      const dedupBy = (arr, fn) => {
        const seen = new Set();
        return arr.filter((item) => {
          const k = fn(item);
          if (!k || seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      };

      const matchedAppts = appointments.filter(
        (a) =>
          (effId && String(a.patientId) === String(effId)) ||
          (effEmail && a.patientEmail === effEmail) ||
          (effName && a.patientName.toLowerCase().trim() === effName.toLowerCase().trim())
      );

      const matchedLogs = [
        ...(Array.isArray(serverPatient.pastConsultations) ? serverPatient.pastConsultations : []),
        ...logBook.filter(
          (l) =>
            (effId && String(l.patientId) === String(effId)) ||
            (effEmail && l.patientEmail === effEmail) ||
            (effName && l.patientName.toLowerCase().trim() === effName.toLowerCase().trim())
        )
      ];

      const vitalsSrc = latestVitalRecord || serverPatient.recentVitals || {};
      const normalizedVitals = {
        bp: vitalsSrc.bloodPressure || vitalsSrc.bp || "122/80 mmHg",
        pulse: vitalsSrc.heartRate || vitalsSrc.pulse || "74 bpm",
        spo2: vitalsSrc.spo2 || "99%",
        temp: vitalsSrc.temperature || vitalsSrc.temp || "98.4 F",
        height: vitalsSrc.height || serverPatient.height || "170 cm",
        weight: vitalsSrc.weight || serverPatient.weight || "68 kg",
        bmi: vitalsSrc.bmi || "23.5 (Normal)"
      };

      setSelectedPatientFile({
        id: serverPatient.id || effId || "PAT-101",
        name: serverPatient.name || effName,
        email: serverPatient.email || effEmail,
        age: serverPatient.age || resolvedAppt?.patientAge || "—",
        gender: serverPatient.gender || resolvedAppt?.patientGender || "—",
        bloodGroup: serverPatient.bloodGroup || "O+",
        phone: serverPatient.phone || resolvedAppt?.patientPhone || "—",
        address: serverPatient.address || "Mumbai, Maharashtra",
        allergies: dedupBy(mergedAllergies, (a) => a.allergen.toLowerCase()),
        currentMedications: dedupBy(
          [...extraMeds, ...(serverPatient.currentMedications || [])],
          (m) => (m.medicineName || "").toLowerCase()
        ),
        vaccinations: dedupBy(
          [...extraVaccines, ...(serverPatient.vaccinations || [])],
          (v) => `${(v.vaccine || "").toLowerCase()}_${v.date || ""}`
        ),
        chronicHistory: serverPatient.chronicConditions || serverPatient.chronicHistory || [],
        recentVitals: normalizedVitals,
        uploadedEhrDocs: dedupBy(ehrDocs, (d) => `${d.id || ""}_${(d.name || "").toLowerCase()}`),
        labReports: dedupBy(labReports, (r) => `${r.id || ""}_${(r.name || "").toLowerCase()}`),
        pastConsultations: dedupBy(matchedLogs, (c) => String(c.id || `${c.consultationDate}_${c.diagnosis}`)),
        appointmentHistory: matchedAppts
      });
    } catch (err) {
      showToast("Could not load patient record from server", "error");
    } finally {
      setLoadingPatientFile(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /* SCHEDULE & SLOT HANDLERS (GET/PUT /api/doctor/schedule)            */
  /* ------------------------------------------------------------------ */
  const handleSaveScheduleConfig = async (e) => {
    if (e) e.preventDefault();
    setSavingSchedule(true);
    const payload = {
      doctorId: doctor.doctorId,
      ...scheduleConfig,
      breaks: [{ label: "Lunch Break", start: scheduleConfig.lunchStart, end: scheduleConfig.lunchEnd }],
      blockedSlots
    };

    try {
      const res = await fetch(`${BACKEND_URL}/api/doctor/schedule`, {
        method: "PUT",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Weekly working schedule and slots saved to server!");
      } else {
        showToast("Schedule saved locally (server schedule endpoint unavailable)", "info");
      }
    } catch (err) {
      showToast("Schedule saved locally", "info");
    } finally {
      setSavingSchedule(false);
    }
  };

  const toggleWorkingDay = (day) => {
    setScheduleConfig((prev) => {
      const exists = prev.workingDays.includes(day);
      return {
        ...prev,
        workingDays: exists ? prev.workingDays.filter((d) => d !== day) : [...prev.workingDays, day]
      };
    });
  };

  const handleBlockSlot = async (e) => {
    e.preventDefault();
    const newBlock = {
      id: `blk-${Date.now()}`,
      time: blockForm.time,
      duration: blockForm.duration,
      reason: blockForm.reason,
      date: selectedDate
    };
    const nextBlocked = [...blockedSlots, newBlock];
    setBlockedSlots(nextBlocked);
    setShowBlockModal(false);
    showToast(`Time slot ${blockForm.time} blocked for ${blockForm.reason}`);

    try {
      await fetch(`${BACKEND_URL}/api/doctor/schedule`, {
        method: "PUT",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify({ ...scheduleConfig, doctorId: doctor.doctorId, blockedSlots: nextBlocked })
      });
    } catch (err) {}
  };

  const handleUnblockSlot = async (id) => {
    const nextBlocked = blockedSlots.filter((b) => b.id !== id);
    setBlockedSlots(nextBlocked);
    showToast("Slot unblocked and available for booking");
    try {
      await fetch(`${BACKEND_URL}/api/doctor/schedule`, {
        method: "PUT",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify({ ...scheduleConfig, doctorId: doctor.doctorId, blockedSlots: nextBlocked })
      });
    } catch (err) {}
  };

  /* ------------------------------------------------------------------ */
  /* STATUS TRANSITIONS & WALK-IN BOOKING                               */
  /* ------------------------------------------------------------------ */
  const updateAppointmentStatus = async (id, newStatus) => {
    setAppointments((prev) => prev.map((a) => (String(a.id) === String(id) ? { ...a, status: newStatus } : a)));
    showToast(`Appointment status updated to ${newStatus}`);
    try {
      await fetch(`${BACKEND_URL}/api/doctor/appointments/${id}/status`, {
        method: "PUT",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
    } catch (e) {}
  };

  const handleAddWalkin = async (e) => {
    e.preventDefault();
    if (!walkinForm.name) return;

    const newAppt = normalizeDoctorAppointment({
      id: `APT-${Date.now().toString().slice(-6)}`,
      patientId: `PAT-${Math.floor(100 + Math.random() * 899)}`,
      patientName: walkinForm.name,
      patientPhone: walkinForm.phone || "+91 98000 00000",
      patientEmail: walkinForm.email || `${walkinForm.name.toLowerCase().replace(/\s+/g, "")}@example.com`,
      patientAge: Number(walkinForm.age) || 35,
      patientGender: walkinForm.gender || "Male",
      time: walkinForm.time,
      date: selectedDate,
      reason: walkinForm.reason || "General OPD Walk-in consultation",
      type: "Walk-in OPD",
      status: "Checked-in"
    });

    setAppointments((prev) => [newAppt, ...prev]);
    try {
      const res = await fetch(`${BACKEND_URL}/api/doctor/appointments`, {
        method: "POST",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify({
          patientName: newAppt.patientName,
          patientPhone: newAppt.patientPhone,
          patientEmail: newAppt.patientEmail,
          patientAge: newAppt.patientAge,
          patientGender: newAppt.patientGender,
          date: newAppt.date,
          startTime: newAppt.time,
          type: newAppt.type,
          notes: newAppt.reason,
          status: "checked-in"
        })
      });
      if (res.ok) {
        const created = await res.json();
        if (created?.appointment) {
          const normCreated = normalizeDoctorAppointment(created.appointment);
          setAppointments((prev) => prev.map((a) => (a.id === newAppt.id ? normCreated : a)));
        }
      }
    } catch (err) {}

    setWalkinForm({ name: "", email: "", phone: "", age: "", gender: "Male", time: "12:00 PM", reason: "" });
    setShowWalkinModal(false);
    showToast(`Walk-in patient ${newAppt.patientName} scheduled at ${newAppt.time}`);
  };

  /* ------------------------------------------------------------------ */
  /* CONSULTATION WORKSPACE & FOLLOW-UP BOOKING                         */
  /* ------------------------------------------------------------------ */
  const startConsultation = (appt) => {
    setConsultingAppt(appt);
    setSelectedPatientFile(null);
    setActiveTab("workspace");

    const patientFile = PATIENT_CLINICAL_FILES[appt.patientId];
    if (patientFile?.recentVitals) {
      setConsultationVitals({
        bp: patientFile.recentVitals.bp?.replace(/\s*mmHg/i, "") || "120/80",
        pulse: patientFile.recentVitals.pulse?.replace(/[^0-9]/g, "") || "74",
        spo2: patientFile.recentVitals.spo2?.replace(/[^0-9]/g, "") || "99",
        temp: patientFile.recentVitals.temp?.replace(/[^0-9.]/g, "") || "98.4",
        weight: patientFile.recentVitals.weight?.replace(/[^0-9.]/g, "") || "68"
      });
    } else {
      setConsultationVitals({ bp: "120/80", pulse: "72", spo2: "99", temp: "98.4", weight: "65" });
    }

    setChiefComplaints(appt.reason || "");
    setClinicalDiagnosis("");
    setPrescriptionsList([{ medicineName: "", dosage: "1-0-1", frequency: "Twice daily", duration: "5 days", instructions: "After food" }]);
    setLabTestsOrdered("");
    setClinicalNotes("");
    setClinicalAdvice("Rest adequately, stay hydrated, and monitor symptoms.");
    setFollowUpDate("1 week");
    setNextVisitDate("");
    setNextVisitTime("10:00 AM");
    setShowRxPreview(false);
  };

  const handleSaveConsultation = async (e) => {
    e.preventDefault();
    if (!consultingAppt) return;
    if (!clinicalDiagnosis.trim()) {
      showToast("Please enter a clinical diagnosis", "error");
      return;
    }

    const followUpSummary = nextVisitDate
      ? `${nextVisitDate} at ${nextVisitTime}`
      : followUpDate;

    const validPrescriptions = prescriptionsList.filter((p) => p.medicineName.trim());
    const labList = labTestsOrdered ? labTestsOrdered.split(",").map((t) => t.trim()).filter(Boolean) : [];

    const payload = {
      appointmentId: consultingAppt.id,
      patientId: consultingAppt.patientId || "PAT-101",
      patientName: consultingAppt.patientName,
      patientEmail: consultingAppt.patientEmail || null,
      patientPhone: consultingAppt.patientPhone || null,
      patientAge: consultingAppt.patientAge,
      patientGender: consultingAppt.patientGender,
      chiefComplaints: chiefComplaints || consultingAppt.reason,
      diagnosis: clinicalDiagnosis.trim(),
      vitals: {
        bp: consultationVitals.bp ? `${consultationVitals.bp} mmHg` : "120/80 mmHg",
        pulse: consultationVitals.pulse ? `${consultationVitals.pulse} bpm` : "74 bpm",
        spo2: consultationVitals.spo2 ? `${consultationVitals.spo2}%` : "99%",
        temp: consultationVitals.temp ? `${consultationVitals.temp} F` : "98.4 F",
        weight: consultationVitals.weight ? `${consultationVitals.weight} kg` : "68 kg"
      },
      allergiesNoted: PATIENT_CLINICAL_FILES[consultingAppt.patientId]?.allergies?.map((a) => a.allergen).join(", ") || "Verified during consult",
      prescriptions: validPrescriptions,
      labTests: labList,
      clinicalNotes: clinicalNotes.trim(),
      advice: clinicalAdvice.trim(),
      followUpDate: followUpSummary,
      nextVisitDate: nextVisitDate || null,
      nextVisitTime: nextVisitDate ? nextVisitTime : null
    };

    const localEntry = {
      ...payload,
      id: `LOG-${Date.now().toString().slice(-6)}`,
      consultationDate: new Date().toISOString().split("T")[0],
      consultationTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setLogBook((prev) => [localEntry, ...prev]);
    setAppointments((prev) => prev.map((a) => (String(a.id) === String(consultingAppt.id) ? { ...a, status: "Completed" } : a)));

    try {
      const res = await fetch(`${BACKEND_URL}/api/doctor/consultation`, {
        method: "POST",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        const savedLog = data.logEntry || data.consultationLog;
        if (savedLog) {
          setLogBook((prev) => [savedLog, ...prev.filter((l) => l.id !== localEntry.id)]);
        }
      }

      // If doctor picked a specific nextVisitDate, ensure follow-up appointment exists if not auto-created
      if (nextVisitDate) {
        await fetch(`${BACKEND_URL}/api/doctor/appointments`, {
          method: "POST",
          headers: getDoctorAuthHeaders(),
          body: JSON.stringify({
            patientId: consultingAppt.patientId,
            patientName: consultingAppt.patientName,
            patientEmail: consultingAppt.patientEmail,
            patientPhone: consultingAppt.patientPhone,
            patientAge: consultingAppt.patientAge,
            patientGender: consultingAppt.patientGender,
            date: nextVisitDate,
            startTime: nextVisitTime,
            type: "Follow-Up OPD",
            notes: `Follow-up for: ${clinicalDiagnosis.trim()}`
          })
        }).catch(() => {});
      }

      if (socketRef.current) {
        socketRef.current.emit("consultation:completed", {
          patientId: consultingAppt.patientId,
          patientEmail: consultingAppt.patientEmail,
          doctorName: doctor.name,
          consultation: localEntry
        });
      }
    } catch (err) {}

    showToast(`Consultation saved & Digital Rx synced for ${consultingAppt.patientName}`);
    setConsultingAppt(null);
    setShowRxPreview(false);
    setActiveTab("logbook");
    refreshDoctorBackendData();
  };

  /* ------------------------------------------------------------------ */
  /* NATIVE WEB CHAT HANDLERS                                           */
  /* ------------------------------------------------------------------ */
  const openChatWithPatient = (patientObj) => {
    const key = buildPatientKey(patientObj);
    if (!key) return;
    setSelectedChatKey(key);
    setActiveTab("chat");

    const conv = unifiedConversations.find((c) => c.key === key) || {
      key,
      conversationId: `chat_${key.replace(/[^a-z0-9]+/gi, "_")}_${doctor.doctorId || doctor.id}`,
      patientId: patientObj.patientId || patientObj.id || "",
      patientName: patientObj.patientName || patientObj.name || "Patient",
      patientEmail: (patientObj.patientEmail || patientObj.email || "").toLowerCase().trim(),
      patientPhone: patientObj.patientPhone || patientObj.phone || ""
    };

    if (socketRef.current && conv.conversationId) {
      socketRef.current.emit("join-chat-room", conv.conversationId);
    }
    loadChatMessagesForConversation(conv);
    markConversationRead(conv);
  };

  const activeChatConv = useMemo(
    () => unifiedConversations.find((c) => c.key === selectedChatKey) || null,
    [unifiedConversations, selectedChatKey]
  );

  const activeChatMessages = useMemo(
    () => (selectedChatKey ? chatThreads[selectedChatKey] || [] : []),
    [chatThreads, selectedChatKey]
  );

  const sendChatPayload = async ({ text = "", messageType = "text", attachmentName = "", attachmentUrl = "", attachmentMime = "", reportData = null }) => {
    if (!activeChatConv) return;
    if (!text.trim() && !attachmentUrl && !reportData) return;

    const nowIso = new Date().toISOString();
    const convId = activeChatConv.conversationId;
    const optimisticMsg = normalizeChatMessage({
      id: `msg-${Date.now()}`,
      conversationId: convId,
      roomId: convId,
      sender: "doctor",
      senderRole: "doctor",
      senderName: doctor.name,
      recipientName: activeChatConv.patientName,
      patientId: activeChatConv.patientId,
      patientEmail: activeChatConv.patientEmail,
      doctorId: doctor.doctorId,
      text: text.trim(),
      messageType,
      attachmentName,
      attachmentUrl,
      attachmentMime,
      reportData,
      timestamp: nowIso,
      read: false,
      status: "Sent"
    });

    setChatThreads((prev) => ({
      ...prev,
      [activeChatConv.key]: [...(prev[activeChatConv.key] || []), optimisticMsg]
    }));

    if (socketRef.current) {
      socketRef.current.emit("chat:message", optimisticMsg);
      socketRef.current.emit("chat-message", optimisticMsg);
    }

    try {
      const res = await fetch(`${BACKEND_URL}/api/chat/messages`, {
        method: "POST",
        headers: getDoctorAuthHeaders(),
        body: JSON.stringify({
          conversationId: convId,
          roomId: convId,
          patientId: activeChatConv.patientId,
          patientEmail: activeChatConv.patientEmail,
          patientName: activeChatConv.patientName,
          doctorId: doctor.doctorId,
          doctorName: doctor.name,
          senderRole: "doctor",
          messageType,
          content: text.trim(),
          text: text.trim(),
          attachmentName,
          attachmentUrl,
          attachmentMime,
          reportData,
          timestamp: nowIso
        })
      });
      if (res.ok) {
        const data = await res.json();
        const saved = normalizeChatMessage(data?.message || data, convId);
        if (saved) {
          setChatThreads((prev) => ({
            ...prev,
            [activeChatConv.key]: (prev[activeChatConv.key] || []).map((m) => (m.id === optimisticMsg.id ? saved : m))
          }));
        }
      }
    } catch (e) {}
  };

  const handleSendTextChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const txt = chatInput;
    setChatInput("");
    await sendChatPayload({ text: txt, messageType: "text" });
  };

  const handleChatInputChange = (val) => {
    setChatInput(val);
    if (!activeChatConv || !socketRef.current) return;
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socketRef.current.emit("chat:typing", {
      conversationId: activeChatConv.conversationId,
      roomId: activeChatConv.conversationId,
      patientId: activeChatConv.patientId,
      patientEmail: activeChatConv.patientEmail,
      doctorId: doctor.doctorId,
      senderRole: "doctor"
    });
    typingTimeoutRef.current = setTimeout(() => {}, 1200);
  };

  const handleChatFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const isImage = file.type.startsWith("image/");
      await sendChatPayload({
        text: isImage ? `Shared image: ${file.name}` : `Shared report: ${file.name}`,
        messageType: isImage ? "image" : "report",
        attachmentName: file.name,
        attachmentUrl: dataUrl,
        attachmentMime: file.type || "application/octet-stream"
      });
      showToast(`${file.name} sent in chat`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleShareConsultationReport = async (logItem) => {
    setShowReportShareModal(false);
    await sendChatPayload({
      text: `Digital Rx & Consultation Summary (${logItem.consultationDate}) - ${logItem.diagnosis}`,
      messageType: "report",
      attachmentName: `Digital_Rx_${logItem.patientName.replace(/\s+/g, "_")}_${logItem.consultationDate}.txt`,
      reportData: {
        id: logItem.id,
        title: `Consultation Rx - ${logItem.diagnosis}`,
        date: logItem.consultationDate,
        doctor: doctor.name,
        diagnosis: logItem.diagnosis,
        prescriptions: logItem.prescriptions || [],
        labTests: logItem.labTests || [],
        advice: logItem.advice || "",
        followUpDate: logItem.followUpDate || ""
      }
    });
    showToast("Digital Rx report shared with patient");
  };

  /* ------------------------------------------------------------------ */
  /* ANALYTICS & TIMELINE DERIVED DATA                                  */
  /* ------------------------------------------------------------------ */
  const timelineHours = useMemo(() => generateTimeSlotsFromSchedule(scheduleConfig), [scheduleConfig]);

  const timelineHoursWithExtras = useMemo(() => {
    const set = new Set(timelineHours);
    appointments
      .filter((a) => !selectedDate || a.date === selectedDate)
      .forEach((a) => { if (a.time) set.add(a.time); });
    blockedSlots.forEach((b) => { if (b.time) set.add(b.time); });
    return Array.from(set).sort((a, b) => (timeStringToMinutes(a) ?? 0) - (timeStringToMinutes(b) ?? 0));
  }, [timelineHours, appointments, blockedSlots, selectedDate]);

  const getSlotDetails = (timeStr) => {
    const booked = appointments.find((a) => a.time === timeStr && (!selectedDate || a.date === selectedDate));
    if (booked) return { type: "booked", data: booked };
    const blocked = blockedSlots.find((b) => b.time === timeStr);
    if (blocked) return { type: "blocked", data: blocked };
    return { type: "available", time: timeStr };
  };

  const todayStr = new Date().toISOString().split("T")[0];
  const todayAppointments = useMemo(() => appointments.filter((a) => a.date === todayStr), [appointments, todayStr]);

  const activeSlotsCount = useMemo(() => {
    const bookedTimes = new Set(todayAppointments.map((a) => a.time));
    const blockedTimes = new Set(blockedSlots.map((b) => b.time));
    return timelineHours.filter((t) => !bookedTimes.has(t) && !blockedTimes.has(t)).length;
  }, [timelineHours, todayAppointments, blockedSlots]);

  const weeklyChartData = useMemo(() => {
    if (Array.isArray(analyticsData?.weeklyTrend) && analyticsData.weeklyTrend.length > 0) {
      return analyticsData.weeklyTrend;
    }
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      const apptsDay = appointments.filter((a) => a.date === iso).length;
      const logsDay = logBook.filter((l) => l.consultationDate === iso).length;
      days.push({ day: label, Appointments: apptsDay, Completed: logsDay });
    }
    return days;
  }, [analyticsData, appointments, logBook]);

  const statusBreakdownData = useMemo(() => {
    if (Array.isArray(analyticsData?.statusBreakdown) && analyticsData.statusBreakdown.length > 0) {
      return analyticsData.statusBreakdown;
    }
    const counts = {};
    appointments.forEach((a) => {
      const st = a.status || "Scheduled";
      counts[st] = (counts[st] || 0) + 1;
    });
    const entries = Object.entries(counts).map(([name, value]) => ({ name, value }));
    return entries.length > 0 ? entries : [{ name: "Scheduled", value: 0 }];
  }, [analyticsData, appointments]);

  const filteredLogBook = useMemo(() => {
    let result = logBook;
    const query = logSearchQuery.toLowerCase().trim();
    if (query) {
      result = result.filter(
        (item) =>
          (item.patientName && item.patientName.toLowerCase().includes(query)) ||
          (item.diagnosis && item.diagnosis.toLowerCase().includes(query)) ||
          (item.patientId && item.patientId.toLowerCase().includes(query)) ||
          (item.id && item.id.toLowerCase().includes(query))
      );
    }
    if (logDateFilter === "today") {
      result = result.filter((item) => item.consultationDate === todayStr);
    } else if (logDateFilter === "week") {
      const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
      result = result.filter((item) => item.consultationDate >= weekAgo);
    } else if (logDateFilter === "month") {
      const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
      result = result.filter((item) => item.consultationDate >= monthAgo);
    }
    return result;
  }, [logBook, logSearchQuery, logDateFilter, todayStr]);

  const filteredPatients = useMemo(() => {
    const q = patientSearchQuery.toLowerCase().trim();
    if (!q) return connectedPatients;
    return connectedPatients.filter(
      (p) =>
        (p.name || "").toLowerCase().includes(q) ||
        (p.email || "").toLowerCase().includes(q) ||
        (p.phone || "").toLowerCase().includes(q) ||
        String(p.patientId || "").toLowerCase().includes(q)
    );
  }, [connectedPatients, patientSearchQuery]);

  const exportLogBookCSV = () => {
    if (!filteredLogBook.length) {
      showToast("No log records available to export", "info");
      return;
    }
    const headers = ["Log ID", "Date", "Time", "Patient Name", "Age", "Gender", "Diagnosis", "Chief Complaints", "Advice", "Follow-up"];
    const rows = filteredLogBook.map((l) => [
      `"${l.id}"`, `"${l.consultationDate}"`, `"${l.consultationTime}"`,
      `"${l.patientName}"`, `"${l.patientAge}"`, `"${l.patientGender}"`,
      `"${(l.diagnosis || "").replace(/"/g, '""')}"`,
      `"${(l.chiefComplaints || "").replace(/"/g, '""')}"`,
      `"${(l.advice || "").replace(/"/g, '""')}"`,
      `"${l.followUpDate || ""}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `Doctor_Logbook_${doctor.name.replace(/\s+/g, "_")}_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Attended Patient Log Book exported to CSV");
  };

  if (!isDoctorAuthed) return null;

  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const NAV_TABS = [
    { id: "dashboard", label: "Dashboard & Analytics", icon: LayoutDashboard },
    { id: "calendar", label: "Schedule & Slots", icon: CalendarDays },
    { id: "appointments", label: "OPD Queue", icon: Clock, count: appointments.length },
    { id: "patients", label: "Connected Patients", icon: Users, count: connectedPatients.length },
    { id: "workspace", label: "Consultation Workspace", icon: PenTool, activeHighlight: consultingAppt },
    { id: "logbook", label: "Attended Log Book", icon: ClipboardList, count: logBook.length },
    { id: "chat", label: "Patient Chat", icon: MessageSquare, count: totalChatUnread > 0 ? totalChatUnread : undefined },
    { id: "profile", label: "Doctor Profile", icon: User }
  ];

  return (
    <div className="mv-root min-h-screen bg-[#F6F3EC] text-[#181C1A] flex relative overflow-x-clip">
      <style>{FONTS}</style>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 bg-[#121716]/45 backdrop-blur-xs z-50 lg:hidden" onClick={() => setMobileDrawerOpen(false)} />
      )}
      <aside className={`fixed top-0 left-0 bottom-0 w-72 bg-[#FCFBF8] border-r border-[#DFD9CE] z-[60] flex flex-col transition-transform duration-300 shadow-xl lg:hidden ${mobileDrawerOpen ? "translate-x-0 visible pointer-events-auto" : "-translate-x-full invisible pointer-events-none"}`}>
        <div className="h-16 px-5 border-b border-[#DFD9CE] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#121716] text-[#FCFBF8] flex items-center justify-center shrink-0">
              <Stethoscope size={17} strokeWidth={1.5} />
            </div>
            <div>
              <span className="mv-serif font-semibold text-base text-[#181C1A] block leading-none">MediVerse Ai</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A6B42] mt-0.5 block">Physician Atelier</span>
            </div>
          </div>
          <button type="button" aria-label="Close navigation menu" onClick={() => setMobileDrawerOpen(false)} className="p-1.5 rounded-lg text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto mv-scroll">
          <p className="px-3 pt-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A8D86]">
            Clinical Atelier
          </p>
          {NAV_TABS.map((tab) => {
            const isCurrent = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => { setActiveTab(tab.id); setMobileDrawerOpen(false); }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-r-xl text-xs font-semibold transition-all cursor-pointer border-l-[3px] ${
                  isCurrent
                    ? "border-l-[#2F5D50] bg-[#EDE8DF] text-[#181C1A]"
                    : "border-l-transparent text-[#575B56] hover:bg-[#F6F3EC] hover:text-[#181C1A]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={16} strokeWidth={1.5} className={isCurrent ? "text-[#2F5D50]" : "text-[#8A8D86]"} />
                  {tab.label}
                </span>
                {tab.count !== undefined && (
                  <span className={`mv-mono px-2 py-0.5 rounded-full text-[10px] font-medium ${isCurrent ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#EDE8DF] text-[#575B56] border border-[#DFD9CE]"}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-[#DFD9CE] shrink-0 space-y-3">
          <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
            <p className="text-xs font-semibold text-[#181C1A] truncate">{doctor.name}</p>
            <p className="mv-mono text-[10px] text-[#8A8D86] mt-0.5">{doctor.doctorId}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("mediverse_session");
              window.location.href = "/auth.html?role=doctor";
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#DFD9CE] text-[#A95335] hover:bg-[#FBF1ED] text-xs font-semibold cursor-pointer transition-colors"
          >
            <LogOut size={15} strokeWidth={1.5} /> Sign Out
          </button>
        </div>
      </aside>

      {/* DESKTOP ATELIER SIDEBAR */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col shrink-0 sticky top-0 h-screen bg-[#FCFBF8] border-r border-[#DFD9CE]">
        <div className="h-16 px-5 border-b border-[#DFD9CE] flex items-center gap-3 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-[#121716] text-[#FCFBF8] flex items-center justify-center shrink-0">
            <Stethoscope size={17} strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <span className="mv-serif font-semibold text-lg text-[#181C1A] block leading-none truncate">MediVerse Ai</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A6B42] mt-1 block truncate">
              Physician Atelier
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto mv-scroll">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A8D86]">
            Clinical Modules
          </p>
          {NAV_TABS.map((tab) => {
            const isCurrent = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-r-xl text-xs font-semibold transition-all cursor-pointer border-l-[3px] ${
                  isCurrent
                    ? "border-l-[#2F5D50] bg-[#EDE8DF] text-[#181C1A]"
                    : "border-l-transparent text-[#575B56] hover:bg-[#F6F3EC] hover:text-[#181C1A]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon size={16} strokeWidth={1.5} className={`shrink-0 ${isCurrent ? "text-[#2F5D50]" : "text-[#8A8D86]"}`} />
                  <span className="truncate">{tab.label}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {tab.activeHighlight && (
                    <span className="h-2 w-2 rounded-full bg-[#2F5D50] animate-ping" />
                  )}
                  {tab.count !== undefined && (
                    <span className={`mv-mono px-2 py-0.5 rounded-full text-[10px] font-medium ${isCurrent ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#EDE8DF] text-[#575B56] border border-[#DFD9CE]"}`}>
                      {tab.count}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#DFD9CE] space-y-3 shrink-0">
          <div className="p-3.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
            <div className="text-xs font-semibold text-[#181C1A] truncate">{doctor.name}</div>
            <div className="text-[11px] text-[#575B56] truncate mt-0.5">{doctor.specialty}</div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="mv-mono text-[10px] text-[#8A8D86]">{doctor.doctorId}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E3ECE8] text-[#2F5D50] text-[10px] font-semibold">
                Verified MD
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("mediverse_session");
              window.location.href = "/auth.html?role=doctor";
            }}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#575B56] hover:text-[#A95335] hover:border-[#A95335]/40 hover:bg-[#FBF1ED] transition-colors cursor-pointer"
          >
            <LogOut size={14} strokeWidth={1.5} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP GLASSMORPHIC CLINICAL BAR */}
        <header className="sticky top-0 z-40 bg-[#FCFBF8]/90 backdrop-blur-md border-b border-[#DFD9CE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer shrink-0"
              >
                <Menu size={18} strokeWidth={1.5} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="mv-serif font-semibold text-lg text-[#181C1A] tracking-tight leading-none">
                    MediVerse Ai <span className="text-[#9A6B42] font-normal">&middot; Physician Atelier</span>
                  </span>
                  <span className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${socketConnected ? "bg-[#E3ECE8] text-[#2F5D50] border-[#2F5D50]/20" : "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${socketConnected ? "bg-[#2F5D50]" : "bg-[#8A8D86]"}`} />
                    {socketConnected ? "Live Sync" : "Offline Cache"}
                  </span>
                </div>
                <p className="text-[11px] text-[#575B56] font-medium mt-0.5 truncate">
                  {doctor.hospitalName} &bull; {doctor.specialty}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 relative">
              <button
                type="button"
                onClick={refreshDoctorBackendData}
                className="p-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] cursor-pointer transition-colors"
                title="Refresh live data"
              >
                <RefreshCw size={15} strokeWidth={1.5} />
              </button>

              {/* Real-time Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer transition-colors"
                  title="Live Clinical Notifications"
                >
                  <Bell size={16} strokeWidth={1.5} />
                  {unreadNotifCount > 0 && (
                    <span className="mv-mono absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#A95335] text-[#FCFBF8] text-[10px] font-semibold flex items-center justify-center">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl shadow-lg z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#DFD9CE] flex items-center justify-between bg-[#F6F3EC]">
                      <span className="text-xs font-semibold text-[#181C1A]">Real-Time Alerts</span>
                      <button
                        type="button"
                        onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
                        className="text-[11px] font-semibold text-[#2F5D50] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#DFD9CE]/60 mv-scroll">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#8A8D86]">No live notifications yet.</div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, unread: false } : item)));
                              setNotifOpen(false);
                              if (n.type === "chat") {
                                if (n.chatKey) setSelectedChatKey(n.chatKey);
                                setActiveTab("chat");
                              } else {
                                setActiveTab("appointments");
                              }
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[#EDE8DF]/50 transition-colors cursor-pointer ${n.unread ? "bg-[#E3ECE8]/40" : ""}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#181C1A]">{n.title}</span>
                              <span className="mv-mono text-[10px] text-[#8A8D86]">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-[#575B56] mt-0.5 line-clamp-2">{n.detail}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden sm:block text-right pl-1">
                <p className="text-xs font-semibold text-[#181C1A]">{doctor.name}</p>
                <p className="mv-mono text-[11px] text-[#8A8D86]">ID: {doctor.doctorId}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem("mediverse_session");
                  window.location.href = "/auth.html?role=doctor";
                }}
                className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DFD9CE] text-[#575B56] hover:text-[#A95335] hover:bg-[#FBF1ED] text-xs font-semibold cursor-pointer transition-colors"
                title="Sign out of Hospital Doctor account"
              >
                <LogOut size={14} strokeWidth={1.5} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* MAIN CONTAINER */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* LIVE REAL-TIME NOTIFICATION BANNER */}
          {liveBanner && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FCFBF8] border border-[#9A6B42]/40 border-l-[3px] border-l-[#9A6B42] flex items-center justify-between gap-3 mv-fade-up">
              <div className="flex items-center gap-2.5 min-w-0">
                <BellRing size={16} strokeWidth={1.5} className="text-[#9A6B42] shrink-0" />
                <div className="text-xs min-w-0">
                  <span className="font-semibold text-[#181C1A]">{liveBanner.title}: </span>
                  <span className="text-[#575B56]">{liveBanner.detail}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (liveBanner.type === "chat") {
                      if (liveBanner.chatKey) setSelectedChatKey(liveBanner.chatKey);
                      setActiveTab("chat");
                    } else {
                      setActiveTab("appointments");
                    }
                    setLiveBanner(null);
                  }}
                  className="px-3.5 py-1 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                >
                  Open
                </button>
                <button type="button" onClick={() => setLiveBanner(null)} className="text-[#8A8D86] hover:text-[#181C1A] cursor-pointer">
                  <X size={15} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 0: DASHBOARD & RECHARTS ANALYTICS */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 mv-fade-up">
              {/* CLINICAL ATELIER OBSIDIAN HERO CARD */}
              <div className="bg-[#121716] text-[#FCFBF8] border border-[#262D2B] rounded-2xl p-6 sm:p-7">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A6B42]">
                      Clinical Atelier &middot; {doctor.hospitalName} &middot; {doctor.specialty}
                    </p>
                    <h1 className="mv-serif text-3xl sm:text-4xl font-medium text-[#FCFBF8] mt-2 leading-tight">
                      Welcome, <span className="italic text-[#E5D1B8]">{doctor.name}</span>
                    </h1>
                    <p className="text-xs text-[#A3ABA7] mt-1.5">
                      OPD Chamber {scheduleConfig.room} &bull; {formatTo12Hour(scheduleConfig.startTime)} &ndash; {formatTo12Hour(scheduleConfig.endTime)} &bull; <span className="mv-mono">{todayStr}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab("appointments")}
                      className="px-4 py-2 rounded-full border border-[#2F3735] bg-[#1A211F] hover:bg-[#242D2A] text-[#FCFBF8] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Inspect OPD Queue
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWalkinModal(true)}
                      className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#3A7162] text-[#FCFBF8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Plus size={14} strokeWidth={1.5} /> Walk-in Consultation
                    </button>
                  </div>
                </div>

                {/* 1px Hairline-Divided Live Telemetry Strip */}
                <div className="mt-6 pt-5 border-t border-[#262D2B] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#262D2B]">
                  <div className="py-2 sm:py-0 sm:pr-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Today&apos;s Queue</span>
                    <span className="mv-mono text-2xl font-medium text-[#FCFBF8] mt-1 block">
                      {analyticsData?.todayQueueCount ?? todayAppointments.length}
                    </span>
                    <span className="text-[11px] text-[#8A8D86] mt-0.5 block">
                      <span className="mv-mono">{appointments.length}</span> scheduled records
                    </span>
                  </div>
                  <div className="py-2 sm:py-0 sm:px-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Connected Patients</span>
                    <span className="mv-mono text-2xl font-medium text-[#FCFBF8] mt-1 block">
                      {analyticsData?.connectedPatientsCount ?? connectedPatients.length}
                    </span>
                    <span className="text-[11px] text-[#8FC0AF] mt-0.5 block">Scoped EHR &amp; chat active</span>
                  </div>
                  <div className="py-2 sm:py-0 sm:px-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Attended Logs</span>
                    <span className="mv-mono text-2xl font-medium text-[#FCFBF8] mt-1 block">
                      {analyticsData?.completedConsultations ?? logBook.length}
                    </span>
                    <span className="text-[11px] text-[#E5D1B8] mt-0.5 block">Signed Digital Rx</span>
                  </div>
                  <div className="py-2 sm:py-0 sm:pl-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Active Slots</span>
                    <span className="mv-mono text-2xl font-medium text-[#FCFBF8] mt-1 block">
                      {analyticsData?.activeSlotsCount ?? activeSlotsCount}
                    </span>
                    <span className="text-[11px] text-[#8A8D86] mt-0.5 block">
                      <span className="mv-mono">{scheduleConfig.slotDuration}m</span> cadence &bull; <span className="mv-mono">{blockedSlots.length}</span> blocked
                    </span>
                  </div>
                </div>
              </div>

              {/* KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#575B56]">Today&apos;s Queue</span>
                    <div className="h-9 w-9 rounded-xl bg-[#F5ECE4] text-[#9A6B42] border border-[#9A6B42]/20 flex items-center justify-center"><Clock size={16} strokeWidth={1.5} /></div>
                  </div>
                  <p className="mv-mono text-2xl font-medium text-[#181C1A] mt-3">
                    {analyticsData?.todayQueueCount ?? todayAppointments.length}
                  </p>
                  <p className="text-[11px] text-[#8A8D86] mt-1">{appointments.length} total scheduled records</p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#575B56]">Connected Patients</span>
                    <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] flex items-center justify-center"><Users size={16} strokeWidth={1.5} /></div>
                  </div>
                  <p className="mv-mono text-2xl font-medium text-[#181C1A] mt-3">
                    {analyticsData?.connectedPatientsCount ?? connectedPatients.length}
                  </p>
                  <p className="text-[11px] text-[#8A8D86] mt-1">Scoped EHR &amp; chat access enabled</p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#575B56]">Completed Attended Logs</span>
                    <div className="h-9 w-9 rounded-xl bg-[#E3ECE8] text-[#2F5D50] border border-[#2F5D50]/20 flex items-center justify-center"><ClipboardList size={16} strokeWidth={1.5} /></div>
                  </div>
                  <p className="mv-mono text-2xl font-medium text-[#181C1A] mt-3">
                    {analyticsData?.completedConsultations ?? logBook.length}
                  </p>
                  <p className="text-[11px] text-[#8A8D86] mt-1">Signed Digital Rx &amp; clinical notes</p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#575B56]">Active Slots</span>
                    <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] text-[#575B56] border border-[#DFD9CE] flex items-center justify-center"><CalendarDays size={16} strokeWidth={1.5} /></div>
                  </div>
                  <p className="mv-mono text-2xl font-medium text-[#181C1A] mt-3">
                    {analyticsData?.activeSlotsCount ?? activeSlotsCount}
                  </p>
                  <p className="text-[11px] text-[#8A8D86] mt-1">{scheduleConfig.slotDuration} min slots &bull; {blockedSlots.length} blocked</p>
                </Card>
              </div>

              {/* RECHARTS ANALYTICS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <SectionCard
                  title="Weekly Consultations & Appointments"
                  subtitle="7-day appointment volume vs completed clinical log entries"
                  icon={BarChart3}
                  className="lg:col-span-7"
                >
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFD9CE" />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #DFD9CE", backgroundColor: "#FCFBF8", color: "#181C1A", fontSize: 12 }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="Appointments" fill="#9A6B42" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="Completed" fill="#2F5D50" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </SectionCard>

                <SectionCard
                  title="Appointment Status Breakdown"
                  subtitle="Live distribution across your OPD queue"
                  icon={Activity}
                  className="lg:col-span-5"
                >
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusBreakdownData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {statusBreakdownData.map((_, idx) => (
                            <Cell key={idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #DFD9CE", backgroundColor: "#FCFBF8", color: "#181C1A", fontSize: 12 }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </SectionCard>
              </div>

              {/* UPCOMING QUEUE SNAPSHOT & QUICK SCHEDULE SUMMARY */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <SectionCard
                  title="Next Patients in OPD Queue"
                  subtitle="Quick clinical file inspection, chat, and consultation launch"
                  icon={Clock}
                  className="lg:col-span-8"
                  action={
                    <button
                      type="button"
                      onClick={() => setActiveTab("appointments")}
                      className="text-xs font-semibold text-[#2F5D50] hover:underline cursor-pointer"
                    >
                      View Full Queue
                    </button>
                  }
                >
                  {appointments.length === 0 ? (
                    <p className="text-xs text-[#8A8D86] py-8 text-center">No appointments queued.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {appointments.slice(0, 5).map((appt) => (
                        <div key={appt.id} className="p-3.5 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="mv-mono px-2.5 py-1 rounded-lg bg-[#EDE8DF] border border-[#DFD9CE] text-xs font-medium text-[#181C1A]">{appt.time}</span>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-xs text-[#181C1A]">{appt.patientName}</span>
                                <Badge tone={appt.status === "Completed" ? "emerald" : appt.status === "Checked-in" ? "amber" : "blue"}>
                                  {appt.status}
                                </Badge>
                              </div>
                              <p className="text-[11px] text-[#575B56] mt-0.5">{appt.reason}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openPatientClinicalRecord(appt.patientId, appt.patientName, appt.patientEmail)}
                              className="px-2.5 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
                            >
                              Clinical File
                            </button>
                            <button
                              type="button"
                              onClick={() => openChatWithPatient(appt)}
                              className="px-2.5 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer flex items-center gap-1"
                            >
                              <MessageSquare size={12} strokeWidth={1.5} /> Chat
                            </button>
                            {appt.status !== "Completed" && (
                              <button
                                type="button"
                                onClick={() => startConsultation(appt)}
                                className="px-3 py-1.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                              >
                                Attend
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>

                <SectionCard
                  title="Practice Availability"
                  subtitle="Synced weekly OPD configuration"
                  icon={Sliders}
                  className="lg:col-span-4"
                  action={
                    <button
                      type="button"
                      onClick={() => { setActiveTab("calendar"); setCalendarView("availability"); }}
                      className="text-xs font-semibold text-[#2F5D50] hover:underline cursor-pointer"
                    >
                      Edit Schedule
                    </button>
                  }
                >
                  <div className="space-y-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8A8D86]">Working Days</span>
                      <p className="font-semibold text-[#181C1A] mt-1">{scheduleConfig.workingDays.join(", ")}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8A8D86]">OPD Hours</span>
                        <p className="mv-mono font-medium text-[#181C1A] mt-1">{formatTo12Hour(scheduleConfig.startTime)} - {formatTo12Hour(scheduleConfig.endTime)}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8A8D86]">Lunch Break</span>
                        <p className="mv-mono font-medium text-[#181C1A] mt-1">{formatTo12Hour(scheduleConfig.lunchStart)} - {formatTo12Hour(scheduleConfig.lunchEnd)}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] flex items-center justify-between">
                      <span className="font-semibold text-[#575B56]">Slot Duration</span>
                      <Badge tone="amber"><span className="mv-mono">{scheduleConfig.slotDuration} mins</span></Badge>
                    </div>
                  </div>
                </SectionCard>
              </div>
            </div>
          )}

        {/* TAB 1: CALENDAR, SCHEDULE & AVAILABILITY MANAGEMENT */}
        {activeTab === "calendar" && (
          <div className="space-y-6 mv-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl">
              <div>
                <h2 className="mv-serif text-2xl font-semibold text-[#181C1A]">Consultation Calendar &amp; Availability</h2>
                <p className="text-xs text-[#575B56] mt-0.5">
                  Manage daily OPD timeline, weekly shift schedule, lunch breaks, and blocked slots.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="mv-mono px-3 py-1.5 rounded-xl border border-[#DFD9CE] text-xs font-medium bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                />

                <div className="flex items-center bg-[#EDE8DF] p-0.5 rounded-xl text-xs font-semibold text-[#575B56] border border-[#DFD9CE]">
                  <button
                    type="button"
                    onClick={() => setCalendarView("day")}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${calendarView === "day" ? "bg-[#FCFBF8] text-[#181C1A] shadow-2xs" : "hover:text-[#181C1A]"}`}
                  >
                    Day Timeline
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarView("week")}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${calendarView === "week" ? "bg-[#FCFBF8] text-[#181C1A] shadow-2xs" : "hover:text-[#181C1A]"}`}
                  >
                    Week View
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarView("availability")}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${calendarView === "availability" ? "bg-[#FCFBF8] text-[#181C1A] shadow-2xs" : "hover:text-[#181C1A]"}`}
                  >
                    Schedule Settings
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBlockModal(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] text-xs font-semibold cursor-pointer"
                >
                  <Lock size={13} strokeWidth={1.5} className="text-[#9A6B42]" />
                  <span>Block Time Slot</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowWalkinModal(true)}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                >
                  <Plus size={14} strokeWidth={1.5} />
                  <span>Walk-in OPD</span>
                </button>
              </div>
            </div>

            {calendarView === "day" && (
              <SectionCard title={`Schedule for ${selectedDate}`} subtitle="Dynamic OPD slot breakdown and arrival timeline" icon={Clock}>
                <div className="space-y-3">
                  {timelineHoursWithExtras.map((timeStr) => {
                    const slot = getSlotDetails(timeStr);

                    if (slot.type === "booked") {
                      const appt = slot.data;
                      const isComplete = appt.status === "Completed";
                      const isCheckedIn = appt.status === "Checked-in";
                      return (
                        <div
                          key={timeStr}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-3 transition-all ${
                            isComplete
                              ? "bg-[#EDE8DF]/55 border-[#DFD9CE] opacity-85"
                              : isCheckedIn
                              ? "bg-[#F5ECE4]/55 border-[#9A6B42]/40"
                              : "bg-[#FCFBF8] border-[#DFD9CE] hover:border-[#9A6B42]/60"
                          }`}
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="mv-mono px-2.5 py-1.5 rounded-lg bg-[#EDE8DF] border border-[#DFD9CE] text-xs font-medium text-[#181C1A] shrink-0">
                              {timeStr}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm text-[#181C1A]">{appt.patientName}</span>
                                <span className="text-xs text-[#575B56]">({appt.patientAge && appt.patientAge !== "—" ? `${appt.patientAge} yrs` : "Age N/A"}, {appt.patientGender || "—"})</span>
                                <Badge tone={isComplete ? "emerald" : isCheckedIn ? "amber" : "blue"}>{appt.status}</Badge>
                                <span className="mv-mono text-[11px] text-[#8A8D86]">ID: {appt.patientId}</span>
                              </div>
                              <p className="text-xs text-[#575B56] mt-1">
                                <span className="font-semibold text-[#181C1A]">Chief Reason:</span> {appt.reason}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                            <button
                              type="button"
                              onClick={() => openPatientClinicalRecord(appt.patientId, appt.patientName, appt.patientEmail)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] text-xs font-semibold cursor-pointer"
                            >
                              <FileText size={13} strokeWidth={1.5} className="text-[#9A6B42]" />
                              <span>Clinical File</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openChatWithPatient(appt)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] text-xs font-semibold cursor-pointer"
                            >
                              <MessageSquare size={13} strokeWidth={1.5} className="text-[#2F5D50]" />
                              <span>Open Chat</span>
                            </button>
                            {!isComplete ? (
                              <button
                                type="button"
                                onClick={() => startConsultation(appt)}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                              >
                                <Stethoscope size={13} strokeWidth={1.5} />
                                <span>Attend &amp; Prescribe</span>
                              </button>
                            ) : (
                              <span className="text-xs font-semibold text-[#2F5D50] flex items-center gap-1 px-2">
                                <CheckCircle2 size={13} strokeWidth={1.5} /> Attended
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    }

                    if (slot.type === "blocked") {
                      const blk = slot.data;
                      return (
                        <div key={timeStr} className="flex items-center justify-between p-3.5 rounded-xl bg-[#EDE8DF]/70 border border-[#DFD9CE] text-[#575B56]">
                          <div className="flex items-center gap-3">
                            <span className="mv-mono px-2.5 py-1 rounded-lg bg-[#DFD9CE]/70 text-xs font-medium text-[#181C1A]">{timeStr}</span>
                            <div className="flex items-center gap-2">
                              <Lock size={13} strokeWidth={1.5} className="text-[#8A8D86]" />
                              <span className="text-xs font-semibold text-[#181C1A]">Slot Blocked: {blk.reason}</span>
                              <span className="mv-mono text-[11px] text-[#8A8D86]">({blk.duration})</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUnblockSlot(blk.id)}
                            className="text-xs font-semibold text-[#9A6B42] hover:text-[#181C1A] hover:underline cursor-pointer"
                          >
                            Unblock Slot
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div key={timeStr} className="flex items-center justify-between p-3 rounded-xl border border-dashed border-[#DFD9CE] hover:border-[#2F5D50]/50 hover:bg-[#E3ECE8]/25 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="mv-mono px-2.5 py-1 rounded-lg bg-[#F6F3EC] border border-[#DFD9CE] text-xs font-medium text-[#575B56]">{timeStr}</span>
                          <span className="text-xs text-[#8A8D86]">Available OPD Slot (<span className="mv-mono">{scheduleConfig.slotDuration}</span> mins)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setWalkinForm((f) => ({ ...f, time: timeStr }));
                            setShowWalkinModal(true);
                          }}
                          className="flex items-center gap-1 text-xs font-semibold text-[#2F5D50] hover:text-[#181C1A] cursor-pointer"
                        >
                          <Plus size={12} strokeWidth={1.5} /> Book Patient
                        </button>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            )}

            {calendarView === "week" && (
              <SectionCard title="Weekly Practice Schedule" subtitle="Doctor recurring availability across the hospital" icon={CalendarDays}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {WEEK_DAYS.map((day) => {
                    const isWorking = scheduleConfig.workingDays.includes(day);
                    return (
                      <div key={day} className={`p-4 rounded-xl border ${isWorking ? "border-[#DFD9CE] bg-[#FCFBF8]" : "border-[#DFD9CE]/70 bg-[#EDE8DF]/50 opacity-75"}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="mv-serif font-semibold text-base text-[#181C1A]">{day}</span>
                          <Badge tone={isWorking ? "emerald" : "slate"}>{isWorking ? "Active OPD" : "Off Day"}</Badge>
                        </div>
                        <div className="text-xs text-[#575B56] space-y-1">
                          <p className="flex items-center gap-1.5 mv-mono">
                            <Clock size={12} strokeWidth={1.5} className="text-[#8A8D86]" />
                            {isWorking ? `${formatTo12Hour(scheduleConfig.startTime)} - ${formatTo12Hour(scheduleConfig.endTime)}` : "No OPD Hours"}
                          </p>
                          {isWorking && (
                            <p className="mv-mono text-[11px] text-[#8A8D86]">
                              Lunch: {formatTo12Hour(scheduleConfig.lunchStart)} - {formatTo12Hour(scheduleConfig.lunchEnd)}
                            </p>
                          )}
                          <p className="flex items-center gap-1.5"><MapPin size={12} strokeWidth={1.5} className="text-[#8A8D86]" /> {scheduleConfig.room}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            )}

            {calendarView === "availability" && (
              <SectionCard
                title="Availability Slot & Weekly Schedule Management"
                subtitle="Synced with GET / PUT /api/doctor/schedule"
                icon={Sliders}
              >
                <form onSubmit={handleSaveScheduleConfig} className="space-y-5 text-xs">
                  <div>
                    <label className="font-semibold text-[#181C1A] block mb-2">Working Days</label>
                    <div className="flex flex-wrap gap-2">
                      {WEEK_DAYS.map((day) => {
                        const active = scheduleConfig.workingDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleWorkingDay(day)}
                            className={`px-3.5 py-1.5 rounded-full font-semibold border transition-colors cursor-pointer ${
                              active ? "bg-[#2F5D50] text-[#FCFBF8] border-[#2F5D50]" : "bg-[#FCFBF8] text-[#575B56] border-[#DFD9CE] hover:bg-[#EDE8DF]"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="font-semibold text-[#181C1A] block mb-1">Shift Start Time</label>
                      <input
                        type="time"
                        value={scheduleConfig.startTime}
                        onChange={(e) => setScheduleConfig({ ...scheduleConfig, startTime: e.target.value })}
                        className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#181C1A] block mb-1">Shift End Time</label>
                      <input
                        type="time"
                        value={scheduleConfig.endTime}
                        onChange={(e) => setScheduleConfig({ ...scheduleConfig, endTime: e.target.value })}
                        className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#181C1A] block mb-1">Slot Duration</label>
                      <select
                        value={scheduleConfig.slotDuration}
                        onChange={(e) => setScheduleConfig({ ...scheduleConfig, slotDuration: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                      >
                        <option value={15}>15 minutes</option>
                        <option value={20}>20 minutes</option>
                        <option value={30}>30 minutes</option>
                        <option value={45}>45 minutes</option>
                        <option value={60}>60 minutes</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="font-semibold text-[#181C1A] block mb-1">Lunch Break Start</label>
                      <input
                        type="time"
                        value={scheduleConfig.lunchStart}
                        onChange={(e) => setScheduleConfig({ ...scheduleConfig, lunchStart: e.target.value })}
                        className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#181C1A] block mb-1">Lunch Break End</label>
                      <input
                        type="time"
                        value={scheduleConfig.lunchEnd}
                        onChange={(e) => setScheduleConfig({ ...scheduleConfig, lunchEnd: e.target.value })}
                        className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#181C1A] block mb-1">Max Appointments / Day</label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={scheduleConfig.maxAppointmentsPerDay}
                        onChange={(e) => setScheduleConfig({ ...scheduleConfig, maxAppointmentsPerDay: Number(e.target.value) })}
                        className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#181C1A] block mb-1">OPD Room / Chamber</label>
                      <input
                        type="text"
                        value={scheduleConfig.room}
                        onChange={(e) => setScheduleConfig({ ...scheduleConfig, room: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#DFD9CE]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-[#181C1A]">Active Blocked Time Slots (<span className="mv-mono">{blockedSlots.length}</span>)</span>
                      <button
                        type="button"
                        onClick={() => setShowBlockModal(true)}
                        className="text-[#2F5D50] font-semibold hover:underline cursor-pointer"
                      >
                        + Add Blocked Slot
                      </button>
                    </div>
                    {blockedSlots.length === 0 ? (
                      <p className="text-[#8A8D86]">No blocked time slots configured.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {blockedSlots.map((blk) => (
                          <div key={blk.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EDE8DF] border border-[#DFD9CE]">
                            <Lock size={12} strokeWidth={1.5} className="text-[#575B56]" />
                            <span className="mv-mono font-medium text-[#181C1A]">{blk.time}</span>
                            <span className="text-[#575B56]">{blk.reason}</span>
                            <button type="button" onClick={() => handleUnblockSlot(blk.id)} className="text-[#A95335] hover:opacity-75 cursor-pointer">
                              <X size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSchedule}
                      className="px-5 py-2.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {savingSchedule ? "Saving Schedule..." : "Save Schedule & Slot Rules"}
                    </button>
                  </div>
                </form>
              </SectionCard>
            )}
          </div>
        )}

        {/* TAB 2: TODAY'S OPD QUEUE */}
        {activeTab === "appointments" && (
          <div className="space-y-6 mv-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl">
              <div>
                <h2 className="mv-serif text-2xl font-semibold text-[#181C1A]">Today&apos;s OPD Queue &amp; Patient Status</h2>
                <p className="text-xs text-[#575B56] mt-0.5">
                  Manage check-ins, inspect confidential patient records, chat in real time, and start consultations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWalkinModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer self-start sm:self-auto"
              >
                <Plus size={14} strokeWidth={1.5} /> Add Walk-in Patient
              </button>
            </div>

            <SectionCard title="Booked Patients Directory" icon={Users}>
              {appointments.length === 0 ? (
                <div className="py-12 text-center text-[#8A8D86] text-xs">No appointments booked yet.</div>
              ) : (
                <div className="overflow-x-auto mv-scroll -mx-1">
                  <table className="w-full text-xs min-w-[780px]">
                    <thead>
                      <tr className="border-b border-[#DFD9CE] bg-[#F6F3EC] text-[#575B56] font-semibold uppercase tracking-wider text-left text-[10px]">
                        <th className="py-3 px-3">Date &amp; Time</th>
                        <th className="py-3 px-3">Patient Name</th>
                        <th className="py-3 px-3">Age / Gender</th>
                        <th className="py-3 px-3">Contact</th>
                        <th className="py-3 px-3">Chief Complaint</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD9CE]/70">
                      {appointments.map((appt) => (
                        <tr key={appt.id} className="hover:bg-[#EDE8DF]/35 transition-colors">
                          <td className="py-3 px-3">
                            <span className="mv-mono font-medium text-[#181C1A] block">{appt.time}</span>
                            <span className="mv-mono text-[10px] text-[#8A8D86]">{appt.date}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-[#181C1A] block">{appt.patientName}</span>
                            <span className="mv-mono text-[10px] text-[#8A8D86]">ID: {appt.patientId}</span>
                          </td>
                          <td className="py-3 px-3 text-[#575B56]">
                            <span className="mv-mono">{appt.patientAge && appt.patientAge !== "—" ? `${appt.patientAge} yrs` : "—"}</span> / {appt.patientGender || "—"}
                          </td>
                          <td className="py-3 px-3 text-[#575B56]">
                            <div className="mv-mono">{appt.patientPhone}</div>
                            {appt.patientEmail && <div className="text-[10px] text-[#8A8D86]">{appt.patientEmail}</div>}
                          </td>
                          <td className="py-3 px-3 text-[#181C1A] max-w-xs truncate">{appt.reason}</td>
                          <td className="py-3 px-3">
                            <select
                              value={appt.status}
                              onChange={(e) => updateAppointmentStatus(appt.id, e.target.value)}
                              className="px-2.5 py-1 rounded-lg border border-[#DFD9CE] text-xs font-semibold bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                            >
                              <option value="Scheduled">Scheduled</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Checked-in">Checked-in</option>
                              <option value="Serving">Serving</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openPatientClinicalRecord(appt.patientId, appt.patientName, appt.patientEmail)}
                              className="px-2.5 py-1 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] font-semibold cursor-pointer"
                            >
                              Clinical File
                            </button>
                            <button
                              type="button"
                              onClick={() => openChatWithPatient(appt)}
                              className="px-2.5 py-1 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] font-semibold cursor-pointer inline-flex items-center gap-1"
                            >
                              <MessageSquare size={12} strokeWidth={1.5} /> Open Chat
                            </button>
                            <button
                              type="button"
                              onClick={() => startConsultation(appt)}
                              className="px-3 py-1 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer"
                            >
                              Attend
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>
          </div>
        )}

        {/* TAB 3: CONNECTED PATIENTS DIRECTORY */}
        {activeTab === "patients" && (
          <div className="space-y-6 mv-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl">
              <div>
                <h2 className="mv-serif text-2xl font-semibold text-[#181C1A]">Connected Patients Directory</h2>
                <p className="text-xs text-[#575B56] mt-0.5">
                  Strictly scoped to patients with active or past appointments/consultations assigned to {doctor.name}.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 py-2 w-full sm:w-72">
                <Search size={14} strokeWidth={1.5} className="text-[#8A8D86]" />
                <input
                  value={patientSearchQuery}
                  onChange={(e) => setPatientSearchQuery(e.target.value)}
                  placeholder="Search patient name, email, phone..."
                  className="bg-transparent text-xs w-full text-[#181C1A] placeholder:text-[#8A8D86] focus:outline-none"
                />
              </div>
            </div>

            <SectionCard title={`Authorized Patients (${filteredPatients.length})`} icon={Users}>
              {filteredPatients.length === 0 ? (
                <div className="py-12 text-center text-[#8A8D86] text-xs">
                  No connected patients found matching your search.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPatients.map((pat) => {
                    const matchedAppt = appointments.find(
                      (a) => (pat.patientId && String(a.patientId) === String(pat.patientId)) || (pat.email && a.patientEmail === pat.email)
                    );
                    return (
                      <div key={pat.key} className="p-4 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] flex items-center justify-center font-semibold text-xs shrink-0">
                              {(pat.name || "P").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm text-[#181C1A]">{pat.name}</span>
                                <Badge tone="blue"><span className="mv-mono">{pat.patientId || "PAT"}</span></Badge>
                              </div>
                              <p className="text-[11px] text-[#575B56] mt-0.5">
                                {pat.age !== "—" ? `${pat.age} yrs` : "Age N/A"} &bull; {pat.gender} &bull; <span className="mv-mono">{pat.phone}</span>
                              </p>
                              {pat.email && <p className="text-[11px] text-[#8A8D86]">{pat.email}</p>}
                            </div>
                          </div>
                          <Badge tone="emerald"><span className="mv-mono">{pat.visitCount || 1}</span> visit(s)</Badge>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] text-[11px] text-[#575B56] flex items-center justify-between gap-2">
                          <span className="truncate">Latest: <strong className="text-[#181C1A]">{pat.lastReason || "OPD Consultation"}</strong></span>
                          <span className="mv-mono text-[#8A8D86] shrink-0">{pat.lastVisit || "Recent"}</span>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => openPatientClinicalRecord(pat.patientId, pat.name, pat.email)}
                            className="px-3 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-xs font-semibold text-[#181C1A] flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileText size={13} strokeWidth={1.5} className="text-[#9A6B42]" /> Clinical File &amp; Reports
                          </button>
                          <button
                            type="button"
                            onClick={() => openChatWithPatient(pat)}
                            className="px-3 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-xs font-semibold text-[#181C1A] flex items-center gap-1.5 cursor-pointer"
                          >
                            <MessageSquare size={13} strokeWidth={1.5} className="text-[#2F5D50]" /> Open Chat
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              startConsultation(
                                matchedAppt || {
                                  id: `APT-FU-${Date.now().toString().slice(-5)}`,
                                  patientId: pat.patientId,
                                  patientName: pat.name,
                                  patientEmail: pat.email,
                                  patientPhone: pat.phone,
                                  patientAge: pat.age,
                                  patientGender: pat.gender,
                                  reason: pat.lastReason || "Follow-up Consultation",
                                  status: "Serving"
                                }
                              )
                            }
                            className="px-3.5 py-1.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                          >
                            Consult
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </div>
        )}

        {/* TAB 4: CONSULTATION & RX WORKSPACE */}
        {activeTab === "workspace" && (
          <div className="space-y-6 mv-fade-up">
            {!consultingAppt ? (
              <div className="p-10 text-center bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl">
                <Stethoscope size={32} strokeWidth={1.25} className="mx-auto text-[#8A8D86] mb-3" />
                <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">No Patient Currently Selected for Consultation</h3>
                <p className="text-xs text-[#575B56] mt-1 max-w-md mx-auto">
                  Select a patient from Today&apos;s OPD Queue, Connected Patients, or Calendar Timeline to open the digital consultation workspace.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <button type="button" onClick={() => setActiveTab("calendar")} className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer">
                    Go to Schedule
                  </button>
                  <button type="button" onClick={() => setActiveTab("appointments")} className="px-4 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] text-xs font-semibold cursor-pointer">
                    Go to OPD Queue
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveConsultation} className="space-y-6">
                <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] flex items-center justify-center font-semibold">
                      <User size={20} strokeWidth={1.5} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="mv-serif font-semibold text-xl text-[#181C1A]">{consultingAppt.patientName}</span>
                        <span className="text-xs text-[#575B56] font-medium">
                          ({consultingAppt.patientAge && consultingAppt.patientAge !== "—" ? `${consultingAppt.patientAge} yrs` : "Age N/A"}, {consultingAppt.patientGender || "—"})
                        </span>
                        <Badge tone="blue"><span className="mv-mono">Token: {consultingAppt.id}</span></Badge>
                      </div>
                      <p className="text-xs text-[#575B56] mt-0.5">
                        Chief Reason: <span className="font-semibold text-[#181C1A]">{consultingAppt.reason}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openPatientClinicalRecord(consultingAppt.patientId, consultingAppt.patientName, consultingAppt.patientEmail)}
                      className="px-3.5 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText size={13} strokeWidth={1.5} className="text-[#2F5D50]" />
                      <span>Review Full Medical File</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRxPreview(true)}
                      className="px-3.5 py-1.5 rounded-full border border-[#9A6B42]/40 bg-[#F5ECE4] text-[#9A6B42] hover:bg-[#EDE8DF] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer size={13} strokeWidth={1.5} />
                      <span>Preview Digital Rx</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsultingAppt(null)}
                      className="px-3.5 py-1.5 rounded-full border border-[#DFD9CE] text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                {/* 1. VITALS */}
                <SectionCard title="1. Visit Clinical Vitals" subtitle="Record physiological measurements for this consultation" icon={Activity}>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {[
                      { key: "bp", label: "BP (mmHg)", ph: "120/80" },
                      { key: "pulse", label: "Pulse (bpm)", ph: "74" },
                      { key: "spo2", label: "SpO2 (%)", ph: "99" },
                      { key: "temp", label: "Temp (F)", ph: "98.4" },
                      { key: "weight", label: "Weight (kg)", ph: "68" }
                    ].map((v) => (
                      <div key={v.key}>
                        <label className="text-[11px] font-semibold text-[#575B56] block mb-1">{v.label}</label>
                        <input
                          value={consultationVitals[v.key]}
                          onChange={(e) => setConsultationVitals({ ...consultationVitals, [v.key]: e.target.value })}
                          className="mv-mono w-full text-xs px-3 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]"
                          placeholder={v.ph}
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* 2. DIAGNOSIS & CLINICAL NOTES */}
                <SectionCard title="2. Clinical Assessment & Notes" subtitle="Document symptoms, diagnosis, and confidential clinical findings" icon={ClipboardList}>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-[#181C1A] block mb-1">Chief Complaints &amp; Clinical Presentation</label>
                      <textarea
                        rows={2}
                        value={chiefComplaints}
                        onChange={(e) => setChiefComplaints(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] resize-none"
                        placeholder="e.g. Mild headache and exertional palpitations since 3 days..."
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#181C1A] block mb-1">Clinical Diagnosis *</label>
                      <input
                        required
                        value={clinicalDiagnosis}
                        onChange={(e) => setClinicalDiagnosis(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#9A6B42]/50 focus:outline-none focus:border-[#2F5D50] bg-[#F5ECE4]/40 font-semibold text-[#181C1A]"
                        placeholder="e.g. Stage 1 Essential Hypertension with mild sinus tachycardia"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#181C1A] block mb-1">Detailed Clinical Notes</label>
                      <textarea
                        rows={2}
                        value={clinicalNotes}
                        onChange={(e) => setClinicalNotes(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] resize-none"
                        placeholder="Examination observations, differential diagnosis, drug tolerance notes..."
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* 3. STRUCTURED DIGITAL RX BUILDER */}
                <SectionCard
                  title="3. Structured Digital Prescription (Rx)"
                  subtitle="Medicine, dosage, frequency, duration, and patient instructions"
                  icon={PenTool}
                  action={
                    <button
                      type="button"
                      onClick={() => setPrescriptionsList([...prescriptionsList, { medicineName: "", dosage: "1-0-1", frequency: "Twice daily", duration: "5 days", instructions: "After food" }])}
                      className="flex items-center gap-1 text-xs font-semibold text-[#2F5D50] hover:underline cursor-pointer"
                    >
                      <Plus size={13} strokeWidth={1.5} /> Add Drug
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {prescriptionsList.map((rx, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 p-3 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                        <div className="sm:col-span-3">
                          <label className="text-[10px] text-[#8A8D86] font-semibold uppercase">Medicine</label>
                          <input
                            value={rx.medicineName}
                            onChange={(e) => {
                              const updated = [...prescriptionsList];
                              updated[idx].medicineName = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                            placeholder="e.g. Telmisartan 40mg"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] text-[#8A8D86] font-semibold uppercase">Dosage</label>
                          <input
                            value={rx.dosage}
                            onChange={(e) => {
                              const updated = [...prescriptionsList];
                              updated[idx].dosage = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="mv-mono w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                            placeholder="1-0-0"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] text-[#8A8D86] font-semibold uppercase">Frequency</label>
                          <select
                            value={rx.frequency || "Twice daily"}
                            onChange={(e) => {
                              const updated = [...prescriptionsList];
                              updated[idx].frequency = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-2 py-1.5 rounded-lg border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                          >
                            <option value="Once daily">Once daily</option>
                            <option value="Twice daily">Twice daily</option>
                            <option value="Thrice daily">Thrice daily</option>
                            <option value="At bedtime">At bedtime</option>
                            <option value="SOS / As needed">SOS / As needed</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] text-[#8A8D86] font-semibold uppercase">Duration</label>
                          <input
                            value={rx.duration}
                            onChange={(e) => {
                              const updated = [...prescriptionsList];
                              updated[idx].duration = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                            placeholder="15 days"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] text-[#8A8D86] font-semibold uppercase">Instructions</label>
                          <input
                            value={rx.instructions}
                            onChange={(e) => {
                              const updated = [...prescriptionsList];
                              updated[idx].instructions = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                            placeholder="After breakfast"
                          />
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          {prescriptionsList.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setPrescriptionsList(prescriptionsList.filter((_, i) => i !== idx))}
                              className="text-[#8A8D86] hover:text-[#A95335] p-1.5 cursor-pointer"
                            >
                              <X size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* 4. LAB ORDERS, ADVICE & FOLLOW-UP BOOKING */}
                <SectionCard title="4. Lab Orders, Advice & Next Follow-Up Booking" subtitle="Diagnostic orders, care advice, and optional next visit scheduling" icon={FileText}>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-[#181C1A] block mb-1">Recommended Lab / Diagnostic Orders</label>
                      <input
                        value={labTestsOrdered}
                        onChange={(e) => setLabTestsOrdered(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]"
                        placeholder="e.g. 12-Lead ECG, Lipid Profile (Fasting), Serum Creatinine"
                      />
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {COMMON_DIAGNOSTIC_TESTS.map((test) => (
                          <button
                            key={test}
                            type="button"
                            onClick={() => {
                              const current = labTestsOrdered.split(",").map((s) => s.trim()).filter(Boolean);
                              if (!current.includes(test)) {
                                setLabTestsOrdered([...current, test].join(", "));
                              }
                            }}
                            className="px-2.5 py-1 rounded-full border border-[#DFD9CE] bg-[#F6F3EC] hover:bg-[#E3ECE8] hover:border-[#2F5D50]/40 hover:text-[#2F5D50] text-[11px] font-medium text-[#575B56] cursor-pointer transition-colors"
                          >
                            + {test}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-[#181C1A] block mb-1">Follow-up Timeline</label>
                        <select
                          value={followUpDate}
                          onChange={(e) => setFollowUpDate(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]"
                        >
                          <option value="3 days">After 3 days</option>
                          <option value="1 week">After 1 week</option>
                          <option value="2 weeks">After 2 weeks</option>
                          <option value="1 month">After 1 month</option>
                          <option value="SOS / As needed">SOS / As needed</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-[#181C1A] block mb-1">Next Visit Date (Optional Booking)</label>
                        <input
                          type="date"
                          min={todayStr}
                          value={nextVisitDate}
                          onChange={(e) => setNextVisitDate(e.target.value)}
                          className="mv-mono w-full text-xs px-3 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-[#181C1A] block mb-1">Next Visit Time Slot</label>
                        <select
                          value={nextVisitTime}
                          disabled={!nextVisitDate}
                          onChange={(e) => setNextVisitTime(e.target.value)}
                          className="mv-mono w-full text-xs px-3 py-2 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] disabled:bg-[#EDE8DF]"
                        >
                          {timelineHours.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#181C1A] block mb-1">Clinical Advice &amp; Patient Instructions</label>
                      <textarea
                        rows={2}
                        value={clinicalAdvice}
                        onChange={(e) => setClinicalAdvice(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-[#DFD9CE] focus:outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] resize-none"
                        placeholder="e.g. Restrict sodium intake, avoid strenuous exertion, repeat BP log in 1 week..."
                      />
                    </div>
                  </div>
                </SectionCard>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRxPreview(true)}
                    className="px-4 py-2.5 rounded-full border border-[#9A6B42]/40 bg-[#F5ECE4] hover:bg-[#EDE8DF] text-[#9A6B42] text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                  >
                    <Printer size={15} strokeWidth={1.5} /> Preview Digital Rx
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsultingAppt(null)}
                    className="px-4 py-2.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#575B56] text-xs font-semibold cursor-pointer"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                  >
                    <CheckSquare size={15} strokeWidth={1.5} />
                    <span>Complete Consultation &amp; Sync Rx</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 5: ATTENDED PATIENTS LOG BOOK */}
        {activeTab === "logbook" && (
          <div className="space-y-6 mv-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl">
              <div>
                <h2 className="mv-serif text-2xl font-semibold text-[#181C1A]">Attended Patients Clinical Log Book</h2>
                <p className="text-xs text-[#575B56] mt-0.5">
                  Official register of consultations, diagnoses, digital prescriptions, and follow-up plans.
                </p>
              </div>
              <button
                type="button"
                onClick={exportLogBookCSV}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
              >
                <Download size={14} strokeWidth={1.5} />
                <span>Export Log Register (CSV)</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl">
              <div className="flex items-center gap-2 w-full sm:w-80 bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 py-2">
                <Search size={14} strokeWidth={1.5} className="text-[#8A8D86] shrink-0" />
                <input
                  value={logSearchQuery}
                  onChange={(e) => setLogSearchQuery(e.target.value)}
                  className="w-full text-xs bg-transparent text-[#181C1A] focus:outline-none placeholder:text-[#8A8D86]"
                  placeholder="Search by patient name, ID, or diagnosis..."
                />
                {logSearchQuery && (
                  <button type="button" onClick={() => setLogSearchQuery("")} className="text-[#8A8D86] hover:text-[#181C1A]">
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs self-stretch sm:self-auto justify-end flex-wrap">
                <span className="text-[#8A8D86] font-medium mr-1">Timeframe:</span>
                {[
                  { id: "all", label: "All Records" },
                  { id: "today", label: "Today" },
                  { id: "week", label: "This Week" },
                  { id: "month", label: "This Month" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLogDateFilter(f.id)}
                    className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                      logDateFilter === f.id ? "bg-[#E3ECE8] text-[#2F5D50] border border-[#2F5D50]/25" : "text-[#575B56] hover:bg-[#EDE8DF]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <SectionCard title="Consultation Register" subtitle={`Showing ${filteredLogBook.length} attended records`} icon={ClipboardList}>
              {filteredLogBook.length === 0 ? (
                <div className="py-12 text-center text-[#8A8D86] text-xs">No consultation records found matching your filters.</div>
              ) : (
                <div className="overflow-x-auto mv-scroll -mx-1">
                  <table className="w-full text-xs min-w-[760px]">
                    <thead>
                      <tr className="border-b border-[#DFD9CE] bg-[#F6F3EC] text-[#575B56] font-semibold uppercase tracking-wider text-left text-[10px]">
                        <th className="py-3 px-3">Date &amp; Time</th>
                        <th className="py-3 px-3">Patient Details</th>
                        <th className="py-3 px-3">Clinical Diagnosis</th>
                        <th className="py-3 px-3">Recorded Vitals</th>
                        <th className="py-3 px-3">Prescription Issued</th>
                        <th className="py-3 px-3">Follow-up</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD9CE]/70">
                      {filteredLogBook.map((entry) => (
                        <tr key={entry.id} className="hover:bg-[#EDE8DF]/35 transition-colors">
                          <td className="py-3 px-3">
                            <span className="mv-mono font-medium text-[#181C1A] block">{entry.consultationDate}</span>
                            <span className="mv-mono text-[11px] text-[#8A8D86]">{entry.consultationTime}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-[#181C1A] block">{entry.patientName}</span>
                            <span className="text-[11px] text-[#575B56]">{entry.patientAge} yrs / {entry.patientGender}</span>
                            <span className="mv-mono text-[10px] text-[#8A8D86] block">ID: {entry.patientId}</span>
                          </td>
                          <td className="py-3 px-3 font-semibold text-[#181C1A] max-w-xs truncate">{entry.diagnosis}</td>
                          <td className="py-3 px-3 text-[#575B56] mv-mono text-[11px]">
                            {entry.vitals?.bp && <div>BP: {entry.vitals.bp}</div>}
                            {entry.vitals?.pulse && <div>HR: {entry.vitals.pulse}</div>}
                          </td>
                          <td className="py-3 px-3 text-[#181C1A]">
                            {entry.prescriptions && entry.prescriptions.length > 0 ? (
                              <div className="space-y-0.5">
                                <span className="font-semibold text-[#181C1A]">{entry.prescriptions[0].medicineName}</span>
                                {entry.prescriptions.length > 1 && (
                                  <span className="text-[10px] text-[#575B56] block">+ {entry.prescriptions.length - 1} more</span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[#8A8D86]">None</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-[#575B56]">{entry.followUpDate || "SOS"}</td>
                          <td className="py-3 px-3 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => setViewLogDetail(entry)}
                              className="px-2.5 py-1 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] font-semibold cursor-pointer"
                            >
                              View Note
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setViewLogDetail(entry);
                                setTimeout(() => window.print(), 200);
                              }}
                              className="p-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] cursor-pointer"
                              title="Print prescription note"
                            >
                              <Printer size={13} strokeWidth={1.5} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>
          </div>
        )}

        {/* TAB 6: NATIVE IN-APP PATIENT CHAT (ZERO WHATSAPP) */}
        {activeTab === "chat" && (
          <div className="mv-fade-up bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px]">
            {/* Left Pane: Connected Patients Conversations */}
            <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#DFD9CE] flex flex-col bg-[#FCFBF8]">
              <div className="p-4 border-b border-[#DFD9CE] bg-[#F6F3EC]/70">
                <h2 className="mv-serif text-lg font-semibold text-[#181C1A]">Connected Patient Chat</h2>
                <p className="text-[11px] text-[#575B56] mt-0.5">Real-time clinical messaging &amp; report sharing</p>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-[#DFD9CE]/60 mv-scroll max-h-[540px]">
                {unifiedConversations.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#8A8D86]">
                    No connected patients yet. Booked or attended patients appear here automatically.
                  </div>
                ) : (
                  unifiedConversations.map((conv) => {
                    const isSelected = conv.key === selectedChatKey;
                    const isTyping = typingByKey[conv.key];
                    return (
                      <button
                        key={conv.key}
                        type="button"
                        onClick={() => {
                          setSelectedChatKey(conv.key);
                          if (socketRef.current && conv.conversationId) {
                            socketRef.current.emit("join-chat-room", conv.conversationId);
                          }
                          loadChatMessagesForConversation(conv);
                          markConversationRead(conv);
                        }}
                        className={`w-full text-left p-3.5 flex items-start justify-between gap-2.5 transition-colors cursor-pointer border-l-[3px] ${
                          isSelected ? "bg-[#EDE8DF] border-l-[#2F5D50]" : "border-l-transparent hover:bg-[#F6F3EC]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className={`h-9 w-9 rounded-xl font-semibold text-xs flex items-center justify-center shrink-0 border ${
                            isSelected ? "bg-[#121716] text-[#FCFBF8] border-[#121716]" : "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]"
                          }`}>
                            {(conv.patientName || "P").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#181C1A] truncate">{conv.patientName}</p>
                            <p className="text-[11px] text-[#575B56] truncate mt-0.5">
                              {isTyping ? (
                                <span className="text-[#2F5D50] font-semibold">Typing...</span>
                              ) : (
                                (typeof conv.lastMessage === "string"
                                  ? conv.lastMessage
                                  : (conv.lastMessage?.content || conv.lastMessage?.text || (conv.lastMessage?.attachmentName ? `Attachment: ${conv.lastMessage.attachmentName}` : ""))) || "Click to start secure web chat"
                              )}
                            </p>
                          </div>
                        </div>
                        {conv.unreadCount > 0 && (
                          <span className="mv-mono px-2 py-0.5 rounded-full bg-[#2F5D50] text-[#FCFBF8] text-[10px] font-semibold shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Pane: Real-time Chat Thread */}
            <div className="md:col-span-8 flex flex-col bg-[#F6F3EC]">
              {!activeChatConv ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <MessageSquare size={32} strokeWidth={1.25} className="text-[#8A8D86] mb-3" />
                  <p className="mv-serif text-lg font-semibold text-[#181C1A]">Select a connected patient</p>
                  <p className="text-xs text-[#575B56] mt-1">Choose a patient on the left to view history, share prescriptions, or send clinical guidance.</p>
                </div>
              ) : (
                <>
                  {/* Chat Header */}
                  <div className="px-5 py-3.5 bg-[#FCFBF8] border-b border-[#DFD9CE] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-xl bg-[#121716] text-[#FCFBF8] font-semibold text-xs flex items-center justify-center shrink-0">
                        {(activeChatConv.patientName || "P").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="mv-serif text-base font-semibold text-[#181C1A] truncate">{activeChatConv.patientName}</h3>
                        <p className="mv-mono text-[11px] text-[#575B56] truncate">
                          {typingByKey[activeChatConv.key]
                            ? "Typing..."
                            : `${activeChatConv.patientEmail || activeChatConv.patientPhone || activeChatConv.patientId}`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openPatientClinicalRecord(activeChatConv.patientId, activeChatConv.patientName, activeChatConv.patientEmail)}
                      className="px-3.5 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-xs font-semibold text-[#181C1A] flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <FileText size={13} strokeWidth={1.5} className="text-[#9A6B42]" /> Clinical File
                    </button>
                  </div>

                  {/* Messages Stream */}
                  <div className="flex-1 p-4 space-y-3 overflow-y-auto mv-scroll max-h-[430px]">
                    {activeChatMessages.length === 0 ? (
                      <div className="py-12 text-center text-xs text-[#8A8D86]">
                        No messages in this thread yet. Start the conversation below.
                      </div>
                    ) : (
                      activeChatMessages.map((msg) => {
                        const isDoctor = msg.sender === "doctor";
                        return (
                          <div key={msg.id} className={`flex flex-col max-w-[78%] ${isDoctor ? "ml-auto items-end" : "mr-auto items-start"}`}>
                            <div
                              className={`p-3 rounded-2xl text-xs space-y-2 ${
                                isDoctor
                                  ? "bg-[#121716] text-[#FCFBF8] rounded-tr-none"
                                  : "bg-[#FCFBF8] text-[#181C1A] border border-[#DFD9CE] rounded-tl-none"
                              }`}
                            >
                              {msg.messageType === "image" && msg.attachmentUrl && (
                                <img
                                  src={msg.attachmentUrl}
                                  alt={msg.attachmentName || "Attachment"}
                                  className="max-h-56 rounded-xl border border-[#DFD9CE]/40 object-contain bg-[#FCFBF8]"
                                />
                              )}

                              {msg.messageType === "report" && (
                                <div className={`p-2.5 rounded-xl border text-left ${isDoctor ? "bg-[#1C2422] border-[#2F5D50]/60 text-[#FCFBF8]" : "bg-[#F6F3EC] border-[#DFD9CE] text-[#181C1A]"}`}>
                                  <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <FileCheck size={16} strokeWidth={1.5} className={isDoctor ? "text-[#8FC0AF] shrink-0" : "text-[#2F5D50] shrink-0"} />
                                      <div className="min-w-0">
                                        <p className="font-semibold truncate">{msg.reportData?.title || msg.attachmentName || "Clinical Report"}</p>
                                        <p className={`mv-mono text-[10px] ${isDoctor ? "text-[#A3ABA7]" : "text-[#575B56]"}`}>
                                          {msg.reportData?.date || "Attached Document"}
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        downloadDocumentFile({
                                          name: msg.attachmentName || msg.reportData?.title || "Report",
                                          dataUrl: msg.attachmentUrl,
                                          notes: msg.reportData ? JSON.stringify(msg.reportData, null, 2) : msg.text
                                        })
                                      }
                                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 ${
                                        isDoctor ? "bg-[#FCFBF8] text-[#181C1A]" : "bg-[#2F5D50] text-[#FCFBF8]"
                                      }`}
                                    >
                                      <Download size={11} strokeWidth={1.5} /> Download
                                    </button>
                                  </div>
                                </div>
                              )}

                              {msg.text && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}
                            </div>

                            <div className="flex items-center gap-1.5 text-[10px] text-[#8A8D86] mt-1 px-1">
                              <span className="mv-mono">{msg.time}</span>
                              {isDoctor && (
                                <span className={`inline-flex items-center gap-0.5 font-semibold ${msg.read ? "text-[#2F5D50]" : "text-[#8A8D86]"}`}>
                                  {msg.read ? <CheckCheck size={12} /> : <Check size={11} />}
                                  {msg.read ? "Read" : "Sent"}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Composer */}
                  <form onSubmit={handleSendTextChat} className="p-3 bg-[#FCFBF8] border-t border-[#DFD9CE] flex items-center gap-2">
                    <input
                      ref={chatFileInputRef}
                      type="file"
                      accept="image/*,.pdf,.txt,.doc,.docx"
                      className="hidden"
                      onChange={handleChatFileUpload}
                    />
                    <button
                      type="button"
                      onClick={() => chatFileInputRef.current?.click()}
                      className="p-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] cursor-pointer"
                      title="Attach image or lab report"
                    >
                      <Paperclip size={15} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReportShareModal(true)}
                      className="px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                      title="Share a Consultation Rx from Log Book"
                    >
                      <FileCheck size={14} strokeWidth={1.5} className="text-[#9A6B42]" />
                      <span className="hidden sm:inline">Share Rx</span>
                    </button>
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => handleChatInputChange(e.target.value)}
                      placeholder={`Message ${activeChatConv.patientName}...`}
                      className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] placeholder:text-[#8A8D86] focus:outline-none focus:border-[#2F5D50]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Send size={14} strokeWidth={1.5} /> Send
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: DOCTOR PROFILE */}
        {activeTab === "profile" && (
          <div className="space-y-6 max-w-2xl mx-auto mv-fade-up">
            <SectionCard title="Hospital Doctor Profile" subtitle="Your credentials and hospital OPD affiliation" icon={User}>
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">Doctor Full Name</span>
                    <p className="mv-serif font-semibold text-base text-[#181C1A] mt-0.5">{doctor.name}</p>
                  </div>
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">Doctor Identifier</span>
                    <p className="mv-mono font-medium text-sm text-[#181C1A] mt-0.5">{doctor.doctorId}</p>
                  </div>
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">Hospital Affiliation</span>
                    <p className="font-semibold text-sm text-[#181C1A] mt-0.5">{doctor.hospitalName}</p>
                  </div>
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">Specialization</span>
                    <p className="font-semibold text-sm text-[#181C1A] mt-0.5">{doctor.specialty}</p>
                  </div>
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">Doctor Login Email</span>
                    <p className="font-semibold text-sm text-[#181C1A] mt-0.5">{doctor.email}</p>
                  </div>
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">Contact Phone</span>
                    <p className="mv-mono font-medium text-sm text-[#181C1A] mt-0.5">{doctor.phone}</p>
                  </div>
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">Age &amp; Gender</span>
                    <p className="font-semibold text-sm text-[#181C1A] mt-0.5">{doctor.age || 38} yrs / {doctor.gender || "Male"}</p>
                  </div>
                  <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                    <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider">OPD Room / Chamber Address</span>
                    <p className="font-semibold text-sm text-[#181C1A] mt-0.5">{doctor.address || scheduleConfig.room}</p>
                  </div>
                </div>

                <div className="p-4 bg-[#F5ECE4] border border-[#9A6B42]/30 rounded-xl text-[#181C1A] font-medium leading-relaxed">
                  Doctor credentials and password updates are administered directly by {doctor.hospitalName} Hospital Admin.
                </div>
              </div>
            </SectionCard>
          </div>
        )}
        </main>
      </div>

      {/* LOADING PATIENT CLINICAL RECORD OVERLAY */}
      {loadingPatientFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121716]/45 backdrop-blur-xs">
          <div className="bg-[#FCFBF8] px-6 py-4 rounded-xl border border-[#DFD9CE] shadow-xl text-xs font-semibold text-[#181C1A] flex items-center gap-3">
            <RefreshCw size={16} strokeWidth={1.5} className="animate-spin text-[#2F5D50]" />
            <span>Verifying physician authorization &amp; loading confidential clinical record...</span>
          </div>
        </div>
      )}

      {/* CONFIDENTIAL PATIENT CLINICAL FILE DRAWER / MODAL */}
      {selectedPatientFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121716]/55 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#DFD9CE] flex items-start justify-between gap-4 shrink-0 bg-[#FCFBF8]">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] flex items-center justify-center font-semibold">
                  <User size={20} strokeWidth={1.5} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">{selectedPatientFile.name}</h3>
                    <Badge tone="blue"><span className="mv-mono">{selectedPatientFile.id}</span></Badge>
                    <span className="text-xs text-[#575B56]">
                      (<span className="mv-mono">{selectedPatientFile.age}</span> yrs, {selectedPatientFile.gender}, Blood Group: <span className="mv-mono font-semibold text-[#181C1A]">{selectedPatientFile.bloodGroup}</span>)
                    </span>
                  </div>
                  <p className="text-xs text-[#575B56] mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="mv-mono">{selectedPatientFile.phone}</span>
                    {selectedPatientFile.email && <><span>&bull;</span><span>{selectedPatientFile.email}</span></>}
                    <span>&bull;</span>
                    <span>{selectedPatientFile.address}</span>
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedPatientFile(null)} className="p-1.5 rounded-lg text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer">
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {/* Confidential Banner + Sub-Tabs */}
            <div className="px-6 pt-3 pb-2.5 border-b border-[#DFD9CE] bg-[#F6F3EC] space-y-2.5 shrink-0">
              <div className="p-2.5 bg-[#E3ECE8] border border-[#2F5D50]/25 rounded-xl text-xs text-[#2F5D50] flex items-center gap-2 font-medium">
                <ShieldCheck size={15} strokeWidth={1.5} className="text-[#2F5D50] shrink-0" />
                <span>Authorized Scoped Record. Strictly visible to consulting physician {doctor.name}.</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto mv-scroll pb-1">
                {[
                  { id: "overview", label: "Demographics & Vitals" },
                  { id: "allergies_meds", label: `Allergies & Meds (${(selectedPatientFile.allergies?.length || 0) + (selectedPatientFile.currentMedications?.length || 0)})` },
                  { id: "vaccinations", label: `Vaccinations (${selectedPatientFile.vaccinations?.length || 0})` },
                  { id: "documents", label: `EHR & Lab Reports (${(selectedPatientFile.uploadedEhrDocs?.length || 0) + (selectedPatientFile.labReports?.length || 0)})` },
                  { id: "history", label: `Consultations & Visits (${(selectedPatientFile.pastConsultations?.length || 0) + (selectedPatientFile.appointmentHistory?.length || 0)})` }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPatientFileTab(t.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      patientFileTab === t.id ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#FCFBF8] border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto mv-scroll p-6 space-y-5 bg-[#FCFBF8]">
              {patientFileTab === "overview" && (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56] mb-2.5">Recent Recorded Vitals &amp; Anthropometrics</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      {[
                        { k: "Blood Pressure", v: selectedPatientFile.recentVitals?.bp },
                        { k: "Pulse Rate", v: selectedPatientFile.recentVitals?.pulse },
                        { k: "SpO2", v: selectedPatientFile.recentVitals?.spo2 },
                        { k: "Temperature", v: selectedPatientFile.recentVitals?.temp },
                        { k: "Height", v: selectedPatientFile.recentVitals?.height },
                        { k: "Weight", v: selectedPatientFile.recentVitals?.weight },
                        { k: "BMI", v: selectedPatientFile.recentVitals?.bmi },
                        { k: "Blood Group", v: selectedPatientFile.bloodGroup }
                      ].map((item) => (
                        <div key={item.k} className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                          <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-wider block">{item.k}</span>
                          <span className="mv-mono font-medium text-[#181C1A] mt-0.5 block">{item.v || "—"}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#FBF1ED] border border-[#A95335]/35 border-l-[3px] border-l-[#A95335] text-xs">
                      <span className="font-semibold text-[#A95335] flex items-center gap-1.5 mb-2 uppercase tracking-wider text-[11px]">
                        <AlertTriangle size={14} strokeWidth={1.5} className="text-[#A95335]" /> High-Alert Allergies
                      </span>
                      {selectedPatientFile.allergies?.length ? (
                        <ul className="space-y-1.5">
                          {selectedPatientFile.allergies.map((a, idx) => (
                            <li key={idx} className="text-[#181C1A] font-medium">
                              <strong className="text-[#A95335]">{a.allergen}</strong> ({a.severity}) &ndash; {a.contraindication}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[#575B56]">No allergies documented.</p>
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] text-xs">
                      <span className="font-semibold text-[#181C1A] block mb-2 uppercase tracking-wider text-[11px]">Chronic Conditions &amp; Medical History</span>
                      {selectedPatientFile.chronicHistory?.length ? (
                        <ul className="space-y-1 text-[#575B56] list-disc pl-4">
                          {selectedPatientFile.chronicHistory.map((c, i) => <li key={i}>{c}</li>)}
                        </ul>
                      ) : (
                        <p className="text-[#8A8D86]">No chronic conditions reported.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {patientFileTab === "allergies_meds" && (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A95335] mb-2.5 flex items-center gap-1.5">
                      <AlertTriangle size={14} strokeWidth={1.5} className="text-[#A95335]" /> High-Alert Drug &amp; Food Allergies
                    </h4>
                    <div className="space-y-2">
                      {selectedPatientFile.allergies?.length ? (
                        selectedPatientFile.allergies.map((alg, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-[#FBF1ED] border border-[#A95335]/35 border-l-[3px] border-l-[#A95335] text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#181C1A]">{alg.allergen} <span className="text-[11px] font-normal text-[#A95335]">({alg.type})</span></span>
                              <Badge tone="red">{alg.severity}</Badge>
                            </div>
                            <p className="text-[#A95335] mt-1 font-medium">{alg.contraindication}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-[#8A8D86]">No allergies recorded.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56] mb-2.5 flex items-center gap-1.5">
                      <Pill size={14} strokeWidth={1.5} className="text-[#9A6B42]" /> Current Active Medications
                    </h4>
                    <div className="overflow-x-auto mv-scroll border border-[#DFD9CE] rounded-xl">
                      <table className="w-full text-xs min-w-[500px]">
                        <thead className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[#575B56] text-left font-semibold text-[10px] uppercase tracking-wider">
                          <tr>
                            <th className="p-2.5">Medicine Name</th>
                            <th className="p-2.5">Dosage</th>
                            <th className="p-2.5">Timing &amp; Frequency</th>
                            <th className="p-2.5">Clinical Purpose</th>
                            <th className="p-2.5">Duration</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DFD9CE]/60">
                          {selectedPatientFile.currentMedications?.length ? (
                            selectedPatientFile.currentMedications.map((med, idx) => (
                              <tr key={idx} className="hover:bg-[#EDE8DF]/35">
                                <td className="p-2.5 font-semibold text-[#181C1A]">{med.medicineName}</td>
                                <td className="p-2.5 mv-mono text-[#181C1A]">{med.dosage}</td>
                                <td className="p-2.5 text-[#575B56]">{med.timing} ({med.frequency})</td>
                                <td className="p-2.5 text-[#575B56]">{med.purpose}</td>
                                <td className="p-2.5 mv-mono text-[#575B56]">{med.duration}</td>
                              </tr>
                            ))
                          ) : (
                            <tr><td colSpan={5} className="p-4 text-center text-[#8A8D86]">No active medications logged.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {patientFileTab === "vaccinations" && (
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56] mb-2.5 flex items-center gap-1.5">
                    <Syringe size={14} strokeWidth={1.5} className="text-[#2F5D50]" /> Vaccination &amp; Immunization History
                  </h4>
                  <div className="overflow-x-auto mv-scroll border border-[#DFD9CE] rounded-xl">
                    <table className="w-full text-xs min-w-[500px]">
                      <thead className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[#575B56] text-left font-semibold text-[10px] uppercase tracking-wider">
                        <tr>
                          <th className="p-2.5">Vaccine</th>
                          <th className="p-2.5">Dose</th>
                          <th className="p-2.5">Administration Date</th>
                          <th className="p-2.5">Administering Center</th>
                          <th className="p-2.5">Batch</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFD9CE]/60">
                        {selectedPatientFile.vaccinations?.length ? (
                          selectedPatientFile.vaccinations.map((vac, idx) => (
                            <tr key={idx} className="hover:bg-[#EDE8DF]/35">
                              <td className="p-2.5 font-semibold text-[#181C1A]">{vac.vaccine}</td>
                              <td className="p-2.5 text-[#575B56]">{vac.dose || "Completed"}</td>
                              <td className="p-2.5 mv-mono text-[#575B56]">{vac.date}</td>
                              <td className="p-2.5 text-[#575B56]">{vac.center}</td>
                              <td className="p-2.5 mv-mono text-[#8A8D86] text-[11px]">{vac.batch || "—"}</td>
                            </tr>
                          ))
                        ) : (
                          <tr><td colSpan={5} className="p-4 text-center text-[#8A8D86]">No vaccination records added.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {patientFileTab === "documents" && (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56] mb-2.5">Uploaded EHR Documents (<span className="mv-mono">{selectedPatientFile.uploadedEhrDocs?.length || 0}</span>)</h4>
                    {selectedPatientFile.uploadedEhrDocs?.length ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedPatientFile.uploadedEhrDocs.map((doc, idx) => (
                          <div key={doc.id || idx} className="p-3.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#181C1A] truncate">{doc.name}</p>
                              <p className="text-[11px] text-[#575B56] truncate mt-0.5">{doc.category || doc.type} &bull; <span className="mv-mono">{doc.date}</span> &bull; {doc.doctor}</p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setPreviewDocModal({ ...doc, title: doc.name })}
                                className="p-1.5 rounded-lg border border-[#DFD9CE] bg-[#F6F3EC] hover:bg-[#EDE8DF] text-[#181C1A] cursor-pointer"
                                title="Preview document"
                              >
                                <Eye size={14} strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadDocumentFile(doc)}
                                className="p-1.5 rounded-lg border border-[#DFD9CE] bg-[#F6F3EC] hover:bg-[#E3ECE8] text-[#2F5D50] cursor-pointer"
                                title="Download document"
                              >
                                <Download size={14} strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#575B56] p-4 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">No EHR documents uploaded by patient yet.</p>
                    )}
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56] mb-2.5">Diagnostic Lab Reports (<span className="mv-mono">{selectedPatientFile.labReports?.length || 0}</span>)</h4>
                    {selectedPatientFile.labReports?.length ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedPatientFile.labReports.map((rep, idx) => (
                          <div key={rep.id || idx} className="p-3.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#181C1A] truncate">{rep.name}</p>
                              <p className="text-[11px] text-[#575B56] truncate mt-0.5">{rep.lab || "Diagnostic Lab"} &bull; <span className="mv-mono">{rep.date}</span></p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setPreviewDocModal({ ...rep, title: rep.name, category: rep.lab })}
                                className="p-1.5 rounded-lg border border-[#DFD9CE] bg-[#F6F3EC] hover:bg-[#EDE8DF] text-[#181C1A] cursor-pointer"
                                title="Preview report"
                              >
                                <Eye size={14} strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadDocumentFile(rep)}
                                className="p-1.5 rounded-lg border border-[#DFD9CE] bg-[#F6F3EC] hover:bg-[#E3ECE8] text-[#2F5D50] cursor-pointer"
                                title="Download report"
                              >
                                <Download size={14} strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#575B56] p-4 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">No diagnostic lab reports uploaded by patient yet.</p>
                    )}
                  </div>
                </div>
              )}

              {patientFileTab === "history" && (
                <div className="space-y-5 text-xs">
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56] mb-2.5">Past Consultations with {doctor.name}</h4>
                    {selectedPatientFile.pastConsultations?.length ? (
                      <div className="space-y-2.5">
                        {selectedPatientFile.pastConsultations.map((c, idx) => (
                          <div key={c.id || idx} className="p-3.5 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#181C1A]">{c.diagnosis}</span>
                              <span className="mv-mono text-[#575B56]">{c.consultationDate} {c.consultationTime}</span>
                            </div>
                            {c.chiefComplaints && <p className="text-[#575B56]">Complaints: {c.chiefComplaints}</p>}
                            {c.prescriptions?.length > 0 && (
                              <p className="text-[#181C1A]">Rx: {c.prescriptions.map((p) => `${p.medicineName} (${p.dosage})`).join(", ")}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[#8A8D86]">No previous consultation records logged.</p>
                    )}
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56] mb-2.5">Appointment History</h4>
                    {selectedPatientFile.appointmentHistory?.length ? (
                      <div className="space-y-2">
                        {selectedPatientFile.appointmentHistory.map((a) => (
                          <div key={a.id} className="p-3 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] flex items-center justify-between">
                            <div>
                              <span className="mv-mono font-medium text-[#181C1A]">{a.date} &bull; {a.time}</span>
                              <p className="text-[#575B56] mt-0.5">{a.reason}</p>
                            </div>
                            <Badge tone={a.status === "Completed" ? "emerald" : "amber"}>{a.status}</Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[#8A8D86]">No appointments listed.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-[#DFD9CE] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const pObj = {
                    patientId: selectedPatientFile.id,
                    patientName: selectedPatientFile.name,
                    patientEmail: selectedPatientFile.email,
                    patientPhone: selectedPatientFile.phone
                  };
                  setSelectedPatientFile(null);
                  openChatWithPatient(pObj);
                }}
                className="px-4 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-xs font-semibold hover:bg-[#EDE8DF] cursor-pointer flex items-center gap-1.5"
              >
                <MessageSquare size={14} strokeWidth={1.5} className="text-[#2F5D50]" /> Open Patient Chat
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedPatientFile(null)}
                  className="px-4 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] text-xs font-semibold hover:bg-[#EDE8DF] cursor-pointer"
                >
                  Close File
                </button>
                {appointments.find((a) => (String(a.patientId) === String(selectedPatientFile.id) || (selectedPatientFile.email && a.patientEmail === selectedPatientFile.email)) && a.status !== "Completed") && (
                  <button
                    type="button"
                    onClick={() => {
                      const appt = appointments.find((a) => String(a.patientId) === String(selectedPatientFile.id) || (selectedPatientFile.email && a.patientEmail === selectedPatientFile.email));
                      if (appt) startConsultation(appt);
                    }}
                    className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                  >
                    Start Consultation
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DOCUMENT / REPORT INTERACTIVE PREVIEW MODAL */}
      {previewDocModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#121716]/60 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-[#DFD9CE] flex items-center justify-between bg-[#F6F3EC]">
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A6B42]">{previewDocModal.category || "Clinical Document"}</span>
                <h4 className="mv-serif text-base font-semibold text-[#181C1A] truncate">{previewDocModal.title || previewDocModal.name}</h4>
              </div>
              <button type="button" onClick={() => setPreviewDocModal(null)} className="p-1.5 rounded-lg text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer">
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 bg-[#F6F3EC]/60">
              {previewDocModal.dataUrl && String(previewDocModal.mimeType || "").startsWith("image/") ? (
                <img src={previewDocModal.dataUrl} alt={previewDocModal.title} className="w-full max-h-[60vh] object-contain rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : previewDocModal.dataUrl && previewDocModal.mimeType === "application/pdf" ? (
                <iframe src={previewDocModal.dataUrl} title={previewDocModal.title} className="w-full h-[60vh] rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : (
                <div className="bg-[#FCFBF8] p-6 rounded-xl border border-[#DFD9CE] text-xs space-y-2">
                  <p className="mv-serif font-semibold text-base text-[#181C1A]">{previewDocModal.title || previewDocModal.name}</p>
                  <p className="text-[#575B56]">Date: <strong className="mv-mono text-[#181C1A]">{previewDocModal.date || "—"}</strong></p>
                  <p className="text-[#575B56]">Source: <strong className="text-[#181C1A]">{previewDocModal.lab || previewDocModal.doctor || previewDocModal.facility || "Patient Vault"}</strong></p>
                  {previewDocModal.notes && <p className="text-[#575B56] pt-2 border-t border-[#DFD9CE]">{previewDocModal.notes}</p>}
                </div>
              )}
            </div>
            <div className="px-5 py-3.5 border-t border-[#DFD9CE] bg-[#FCFBF8] flex justify-end gap-2">
              <button type="button" onClick={() => setPreviewDocModal(null)} className="px-4 py-2 rounded-full border border-[#DFD9CE] text-xs font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer">
                Close
              </button>
              <button type="button" onClick={() => downloadDocumentFile(previewDocModal)} className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Download size={14} strokeWidth={1.5} /> Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIGITAL PRESCRIPTION PRINTABLE PREVIEW MODAL */}
      {showRxPreview && consultingAppt && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#121716]/60 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-[#DFD9CE] flex items-center justify-between bg-[#F6F3EC]">
              <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Digital Prescription Preview</h3>
              <button type="button" onClick={() => setShowRxPreview(false)} className="p-1.5 rounded-lg text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer">
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              <div className="border-b border-[#DFD9CE] pb-4 flex justify-between items-start">
                <div>
                  <h4 className="mv-serif text-xl font-semibold text-[#181C1A]">{doctor.hospitalName}</h4>
                  <p className="text-[#575B56] font-semibold">{doctor.name} &bull; {doctor.specialty}</p>
                  <p className="mv-mono text-[11px] text-[#8A8D86] mt-0.5">Reg ID: {doctor.doctorId} &bull; {scheduleConfig.room}</p>
                </div>
                <div className="text-right">
                  <p className="mv-mono font-medium text-[#181C1A]">Date: {todayStr}</p>
                  <p className="mv-mono text-[#575B56]">Token: {consultingAppt.id}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] flex flex-wrap justify-between gap-2">
                <div>
                  <span className="text-[#575B56]">Patient: </span>
                  <strong className="text-[#181C1A]">{consultingAppt.patientName}</strong> ({consultingAppt.patientAge} yrs, {consultingAppt.patientGender})
                </div>
                <div className="mv-mono text-[#181C1A]">
                  BP: {consultationVitals.bp || "120/80"} | HR: {consultationVitals.pulse || "74"} | SpO2: {consultationVitals.spo2 || "99"}%
                </div>
              </div>

              <div>
                <span className="font-semibold text-[#575B56] uppercase tracking-wider text-[10px]">Diagnosis</span>
                <p className="font-semibold text-[#181C1A] mt-0.5">{clinicalDiagnosis || "Pending clinical diagnosis"}</p>
              </div>

              <div>
                <span className="font-semibold text-[#575B56] uppercase tracking-wider text-[10px] block mb-1.5">Rx Medications</span>
                <table className="w-full border border-[#DFD9CE] rounded-xl overflow-hidden">
                  <thead className="bg-[#F6F3EC] text-left text-[#575B56]">
                    <tr>
                      <th className="p-2.5">Medicine</th>
                      <th className="p-2.5">Dosage</th>
                      <th className="p-2.5">Frequency</th>
                      <th className="p-2.5">Duration</th>
                      <th className="p-2.5">Instructions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD9CE]/60">
                    {prescriptionsList.filter((p) => p.medicineName.trim()).map((rx, i) => (
                      <tr key={i}>
                        <td className="p-2.5 font-semibold text-[#181C1A]">{rx.medicineName}</td>
                        <td className="p-2.5 mv-mono">{rx.dosage}</td>
                        <td className="p-2.5">{rx.frequency}</td>
                        <td className="p-2.5">{rx.duration}</td>
                        <td className="p-2.5">{rx.instructions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {labTestsOrdered && (
                <div>
                  <span className="font-semibold text-[#575B56] uppercase tracking-wider text-[10px]">Lab / Diagnostic Orders</span>
                  <p className="text-[#181C1A] mt-0.5">{labTestsOrdered}</p>
                </div>
              )}

              <div>
                <span className="font-semibold text-[#575B56] uppercase tracking-wider text-[10px]">Advice &amp; Follow-up</span>
                <p className="text-[#575B56] mt-0.5">{clinicalAdvice}</p>
                <p className="text-[#2F5D50] font-semibold mt-1">
                  Next Visit: <span className="mv-mono">{nextVisitDate ? `${nextVisitDate} at ${nextVisitTime}` : followUpDate}</span>
                </p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-[#DFD9CE] bg-[#FCFBF8] flex justify-end gap-2">
              <button type="button" onClick={() => setShowRxPreview(false)} className="px-4 py-2 rounded-full border border-[#DFD9CE] text-xs font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer">
                Close
              </button>
              <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Printer size={14} strokeWidth={1.5} /> Print Digital Rx
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SHARE RX REPORT PICKER MODAL FOR CHAT */}
      {showReportShareModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#121716]/55 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD9CE]">
              <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Share Consultation Rx / Summary in Chat</h3>
              <button type="button" onClick={() => setShowReportShareModal(false)} className="p-1 rounded-lg text-[#8A8D86] hover:text-[#181C1A] cursor-pointer"><X size={16} /></button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2 mv-scroll">
              {logBook.length === 0 ? (
                <p className="text-xs text-[#8A8D86] py-6 text-center">No consultation records in log book yet.</p>
              ) : (
                logBook.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleShareConsultationReport(item)}
                    className="w-full text-left p-3.5 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC]/60 hover:border-[#2F5D50] hover:bg-[#E3ECE8]/40 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#181C1A]">{item.patientName}</span>
                      <span className="mv-mono text-[#8A8D86]">{item.consultationDate}</span>
                    </div>
                    <p className="text-xs text-[#9A6B42] font-semibold mt-0.5">{item.diagnosis}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRIVACY SHIELD ALERT MODAL (403 FORBIDDEN) */}
      {privacyAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121716]/55 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#A95335]/40 rounded-2xl max-w-md w-full shadow-2xl p-6 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#FBF1ED] border border-[#A95335]/30 text-[#A95335] flex items-center justify-center mx-auto">
              <ShieldAlert size={26} strokeWidth={1.5} />
            </div>
            <div className="text-center">
              <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">{privacyAlert.title}</h3>
              <p className="text-xs text-[#575B56] mt-2 leading-relaxed">{privacyAlert.message}</p>
            </div>
            <button
              type="button"
              onClick={() => setPrivacyAlert(null)}
              className="w-full py-2.5 px-4 rounded-full bg-[#121716] hover:bg-[#232B29] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
            >
              Understood &amp; Close
            </button>
          </div>
        </div>
      )}

      {/* BLOCK TIME SLOT MODAL */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121716]/55 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD9CE]">
              <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Block Calendar Time Slot</h3>
              <button type="button" onClick={() => setShowBlockModal(false)} className="text-[#8A8D86] hover:text-[#181C1A] cursor-pointer"><X size={16} /></button>
            </div>
            <form onSubmit={handleBlockSlot} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#181C1A] block mb-1">Time Slot *</label>
                <select
                  value={blockForm.time}
                  onChange={(e) => setBlockForm({ ...blockForm, time: e.target.value })}
                  className="mv-mono w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A]"
                >
                  {timelineHours.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#181C1A] block mb-1">Duration</label>
                <select
                  value={blockForm.duration}
                  onChange={(e) => setBlockForm({ ...blockForm, duration: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A]"
                >
                  <option value="30 mins">30 minutes</option>
                  <option value="60 mins">60 minutes</option>
                  <option value="90 mins">90 minutes</option>
                  <option value="120 mins">2 hours</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#181C1A] block mb-1">Reason for Blocking *</label>
                <input
                  required
                  value={blockForm.reason}
                  onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                  placeholder="e.g. Hospital Rounds / OT Surgery / Clinical Meeting"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowBlockModal(false)} className="px-4 py-2 rounded-full border border-[#DFD9CE] font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer">Block Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD WALKIN OPD MODAL */}
      {showWalkinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121716]/55 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD9CE]">
              <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Add Walk-in OPD Appointment</h3>
              <button type="button" onClick={() => setShowWalkinModal(false)} className="text-[#8A8D86] hover:text-[#181C1A] cursor-pointer"><X size={16} /></button>
            </div>
            <form onSubmit={handleAddWalkin} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#181C1A] block mb-1">Patient Full Name *</label>
                <input
                  required
                  value={walkinForm.name}
                  onChange={(e) => setWalkinForm({ ...walkinForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                  placeholder="e.g. Rahul Gupta"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#181C1A] block mb-1">Age *</label>
                  <input
                    type="number"
                    required
                    value={walkinForm.age}
                    onChange={(e) => setWalkinForm({ ...walkinForm, age: e.target.value })}
                    className="mv-mono w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                    placeholder="35"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#181C1A] block mb-1">Gender *</label>
                  <select
                    value={walkinForm.gender}
                    onChange={(e) => setWalkinForm({ ...walkinForm, gender: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#181C1A] block mb-1">Mobile Contact *</label>
                  <input
                    required
                    type="tel"
                    value={walkinForm.phone}
                    onChange={(e) => setWalkinForm({ ...walkinForm, phone: e.target.value })}
                    className="mv-mono w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                    placeholder="+91 98000 00000"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#181C1A] block mb-1">Patient Email</label>
                  <input
                    type="email"
                    value={walkinForm.email}
                    onChange={(e) => setWalkinForm({ ...walkinForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                    placeholder="patient@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-[#181C1A] block mb-1">Time Slot</label>
                <select
                  value={walkinForm.time}
                  onChange={(e) => setWalkinForm({ ...walkinForm, time: e.target.value })}
                  className="mv-mono w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                >
                  {timelineHours.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#181C1A] block mb-1">Chief Complaint</label>
                <input
                  value={walkinForm.reason}
                  onChange={(e) => setWalkinForm({ ...walkinForm, reason: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A]"
                  placeholder="e.g. High fever with cough"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowWalkinModal(false)} className="px-4 py-2 rounded-full border border-[#DFD9CE] font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer">Add to Queue</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW LOG NOTE MODAL */}
      {viewLogDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121716]/55 backdrop-blur-xs mv-fade-up">
          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto mv-scroll shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD9CE]">
              <div>
                <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Clinical Consultation Record &amp; Rx</h3>
                <p className="mv-mono text-[11px] text-[#8A8D86]">Log ID: {viewLogDetail.id} &bull; {viewLogDetail.consultationDate}</p>
              </div>
              <button type="button" onClick={() => setViewLogDetail(null)} className="text-[#8A8D86] hover:text-[#181C1A] cursor-pointer"><X size={16} /></button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#181C1A]">{viewLogDetail.patientName}</span>
                  <span className="text-[#575B56]">{viewLogDetail.patientAge} yrs, {viewLogDetail.patientGender}</span>
                </div>
                <div className="mv-mono text-[11px] text-[#8A8D86] mt-1">ID: {viewLogDetail.patientId} &bull; {viewLogDetail.patientPhone}</div>
              </div>

              <div>
                <span className="font-semibold text-[#181C1A] block">Clinical Diagnosis:</span>
                <p className="text-[#181C1A] bg-[#F5ECE4] p-2.5 rounded-xl border border-[#9A6B42]/30 font-semibold mt-1">{viewLogDetail.diagnosis}</p>
              </div>

              <div>
                <span className="font-semibold text-[#181C1A] block">Chief Complaints:</span>
                <p className="text-[#575B56] mt-0.5">{viewLogDetail.chiefComplaints}</p>
              </div>

              {viewLogDetail.clinicalNotes && (
                <div>
                  <span className="font-semibold text-[#181C1A] block">Clinical Notes:</span>
                  <p className="text-[#575B56] mt-0.5">{viewLogDetail.clinicalNotes}</p>
                </div>
              )}

              {viewLogDetail.prescriptions && viewLogDetail.prescriptions.length > 0 && (
                <div>
                  <span className="font-semibold text-[#181C1A] block mb-1">Prescribed Medications:</span>
                  <div className="space-y-1.5">
                    {viewLogDetail.prescriptions.map((rx, i) => (
                      <div key={i} className="p-2.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] flex justify-between gap-2">
                        <span className="font-semibold text-[#181C1A]">{rx.medicineName}</span>
                        <span className="mv-mono text-[#575B56]">{rx.dosage} {rx.frequency ? `(${rx.frequency})` : ""} &bull; {rx.duration} ({rx.instructions})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {viewLogDetail.labTests && viewLogDetail.labTests.length > 0 && (
                <div>
                  <span className="font-semibold text-[#181C1A] block mb-1">Lab Tests Ordered:</span>
                  <p className="text-[#575B56]">{viewLogDetail.labTests.join(", ")}</p>
                </div>
              )}

              <div>
                <span className="font-semibold text-[#181C1A] block">Clinical Advice:</span>
                <p className="text-[#575B56] mt-0.5">{viewLogDetail.advice}</p>
              </div>

              <div>
                <span className="font-semibold text-[#181C1A] block">Follow-up:</span>
                <p className="mv-mono text-[#2F5D50] font-medium mt-0.5">{viewLogDetail.followUpDate}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DFD9CE] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DFD9CE] text-[#181C1A] font-semibold text-xs hover:bg-[#EDE8DF] cursor-pointer"
              >
                <Printer size={13} strokeWidth={1.5} /> Print Rx
              </button>
              <button
                type="button"
                onClick={() => setViewLogDetail(null)}
                className="px-4 py-2 rounded-full bg-[#121716] hover:bg-[#232B29] text-[#FCFBF8] font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
