import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard, User, Users, FileText, Bell, Settings, Search, ChevronDown,
  ChevronRight, ChevronLeft, Menu, X, Plus, Download, Activity, HeartPulse,
  TrendingUp, TrendingDown, CheckCircle2, AlertCircle, AlertTriangle, MapPin, Mail,
  Phone, ShieldCheck, Stethoscope, Edit, Eye, Filter, ArrowRight, ClipboardList,
  UserPlus, LogOut, Home, Check, Info, Building2, CalendarDays, Clock, FileBarChart,
  Video, PenTool, ListChecks, History as HistoryIcon, BarChart3, RefreshCw, Printer,
  Lock, AlertOctagon, CheckSquare, ShieldAlert
} from "lucide-react";
import MediVerseFooter from "./mediverse-footer.jsx";
import { BACKEND_URL } from "./apiConfig";

/* ------------------------------------------------------------------ */
/* SOBER THEME & STYLES (Zero emojis, clean healthcare palette)       */
/* ------------------------------------------------------------------ */
const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.25s ease both; }
`;

/* ------------------------------------------------------------------ */
/* SESSION LOADER                                                     */
/* ------------------------------------------------------------------ */
function getActiveDoctorSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (raw) {
      const sess = JSON.parse(raw);
      if (sess && (sess.role === "doctor" || sess.doctorId)) {
        return {
          id: sess.id || 1,
          doctorId: sess.doctorId || "DR-MV-1042",
          name: sess.name || "Dr. Rohan Mehta",
          email: (sess.email || "doctor.rohan@hospital.com").toLowerCase().trim(),
          phone: sess.phone || "+91 98220 55671",
          specialty: sess.specialty || sess.department || "Cardiology",
          department: sess.department || sess.specialty || "Cardiology",
          hospitalName: sess.hospitalName || "Surana Hospital",
          hospitalId: sess.hospitalId || "3",
          age: sess.age || 38,
          gender: sess.gender || "Male",
          address: sess.address || "Room 304, OPD Wing B, Hospital Campus"
        };
      }
    }
  } catch (e) {}

  // Fallback: check registered accounts for a doctor
  try {
    const regRaw = localStorage.getItem("mediverse_registered_accounts");
    if (regRaw) {
      const parsed = JSON.parse(regRaw);
      let list = [];
      if (Array.isArray(parsed)) list = parsed;
      else if (typeof parsed === "object") list = Object.values(parsed);
      const doc = list.find(a => a && a.role === "doctor");
      if (doc) {
        return {
          id: doc.id || 1,
          doctorId: doc.doctorId || "DR-MV-1042",
          name: doc.name || "Dr. Rohan Mehta",
          email: (doc.email || "doctor.rohan@hospital.com").toLowerCase().trim(),
          phone: doc.phone || "+91 98220 55671",
          specialty: doc.specialty || "Cardiology",
          department: doc.department || doc.specialty || "Cardiology",
          hospitalName: doc.hospitalName || "Surana Hospital",
          hospitalId: doc.hospitalId || "3",
          age: doc.age || 38,
          gender: doc.gender || "Male",
          address: doc.address || "Room 304, OPD Wing B, Hospital Campus"
        };
      }
    }
  } catch (e) {}

  // Default Hospital Doctor
  return {
    id: 1,
    doctorId: "DR-MV-1042",
    name: "Dr. Rohan Mehta",
    email: "doctor.rohan@hospital.com",
    phone: "+91 98220 55671",
    specialty: "Cardiology",
    department: "Cardiology",
    hospitalName: "Surana Hospital",
    hospitalId: "3",
    age: 38,
    gender: "Male",
    address: "Room 304, OPD Wing B, Hospital Campus"
  };
}

/* ------------------------------------------------------------------ */
/* SEED CLINICAL DATA (Realistic Medical Datasets for OPD)            */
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
    date: new Date().toISOString().split('T')[0],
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
    date: new Date().toISOString().split('T')[0],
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
    date: new Date().toISOString().split('T')[0],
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
    date: new Date().toISOString().split('T')[0],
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
    date: new Date().toISOString().split('T')[0],
    reason: "Arrhythmia assessment & drug titration",
    type: "In-Person OPD",
    status: "Scheduled"
  }
];

const INITIAL_LOGBOOK = [
  {
    id: "LOG-2026-0901",
    appointmentId: "APT-2026-090",
    consultationDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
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
      { medicineName: "Telmisartan 40mg", dosage: "1-0-0", duration: "30 days", instructions: "After breakfast" },
      { medicineName: "Rosuvastatin 10mg", dosage: "0-0-1", duration: "30 days", instructions: "At bedtime" }
    ],
    labTests: ["Lipid Profile (Fasting)", "Serum Creatinine & Electrolytes", "12-Lead Resting ECG"],
    advice: "Low sodium dietary restriction (under 3g/day). 30 mins brisk walking daily. Log morning and evening BP.",
    followUpDate: "2 weeks"
  },
  {
    id: "LOG-2026-0882",
    appointmentId: "APT-2026-088",
    consultationDate: new Date(Date.now() - 172800000).toISOString().split('T')[0],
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
      { medicineName: "Torsemide 10mg", dosage: "1-0-0", duration: "10 days", instructions: "Early morning" },
      { medicineName: "Calcium Dobesilate 500mg", dosage: "1-0-1", duration: "20 days", instructions: "After meals" }
    ],
    labTests: ["2D Echocardiogram with Doppler", "NT-proBNP", "Renal Function Panel"],
    advice: "Leg elevation while resting. Avoid prolonged standing. Wear Class II compression stockings.",
    followUpDate: "10 days"
  }
];

const INITIAL_BLOCKED_SLOTS = [
  { id: "blk-1", time: "01:00 PM", reason: "Hospital Ward Rounds & ICU Review", duration: "60 mins" },
  { id: "blk-2", time: "04:00 PM", reason: "Department Clinical Case Conference", duration: "60 mins" }
];

/* ------------------------------------------------------------------ */
/* DETAILED CLINICAL RECORDS FOR BOOKED PATIENTS                       */
/* ------------------------------------------------------------------ */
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
      { vaccine: "Influenza Quadrivalent", dose: "Annual Dose", date: "05 Nov 2025", center: "Surana Hospital OPD", batch: "FLU-8120" },
      { vaccine: "Tetanus Toxoid (TT)", dose: "0.5 ml IM", date: "18 Aug 2025", center: "Emergency OPD", batch: "TT-1092" }
    ],
    chronicHistory: [
      "Grade 1 Essential Hypertension (Diagnosed 2024)",
      "Mild Allergic Rhinitis (Seasonal)",
      "No history of Diabetes Mellitus or Coronary Artery Disease"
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
    }
  },
  "PAT-802": {
    id: "PAT-802",
    name: "Suresh Nair",
    age: 54,
    gender: "Male",
    bloodGroup: "O+",
    phone: "+91 98210 33445",
    email: "suresh.nair@example.com",
    address: "B-12, Sagar Vihar, Bandra West, Mumbai",
    allergies: [
      { allergen: "Aspirin & NSAIDs", severity: "Moderate", type: "Drug / Analgesic", contraindication: "Gastric erosion and bronchospasm. Avoid Ibuprofen, Diclofenac." },
      { allergen: "Contrast Dye (Iodinated)", severity: "Mild", type: "Diagnostic Agent", contraindication: "Pre-medicate with antihistamines prior to CT angiography." }
    ],
    currentMedications: [
      { medicineName: "Telmisartan 40mg", strength: "40 mg", dosage: "1-0-0", frequency: "Once daily (Morning)", timing: "After breakfast", purpose: "Hypertension", duration: "Ongoing (3 yrs)" },
      { medicineName: "Metformin 500mg", strength: "500 mg", dosage: "1-0-1", frequency: "Twice daily", timing: "With meals", purpose: "Type 2 Diabetes Mellitus", duration: "Ongoing (2 yrs)" },
      { medicineName: "Atorvastatin 20mg", strength: "20 mg", dosage: "0-0-1", frequency: "Once at bedtime", timing: "Bedtime", purpose: "Dyslipidemia / Lipid management", duration: "Ongoing (1 yr)" }
    ],
    vaccinations: [
      { vaccine: "COVID-19 Booster (Covaxin)", dose: "3rd Booster", date: "20 Dec 2023", center: "Surana Hospital, Mumbai", batch: "COV-7711" },
      { vaccine: "Pneumococcal Conjugate (PCV13)", dose: "Single Dose", date: "14 Feb 2024", center: "Pulmonary Clinic, Mumbai", batch: "PNE-3301" },
      { vaccine: "Tetanus Toxoid (TT)", dose: "0.5 ml IM", date: "10 Oct 2024", center: "Trauma OPD", batch: "TT-5512" }
    ],
    chronicHistory: [
      "Coronary Artery Disease - Suspected Angina Pectoris",
      "Type 2 Diabetes Mellitus (HbA1c: 6.8%)",
      "Dyslipidemia with elevated LDL-C",
      "Non-smoker, sedentary lifestyle"
    ],
    recentVitals: {
      bp: "138/88 mmHg",
      pulse: "82 bpm",
      spo2: "97%",
      temp: "98.6 F",
      respRate: "18 /min",
      weight: "78 kg",
      height: "170 cm",
      bmi: "27.0 (Overweight)"
    }
  },
  "PAT-803": {
    id: "PAT-803",
    name: "Priya Menon",
    age: 41,
    gender: "Female",
    bloodGroup: "A+",
    phone: "+91 98210 55667",
    email: "priya.menon@example.com",
    address: "704 Raheja Crest, Santacruz, Mumbai",
    allergies: [
      { allergen: "No Known Drug Allergies (NKDA)", severity: "None", type: "None", contraindication: "Patient reports no prior adverse drug reactions." }
    ],
    currentMedications: [
      { medicineName: "Clopidogrel 75mg", strength: "75 mg", dosage: "0-1-0", frequency: "Once daily", timing: "After lunch", purpose: "Antiplatelet therapy", duration: "Post-intervention 12 months" },
      { medicineName: "Metoprolol Succinate 25mg", strength: "25 mg", dosage: "1-0-0", frequency: "Once daily", timing: "Morning", purpose: "Rate control & cardioprotection", duration: "Ongoing" },
      { medicineName: "Pantoprazole 40mg", strength: "40 mg", dosage: "1-0-0", frequency: "Once daily (Morning)", timing: "Before breakfast", purpose: "Gastro-protection", duration: "1 month" }
    ],
    vaccinations: [
      { vaccine: "COVID-19 Covishield", dose: "Completed 2 Doses + Booster", date: "11 Aug 2023", center: "Surana Hospital", batch: "COV-4011" },
      { vaccine: "Influenza Quadrivalent", dose: "Annual Shot", date: "18 Sep 2025", center: "Surana Hospital OPD", batch: "FLU-2025" }
    ],
    chronicHistory: [
      "Status Post Percutaneous Coronary Intervention (DES to LAD, 2025)",
      "Mild Hypothyroidism (Euthyroid on Levothyroxine 50 mcg)",
      "Normal Renal and Hepatic Parameters"
    ],
    recentVitals: {
      bp: "118/76 mmHg",
      pulse: "68 bpm",
      spo2: "99%",
      temp: "98.2 F",
      respRate: "15 /min",
      weight: "62 kg",
      height: "165 cm",
      bmi: "22.8 (Normal)"
    }
  },
  "PAT-804": {
    id: "PAT-804",
    name: "Farhan Ali",
    age: 29,
    gender: "Male",
    bloodGroup: "O-",
    phone: "+91 98210 77889",
    email: "farhan.ali@example.com",
    address: "Flat 201, Al-Noor Apt, Andheri West, Mumbai",
    allergies: [
      { allergen: "Ciprofloxacin", severity: "Moderate", type: "Fluoroquinolone Antibiotic", contraindication: "History of severe gastrointestinal cramps and tendon discomfort." }
    ],
    currentMedications: [
      { medicineName: "Propranolol 10mg", strength: "10 mg", dosage: "1-0-0 (SOS)", frequency: "As needed", timing: "During episodes", purpose: "Symptomatic sinus tachycardia", duration: "SOS" }
    ],
    vaccinations: [
      { vaccine: "COVID-19 Covishield", dose: "2 Doses", date: "10 Sep 2022", center: "BMC Center", batch: "COV-1022" },
      { vaccine: "Tetanus Toxoid (TT)", dose: "0.5 ml", date: "02 Jun 2024", center: "OPD", batch: "TT-2024" }
    ],
    chronicHistory: [
      "Benign Sinus Tachycardia (Stress induced)",
      "No structural heart disease on prior Echo"
    ],
    recentVitals: {
      bp: "122/80 mmHg",
      pulse: "88 bpm",
      spo2: "99%",
      temp: "98.6 F",
      respRate: "16 /min",
      weight: "70 kg",
      height: "175 cm",
      bmi: "22.9 (Normal)"
    }
  },
  "PAT-805": {
    id: "PAT-805",
    name: "Leela Krishnan",
    age: 63,
    gender: "Female",
    bloodGroup: "AB+",
    phone: "+91 98210 99001",
    email: "leela.krishnan@example.com",
    address: "14 Palm Avenue, Chembur, Mumbai",
    allergies: [
      { allergen: "Penicillin", severity: "Severe", type: "Drug / Antibiotic", contraindication: "Anaphylaxis. Strictly avoid Penicillin derivatives." },
      { allergen: "Codeine", severity: "Moderate", type: "Opioid", contraindication: "Excessive sedation and respiratory depression." }
    ],
    currentMedications: [
      { medicineName: "Diltiazem 60mg", strength: "60 mg", dosage: "1-0-1", frequency: "Twice daily", timing: "Before meals", purpose: "Rate control for Atrial Fibrillation", duration: "Ongoing" },
      { medicineName: "Apixaban 5mg", strength: "5 mg", dosage: "1-0-1", frequency: "Twice daily", timing: "With or without food", purpose: "Anticoagulation / Stroke prevention", duration: "Ongoing" },
      { medicineName: "Levothyroxine 75mcg", strength: "75 mcg", dosage: "1-0-0", frequency: "Once daily (Morning)", timing: "Fasting on empty stomach", purpose: "Hypothyroidism", duration: "Ongoing" }
    ],
    vaccinations: [
      { vaccine: "COVID-19 Booster", dose: "Complete", date: "15 Dec 2023", center: "Surana Hospital", batch: "COV-8821" },
      { vaccine: "Pneumococcal Vaccine (PPSV23)", dose: "Single Dose", date: "22 Mar 2024", center: "Surana Hospital OPD", batch: "PNE-8812" },
      { vaccine: "Herpes Zoster (Shingrix)", dose: "2 Doses Completed", date: "18 Aug 2024", center: "Geriatric Center", batch: "SHN-1011" }
    ],
    chronicHistory: [
      "Paroxysmal Atrial Fibrillation (CHA2DS2-VASc Score: 3)",
      "Primary Hypothyroidism",
      "Osteopenia (Lumbar spine & Femoral neck)"
    ],
    recentVitals: {
      bp: "132/82 mmHg",
      pulse: "76 bpm (Irregularly irregular)",
      spo2: "98%",
      temp: "98.4 F",
      respRate: "16 /min",
      weight: "64 kg",
      height: "158 cm",
      bmi: "25.6 (Mildly Overweight)"
    }
  }
};

/* ------------------------------------------------------------------ */
/* ATOMIC UI COMPONENTS (Sober healthcare styling)                    */
/* ------------------------------------------------------------------ */
function Badge({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
    red: "bg-rose-50 text-rose-800 border-rose-200",
    blue: "bg-blue-50 text-blue-800 border-blue-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tones[tone] || tones.slate}`}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white border border-stone-200 rounded-2xl shadow-xs ${className}`}>
      {children}
    </div>
  );
}

function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-stone-100 gap-2">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/60 flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>
            )}
            <div>
              <h3 className="font-bold text-slate-900 text-base">{title}</h3>
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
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
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const styles = {
    success: "bg-emerald-900 text-white border-emerald-700",
    error: "bg-rose-900 text-white border-rose-700",
    info: "bg-slate-900 text-white border-slate-700"
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-xs font-semibold mv-fade-up ${styles[type] || styles.info}`}>
      {type === "success" && <CheckCircle2 size={16} className="text-emerald-400" />}
      {type === "error" && <AlertTriangle size={16} className="text-rose-400" />}
      {type === "info" && <Info size={16} className="text-slate-400" />}
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 hover:opacity-75 cursor-pointer"><X size={14} /></button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MAIN DOCTOR PORTAL COMPONENT                                       */
/* ------------------------------------------------------------------ */
export default function MediVerseDoctorPortal() {
  const [doctor, setDoctor] = useState(getActiveDoctorSession);
  const [activeTab, setActiveTab] = useState("calendar"); // calendar, appointments, logbook, workspace, profile
  const [appointments, setAppointments] = useState(() => {
    try {
      const stored = localStorage.getItem(`doctor_appointments_${doctor.email}`);
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    return INITIAL_APPOINTMENTS;
  });
  const [logBook, setLogBook] = useState(() => {
    try {
      const stored = localStorage.getItem(`doctor_logbook_${doctor.email}`);
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    return INITIAL_LOGBOOK;
  });
  const [blockedSlots, setBlockedSlots] = useState(() => {
    try {
      const stored = localStorage.getItem(`doctor_blocked_${doctor.email}`);
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    return INITIAL_BLOCKED_SLOTS;
  });

  // Calendar State
  const [calendarView, setCalendarView] = useState("day"); // day, week, month
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Selected Patient Clinical Drawer State
  const [selectedPatientFile, setSelectedPatientFile] = useState(null);
  const [privacyAlert, setPrivacyAlert] = useState(null);

  // Active Consultation Workspace State
  const [consultingAppt, setConsultingAppt] = useState(null);
  const [consultationVitals, setConsultationVitals] = useState({ bp: "", pulse: "", spo2: "", temp: "", weight: "" });
  const [chiefComplaints, setChiefComplaints] = useState("");
  const [clinicalDiagnosis, setClinicalDiagnosis] = useState("");
  const [prescriptionsList, setPrescriptionsList] = useState([
    { medicineName: "", dosage: "1-0-1", duration: "5 days", instructions: "After food" }
  ]);
  const [labTestsOrdered, setLabTestsOrdered] = useState("");
  const [clinicalAdvice, setClinicalAdvice] = useState("");
  const [followUpDate, setFollowUpDate] = useState("1 week");

  // Modals
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockForm, setBlockForm] = useState({ time: "11:00 AM", duration: "60 mins", reason: "Hospital Ward Rounds" });
  const [showWalkinModal, setShowWalkinModal] = useState(false);
  const [walkinForm, setWalkinForm] = useState({ name: "", phone: "", age: "", gender: "Male", time: "12:00 PM", reason: "" });
  const [viewLogDetail, setViewLogDetail] = useState(null);

  // Search & Filters in LogBook
  const [logSearchQuery, setLogSearchQuery] = useState("");
  const [logDateFilter, setLogDateFilter] = useState("all"); // today, week, month, all

  // Toast feedback
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => setToast({ message, type });

  // Sync to scoped localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`doctor_appointments_${doctor.email}`, JSON.stringify(appointments));
    } catch(e) {}
  }, [appointments, doctor.email]);

  useEffect(() => {
    try {
      localStorage.setItem(`doctor_logbook_${doctor.email}`, JSON.stringify(logBook));
    } catch(e) {}
  }, [logBook, doctor.email]);

  useEffect(() => {
    try {
      localStorage.setItem(`doctor_blocked_${doctor.email}`, JSON.stringify(blockedSlots));
    } catch(e) {}
  }, [blockedSlots, doctor.email]);

  // Fetch real appointments & logbook from backend if available
  useEffect(() => {
    async function fetchBackendData() {
      try {
        const token = localStorage.getItem("mediverse_token");
        const headers = token ? { "Authorization": `Bearer ${token}` } : {};
        
        const [apptsRes, logRes] = await Promise.allSettled([
          fetch(`${BACKEND_URL}/api/doctor/appointments`, { headers }),
          fetch(`${BACKEND_URL}/api/doctor/logbook`, { headers })
        ]);

        if (apptsRes.status === "fulfilled" && apptsRes.value.ok) {
          const data = await apptsRes.value.json();
          if (Array.isArray(data) && data.length > 0) {
            setAppointments(data);
          }
        }
        if (logRes.status === "fulfilled" && logRes.value.ok) {
          const logData = await logRes.value.json();
          if (Array.isArray(logData) && logData.length > 0) {
            setLogBook(logData);
          }
        }
      } catch(e) {
        // Safe offline fallback
      }
    }
    fetchBackendData();
  }, []);

  /* ------------------------------------------------------------------ */
  /* STRICT PRIVACY VERIFICATION: PATIENT RECORD ACCESS                 */
  /* ------------------------------------------------------------------ */
  const openPatientClinicalRecord = (patientId, patientName) => {
    // Check 1: Does this patient have an appointment with THIS doctor?
    const isBooked = appointments.some(a => 
      (a.patientId && a.patientId.toString() === patientId.toString()) ||
      (a.patientName && patientName && a.patientName.toLowerCase().trim() === patientName.toLowerCase().trim())
    );

    // Check 2: Has this patient been attended previously by THIS doctor (in logbook)?
    const isPastPatient = logBook.some(l => 
      (l.patientId && l.patientId.toString() === patientId.toString()) ||
      (l.patientName && patientName && l.patientName.toLowerCase().trim() === patientName.toLowerCase().trim())
    );

    if (!isBooked && !isPastPatient) {
      setPrivacyAlert({
        title: "Patient Record Access Restricted",
        message: `In strict compliance with patient privacy and NDHM confidentiality regulations, health records are restricted strictly to the consulting doctor with whom the patient has booked. Patient ${patientName || patientId} does not have an active or past booking assigned to you.`
      });
      return;
    }

    // Patient is authorized: retrieve file
    const file = PATIENT_CLINICAL_FILES[patientId] || {
      id: patientId,
      name: patientName || "Booked Patient",
      age: 40,
      gender: "Male",
      bloodGroup: "O+",
      phone: "+91 98000 00000",
      email: "patient@mediverse.health",
      address: "Mumbai, Maharashtra",
      allergies: [
        { allergen: "Penicillin", severity: "Severe / Anaphylaxis", type: "Drug / Antibiotic", contraindication: "Strictly avoid Penicillin derivatives" }
      ],
      currentMedications: [
        { medicineName: "Telmisartan 40mg", strength: "40 mg", dosage: "1-0-0", frequency: "Daily", timing: "After breakfast", purpose: "Hypertension", duration: "Ongoing" }
      ],
      vaccinations: [
        { vaccine: "COVID-19 Booster", dose: "Complete", date: "15 Jan 2024", center: "Hospital OPD", batch: "COV-09" }
      ],
      chronicHistory: ["Essential Hypertension"],
      recentVitals: { bp: "126/82 mmHg", pulse: "74 bpm", spo2: "99%", temp: "98.4 F", respRate: "16 /min", weight: "68 kg", height: "170 cm", bmi: "23.5" }
    };

    setSelectedPatientFile(file);
  };

  /* ------------------------------------------------------------------ */
  /* STATUS TRANSITIONS                                                 */
  /* ------------------------------------------------------------------ */
  const updateAppointmentStatus = (id, newStatus) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    showToast(`Appointment status updated to ${newStatus}`);

    // If backend available
    try {
      const token = localStorage.getItem("mediverse_token");
      fetch(`${BACKEND_URL}/api/doctor/appointments/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      }).catch(()=>{});
    } catch(e) {}
  };

  /* ------------------------------------------------------------------ */
  /* BLOCK / UNBLOCK SLOTS                                              */
  /* ------------------------------------------------------------------ */
  const handleBlockSlot = (e) => {
    e.preventDefault();
    const newBlock = {
      id: `blk-${Date.now()}`,
      time: blockForm.time,
      duration: blockForm.duration,
      reason: blockForm.reason
    };
    setBlockedSlots(prev => [...prev, newBlock]);
    setShowBlockModal(false);
    showToast(`Time slot ${blockForm.time} blocked for ${blockForm.reason}`);
  };

  const handleUnblockSlot = (id) => {
    setBlockedSlots(prev => prev.filter(b => b.id !== id));
    showToast("Slot unblocked and made available for patient booking");
  };

  /* ------------------------------------------------------------------ */
  /* ADD WALKIN / OPD BOOKING                                           */
  /* ------------------------------------------------------------------ */
  const handleAddWalkin = (e) => {
    e.preventDefault();
    if (!walkinForm.name) return;

    const newAppt = {
      id: `APT-${Date.now().toString().slice(-6)}`,
      patientId: `PAT-${Math.floor(100 + Math.random() * 899)}`,
      patientName: walkinForm.name,
      patientPhone: walkinForm.phone || "+91 98000 00000",
      patientEmail: `${walkinForm.name.toLowerCase().replace(/\s+/g, '')}@example.com`,
      patientAge: Number(walkinForm.age) || 35,
      patientGender: walkinForm.gender || "Male",
      time: walkinForm.time,
      date: selectedDate,
      reason: walkinForm.reason || "General OPD Walk-in consultation",
      type: "Walk-in OPD",
      status: "Checked-in"
    };

    setAppointments(prev => [newAppt, ...prev]);
    setWalkinForm({ name: "", phone: "", age: "", gender: "Male", time: "12:00 PM", reason: "" });
    setShowWalkinModal(false);
    showToast(`Walk-in patient ${newAppt.patientName} scheduled at ${newAppt.time}`);
  };

  /* ------------------------------------------------------------------ */
  /* START CONSULTATION & ATTEND WORKSPACE                              */
  /* ------------------------------------------------------------------ */
  const startConsultation = (appt) => {
    setConsultingAppt(appt);
    setSelectedPatientFile(null);
    setActiveTab("workspace");

    // Pre-populate patient baseline
    const patientFile = PATIENT_CLINICAL_FILES[appt.patientId];
    if (patientFile && patientFile.recentVitals) {
      setConsultationVitals({
        bp: patientFile.recentVitals.bp || "120/80",
        pulse: patientFile.recentVitals.pulse?.replace(/[^0-9]/g, '') || "74",
        spo2: patientFile.recentVitals.spo2?.replace(/[^0-9]/g, '') || "99",
        temp: patientFile.recentVitals.temp?.replace(/[^0-9.]/g, '') || "98.4",
        weight: patientFile.recentVitals.weight?.replace(/[^0-9.]/g, '') || "68"
      });
    } else {
      setConsultationVitals({ bp: "120/80", pulse: "72", spo2: "99", temp: "98.4", weight: "65" });
    }

    setChiefComplaints(appt.reason || "");
    setClinicalDiagnosis("");
    setPrescriptionsList([{ medicineName: "", dosage: "1-0-1", duration: "5 days", instructions: "After food" }]);
    setLabTestsOrdered("");
    setClinicalAdvice("Rest adequately, drink plenty of fluids, and monitor symptoms.");
    setFollowUpDate("1 week");
  };

  /* ------------------------------------------------------------------ */
  /* COMPLETE & SAVE CONSULTATION TO LOG BOOK                           */
  /* ------------------------------------------------------------------ */
  const handleSaveConsultation = (e) => {
    e.preventDefault();
    if (!consultingAppt) return;
    if (!clinicalDiagnosis) {
      showToast("Please enter a clinical diagnosis", "error");
      return;
    }

    const logEntry = {
      id: `LOG-${Date.now().toString().slice(-6)}`,
      appointmentId: consultingAppt.id,
      consultationDate: new Date().toISOString().split('T')[0],
      consultationTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      patientId: consultingAppt.patientId || "PAT-101",
      patientName: consultingAppt.patientName,
      patientEmail: consultingAppt.patientEmail,
      patientPhone: consultingAppt.patientPhone,
      patientAge: consultingAppt.patientAge,
      patientGender: consultingAppt.patientGender,
      chiefComplaints: chiefComplaints || consultingAppt.reason,
      diagnosis: clinicalDiagnosis,
      vitals: {
        bp: consultationVitals.bp ? `${consultationVitals.bp} mmHg` : "120/80 mmHg",
        pulse: consultationVitals.pulse ? `${consultationVitals.pulse} bpm` : "74 bpm",
        spo2: consultationVitals.spo2 ? `${consultationVitals.spo2}%` : "99%",
        temp: consultationVitals.temp ? `${consultationVitals.temp} F` : "98.4 F",
        weight: consultationVitals.weight ? `${consultationVitals.weight} kg` : "68 kg"
      },
      allergiesNoted: PATIENT_CLINICAL_FILES[consultingAppt.patientId]?.allergies?.map(a => a.allergen).join(", ") || "None",
      prescriptions: prescriptionsList.filter(p => p.medicineName.trim()),
      labTests: labTestsOrdered ? labTestsOrdered.split(",").map(t => t.trim()).filter(Boolean) : [],
      advice: clinicalAdvice,
      followUpDate: followUpDate
    };

    // 1. Add to LogBook
    setLogBook(prev => [logEntry, ...prev]);

    // 2. Mark appointment as COMPLETED
    setAppointments(prev => prev.map(a => a.id === consultingAppt.id ? { ...a, status: "Completed" } : a));

    // 3. Save to backend if online
    try {
      const token = localStorage.getItem("mediverse_token");
      fetch(`${BACKEND_URL}/api/doctor/consultations`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(logEntry)
      }).catch(()=>{});
    } catch(e) {}

    showToast(`Consultation completed and securely logged in Log Book for ${consultingAppt.patientName}`);
    setConsultingAppt(null);
    setActiveTab("logbook");
  };

  /* ------------------------------------------------------------------ */
  /* LOG BOOK FILTERING & EXPORT                                        */
  /* ------------------------------------------------------------------ */
  const filteredLogBook = useMemo(() => {
    let result = logBook;
    const query = logSearchQuery.toLowerCase().trim();
    if (query) {
      result = result.filter(item => 
        (item.patientName && item.patientName.toLowerCase().includes(query)) ||
        (item.diagnosis && item.diagnosis.toLowerCase().includes(query)) ||
        (item.patientId && item.patientId.toLowerCase().includes(query)) ||
        (item.id && item.id.toLowerCase().includes(query))
      );
    }
    if (logDateFilter === "today") {
      const todayStr = new Date().toISOString().split('T')[0];
      result = result.filter(item => item.consultationDate === todayStr);
    } else if (logDateFilter === "week") {
      const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
      result = result.filter(item => item.consultationDate >= weekAgo);
    } else if (logDateFilter === "month") {
      const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
      result = result.filter(item => item.consultationDate >= monthAgo);
    }
    return result;
  }, [logBook, logSearchQuery, logDateFilter]);

  const exportLogBookCSV = () => {
    if (!filteredLogBook.length) {
      showToast("No log records available to export", "info");
      return;
    }
    const headers = ["Log ID", "Date", "Time", "Patient Name", "Age", "Gender", "Diagnosis", "Chief Complaints", "Advice", "Follow-up"];
    const rows = filteredLogBook.map(l => [
      `"${l.id}"`,
      `"${l.consultationDate}"`,
      `"${l.consultationTime}"`,
      `"${l.patientName}"`,
      `"${l.patientAge}"`,
      `"${l.patientGender}"`,
      `"${l.diagnosis?.replace(/"/g, '""')}"`,
      `"${l.chiefComplaints?.replace(/"/g, '""')}"`,
      `"${l.advice?.replace(/"/g, '""')}"`,
      `"${l.followUpDate}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Doctor_Logbook_${doctor.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Attended Patient Log Book exported to CSV successfully");
  };

  /* ------------------------------------------------------------------ */
  /* TIMELINE SLOTS BUILDER FOR DAY CALENDAR VIEW                        */
  /* ------------------------------------------------------------------ */
  const timelineHours = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
    "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
  ];

  const getSlotDetails = (timeStr) => {
    const booked = appointments.find(a => a.time === timeStr);
    if (booked) return { type: "booked", data: booked };

    const blocked = blockedSlots.find(b => b.time === timeStr);
    if (blocked) return { type: "blocked", data: blocked };

    return { type: "available", time: timeStr };
  };

  return (
    <div className="mv-root min-h-screen bg-[#faf8f5] text-slate-800 flex flex-col">
      <style>{FONTS}</style>

      {/* TOP HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo & Entity Name */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-xs">
              <Stethoscope size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-slate-900 tracking-tight leading-none">MediVerse</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200">
                  Hospital Doctor Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                {doctor.hospitalName} &bull; {doctor.specialty}
              </p>
            </div>
          </div>

          {/* Active Doctor Session & Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-slate-800">{doctor.name}</p>
              <p className="text-[11px] text-slate-500 font-mono">ID: {doctor.doctorId}</p>
            </div>
            <button 
              onClick={() => {
                localStorage.removeItem("mediverse_session");
                window.location.href = "/auth.html?role=doctor";
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-slate-600 hover:text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer transition-colors"
              title="Sign out of Hospital Doctor account"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* PRIMARY NAVIGATION TABS */}
        <div className="border-t border-stone-100 bg-[#fffdfa]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 sm:gap-2 overflow-x-auto mv-scroll py-2">
            {[
              { id: "calendar", label: "Calendar & Schedule", icon: CalendarDays },
              { id: "appointments", label: "Today's OPD Queue", icon: Clock, count: appointments.length },
              { id: "workspace", label: "Consultation Workspace", icon: PenTool, activeHighlight: consultingAppt },
              { id: "logbook", label: "Attended Log Book", icon: ClipboardList, count: logBook.length },
              { id: "profile", label: "Doctor Profile & Room", icon: User }
            ].map((tab) => {
              const isCurrent = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isCurrent
                      ? "bg-amber-500 text-white shadow-xs"
                      : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${isCurrent ? "bg-white text-amber-900" : "bg-stone-200 text-slate-700"}`}>
                      {tab.count}
                    </span>
                  )}
                  {tab.activeHighlight && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* TAB 1: CALENDAR & SCHEDULE */}
        {activeTab === "calendar" && (
          <div className="space-y-6 mv-fade-up">
            
            {/* Calendar Controls Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-stone-200 rounded-2xl shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Consultation Calendar & Appointments</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  View scheduled patient timings, block time for hospital rounds, or add walk-in bookings.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Date Picker Input */}
                <input 
                  type="date" 
                  value={selectedDate} 
                  onChange={e => setSelectedDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold bg-stone-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-200"
                />

                {/* View Switcher */}
                <div className="flex items-center bg-stone-100 p-0.5 rounded-xl text-xs font-bold text-slate-600">
                  <button 
                    onClick={() => setCalendarView("day")} 
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${calendarView === "day" ? "bg-white text-slate-900 shadow-2xs" : "hover:text-slate-900"}`}
                  >
                    Day Timeline
                  </button>
                  <button 
                    onClick={() => setCalendarView("week")} 
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${calendarView === "week" ? "bg-white text-slate-900 shadow-2xs" : "hover:text-slate-900"}`}
                  >
                    Week View
                  </button>
                </div>

                {/* Action Buttons */}
                <button 
                  onClick={() => setShowBlockModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-slate-700 text-xs font-semibold cursor-pointer shadow-2xs"
                >
                  <Lock size={13} className="text-amber-700" />
                  <span>Block Time Slot</span>
                </button>
                <button 
                  onClick={() => setShowWalkinModal(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  <Plus size={14} />
                  <span>+ Walk-in OPD</span>
                </button>
              </div>
            </div>

            {/* DAY TIMELINE VIEW */}
            {calendarView === "day" && (
              <SectionCard title={`Schedule for ${selectedDate}`} subtitle="Hourly OPD slot breakdown and arrival timeline" icon={Clock}>
                <div className="space-y-3">
                  {timelineHours.map((timeStr) => {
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
                              ? "bg-slate-50/70 border-slate-200 opacity-80" 
                              : isCheckedIn 
                              ? "bg-amber-50/40 border-amber-200" 
                              : "bg-white border-stone-200 hover:border-amber-300"
                          }`}
                        >
                          {/* Time & Patient Info */}
                          <div className="flex items-start gap-3.5">
                            <div className="px-2.5 py-1.5 rounded-lg bg-stone-100 font-mono text-xs font-bold text-slate-800 shrink-0">
                              {timeStr}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-sm text-slate-900">{appt.patientName}</span>
                                <span className="text-xs text-slate-500">({appt.patientAge} yrs, {appt.patientGender})</span>
                                <Badge tone={isComplete ? "emerald" : isCheckedIn ? "amber" : "blue"}>
                                  {appt.status}
                                </Badge>
                                <span className="text-[11px] font-mono text-slate-400">ID: {appt.patientId}</span>
                              </div>
                              <p className="text-xs text-slate-600 mt-1">
                                <span className="font-semibold text-slate-700">Chief Reason:</span> {appt.reason}
                              </p>
                            </div>
                          </div>

                          {/* Quick Clinical Actions */}
                          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                            {/* Privacy-Enforced Patient Clinical Record */}
                            <button 
                              onClick={() => openPatientClinicalRecord(appt.patientId, appt.patientName)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-slate-700 text-xs font-semibold cursor-pointer"
                              title="Access confidential patient health file (Allergies, Meds, Vaccines)"
                            >
                              <FileText size={13} className="text-amber-700" />
                              <span>Clinical File</span>
                            </button>

                            {/* Start or Resume Consultation */}
                            {!isComplete ? (
                              <button 
                                onClick={() => startConsultation(appt)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer shadow-2xs"
                              >
                                <Stethoscope size={13} />
                                <span>Attend & Prescribe</span>
                              </button>
                            ) : (
                              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 size={13} /> Attended
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    }

                    if (slot.type === "blocked") {
                      const blk = slot.data;
                      return (
                        <div key={timeStr} className="flex items-center justify-between p-3.5 rounded-xl bg-stone-100/70 border border-stone-200 text-slate-600">
                          <div className="flex items-center gap-3">
                            <span className="px-2.5 py-1 rounded-lg bg-stone-200 font-mono text-xs font-bold text-slate-700">
                              {timeStr}
                            </span>
                            <div className="flex items-center gap-2">
                              <Lock size={13} className="text-slate-400" />
                              <span className="text-xs font-semibold text-slate-700">Slot Blocked: {blk.reason}</span>
                              <span className="text-[11px] text-slate-400">({blk.duration})</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleUnblockSlot(blk.id)}
                            className="text-xs font-semibold text-amber-700 hover:text-amber-800 hover:underline cursor-pointer"
                          >
                            Unblock Slot
                          </button>
                        </div>
                      );
                    }

                    // Available Slot
                    return (
                      <div key={timeStr} className="flex items-center justify-between p-3 rounded-xl border border-dashed border-stone-200 hover:border-amber-300 hover:bg-amber-50/20 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 rounded-lg bg-stone-50 font-mono text-xs font-medium text-slate-500">
                            {timeStr}
                          </span>
                          <span className="text-xs text-slate-400">Available OPD Slot</span>
                        </div>
                        <button 
                          onClick={() => {
                            setWalkinForm(f => ({ ...f, time: timeStr }));
                            setShowWalkinModal(true);
                          }}
                          className="flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                        >
                          <Plus size={12} /> Book Patient
                        </button>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            )}

            {/* WEEK SCHEDULE OVERVIEW */}
            {calendarView === "week" && (
              <SectionCard title="Weekly Practice Schedule" subtitle="Doctor recurring availability across the hospital" icon={CalendarDays}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { day: "Monday", time: "09:00 AM – 01:00 PM", status: "Active OPD", room: "OPD Room 304" },
                    { day: "Tuesday", time: "09:00 AM – 01:00 PM", status: "Active OPD", room: "OPD Room 304" },
                    { day: "Wednesday", time: "02:00 PM – 06:00 PM", status: "Active OPD", room: "OPD Room 304" },
                    { day: "Thursday", time: "09:00 AM – 01:00 PM", status: "Active OPD", room: "OPD Room 304" },
                    { day: "Friday", time: "09:00 AM – 01:00 PM", status: "Active OPD", room: "OPD Room 304" },
                    { day: "Saturday", time: "10:00 AM – 01:00 PM", status: "Weekend Clinic", room: "Specialist Wing A" },
                  ].map((s, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-stone-200 bg-white">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm text-slate-900">{s.day}</span>
                        <Badge tone="amber">{s.status}</Badge>
                      </div>
                      <div className="text-xs text-slate-600 space-y-1">
                        <p className="flex items-center gap-1.5"><Clock size={12} className="text-slate-400" /> {s.time}</p>
                        <p className="flex items-center gap-1.5"><MapPin size={12} className="text-slate-400" /> {s.room}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        )}

        {/* TAB 2: TODAY'S APPOINTMENTS & QUEUE */}
        {activeTab === "appointments" && (
          <div className="space-y-6 mv-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-stone-200 rounded-2xl shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Today's OPD Queue & Patient Status</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage patient check-ins, attend waiting patients, and review chief complaints.
                </p>
              </div>
              <button 
                onClick={() => setShowWalkinModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
              >
                <Plus size={14} /> Add Walk-in Patient
              </button>
            </div>

            <SectionCard title="Booked Patients Directory" icon={Users}>
              {appointments.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs">No appointments booked for today.</div>
              ) : (
                <div className="overflow-x-auto mv-scroll -mx-1">
                  <table className="w-full text-xs min-w-[700px]">
                    <thead>
                      <tr className="border-b border-stone-200 text-slate-500 font-semibold uppercase tracking-wider text-left">
                        <th className="py-3 px-3">Time</th>
                        <th className="py-3 px-3">Patient Name</th>
                        <th className="py-3 px-3">Age / Gender</th>
                        <th className="py-3 px-3">Contact</th>
                        <th className="py-3 px-3">Chief Complaint</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {appointments.map((appt) => (
                        <tr key={appt.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="py-3 px-3 font-mono font-bold text-slate-800">{appt.time}</td>
                          <td className="py-3 px-3">
                            <span className="font-bold text-slate-900 block">{appt.patientName}</span>
                            <span className="text-[10px] text-slate-400 font-mono">ID: {appt.patientId}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-600">{appt.patientAge} yrs / {appt.patientGender}</td>
                          <td className="py-3 px-3 text-slate-600">{appt.patientPhone}</td>
                          <td className="py-3 px-3 text-slate-700 max-w-xs truncate">{appt.reason}</td>
                          <td className="py-3 px-3">
                            <select 
                              value={appt.status} 
                              onChange={(e) => updateAppointmentStatus(appt.id, e.target.value)}
                              className="px-2 py-1 rounded-md border border-stone-200 text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:border-amber-400"
                            >
                              <option value="Scheduled">Scheduled</option>
                              <option value="Checked-in">Checked-in</option>
                              <option value="Serving">Serving</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3 px-3 text-right space-x-2">
                            <button 
                              onClick={() => openPatientClinicalRecord(appt.patientId, appt.patientName)}
                              className="px-2.5 py-1 rounded-lg border border-stone-200 text-slate-700 hover:bg-stone-100 font-semibold cursor-pointer"
                              title="Clinical Profile (Privacy isolated)"
                            >
                              Clinical File
                            </button>
                            <button 
                              onClick={() => startConsultation(appt)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer"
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

        {/* TAB 3: CONSULTATION & RX WORKSPACE */}
        {activeTab === "workspace" && (
          <div className="space-y-6 mv-fade-up">
            {!consultingAppt ? (
              <div className="p-8 text-center bg-white border border-stone-200 rounded-2xl">
                <Stethoscope size={32} className="mx-auto text-stone-400 mb-3" />
                <h3 className="text-base font-bold text-slate-800">No Patient Currently Selected for Consultation</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Select a booked patient from the Today's OPD queue or Calendar timeline to launch their digital consultation and write to the log book.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <button 
                    onClick={() => setActiveTab("calendar")}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer shadow-xs"
                  >
                    Go to Calendar Timeline
                  </button>
                  <button 
                    onClick={() => setActiveTab("appointments")}
                    className="px-4 py-2 rounded-xl border border-stone-300 hover:bg-stone-50 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Go to OPD Queue
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveConsultation} className="space-y-6">
                
                {/* Patient Visit Header */}
                <div className="p-4 bg-white border border-stone-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center font-bold">
                      <User size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-base text-slate-900">{consultingAppt.patientName}</span>
                        <span className="text-xs text-slate-500 font-medium">({consultingAppt.patientAge} yrs, {consultingAppt.patientGender})</span>
                        <Badge tone="blue">Token: {consultingAppt.id}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Chief Reason: <span className="font-semibold text-slate-700">{consultingAppt.reason}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      type="button"
                      onClick={() => openPatientClinicalRecord(consultingAppt.patientId, consultingAppt.patientName)}
                      className="px-3 py-1.5 rounded-xl border border-stone-200 text-slate-700 hover:bg-stone-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText size={13} className="text-amber-700" />
                      <span>Review Full Medical File</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => setConsultingAppt(null)}
                      className="px-3 py-1.5 rounded-xl border border-stone-200 text-slate-500 hover:text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Cancel Consultation
                    </button>
                  </div>
                </div>

                {/* STEP 1: VISIT CLINICAL VITALS */}
                <SectionCard title="1. Visit Clinical Vitals" subtitle="Record current physiological measurements for this consultation" icon={Activity}>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">BP (mmHg)</label>
                      <input 
                        value={consultationVitals.bp} 
                        onChange={e => setConsultationVitals({ ...consultationVitals, bp: e.target.value })}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white"
                        placeholder="120/80"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Pulse (bpm)</label>
                      <input 
                        value={consultationVitals.pulse} 
                        onChange={e => setConsultationVitals({ ...consultationVitals, pulse: e.target.value })}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white"
                        placeholder="74"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">SpO2 (%)</label>
                      <input 
                        value={consultationVitals.spo2} 
                        onChange={e => setConsultationVitals({ ...consultationVitals, spo2: e.target.value })}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white"
                        placeholder="99"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Temp (°F)</label>
                      <input 
                        value={consultationVitals.temp} 
                        onChange={e => setConsultationVitals({ ...consultationVitals, temp: e.target.value })}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white"
                        placeholder="98.4"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Weight (kg)</label>
                      <input 
                        value={consultationVitals.weight} 
                        onChange={e => setConsultationVitals({ ...consultationVitals, weight: e.target.value })}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white"
                        placeholder="68"
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* STEP 2: CHIEF COMPLAINTS & DIAGNOSIS */}
                <SectionCard title="2. Clinical Diagnosis & Findings" subtitle="Document patient symptoms and formal clinical assessment" icon={ClipboardList}>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Chief Complaints & Clinical Presentation</label>
                      <textarea 
                        rows={2}
                        value={chiefComplaints}
                        onChange={e => setChiefComplaints(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white resize-none"
                        placeholder="e.g. Mild headache and exertional palpitations since 3 days..."
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Clinical Diagnosis *</label>
                      <input 
                        required
                        value={clinicalDiagnosis}
                        onChange={e => setClinicalDiagnosis(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-amber-50/20 font-semibold text-slate-900"
                        placeholder="e.g. Stage 1 Essential Hypertension with mild sinus tachycardia"
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* STEP 3: DIGITAL PRESCRIPTION (Rx) */}
                <SectionCard 
                  title="3. Medication Prescription (Rx)" 
                  subtitle="Prescribe drug name, dosage, frequency, and instructions" 
                  icon={PenTool}
                  action={
                    <button 
                      type="button" 
                      onClick={() => setPrescriptionsList([...prescriptionsList, { medicineName: "", dosage: "1-0-1", duration: "5 days", instructions: "After food" }])}
                      className="flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800 cursor-pointer"
                    >
                      <Plus size={13} /> Add Drug
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {prescriptionsList.map((rx, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row items-center gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200">
                        <div className="flex-1 w-full">
                          <label className="text-[10px] text-slate-400 font-semibold uppercase">Drug / Formulation Name</label>
                          <input 
                            value={rx.medicineName}
                            onChange={e => {
                              const updated = [...prescriptionsList];
                              updated[idx].medicineName = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-3 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            placeholder="e.g. Telmisartan 40mg"
                          />
                        </div>
                        <div className="w-full sm:w-28">
                          <label className="text-[10px] text-slate-400 font-semibold uppercase">Dosage</label>
                          <input 
                            value={rx.dosage}
                            onChange={e => {
                              const updated = [...prescriptionsList];
                              updated[idx].dosage = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-3 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            placeholder="1-0-0"
                          />
                        </div>
                        <div className="w-full sm:w-28">
                          <label className="text-[10px] text-slate-400 font-semibold uppercase">Duration</label>
                          <input 
                            value={rx.duration}
                            onChange={e => {
                              const updated = [...prescriptionsList];
                              updated[idx].duration = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-3 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            placeholder="15 days"
                          />
                        </div>
                        <div className="w-full sm:w-44">
                          <label className="text-[10px] text-slate-400 font-semibold uppercase">Instructions</label>
                          <input 
                            value={rx.instructions}
                            onChange={e => {
                              const updated = [...prescriptionsList];
                              updated[idx].instructions = e.target.value;
                              setPrescriptionsList(updated);
                            }}
                            className="w-full text-xs px-3 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            placeholder="After breakfast"
                          />
                        </div>
                        {prescriptionsList.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => setPrescriptionsList(prescriptionsList.filter((_, i) => i !== idx))}
                            className="text-stone-400 hover:text-rose-600 p-1.5 self-end sm:self-center cursor-pointer mt-2 sm:mt-0"
                          >
                            <X size={15} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* STEP 4: LAB INVESTIGATIONS & ADVICE */}
                <SectionCard title="4. Lab Investigations & Doctor's Advice" subtitle="Diagnostic tests and lifestyle instructions" icon={FileText}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Recommended Lab Tests / Diagnostics</label>
                      <input 
                        value={labTestsOrdered}
                        onChange={e => setLabTestsOrdered(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white"
                        placeholder="e.g. 12-Lead ECG, Lipid Profile (Fasting), Serum Creatinine"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">Separate tests with commas</p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Follow-up Timeline</label>
                      <select 
                        value={followUpDate}
                        onChange={e => setFollowUpDate(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white"
                      >
                        <option value="3 days">After 3 days</option>
                        <option value="1 week">After 1 week</option>
                        <option value="2 weeks">After 2 weeks</option>
                        <option value="1 month">After 1 month</option>
                        <option value="SOS / As needed">SOS / As needed</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Clinical Advice & Patient Instructions</label>
                      <textarea 
                        rows={2}
                        value={clinicalAdvice}
                        onChange={e => setClinicalAdvice(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 bg-white resize-none"
                        placeholder="e.g. Restrict sodium intake, avoid strenuous exertion, repeat BP log in 1 week..."
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* SUBMIT BUTTON: COMPLETE & LOG */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setConsultingAppt(null)}
                    className="px-4 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-50 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Discard Changes
                  </button>
                  <button 
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-md cursor-pointer"
                  >
                    <CheckSquare size={16} />
                    <span>Complete Consultation & Save to Log Book</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 4: ATTENDED PATIENTS LOG BOOK ("make a log book of patient he attaiend to keep maintain it") */}
        {activeTab === "logbook" && (
          <div className="space-y-6 mv-fade-up">
            
            {/* Log Book Header & Export */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-stone-200 rounded-2xl shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Attended Patients Clinical Log Book</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Official clinical register of consultations, diagnoses, prescriptions, and attended patients.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={exportLogBookCSV}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  <Download size={14} />
                  <span>Export Log Register (CSV)</span>
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white border border-stone-200 rounded-2xl">
              <div className="flex items-center gap-2 w-full sm:w-80">
                <Search size={15} className="text-slate-400 shrink-0" />
                <input 
                  value={logSearchQuery}
                  onChange={e => setLogSearchQuery(e.target.value)}
                  className="w-full text-xs bg-transparent focus:outline-none placeholder:text-slate-400"
                  placeholder="Search by patient name, ID, or diagnosis..."
                />
                {logSearchQuery && (
                  <button onClick={() => setLogSearchQuery("")} className="text-slate-400 hover:text-slate-600">
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 text-xs self-stretch sm:self-auto justify-end">
                <span className="text-slate-400 font-medium mr-1">Timeframe:</span>
                {[
                  { id: "all", label: "All Records" },
                  { id: "today", label: "Today" },
                  { id: "week", label: "This Week" },
                  { id: "month", label: "This Month" },
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setLogDateFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                      logDateFilter === f.id
                        ? "bg-amber-100 text-amber-900 border border-amber-200"
                        : "text-slate-600 hover:bg-stone-100"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Log Book Register Table */}
            <SectionCard title="Consultation Register" subtitle={`Showing ${filteredLogBook.length} attended records`} icon={ClipboardList}>
              {filteredLogBook.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs">
                  No consultation records found matching your filters.
                </div>
              ) : (
                <div className="overflow-x-auto mv-scroll -mx-1">
                  <table className="w-full text-xs min-w-[760px]">
                    <thead>
                      <tr className="border-b border-stone-200 text-slate-500 font-semibold uppercase tracking-wider text-left">
                        <th className="py-3 px-3">Date & Time</th>
                        <th className="py-3 px-3">Patient Details</th>
                        <th className="py-3 px-3">Clinical Diagnosis</th>
                        <th className="py-3 px-3">Recorded Vitals</th>
                        <th className="py-3 px-3">Prescription Issued</th>
                        <th className="py-3 px-3">Follow-up</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {filteredLogBook.map((entry) => (
                        <tr key={entry.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="py-3 px-3">
                            <span className="font-semibold text-slate-800 block">{entry.consultationDate}</span>
                            <span className="text-[11px] text-slate-400 font-mono">{entry.consultationTime}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-bold text-slate-900 block">{entry.patientName}</span>
                            <span className="text-[11px] text-slate-500">{entry.patientAge} yrs / {entry.patientGender}</span>
                            <span className="text-[10px] text-slate-400 font-mono block">ID: {entry.patientId}</span>
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-800 max-w-xs truncate">
                            {entry.diagnosis}
                          </td>
                          <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">
                            {entry.vitals?.bp && <div>BP: {entry.vitals.bp}</div>}
                            {entry.vitals?.pulse && <div>HR: {entry.vitals.pulse}</div>}
                          </td>
                          <td className="py-3 px-3 text-slate-700">
                            {entry.prescriptions && entry.prescriptions.length > 0 ? (
                              <div className="space-y-0.5">
                                <span className="font-semibold text-slate-800">
                                  {entry.prescriptions[0].medicineName}
                                </span>
                                {entry.prescriptions.length > 1 && (
                                  <span className="text-[10px] text-slate-500 block">
                                    + {entry.prescriptions.length - 1} more
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">None</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {entry.followUpDate || "SOS"}
                          </td>
                          <td className="py-3 px-3 text-right space-x-2">
                            <button 
                              onClick={() => setViewLogDetail(entry)}
                              className="px-2.5 py-1 rounded-lg border border-stone-200 text-slate-700 hover:bg-stone-100 font-semibold cursor-pointer"
                            >
                              View Note
                            </button>
                            <button 
                              onClick={() => {
                                setViewLogDetail(entry);
                                setTimeout(() => window.print(), 200);
                              }}
                              className="px-2 py-1 rounded-lg border border-stone-200 text-slate-700 hover:bg-stone-100 cursor-pointer"
                              title="Print prescription note"
                            >
                              <Printer size={13} />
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

        {/* TAB 5: DOCTOR PROFILE & ROOM */}
        {activeTab === "profile" && (
          <div className="space-y-6 max-w-2xl mx-auto mv-fade-up">
            <SectionCard title="Hospital Doctor Profile" subtitle="Your credentials and hospital OPD affiliation" icon={User}>
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Doctor Full Name</span>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{doctor.name}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Doctor Identifier</span>
                    <p className="font-bold text-sm font-mono text-slate-900 mt-0.5">{doctor.doctorId}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Hospital Affiliation</span>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{doctor.hospitalName}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Specialization</span>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{doctor.specialty}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Doctor Login Email</span>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{doctor.email}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Contact Phone</span>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{doctor.phone}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Age & Gender</span>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{doctor.age || 38} yrs / {doctor.gender || "Male"}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">OPD Room / Chamber Address</span>
                    <p className="font-bold text-sm text-slate-900 mt-0.5">{doctor.address || "Room 304, OPD Wing B"}</p>
                  </div>
                </div>

                <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl text-amber-950 font-medium leading-relaxed">
                  Doctor credentials and password updates are administered directly by {doctor.hospitalName} Hospital Admin. For profile modifications, please reach out to your hospital administration.
                </div>
              </div>
            </SectionCard>
          </div>
        )}

      </main>

      {/* CONFIDENTIAL PATIENT CLINICAL FILE DRAWER / MODAL */}
      {selectedPatientFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs mv-fade-up">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto mv-scroll shadow-2xl p-6 space-y-5">
            
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center font-bold">
                  <User size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{selectedPatientFile.name}</h3>
                    <Badge tone="blue">{selectedPatientFile.id}</Badge>
                    <span className="text-xs text-slate-500">({selectedPatientFile.age} yrs, {selectedPatientFile.gender}, {selectedPatientFile.bloodGroup})</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-3">
                    <span>{selectedPatientFile.phone}</span>
                    <span>&bull;</span>
                    <span>{selectedPatientFile.address}</span>
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedPatientFile(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            {/* Confidential Banner */}
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-700 shrink-0" />
              <span>Confidential clinical record. Authorized access granted to consulting physician {doctor.name}.</span>
            </div>

            {/* SECTION: ALLERGIES & CONTRAINDICATIONS */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 mb-2 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-rose-600" /> Allergies & Drug Contraindications
              </h4>
              <div className="space-y-2">
                {selectedPatientFile.allergies?.map((alg, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-rose-50/60 border border-rose-200 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-950">{alg.allergen}</span>
                      <Badge tone="red">{alg.severity}</Badge>
                    </div>
                    <p className="text-rose-800 mt-1 font-medium">{alg.contraindication}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION: CURRENT MEDICATIONS ("which medicine taking and all so can get idea of it") */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <Activity size={14} className="text-amber-700" /> Current Medications Taking
              </h4>
              <div className="overflow-x-auto mv-scroll border border-stone-200 rounded-xl">
                <table className="w-full text-xs min-w-[500px]">
                  <thead className="bg-stone-50 border-b border-stone-200 text-slate-500 text-left font-semibold">
                    <tr>
                      <th className="p-2.5">Medicine Name</th>
                      <th className="p-2.5">Dosage</th>
                      <th className="p-2.5">Timing & Frequency</th>
                      <th className="p-2.5">Clinical Purpose</th>
                      <th className="p-2.5">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {selectedPatientFile.currentMedications?.map((med, idx) => (
                      <tr key={idx} className="hover:bg-stone-50/50">
                        <td className="p-2.5 font-bold text-slate-800">{med.medicineName}</td>
                        <td className="p-2.5 font-mono text-slate-700">{med.dosage}</td>
                        <td className="p-2.5 text-slate-600">{med.timing} ({med.frequency})</td>
                        <td className="p-2.5 text-slate-600">{med.purpose}</td>
                        <td className="p-2.5 text-slate-600">{med.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SECTION: VACCINATION HISTORY */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-blue-700" /> Vaccination & Immunization History
              </h4>
              <div className="overflow-x-auto mv-scroll border border-stone-200 rounded-xl">
                <table className="w-full text-xs min-w-[500px]">
                  <thead className="bg-stone-50 border-b border-stone-200 text-slate-500 text-left font-semibold">
                    <tr>
                      <th className="p-2.5">Vaccine</th>
                      <th className="p-2.5">Dose</th>
                      <th className="p-2.5">Administration Date</th>
                      <th className="p-2.5">Administering Center</th>
                      <th className="p-2.5">Batch</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {selectedPatientFile.vaccinations?.map((vac, idx) => (
                      <tr key={idx} className="hover:bg-stone-50/50">
                        <td className="p-2.5 font-semibold text-slate-800">{vac.vaccine}</td>
                        <td className="p-2.5 text-slate-600">{vac.dose}</td>
                        <td className="p-2.5 text-slate-600">{vac.date}</td>
                        <td className="p-2.5 text-slate-600">{vac.center}</td>
                        <td className="p-2.5 font-mono text-slate-500 text-[11px]">{vac.batch}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SECTION: CHRONIC CONDITIONS & VITALS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs">
                <span className="font-bold text-slate-800 block mb-1.5">Chronic Medical History</span>
                <ul className="space-y-1 text-slate-600 list-disc pl-4">
                  {selectedPatientFile.chronicHistory?.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs">
                <span className="font-bold text-slate-800 block mb-1.5">Recent Recorded Vitals</span>
                <div className="grid grid-cols-2 gap-2 text-slate-700">
                  <div>BP: <b className="font-mono">{selectedPatientFile.recentVitals?.bp}</b></div>
                  <div>Pulse: <b className="font-mono">{selectedPatientFile.recentVitals?.pulse}</b></div>
                  <div>SpO2: <b className="font-mono">{selectedPatientFile.recentVitals?.spo2}</b></div>
                  <div>Temp: <b className="font-mono">{selectedPatientFile.recentVitals?.temp}</b></div>
                  <div>Weight: <b className="font-mono">{selectedPatientFile.recentVitals?.weight}</b></div>
                  <div>BMI: <b className="font-mono">{selectedPatientFile.recentVitals?.bmi}</b></div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
              <button 
                onClick={() => setSelectedPatientFile(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-slate-700 text-xs font-bold hover:bg-stone-50 cursor-pointer"
              >
                Close File
              </button>
              {appointments.find(a => a.patientId === selectedPatientFile.id && a.status !== "Completed") && (
                <button 
                  onClick={() => {
                    const appt = appointments.find(a => a.patientId === selectedPatientFile.id);
                    if (appt) startConsultation(appt);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
                >
                  Start Consultation with Patient
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* PRIVACY SHIELD ALERT MODAL */}
      {privacyAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs mv-fade-up">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full shadow-2xl p-6 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center mx-auto">
              <ShieldAlert size={28} />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-slate-900">{privacyAlert.title}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {privacyAlert.message}
              </p>
            </div>
            <button 
              onClick={() => setPrivacyAlert(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              Understood & Close
            </button>
          </div>
        </div>
      )}

      {/* BLOCK TIME SLOT MODAL */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs mv-fade-up">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-sm font-bold text-slate-900">Block Calendar Time Slot</h3>
              <button onClick={() => setShowBlockModal(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
            </div>
            <form onSubmit={handleBlockSlot} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Time Slot *</label>
                <select 
                  value={blockForm.time} 
                  onChange={e => setBlockForm({ ...blockForm, time: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                >
                  {timelineHours.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Duration</label>
                <select 
                  value={blockForm.duration} 
                  onChange={e => setBlockForm({ ...blockForm, duration: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                >
                  <option value="30 mins">30 minutes</option>
                  <option value="60 mins">60 minutes</option>
                  <option value="90 mins">90 minutes</option>
                  <option value="120 mins">2 hours</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Reason for Blocking *</label>
                <input 
                  required
                  value={blockForm.reason} 
                  onChange={e => setBlockForm({ ...blockForm, reason: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  placeholder="e.g. Hospital Rounds / OT Surgery / Clinical Meeting"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowBlockModal(false)} className="px-3 py-2 rounded-xl border border-stone-200 font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold">Block Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD WALKIN OPD MODAL */}
      {showWalkinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs mv-fade-up">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-sm font-bold text-slate-900">Add Walk-in OPD Appointment</h3>
              <button onClick={() => setShowWalkinModal(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
            </div>
            <form onSubmit={handleAddWalkin} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Patient Full Name *</label>
                <input 
                  required
                  value={walkinForm.name} 
                  onChange={e => setWalkinForm({ ...walkinForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  placeholder="e.g. Rahul Gupta"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Age *</label>
                  <input 
                    type="number"
                    required
                    value={walkinForm.age} 
                    onChange={e => setWalkinForm({ ...walkinForm, age: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                    placeholder="35"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Gender *</label>
                  <select 
                    value={walkinForm.gender} 
                    onChange={e => setWalkinForm({ ...walkinForm, gender: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Mobile Contact *</label>
                <input 
                  required
                  type="tel"
                  value={walkinForm.phone} 
                  onChange={e => setWalkinForm({ ...walkinForm, phone: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  placeholder="+91 98000 00000"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Time Slot</label>
                <select 
                  value={walkinForm.time} 
                  onChange={e => setWalkinForm({ ...walkinForm, time: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                >
                  {timelineHours.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Chief Complaint</label>
                <input 
                  value={walkinForm.reason} 
                  onChange={e => setWalkinForm({ ...walkinForm, reason: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  placeholder="e.g. High fever with cough"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowWalkinModal(false)} className="px-3 py-2 rounded-xl border border-stone-200 font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold">Add to Queue</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW LOG NOTE MODAL */}
      {viewLogDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs mv-fade-up">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto mv-scroll">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Clinical Consultation Record & Rx</h3>
                <p className="text-[11px] text-slate-400 font-mono">Log ID: {viewLogDetail.id} &bull; {viewLogDetail.consultationDate}</p>
              </div>
              <button onClick={() => setViewLogDetail(null)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-900">{viewLogDetail.patientName}</span>
                  <span className="text-slate-500">{viewLogDetail.patientAge} yrs, {viewLogDetail.patientGender}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">ID: {viewLogDetail.patientId} &bull; {viewLogDetail.patientPhone}</div>
              </div>

              <div>
                <span className="font-bold text-slate-800 block">Clinical Diagnosis:</span>
                <p className="text-slate-700 bg-amber-50/60 p-2.5 rounded-lg border border-amber-200 font-semibold mt-1">
                  {viewLogDetail.diagnosis}
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-800 block">Chief Complaints:</span>
                <p className="text-slate-600 mt-0.5">{viewLogDetail.chiefComplaints}</p>
              </div>

              {viewLogDetail.prescriptions && viewLogDetail.prescriptions.length > 0 && (
                <div>
                  <span className="font-bold text-slate-800 block mb-1">Prescribed Medications:</span>
                  <div className="space-y-1.5">
                    {viewLogDetail.prescriptions.map((rx, i) => (
                      <div key={i} className="p-2 bg-stone-50 rounded-lg border border-stone-200 flex justify-between">
                        <span className="font-semibold text-slate-900">{rx.medicineName}</span>
                        <span className="text-slate-600">{rx.dosage} &bull; {rx.duration} ({rx.instructions})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {viewLogDetail.labTests && viewLogDetail.labTests.length > 0 && (
                <div>
                  <span className="font-bold text-slate-800 block mb-1">Lab Tests Ordered:</span>
                  <p className="text-slate-600">{viewLogDetail.labTests.join(", ")}</p>
                </div>
              )}

              <div>
                <span className="font-bold text-slate-800 block">Clinical Advice:</span>
                <p className="text-slate-600 mt-0.5">{viewLogDetail.advice}</p>
              </div>

              <div>
                <span className="font-bold text-slate-800 block">Follow-up:</span>
                <p className="text-slate-600 mt-0.5">{viewLogDetail.followUpDate}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
              <button 
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-slate-700 font-semibold text-xs hover:bg-stone-50 cursor-pointer"
              >
                <Printer size={13} /> Print Rx
              </button>
              <button 
                onClick={() => setViewLogDetail(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <MediVerseFooter />

      {/* TOAST NOTIFICATION */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
