import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard, User, FileText, Bell, Settings, Search, ChevronDown,
  ChevronRight, ChevronLeft, Menu, X, Plus, Download, Heart, Activity, Droplet,
  TrendingUp, TrendingDown, CheckCircle2, AlertCircle, AlertTriangle, MapPin, Mail,
  Phone, Shield, ShieldCheck, Sparkles, Stethoscope, Edit, Eye, EyeOff, MoreVertical, Filter,
  ArrowRight, ClipboardList, CreditCard, LogOut, Home, Check, Info, Building2,
  Syringe, CalendarDays, Pill, Clock, FileBarChart, Trash2, Send, MessageSquare, Map, Boxes,
  Truck, Ambulance, Zap, BadgeCheck, QrCode, Copy, Lock, RefreshCw
} from "lucide-react";
import QRCode from "qrcode";
import { io } from "socket.io-client";
import {
  BarChart, Bar, ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip
} from "recharts";
import { BACKEND_URL } from "./apiConfig";

/* ------------------------------------------------------------------ */
/* DESIGN TOKENS                                                       */
/* ------------------------------------------------------------------ */
const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-display { font-family: 'Outfit', ui-sans-serif, system-ui, sans-serif; }
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 240; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 240; animation: mv-pulse-line 2.6s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
.mv-select {
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1rem;
  padding-right: 2.25rem !important;
}
.mv-select:hover {
  border-color: #f59e0b;
  background-color: #f8fafc;
}
.mv-select:focus {
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px #fef3c7;
}
/* Mobile safe-area support for iPhone notch & home indicator */
.mv-root {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}
/* Smooth scrolling everywhere */
* { -webkit-tap-highlight-color: transparent; }
html { scroll-behavior: smooth; }
/* Prevent iOS text size inflation */
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
/* Better touch targets on mobile */
@media (max-width: 640px) {
  button, a, [role="button"] { min-height: 36px; }
  input, select, textarea { font-size: 16px !important; }
}
/* Sidebar matching bg */
.mv-sidebar-matching { background: #ffffff; border-right: 1px solid #e2e8f0; }
/* Orb decorations hide on mobile to save paint */
@media (max-width: 640px) {
  .mv-orb-hide { display: none; }
}
`;


/* ------------------------------------------------------------------ */
/* EMPTY INITIAL STATE — populated from auth session on login          */
/* ------------------------------------------------------------------ */
const EMPTY_PATIENT = {
  name: "",
  id: "",
  dob: "",
  age: "",
  gender: "",
  bloodGroup: "",
  height: "",
  weight: "",
  phone: "",
  email: "",
  address: "",
  password: "",
};




function getHaversineDistance(c1, c2) {
  if (!c1 || !c2) return 0;
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLng = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // distance in km
}

const PATIENT_COORDS = { lat: 19.0760, lng: 72.8777 }; // Mock patient location

const INITIAL_FACILITIES = [
  {
    id: "fac-apollo",
    name: "Apollo Hospital Bandra",
    type: "Private Hospital",
    address: "Hill Road, Bandra West, Mumbai, Maharashtra 400050",
    phone: "+91 22 2642 1111",
    coords: { lat: 19.0544, lng: 72.8402 },
    beds: { icu: 14, ventilator: 6, general: 45 },
    doctors: [
      {
        id: "doc-1",
        name: "Dr. Rohan Mehta",
        specialty: "Cardiology",
        experience: "12 yrs",
        rating: 4.9,
        reviews: 124,
        fee: "₹800",
        phone: "+91 98200 12345",
        availableSlots: ["09:00 AM", "10:30 AM", "02:00 PM", "04:30 PM"]
      },
      {
        id: "doc-2",
        name: "Dr. Kavita Iyer",
        specialty: "Dermatology",
        experience: "9 yrs",
        rating: 4.8,
        reviews: 98,
        fee: "₹650",
        phone: "+91 98200 23456",
        availableSlots: ["10:00 AM", "11:30 AM", "03:00 PM", "05:00 PM"]
      }
    ]
  },
  {
    id: "fac-lilavati",
    name: "Lilavati Hospital & Research Centre",
    type: "Private Hospital",
    address: "A-791, Bandra Reclamation, Bandra West, Mumbai 400050",
    phone: "+91 22 2675 1000",
    coords: { lat: 19.0515, lng: 72.8290 },
    beds: { icu: 20, ventilator: 10, general: 60 },
    doctors: [
      {
        id: "doc-3",
        name: "Dr. Aditya Rao",
        specialty: "Neurology",
        experience: "15 yrs",
        rating: 4.9,
        reviews: 160,
        fee: "₹1000",
        phone: "+91 98200 34567",
        availableSlots: ["09:30 AM", "11:00 AM", "02:30 PM", "04:00 PM"]
      }
    ]
  },
  {
    id: "fac-kem",
    name: "KEM Government Hospital",
    type: "Govt. Hospital",
    address: "Acharya Donde Marg, Parel, Mumbai 400012",
    phone: "+91 22 2410 7000",
    coords: { lat: 19.0025, lng: 72.8423 },
    beds: { icu: 35, ventilator: 18, general: 150 },
    doctors: [
      {
        id: "doc-4",
        name: "Dr. Rajesh Sharma",
        specialty: "General Medicine",
        experience: "14 yrs",
        rating: 4.7,
        reviews: 210,
        fee: "₹200",
        phone: "+91 98200 45678",
        availableSlots: ["08:30 AM", "10:00 AM", "01:00 PM", "03:30 PM"]
      }
    ]
  },
  {
    id: "fac-bandra-clinic",
    name: "Bandra Wellness Clinic",
    type: "Clinic",
    address: "Pali Hill, Bandra West, Mumbai 400050",
    phone: "+91 22 2600 4455",
    coords: { lat: 19.0620, lng: 72.8315 },
    beds: null,
    doctors: [
      {
        id: "doc-5",
        name: "Dr. Sneha Patil",
        specialty: "Pediatrics",
        experience: "10 yrs",
        rating: 4.9,
        reviews: 88,
        fee: "₹500",
        phone: "+91 98200 56789",
        workingHours: "09:00 AM – 05:00 PM",
        lunchTime: "01:00 PM – 02:00 PM",
        availableSlots: [
          "09:00 AM - 10:00 AM",
          "10:00 AM - 11:00 AM",
          "11:00 AM - 12:00 PM",
          "12:00 PM - 01:00 PM",
          "02:00 PM - 03:00 PM",
          "03:00 PM - 04:00 PM",
          "04:00 PM - 05:00 PM"
        ]
      }
    ]
  },
  {
    id: "fac-apollo-pharmacy",
    name: "Apollo Pharmacy & Medical Store",
    type: "Medical Center",
    address: "Linking Road, Bandra West, Mumbai 400050",
    phone: "+91 22 2640 9988",
    coords: { lat: 19.0601, lng: 72.8360 },
    beds: { icu: 0, ventilator: 0, general: 0 },
    doctors: []
  }
];

export const DEFAULT_PHARMACY_INVENTORY = [
  { id: "med-1", name: "Dolo 650", price: 32, originalPrice: 40, discount: 20, qty: 150, category: "Fever & Pain Relief" },
  { id: "med-2", name: "Paracetamol 500mg", price: 20, originalPrice: 25, discount: 20, qty: 220, category: "Analgesic & Antipyretic" },
  { id: "med-3", name: "Amoxicillin 500mg", price: 75, originalPrice: 95, discount: 21, qty: 95, category: "Antibiotic" },
  { id: "med-4", name: "Azithromycin 500mg", price: 115, originalPrice: 145, discount: 21, qty: 70, category: "Antibiotic" },
  { id: "med-5", name: "Cetirizine 10mg", price: 18, originalPrice: 25, discount: 28, qty: 140, category: "Antihistamine & Allergy" },
  { id: "med-6", name: "Pantoprazole 40mg", price: 65, originalPrice: 85, discount: 24, qty: 160, category: "Antacid & Acid Reflux" },
  { id: "med-7", name: "Benadryl Cough Syrup", price: 95, originalPrice: 110, discount: 14, qty: 60, category: "Cough & Cold" },
  { id: "med-8", name: "Metformin 500mg", price: 42, originalPrice: 55, discount: 24, qty: 180, category: "Diabetes Care" },
  { id: "med-9", name: "Limcee Vitamin C 500mg", price: 28, originalPrice: 35, discount: 20, qty: 250, category: "Vitamins & Immunity" },
  { id: "med-10", name: "ORS Electrolyte Powder", price: 22, originalPrice: 25, discount: 12, qty: 130, category: "Hydration & Electrolytes" },
  { id: "med-11", name: "Ibuprofen 400mg", price: 30, originalPrice: 38, discount: 21, qty: 100, category: "Pain & Inflammation" },
  { id: "med-12", name: "Omeprazole 20mg", price: 48, originalPrice: 60, discount: 20, qty: 110, category: "Antacid & Gastric" },
  { id: "med-13", name: "Combiflam", price: 45, originalPrice: 55, discount: 18, qty: 130, category: "Pain & Fever" },
  { id: "med-14", name: "Crocin Advance", price: 25, originalPrice: 30, discount: 17, qty: 175, category: "Fever Relief" },
  { id: "med-15", name: "Allegra 120mg", price: 160, originalPrice: 190, discount: 16, qty: 80, category: "Allergy Relief" },
  { id: "med-16", name: "Digene Gel Mint 200ml", price: 130, originalPrice: 155, discount: 16, qty: 85, category: "Antacid Liquid" },
  { id: "med-17", name: "Betadine Antiseptic Ointment", price: 85, originalPrice: 105, discount: 19, qty: 95, category: "First Aid & Wound Care" },
  { id: "med-18", name: "Volini Pain Relief Gel", price: 110, originalPrice: 135, discount: 19, qty: 80, category: "Muscle Pain Relief" }
];

const DEFAULT_TRANSACTIONS = [
  {
    id: "TXN-84920",
    date: new Date(Date.now() - 2 * 86400000).toISOString(),
    amount: 800,
    recipient: "Apollo Hospital Bandra",
    type: "Hospital Consultation",
    status: "Success"
  },
  {
    id: "TXN-73812",
    date: new Date(Date.now() - 5 * 86400000).toISOString(),
    amount: 450,
    recipient: "Apollo Pharmacy & Medical Store",
    type: "Medicine Delivery",
    status: "Success"
  },
  {
    id: "TXN-61943",
    date: new Date(Date.now() - 12 * 86400000).toISOString(),
    amount: 600,
    recipient: "Lilavati Hospital & Research Centre",
    type: "Hospital Consultation",
    status: "Success"
  }
];

export const DEFAULT_MEDICAL_REPORTS = [
  { id: "rep-1", name: "Complete Blood Count (CBC)", lab: "Metropolis Healthcare Bandra", date: "18 Sep 2026", status: "Normal" },
  { id: "rep-2", name: "Comprehensive Lipid Profile", lab: "SRL Diagnostics Mumbai", date: "05 Aug 2026", status: "Review" },
  { id: "rep-3", name: "Thyroid Stimulating Hormone (TSH)", lab: "Apollo Diagnostics Centre", date: "12 Jun 2026", status: "Normal" },
  { id: "rep-4", name: "HbA1c Glycated Hemoglobin", lab: "Metropolis Healthcare Bandra", date: "20 May 2026", status: "Normal" },
  { id: "rep-5", name: "Chest X-Ray PA View", lab: "Lilavati Imaging & Radiology", date: "14 Jan 2026", status: "Normal" },
];

export const DEFAULT_EHR_DOCS = [
  { id: "ehr-1", name: "Discharge Summary — Acute Bronchitis", category: "Hospital Records", doctor: "Dr. Rohan Mehta", date: "14 Jul 2026", facility: "Apollo Hospital Bandra" },
  { id: "ehr-2", name: "Cardiology Consultation Note & ECG", category: "Consultations", doctor: "Dr. Rohan Mehta", date: "02 Jul 2026", facility: "Apollo Hospital Bandra" },
  { id: "ehr-3", name: "Annual Health Checkup Summary", category: "Preventive Care", doctor: "Dr. Sneha Patil", date: "15 Jan 2026", facility: "Bandra Wellness Clinic" },
];

export const DEFAULT_MEDICAL_HISTORY = [
  { id: "mh-1", condition: "Seasonal Allergic Rhinitis", diagnosed: "Mar 2023", doctor: "Dr. Kavita Iyer", status: "Active" },
  { id: "mh-2", condition: "Mild Vitamin D Deficiency", diagnosed: "Jan 2025", doctor: "Dr. Rajesh Sharma", status: "Resolved" },
  { id: "mh-3", condition: "Gastritis / Acid Reflux", diagnosed: "Aug 2025", doctor: "Dr. Rohan Mehta", status: "Controlled" },
];

export const DEFAULT_REMINDERS = [
  { id: "rem-1", medicine: "Dolo 650", dosage: "1 tablet after meals", frequency: "Twice daily (Morning & Night)", time: "09:00 AM, 09:00 PM", status: "Active" },
  { id: "rem-2", medicine: "Cetirizine 10mg", dosage: "1 tablet before sleep", frequency: "Once daily (Bedtime)", time: "10:00 PM", status: "Active" },
];

export const DEFAULT_VACCINATIONS = [
  { id: "vac-1", vaccine: "COVID-19 Booster (Covishield)", date: "15 Dec 2023", center: "KEM Government Hospital", batch: "COV-9921", status: "Completed" },
  { id: "vac-2", vaccine: "Influenza / Flu Quadrivalent", date: "10 Oct 2025", center: "Apollo Hospital Bandra", batch: "FLU-4412", status: "Completed" },
  { id: "vac-3", vaccine: "Hepatitis B Booster Dose", date: "04 May 2024", center: "Bandra Wellness Clinic", batch: "HEP-1102", status: "Completed" },
];

export const DEFAULT_ALLERGIES = [
  { id: 1, name: "Penicillin", severity: "High", reaction: "Skin rash, hives, mild respiratory wheezing" },
  { id: 2, name: "Dust Mites & Pollen", severity: "Moderate", reaction: "Sneezing, runny nose, eye irritation" },
];

export const COMMON_MEDS_INFO = {
  "dolo 650": {
    brandName: "Dolo 650",
    genericName: "Paracetamol (Acetaminophen) 650mg",
    manufacturer: "Micro Labs Ltd",
    purpose: "Antipyretic & Analgesic — Fast relief from high fever, headaches, body aches, and post-viral muscular pains.",
    dosage: "Adults: 1 tablet orally every 6 to 8 hours as needed after meals. Maximum dose is 4,000 mg (approx 6 tablets) per 24 hours. Do not take with other paracetamol products.",
    warnings: "Avoid alcohol consumption. Overdose can cause severe liver toxicity. Consult doctor if fever persists for more than 3 days.",
    activeIngredients: "Paracetamol IP 650mg"
  },
  "paracetamol": {
    brandName: "Paracetamol 500mg",
    genericName: "Paracetamol / Acetaminophen 500mg",
    manufacturer: "Generic Pharmacopeia",
    purpose: "Analgesic & Antipyretic for mild-to-moderate fever, headache, toothache, and musculoskeletal discomfort.",
    dosage: "Adults: 500mg to 1000mg every 4 to 6 hours as needed. Do not exceed 4g in 24 hours.",
    warnings: "Use with caution in patients with hepatic impairment. Avoid concurrent use of other acetaminophen-containing medicines.",
    activeIngredients: "Paracetamol 500mg"
  },
  "combiflam": {
    brandName: "Combiflam",
    genericName: "Ibuprofen (400mg) + Paracetamol (325mg)",
    manufacturer: "Sanofi India Ltd",
    purpose: "Dual action NSAID + Analgesic for severe inflammation, muscular cramps, dental pain, and arthritis flare-ups.",
    dosage: "1 tablet 2 to 3 times daily strictly after meals to prevent gastric mucosal irritation.",
    warnings: "Contraindicated in active peptic ulcer disease and severe renal impairment. Avoid in late pregnancy.",
    activeIngredients: "Ibuprofen IP 400mg, Paracetamol IP 325mg"
  },
  "amoxicillin": {
    brandName: "Amoxicillin 500mg",
    genericName: "Amoxicillin Trihydrate 500mg",
    manufacturer: "Broad Spectrum Therapeutics",
    purpose: "Beta-lactam antibiotic treating bacterial infections of the respiratory tract, ENT, skin, and urinary tract.",
    dosage: "Adults: 500mg every 8 hours or 875mg every 12 hours for 5 to 7 days. Complete the full course.",
    warnings: "Check for penicillin allergy. May cause mild diarrhea or nausea. Complete prescribed course even if symptoms resolve early.",
    activeIngredients: "Amoxicillin Trihydrate IP eq. to Anhydrous Amoxicillin 500mg"
  },
  "cetirizine": {
    brandName: "Cetirizine 10mg",
    genericName: "Cetirizine Hydrochloride 10mg",
    manufacturer: "Allergy Care Formulations",
    purpose: "Second-generation antihistamine relieving allergic rhinitis, sneezing, watery eyes, hives, and pruritus.",
    dosage: "Adults & children 12+: 1 tablet (10mg) once daily in the evening with water.",
    warnings: "May cause mild drowsiness in sensitive individuals. Exercise caution when operating machinery or driving.",
    activeIngredients: "Cetirizine Dihydrochloride IP 10mg"
  },
  "pantoprazole": {
    brandName: "Pantoprazole 40mg",
    genericName: "Pantoprazole Sodium Gastro-resistant 40mg",
    manufacturer: "Gastro Health Care",
    purpose: "Proton Pump Inhibitor (PPI) reducing stomach acid for GERD, gastric ulcers, and reflux esophagitis.",
    dosage: "1 tablet daily in the morning on an empty stomach 30-60 minutes before breakfast.",
    warnings: "Swallow whole; do not chew or crush. Long-term use should be medically supervised.",
    activeIngredients: "Pantoprazole Sodium IP eq. to Pantoprazole 40mg"
  },
  "azithromycin": {
    brandName: "Azithromycin 500mg",
    genericName: "Azithromycin Dihydrate 500mg",
    manufacturer: "Macrolide Pharma",
    purpose: "Macrolide antibiotic indicated for throat infections, sinusitis, bronchitis, and pneumonia.",
    dosage: "Adults: 500mg once daily 1 hour before or 2 hours after food for 3 consecutive days.",
    warnings: "Consult physician if experiencing irregular heartbeat. Complete the full 3-day course.",
    activeIngredients: "Azithromycin Dihydrate IP 500mg"
  },
  "metformin": {
    brandName: "Metformin 500mg",
    genericName: "Metformin Hydrochloride Extended Release 500mg",
    manufacturer: "Endocrine Therapeutics",
    purpose: "Biguanide antihyperglycemic for Type 2 Diabetes Mellitus to improve insulin sensitivity and glycemic control.",
    dosage: "Initial: 500mg once or twice daily with meals to reduce gastrointestinal upset.",
    warnings: "Monitor renal function regularly. Discontinue temporarily prior to iodinated radiocontrast procedures.",
    activeIngredients: "Metformin HCl IP 500mg"
  }
};

/* ------------------------------------------------------------------ */
/* NAVIGATION (RESTRUCTURED)                                          */
/* ------------------------------------------------------------------ */
const NAV = [
  { group: "Overview", items: [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "insurance", label: "Insurance Card", icon: CreditCard },
    { id: "billing", label: "Billing & Transactions", icon: FileBarChart }
  ] },
  {
    group: "Health records",
    items: [
      { id: "history", label: "Medical History", icon: ClipboardList },
      { id: "ehr", label: "Health Records (EHR)", icon: FileText },
      { id: "vaccination", label: "Vaccination", icon: Syringe },
      { id: "allergies", label: "Allergies", icon: AlertTriangle },
      { id: "reports", label: "Medical Reports", icon: FileBarChart },
    ],
  },
  {
    group: "Care",
    items: [
      { id: "appointments", label: "Appointments & Pharmacy", icon: CalendarDays },
      { id: "reminders", label: "Medicine Reminder", icon: Pill },
      { id: "meds_ai", label: "Medicine Info AI", icon: Sparkles },
    ],
  },
  {
    group: "Account",
    items: [
      { id: "notifications", label: "Notifications", icon: Bell },
      { id: "profile", label: "Profile", icon: User },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];

const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

/* ------------------------------------------------------------------ */
/* UI COMPONENTS & HELPER FUNCTIONS                                    */
/* ------------------------------------------------------------------ */
// --- TOAST SYSTEM ---
export function showToast(message, type = 'success') {
  const event = new CustomEvent('show-toast', { detail: { message, type } });
  window.dispatchEvent(event);
}

function ToastContainer() {
  const [toast, setToast] = React.useState(null);
  React.useEffect(() => {
    const handler = (e) => {
      setToast(e.detail);
      setTimeout(() => setToast(null), 3000);
    };
    window.addEventListener('show-toast', handler);
    return () => window.removeEventListener('show-toast', handler);
  }, []);
  
  if (!toast) return null;
  return (
    <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-xl shadow-xl text-white font-medium text-sm flex items-center gap-2 z-[9999] animate-fade-up ${toast.type === 'error' ? 'bg-red-500' : 'bg-slate-800'}`}>
      {toast.message}
    </div>
  );
}
// --- END TOAST SYSTEM ---

function Badge({ children, tone = "amber" }) {
  const tones = {
    blue: "bg-amber-50 text-amber-700 border-amber-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
    slate: "bg-slate-100 text-slate-600 border-slate-200",
    cyan: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${tones[tone] || tones.amber}`}>
      {children}
    </span>
  );
}

function statusTone(status) {
  const map = {
    Confirmed: "emerald", Pending: "amber", Completed: "slate", Active: "emerald",
    "Up to date": "emerald", "Due soon": "amber", Managed: "amber", Resolved: "slate",
    Reviewed: "emerald", Severe: "red", Moderate: "amber", Mild: "amber", Paid: "emerald",
    Success: "emerald"
  };
  return map[status] || "amber";
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 ${className}`}>
      {children}
    </div>
  );
}

function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="h-10 w-10 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0 shadow-2xs">
                <Icon size={18} />
              </div>
            )}
            <div>
              <h3 className="font-black text-slate-900 text-base">{title}</h3>
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}

function StatCard({ icon: Icon, label, value, sub, trend, tone = "amber" }) {
  const tones = {
    blue: "from-amber-500 to-orange-500",
    cyan: "from-amber-500 to-orange-500",
    emerald: "from-emerald-500 to-emerald-600",
    amber: "from-amber-500 to-orange-500",
  };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone] || tones.amber} opacity-10`} />
      <div className="flex items-center justify-between">
        <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone] || tones.amber} text-white flex items-center justify-center shadow-sm`}>
          <Icon size={18} />
        </div>
        {trend && (
          <span className={`text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : "text-red-500"}`}>
            {trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%
          </span>
        )}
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
      <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
        <Icon size={20} />
      </div>
      <p className="text-sm font-semibold text-slate-600">{title}</p>
      {detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}
    </div>
  );
}

function Table({ columns, rows, renderRow }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" detail="Records will appear here once available." />;
  return (
    <div className="overflow-x-auto mv-scroll -mx-1">
      <table className="w-full text-sm min-w-[560px]">
        <thead>
          <tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">
            {columns.map((c) => (
              <th key={c} className="py-2 px-3 font-semibold">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{rows.map((row, i) => renderRow(row, i))}</tbody>
      </table>
    </div>
  );
}

function PrimaryButton({ children, icon: Icon, onClick, className = "", type = "button", disabled = false, id }) {
  return (
    <button
      id={id}
      disabled={disabled}
      type={type}
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-sm font-semibold shadow-sm shadow-amber-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {Icon && <Icon size={16} />} {children}
    </button>
  );
}

function GhostButton({ children, icon: Icon, onClick, className = "", type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all cursor-pointer ${className}`}
    >
      {Icon && <Icon size={15} />} {children}
    </button>
  );
}

function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/60 mb-8 mv-fade-up">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{title}</h1>
      </div>
      {action}
    </div>
  );
}

function PasswordInput({ value, onChange, placeholder, required = false, label }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>}
      <div className="relative flex items-center bg-white rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-amber-200 focus-within:border-amber-400 transition-all">
        <input
          required={required}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          className="w-full text-sm px-3 py-2 bg-transparent outline-none pr-10 text-slate-700"
          value={value}
          onChange={onChange}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

// Google Maps Query Link Generator
function getGoogleMapsLink(name, address) {
  let query = name;
  if (address) {
    const addressParts = address.split(",").map(p => p.trim());
    const nameLower = name.toLowerCase();
    const uniqueParts = addressParts.filter(part => part && !nameLower.includes(part.toLowerCase()));
    if (uniqueParts.length > 0) {
      query = `${name}, ${uniqueParts.join(", ")}`;
    }
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

// PDF Document Generation/Download Simulator
function simulatePDFDownload(reportName) {
  const dummyPDF = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << >> >>\nendobj\n4 0 obj\n<< /Length 75 >>\nstream\nBT /F1 20 Tf 50 700 Td (MediVerse Diagnostics Laboratory Record) Tj ET\nBT /F1 12 Tf 50 670 Td (Patient: Ananya Sharma   ID: MV-PT-208471) Tj ET\nBT /F1 14 Tf 50 630 Td (Diagnostic Report: ${reportName}) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000010 00000 n\n0000000059 00000 n\n0000000118 00000 n\n0000000222 00000 n\ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n346\n%%EOF`;
  const blob = new Blob([dummyPDF], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const tempLink = document.createElement("a");
  tempLink.href = url;
  tempLink.download = `${reportName.replace(/\s+/g, "_")}_Record.pdf`;
  document.body.appendChild(tempLink);
  tempLink.click();
  document.body.removeChild(tempLink);
  URL.revokeObjectURL(url);
}

// Transaction Receipt PDF Generator
function downloadTransactionReceipt(txn) {
  const dummyPDF = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << >> >>\nendobj\n4 0 obj\n<< /Length 120 >>\nstream\nBT /F1 20 Tf 50 700 Td (MediVerse Transaction Receipt) Tj ET\nBT /F1 10 Tf 50 670 Td (Txn ID: ${txn.id}  Date: ${txn.date}) Tj ET\nBT /F1 12 Tf 50 640 Td (Paid To: ${txn.recipient}) Tj ET\nBT /F1 12 Tf 50 610 Td (Payment Category: ${txn.type}) Tj ET\nBT /F1 14 Tf 50 575 Td (TOTAL SUM PAID: INR ${txn.amount}.00) Tj ET\nBT /F1 10 Tf 50 540 Td (Status: Success / Securely Settled) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000010 00000 n\n0000000059 00000 n\n0000000118 00000 n\n0000000222 00000 n\ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n391\n%%EOF`;
  const blob = new Blob([dummyPDF], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const tempLink = document.createElement("a");
  tempLink.href = url;
  tempLink.download = `Receipt_${txn.id}.pdf`;
  document.body.appendChild(tempLink);
  tempLink.click();
  document.body.removeChild(tempLink);
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/* PAGES                                                                */
/* ------------------------------------------------------------------ */
function DashboardPage({
  patient, upcomingAppointments, reminders, go, onStartBooking, onOpenChat,
  liveQueueTicket: propLiveQueueTicket, onViewQueue, onCancelQueueTicket, onOpenQrJoin, nowServingNumber
}) {
  const takenCount = reminders.filter(r => r.taken).length;
  const totalCount = reminders.length;
  const adherencePercent = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 100;
  const nextApp = upcomingAppointments.length > 0 ? upcomingAppointments[0] : null;

  const liveQueueTicket = useMemo(() => {
    if (propLiveQueueTicket) return propLiveQueueTicket;
    try {
      const q = localStorage.getItem("mediverse_live_queue");
      if (q) {
        const parsed = JSON.parse(q);
        if (parsed.status !== "CANCELLED" && parsed.status !== "Cancelled" && parsed.status !== "COMPLETED") return parsed;
      }
    } catch(e) {}
    return null;
  }, [propLiveQueueTicket]);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Hero Welcome Command Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white p-7 sm:p-9 shadow-lg shadow-amber-500/15">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-white/20 via-amber-200/10 to-transparent rounded-full blur-[90px] pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-orange-400/20 rounded-full blur-[80px] pointer-events-none translate-y-1/3" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold backdrop-blur-sm">
                <Heart size={12} className="text-rose-200 fill-rose-200" /> Blood Group: {patient.bloodGroup || "O+"}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold backdrop-blur-sm">
                Age: {patient.age ? `${patient.age} yrs` : "—"}{patient.gender ? ` (${patient.gender})` : ""}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Welcome back, {patient.name ? patient.name.split(" ")[0] : "Patient"} 👋
            </h1>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            <button
              onClick={onStartBooking}
              className="px-5 py-3 rounded-2xl bg-white text-amber-700 hover:bg-amber-50 text-xs sm:text-sm font-extrabold shadow-md active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <CalendarDays size={16} /> Book / Order Care
            </button>
            <button
              onClick={() => go("meds_ai")}
              className="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold active:scale-95 transition-all flex items-center gap-2 cursor-pointer backdrop-blur-sm"
            >
              <Sparkles size={15} className="text-amber-200" /> Medicine AI
            </button>
          </div>
        </div>
      </div>

      {/* Live Active Queue Card */}
      {liveQueueTicket && (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-amber-500/5 border-2 border-amber-300 shadow-md animate-fade-up space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-200/70">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-xs font-bold text-slate-700">
                Doctor: <strong className="text-slate-950 font-black">{liveQueueTicket.doctorName || "OPD Specialist"}</strong>
              </span>
            </div>
            {liveQueueTicket.timeStatus && (
              <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-md">
                {liveQueueTicket.timeStatus}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3.5 bg-white/95 rounded-2xl border border-amber-200/80 shadow-2xs">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your Queue #</p>
              <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-0.5">{liveQueueTicket.queueNumber || "Q-1"}</p>
            </div>
            <div className="p-3.5 bg-white/95 rounded-2xl border border-amber-200/80 shadow-2xs">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Now Serving</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-0.5">{liveQueueTicket.nowServing || nowServingNumber || "Q-1"}</p>
            </div>
            <div className="p-3.5 bg-white/95 rounded-2xl border border-amber-200/80 shadow-2xs">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">People Ahead</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-800 mt-0.5">{liveQueueTicket.patientsAhead ?? 0}</p>
            </div>
            <div className="p-3.5 bg-white/95 rounded-2xl border border-amber-200/80 shadow-2xs">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estimated Wait</p>
              <p className="text-lg sm:text-xl font-black text-amber-700 mt-1">{liveQueueTicket.estimatedWait || "~15 mins"}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-500">Appointment:</span>{" "}
              <strong className="text-slate-900">{liveQueueTicket.time || liveQueueTicket.appointmentSlot || "Immediate / Walk-in QR Entry"}</strong>
              {liveQueueTicket.timeStatus && (
                <span className="ml-2 text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                  {liveQueueTicket.timeStatus}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onViewQueue ? onViewQueue(liveQueueTicket) : go("appointments")}
                className="flex-1 sm:flex-none px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all"
              >
                <Eye size={14} /> View Queue
              </button>
              <button
                type="button"
                onClick={() => onCancelQueueTicket ? onCancelQueueTicket(liveQueueTicket) : null}
                className="flex-1 sm:flex-none px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 transition-all"
              >
                <X size={14} /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3 Bento Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Upcoming Consultations */}
        <div 
          onClick={() => go("appointments")}
          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-amber-300 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CalendarDays size={20} />
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 uppercase tracking-wider">
              Appointments
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 tracking-tight">{upcomingAppointments.length}</p>
            <p className="text-xs font-bold text-slate-500 mt-1">Upcoming Consultations</p>
            <p className="text-[11px] font-medium text-slate-400 mt-1.5 truncate">
              {nextApp ? `Next: ${nextApp.doctor} (${nextApp.date})` : "No visits scheduled"}
            </p>
          </div>
        </div>

        {/* Card 2: Medicines Adherence */}
        <div 
          onClick={() => go("reminders")}
          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Pill size={20} />
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 uppercase tracking-wider">
              {adherencePercent}% Taken
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 tracking-tight">{takenCount} <span className="text-lg text-slate-400 font-semibold">/ {totalCount}</span></p>
            <p className="text-xs font-bold text-slate-500 mt-1">Daily Medicine Schedule</p>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${adherencePercent}%` }} 
              />
            </div>
          </div>
        </div>

        {/* Card 3: Health Records Vault */}
        <div 
          onClick={() => go("reports")}
          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-amber-300 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileBarChart size={20} />
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 uppercase tracking-wider">
              Encrypted Vault
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 tracking-tight">Verified</p>
            <p className="text-xs font-bold text-slate-500 mt-1">PDF Reports & Lab EHR</p>
            <p className="text-[11px] font-medium text-slate-400 mt-1.5 truncate">
              Ready for 1-Click Download
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Split: Upcoming Visits & Medicine Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column (8 cols): Upcoming Appointments */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <CalendarDays size={18} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Upcoming Appointments</h3>
              </div>
            </div>
            <button 
              onClick={() => go("appointments")} 
              className="text-xs font-bold text-amber-600 hover:text-amber-800 flex items-center gap-1 cursor-pointer transition-colors"
            >
              View All Appointments <ArrowRight size={14} />
            </button>
          </div>

          <div className="space-y-3.5">
            {upcomingAppointments.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white border border-slate-200/90 text-center space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <CalendarDays size={24} />
                </div>
                <p className="text-sm font-bold text-slate-700">No appointments scheduled</p>
                <button 
                  onClick={onStartBooking} 
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-xs font-bold hover:from-amber-600 hover:to-orange-600 cursor-pointer shadow-sm shadow-amber-500/20"
                >
                  Schedule Appointment
                </button>
              </div>
            ) : (
              upcomingAppointments.slice(0, 3).map((a) => (
                <div 
                  key={a.id} 
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-amber-200 hover:shadow-md transition-all space-y-4 shadow-2xs"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center font-black text-sm shadow-sm">
                        {a.doctor.split(" ").slice(-1)[0][0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-extrabold text-slate-900">{a.doctor}</h4>
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            {a.specialty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {a.facility} • <span className="font-semibold text-slate-700">{a.mode}</span>
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right bg-slate-50 sm:bg-transparent p-2 sm:p-0 rounded-xl w-full sm:w-auto">
                      <p className="text-xs font-extrabold text-slate-800">{a.date}</p>
                      <p className="text-xs font-bold text-amber-600">{a.time}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs">
                      <a 
                        href={`tel:${a.phone}`} 
                        className="flex items-center gap-1.5 font-bold text-slate-600 hover:text-amber-600 transition-colors"
                      >
                        <Phone size={13} className="text-amber-500" /> {a.phone}
                      </a>
                      <a 
                        href={getGoogleMapsLink(a.facility, "")} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="flex items-center gap-1 font-bold text-amber-600 hover:underline"
                      >
                        <Map size={13} className="text-amber-500" /> Directions on Maps
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        type="button" 
                        onClick={() => onOpenChat(a.doctor)} 
                        className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 text-xs font-extrabold text-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <MessageSquare size={13} className="text-amber-600" /> Chat Doctor
                      </button>
                      <button 
                        type="button" 
                        onClick={() => {
                          showToast(`Alert dispatched to ${a.doctor}: "Patient is running 15 min late."`);
                        }} 
                        className="px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50/50 hover:bg-amber-100/60 text-xs font-extrabold text-amber-700 flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Clock size={13} className="text-amber-600" /> Running 15m Late
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>


        </div>

        {/* Right Column (4 cols): Medicine Reminders & Quick Care */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Pill size={18} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Today's Medicines</h3>
              </div>
            </div>
            <button 
              onClick={() => go("reminders")} 
              className="text-xs font-bold text-amber-600 hover:text-amber-800 cursor-pointer transition-colors"
            >
              Manage →
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3.5">
            {reminders.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No medicine reminders configured.</p>
            ) : (
              reminders.map((r) => (
                <div 
                  key={r.id} 
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 hover:bg-slate-100/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-black ${
                      r.taken ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}>
                      {r.taken ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900 leading-tight">{r.name}</p>
                      <p className="text-[10px] font-medium text-slate-500 mt-0.5">{r.dosage} • {r.time}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                    r.taken ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                  }`}>
                    {r.taken ? "Completed" : "Scheduled"}
                  </span>
                </div>
              ))
            )}

            <button 
              onClick={onStartBooking}
              className="w-full mt-2 py-2.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 text-xs font-extrabold text-slate-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Pill size={13} className="text-emerald-600" /> Order Pharmacy Refill
            </button>
          </div>


        </div>

      </div>
    </div>
  );
}

function ProfilePage({ patient, onOpenEditModal }) {
  const formatDob = () => {
    if (patient.dob && patient.age) return `${patient.dob} (${patient.age} yrs)`;
    if (patient.dob) return patient.dob;
    if (patient.age) return `${patient.age} yrs`;
    return "Not set";
  };

  const formatHeightWeight = () => {
    if (patient.height && patient.weight) return `${patient.height} / ${patient.weight}`;
    if (patient.height) return `${patient.height}`;
    if (patient.weight) return `${patient.weight}`;
    return "Not set (Click Edit profile to add)";
  };

  const rows = [
    { label: "Full name", value: patient.name || "—", icon: User },
    { label: "Patient ID", value: patient.id || "—", icon: ClipboardList },
    { label: "Date of birth", value: formatDob(), icon: CalendarDays },
    { label: "Gender", value: patient.gender || "Not set", icon: User },
    { label: "Blood group", value: patient.bloodGroup || "Not set", icon: Droplet },
    { label: "Height / Weight", value: formatHeightWeight(), icon: Activity },
    { label: "Phone", value: patient.phone || "—", icon: Phone },
    { label: "Email", value: patient.email || "—", icon: Mail },
    { label: "Address", value: patient.address || "—", icon: MapPin },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Profile" subtitle="Your personal and contact information" action={<GhostButton icon={Edit} onClick={onOpenEditModal}>Edit profile</GhostButton>} />
      <Card className="p-6 sm:p-8 mv-fade-up bg-white">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-slate-100">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center text-2xl font-bold mv-display shadow-md shadow-amber-500/20">
            {patient.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div className="text-center sm:text-left flex-1">
            <h2 className="mv-display text-xl font-bold text-slate-800">{patient.name}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{patient.id}</p>
            <div className="flex gap-2 mt-3 justify-center sm:justify-start">
              <Badge tone="emerald"><ShieldCheck size={12} /> Verified patient</Badge>
              <Badge tone="blue">{patient.bloodGroup}</Badge>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-6">
          {rows.map((r) => (
            <div key={r.label} className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center shrink-0"><r.icon size={15} /></div>
              <div>
                <p className="text-[11px] text-slate-400 uppercase tracking-wide font-semibold">{r.label}</p>
                <p className="text-sm text-slate-700 font-medium mt-0.5">{r.value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function MedicalHistoryPage({ medicalHistory }) {
  if (!medicalHistory || medicalHistory.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Medical History" subtitle="Diagnosed conditions and their status over time" />
        <Card className="p-12 flex flex-col items-center justify-center text-center bg-slate-50/50 border-dashed border-2 border-slate-200">
          <ClipboardList size={40} className="text-slate-300 mb-4" />
          <h3 className="font-bold text-slate-700">No Medical History Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">There are no diagnosed conditions recorded in your medical history yet. They will appear here once added by a doctor.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Medical History" subtitle="Diagnosed conditions and their status over time" />
      <SectionCard title="Conditions" icon={ClipboardList}>
        <Table columns={["Condition", "Diagnosed", "Doctor", "Status"]} rows={medicalHistory} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.condition}</td>
            <td className="py-3 px-3 text-slate-500">{r.diagnosed}</td>
            <td className="py-3 px-3 text-slate-500">{r.doctor}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function EHRPage({ globalSearch = "", ehrDocs }) {
  const [searchTerm, setSearchTerm] = useState("");
  const fileInputRef = React.useRef(null);
  
  if (!ehrDocs || ehrDocs.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Electronic Health Records" subtitle="All your documents, reports and prescriptions in one place" />
        <Card className="p-12 flex flex-col items-center justify-center text-center bg-slate-50/50 border-dashed border-2 border-slate-200">
          <FileText size={40} className="text-slate-300 mb-4" />
          <h3 className="font-bold text-slate-700">No Health Records Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mb-6">Your Electronic Health Records (EHR) folder is empty. Records uploaded by your doctors or hospital will appear here.</p>
          <input type="file" className="hidden" ref={fileInputRef} onChange={(e) => { if(e.target.files[0]) showToast('EHR Document uploaded: ' + e.target.files[0].name); }} />
          <button onClick={() => fileInputRef.current?.click()} className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl transition shadow-lg shadow-amber-500/20">
            Upload Document
          </button>
        </Card>
      </div>
    );
  }

  const filteredDocs = useMemo(() => {
    const finalSearch = (globalSearch || searchTerm).toLowerCase();
    return ehrDocs.filter(d => 
      d.name.toLowerCase().includes(finalSearch) ||
      d.doctor.toLowerCase().includes(finalSearch) ||
      d.type.toLowerCase().includes(finalSearch)
    );
  }, [searchTerm, globalSearch, ehrDocs]);

  return (
    <div className="space-y-6">
      <PageHeader title="Electronic Health Records" subtitle="All your documents, reports and prescriptions in one place" />
      
      <div className="flex items-center relative max-w-md bg-white rounded-xl border border-slate-200 px-3 py-2.5 shadow-sm">
        <Search size={16} className="text-slate-400 mr-2" />
        <input 
          placeholder="Filter records by name, doctor or type..."
          className="w-full text-sm text-slate-700 focus:outline-none placeholder:text-slate-400"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredDocs.length === 0 ? (
          <div className="sm:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
            <EmptyState icon={FileText} title="No records match your filter" detail="Try searching for a different keyword." />
          </div>
        ) : (
          filteredDocs.map((d) => (
            <Card key={d.name} className="p-5 flex items-center justify-between mv-fade-up">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center shrink-0"><FileText size={18} /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">{d.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{d.type} · {d.date} · {d.doctor}</p>
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button onClick={() => simulatePDFDownload(d.name)} className="h-8 w-8 rounded-lg border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-50 cursor-pointer"><Eye size={14} /></button>
                <button 
                  onClick={() => simulatePDFDownload(d.name)} 
                  className="h-8 w-8 rounded-lg border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                  title="Download report PDF"
                >
                  <Download size={14} />
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function VaccinationPage({ vaccinations, setVaccinations }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [due, setDue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !date) return;
    setVaccinations(prev => [
      { id: Date.now(), name, date, due: due || null },
      ...prev
    ]);
    setModalOpen(false);
    setName("");
    setDate("");
    setDue("");
  };

  const handleDeleteVac = (id) => {
    setVaccinations(prev => prev.filter(v => v.id !== id));
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Vaccination" 
        subtitle="Immunization record and upcoming due dates" 
        action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>Add record</PrimaryButton>} 
      />
      <SectionCard title="Immunization history" icon={Syringe}>
        <Table columns={["Vaccine", "Last dose", "Next due", "Action"]} rows={vaccinations} renderRow={(r, i) => (
          <tr key={r.id || i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3.5 px-3 font-semibold text-slate-700">{r.name}</td>
            <td className="py-3.5 px-3 text-slate-500 font-medium">{r.date}</td>
            <td className="py-3.5 px-3 text-slate-500 font-medium">{r.due || "—"}</td>
            <td className="py-3.5 px-3">
              <button 
                type="button" 
                onClick={() => handleDeleteVac(r.id)}
                className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                title="Delete record"
              >
                <Trash2 size={14} />
              </button>
            </td>
          </tr>
        )} />
      </SectionCard>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md mv-fade-up overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center gap-4 px-7 pt-7 pb-5 border-b border-slate-100">
              <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center shrink-0 shadow-xs">
                <Syringe size={22} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg leading-tight">Add Vaccination Record</h3>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">Track your immunization history</p>
              </div>
            </div>
            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="px-7 py-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">Vaccine Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Hepatitis B Dose 2"
                  className="w-full text-sm border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white transition-all"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Administered Date</label>
                  <input
                    required
                    type="date"
                    className="w-full text-sm border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white transition-all"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Next Due Date <span className="font-normal text-slate-400">(Optional)</span></label>
                  <input
                    type="date"
                    className="w-full text-sm border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white transition-all"
                    value={due}
                    onChange={e => setDue(e.target.value)}
                  />
                </div>
              </div>
              {/* Footer */}
              <div className="flex gap-3 pt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-bold text-slate-600 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-sm font-extrabold shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AllergiesPage({ allergies, setAllergies }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [severity, setSeverity] = useState("Mild");
  const [reaction, setReaction] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !reaction) return;
    setAllergies(prev => [
      { id: Date.now(), name, severity, reaction },
      ...prev
    ]);
    setModalOpen(false);
    setName("");
    setSeverity("Mild");
    setReaction("");
  };

  const handleDeleteAllergy = (id) => {
    setAllergies(prev => prev.filter(a => a.id !== id));
  };

  const handleChangeSeverity = (id, newSeverity) => {
    setAllergies(prev => prev.map(a => a.id === id ? { ...a, severity: newSeverity } : a));
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Allergies" 
        subtitle="Known allergies and reactions — always share this before treatment" 
        action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>Add allergy</PrimaryButton>} 
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {allergies.map((a) => (
          <Card key={a.id || a.name} className="p-5 mv-fade-up flex flex-col justify-between min-h-[160px] bg-white">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="h-9 w-9 rounded-xl bg-red-50 text-red-500 flex items-center justify-center"><AlertTriangle size={16} /></div>
                
                <select 
                  value={a.severity}
                  onChange={(e) => handleChangeSeverity(a.id, e.target.value)}
                  className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-slate-700 cursor-pointer mv-select transition-all"
                >
                  <option value="Mild">Mild</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Severe">Severe</option>
                </select>
              </div>
              <p className="text-sm font-semibold text-slate-700 mt-2">{a.name}</p>
              <p className="text-xs text-slate-400 mt-1">{a.reaction}</p>
            </div>

            <div className="flex justify-end pt-3 mt-2 border-t border-slate-50">
              <button 
                type="button" 
                onClick={() => handleDeleteAllergy(a.id)}
                className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer"
              >
                <Trash2 size={13} /> Remove Allergy
              </button>
            </div>
          </Card>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full mv-fade-up bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="mv-display font-bold text-slate-800 text-lg">Add Allergy</h3>
              <button className="text-slate-400 hover:text-slate-600 cursor-pointer" type="button" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Allergen / Substance</label>
                <input required type="text" placeholder="e.g. Shellfish, Latex" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Severity</label>
                <select className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={severity} onChange={e => setSeverity(e.target.value)}>
                  <option value="Mild">Mild</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Severe">Severe</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Reaction Symptoms</label>
                <input required type="text" placeholder="e.g. Hives, shortness of breath" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={reaction} onChange={e => setReaction(e.target.value)} />
              </div>
              <div className="flex gap-2 pt-2 justify-end">
                <GhostButton onClick={() => setModalOpen(false)}>Cancel</GhostButton>
                <PrimaryButton type="submit">Save Allergy</PrimaryButton>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

const DEFAULT_INSURANCE_CLAIMS = [
  { id: "CLM-9921", date: "15 Jan 2026", facility: "Apollo Hospital Bandra", treatment: "Cardiology Checkup & ECG", amount: "₹4,200", status: "Paid" },
  { id: "CLM-8834", date: "02 Dec 2025", facility: "Lilavati Hospital", treatment: "Diagnostic Blood Panel", amount: "₹1,850", status: "Paid" },
  { id: "CLM-7120", date: "18 Oct 2025", facility: "Metropolis Diagnostic Labs", treatment: "HbA1c & Lipid Profile", amount: "₹1,200", status: "Paid" },
];

function InsurancePage({ patient, insurance: propInsurance }) {
  const fileInputRef = React.useRef(null);
  const [activeInsurance, setActiveInsurance] = useState(propInsurance || {
    provider: "Star Health Comprehensive",
    policyNo: "POL-STAR-8829-MH",
    plan: "Family Health Optima Platinum",
    validity: "31 Dec 2026",
    coverage: "₹5,00,000",
    balance: "₹4,30,000",
    status: "Active & Cashless"
  });

  const rows = [
    { label: "Insurer", value: activeInsurance.provider },
    { label: "Policy Number", value: activeInsurance.policyNo },
    { label: "Plan Type", value: activeInsurance.plan },
    { label: "Valid Until", value: activeInsurance.validity },
    { label: "Total Sum Insured", value: activeInsurance.coverage },
    { label: "Cashless Balance", value: activeInsurance.balance },
  ];

  return (
    <div className="space-y-8 mv-fade-up">
      <PageHeader 
        title="Digital Insurance & Health Card" 
        subtitle="Cashless medical coverage and claims ledger" 
        action={
          <div className="flex gap-2.5">
            <input 
              type="file" 
              accept="image/*,.pdf" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={(e) => { 
                if(e.target.files[0]) showToast('Insurance policy uploaded: ' + e.target.files[0].name); 
              }} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download size={14} /> Upload Policy PDF
            </button>
            <button 
              onClick={() => showToast("Digital Insurance Card downloaded to device as PDF.")}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CreditCard size={14} /> Download E-Card
            </button>
          </div>
        }
      />

      <div className="space-y-6">
        {/* Coverage Details & Claims Table */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
              <p className="text-xs font-bold text-slate-400">Total Sum Insured</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{activeInsurance.coverage}</p>
              <span className="text-[10px] font-semibold text-emerald-600 mt-1 inline-block">Platinum Tier</span>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
              <p className="text-xs font-bold text-slate-400">Remaining Cashless Balance</p>
              <p className="text-2xl font-black text-amber-600 mt-1">{activeInsurance.balance}</p>
              <span className="text-[10px] font-semibold text-slate-500 mt-1 inline-block">Zero Co-pay</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center">
                  <FileBarChart size={18} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Recent Insurance Claims</h3>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                3 Claims Processed
              </span>
            </div>

            <div className="overflow-x-auto mv-scroll -mx-2">
              <table className="w-full text-left text-xs min-w-[500px]">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">Claim ID</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Facility</th>
                    <th className="py-2.5 px-3">Treatment</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DEFAULT_INSURANCE_CLAIMS.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-800">{c.id}</td>
                      <td className="py-3 px-3 text-slate-500 font-medium">{c.date}</td>
                      <td className="py-3 px-3 text-slate-700 font-semibold">{c.facility}</td>
                      <td className="py-3 px-3 text-slate-600">{c.treatment}</td>
                      <td className="py-3 px-3 font-extrabold text-slate-900">{c.amount}</td>
                      <td className="py-3 px-3 text-right">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportsPage({ reports, setReports, globalSearch = "" }) {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredReports = useMemo(() => {
    const finalSearch = (globalSearch || searchTerm).toLowerCase();
    return reports.filter(r => 
      r.name.toLowerCase().includes(finalSearch) ||
      r.lab.toLowerCase().includes(finalSearch)
    );
  }, [reports, searchTerm, globalSearch]);

  return (
    <div className="space-y-6">
      <PageHeader title="Medical Reports" subtitle="Lab and diagnostic reports from your care team" />
      
      <div className="flex items-center relative max-w-md bg-white rounded-xl border border-slate-200 px-3 py-2.5 shadow-sm">
        <Search size={16} className="text-slate-400 mr-2" />
        <input 
          placeholder="Filter reports by name or lab..."
          className="w-full text-sm text-slate-700 focus:outline-none placeholder:text-slate-400"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <SectionCard title="All reports" icon={FileBarChart}>
        <Table columns={["Report", "Lab", "Date", "Status", "Download"]} rows={filteredReports} renderRow={(r, i) => (
          <tr key={r.id || i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3.5 px-3 font-semibold text-slate-700">{r.name}</td>
            <td className="py-3.5 px-3 text-slate-500 font-medium">{r.lab}</td>
            <td className="py-3.5 px-3 text-slate-500 font-medium">{r.date}</td>
            <td className="py-3.5 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            <td className="py-3.5 px-3">
              <button 
                type="button" 
                onClick={() => simulatePDFDownload(r.name)} 
                className="text-amber-600 hover:text-amber-800 hover:bg-amber-50 p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center"
                title={`Download ${r.name} Report (PDF)`}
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

// Medicine Info AI Assistant Component utilizing OpenFDA free labels database
function MedicineInfoAIPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [resultSource, setResultSource] = useState("");

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);
    setResultSource("");

    const qClean = query.trim();

    try {
      // 1. Primary: Call backend medicine search endpoint
      // Backend handles Primary Indian Medicine API first, then falls back to OpenFDA
      const res = await fetch(`${BACKEND_URL}/api/medicines/search?q=${encodeURIComponent(qClean)}`);
      const data = await res.json();

      if (res.ok && data.success && data.medicine) {
        setResult(data.medicine);
        setResultSource(data.source || "indian_medicine_api");
      } else {
        // Fallback to local offline dictionary if backend returns not found
        const qLower = qClean.toLowerCase();
        const localMatch = Object.entries(COMMON_MEDS_INFO).find(([key]) => 
          qLower === key || qLower.includes(key) || key.includes(qLower)
        );

        if (localMatch) {
          setResult({
            name: localMatch[1].brandName,
            brandName: localMatch[1].brandName,
            manufacturer: localMatch[1].manufacturer,
            composition: localMatch[1].activeIngredients || localMatch[1].genericName,
            strength: localMatch[1].genericName?.match(/\d+\s*(?:mg|mcg|%)/i)?.[0] || "",
            form: "Tablet",
            package: "Standard Pack",
            purpose: localMatch[1].purpose,
            dosage: localMatch[1].dosage,
            warnings: localMatch[1].warnings
          });
          setResultSource("indian_medicine_api");
        } else {
          setError(data.message || `Medicine not found. No verified medicine details found for "${qClean}".`);
        }
      }
    } catch (err) {
      console.warn("Backend medicine search connection failed, checking local database:", err);
      const qLower = qClean.toLowerCase();
      const localMatch = Object.entries(COMMON_MEDS_INFO).find(([key]) => 
        qLower === key || qLower.includes(key) || key.includes(qLower)
      );

      if (localMatch) {
        setResult({
          name: localMatch[1].brandName,
          brandName: localMatch[1].brandName,
          manufacturer: localMatch[1].manufacturer,
          composition: localMatch[1].activeIngredients || localMatch[1].genericName,
          strength: localMatch[1].genericName?.match(/\d+\s*(?:mg|mcg|%)/i)?.[0] || "",
          form: "Tablet",
          package: "Standard Pack",
          purpose: localMatch[1].purpose,
          dosage: localMatch[1].dosage,
          warnings: localMatch[1].warnings
        });
        setResultSource("indian_medicine_api");
      } else {
        setError(`Medicine not found. Could not find verified details for "${qClean}". Try searching "Neurobion Forte", "Dolo 650", "Crocin", or "Zerodol-P".`);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (medName) => {
    setQuery(medName);
    setTimeout(() => {
      const btn = document.getElementById("medSearchBtn");
      if (btn) btn.click();
    }, 100);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader 
        title="Medicine Info AI" 
        subtitle="Search Indian & global medicine registries for verified composition, strength, and clinical dosage profiles" 
      />
      
      <Card className="p-6 bg-white">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-amber-200 focus-within:border-amber-400 focus-within:bg-white transition-all">
            <Search size={18} className="text-slate-400 mr-2 shrink-0" />
            <input 
              required
              type="text" 
              placeholder="Enter brand or medicine name (e.g. Neurobion Forte, Dolo 650, Crocin, Calpol, Zerodol-P)..." 
              className="w-full text-sm bg-transparent outline-none text-slate-700"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <PrimaryButton id="medSearchBtn" type="submit" icon={Sparkles} disabled={loading}>
            {loading ? "Searching..." : "Search Medicine"}
          </PrimaryButton>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-xs font-semibold text-slate-400 uppercase">Try Examples:</span>
          {["Neurobion Forte", "Dolo 650", "Crocin", "Calpol", "Zerodol-P", "Paracetamol", "Pred Forte"].map((ex) => (
            <button 
              key={ex}
              type="button" 
              onClick={() => loadExample(ex)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-50 text-xs font-medium text-slate-600 hover:text-amber-700 transition-colors cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </Card>

      {loading && (
        <Card className="p-8 text-center bg-white flex flex-col items-center justify-center">
          <svg className="animate-spin h-8 w-8 text-amber-500 mb-3" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm font-semibold text-slate-600">Querying Indian Medicine Database...</p>
        </Card>
      )}

      {error && (
        <div className="p-5 bg-amber-50/60 border border-amber-200 text-amber-900 rounded-2xl text-sm font-medium flex items-center gap-3">
          <AlertCircle size={20} className="shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">{error}</p>
            <p className="text-xs text-amber-700/80 mt-0.5">Please check spelling or search with an Indian brand name like Neurobion Forte, Dolo 650, or Crocin.</p>
          </div>
        </div>
      )}

      {result && (
        <Card className="p-6 sm:p-7 bg-white space-y-6 mv-fade-up border-l-4 border-l-amber-500 shadow-md">
          {/* Header & Source Badge */}
          <div className="border-b border-slate-100 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md border ${
                resultSource === "indian_medicine_api"
                  ? "bg-amber-50 text-amber-800 border-amber-300"
                  : "bg-slate-100 text-slate-700 border-slate-300"
              }`}>
                {resultSource === "indian_medicine_api" ? "Source: Indian Medicine Database" : "Source: FDA"}
              </span>
              {result.form && (
                <span className="text-[11px] font-bold text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200">
                  Dosage Form: {result.form}
                </span>
              )}
            </div>
            
            <h3 className="mv-display font-black text-slate-900 text-2xl mt-3 capitalize">{result.name}</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-3 pt-3 border-t border-slate-50 text-xs">
              <p className="text-slate-500 font-medium">
                <span className="font-bold text-slate-700">Brand Name:</span> {result.brandName || result.name}
              </p>
              <p className="text-slate-500 font-medium">
                <span className="font-bold text-slate-700">Manufacturer:</span> {result.manufacturer}
              </p>
              {result.strength && (
                <p className="text-slate-500 font-medium">
                  <span className="font-bold text-slate-700">Strength:</span> {result.strength}
                </p>
              )}
              {result.package && (
                <p className="text-slate-500 font-medium">
                  <span className="font-bold text-slate-700">Package Information:</span> {result.package}
                </p>
              )}
            </div>
          </div>

          {/* Detailed Clinical Bento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill size={14} className="text-amber-500" /> Composition / Active Ingredients
                </h4>
                <div className="text-xs text-slate-700 font-semibold mt-1.5 leading-relaxed bg-amber-50/40 p-3.5 rounded-xl border border-amber-100/70">
                  {result.composition || "Active pharmaceutical ingredients conforming to standard pharmacopeia."}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity size={14} className="text-amber-500" /> Purpose & Indications
                </h4>
                <div className="text-xs text-slate-600 mt-1.5 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100 max-h-48 overflow-y-auto mv-scroll">
                  {result.purpose || "Prescribed for therapeutic healthcare management under medical supervision."}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock size={14} className="text-amber-500" /> Dosage & Administration
                </h4>
                <div className="text-xs text-slate-600 mt-1.5 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100 max-h-48 overflow-y-auto mv-scroll">
                  {result.dosage || "Administer strictly as instructed by your prescribing doctor or clinical label."}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-extrabold text-red-600 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle size={14} className="text-red-500" /> Warnings & Precautions
                </h4>
                <div className="text-xs text-red-700 mt-1.5 leading-relaxed bg-red-50/40 p-3.5 rounded-xl border border-red-100/60 max-h-48 overflow-y-auto mv-scroll">
                  {result.warnings || "Consult a licensed healthcare professional before starting or changing medication. Keep out of reach of children."}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// Offline comprehensive database of popular brand and generic medicines for high-fidelity autocompletion
const COMPREHENSIVE_DRUGS = [
  // A
  "Aspirin", "Amoxicillin", "Atorvastatin", "Amlodipine", "Albuterol", "Azithromycin", "Allegra", "Abilify", "Advil", "Aleve", "Acyclovir", "Allopurinol", "Alprazolam", "Amiodarone", "Amitriptyline", "Anastrozole", "Adderall", "Augmentin", "Avandamet", "Abacavir",
  // B
  "Benadryl", "Betadine", "Buscopan", "Beplex", "Becosules", "Beta-Blockers", "Baclofen", "Buprenorphine", "Budesonide", "Bisoprolol", "Brilinta", "Bonnisan", "Bromo-Seltzer", "Biaxin", "Bactrim", "Buspar", "Bystolic", "Belsomra", "Benicar", "Befeval", "Betamethasone", "Biotin", "Brufen", "Baza", "Bari-Melts", "Belsomra", "Bexarotene", "Bicalutamide", "Bismatrol",
  // C
  "Cetirizine", "Crocin", "Combiflam", "Ciprofloxacin", "Clopidogrel", "Coreg", "Cialis", "Crestor", "Celebrex", "Claritin", "Codeine", "Carvedilol", "Cymbalta", "Clonazepam", "Cyclobenzaprine", "Citalopram", "Clindamycin", "Colchicine", "Calpol", "Cefixime", "Clavulanate",
  // D
  "Dolo 650", "Digene", "Dulcolax", "Depakote", "Diazepam", "Dexona", "Disprin", "Dextromethorphan", "Dutas", "Doxepin", "Doxycycline", "Duloxetine", "Donepezil", "Diltiazem", "Dramamine", "Dafalgan", "Dexamethasone",
  // E
  "Erythromycin", "Enalapril", "Ecotrin", "Evion", "Eltroxin", "Enterogermina", "Escitalopram", "Esomeprazole", "Ezetimibe", "Effexor", "Eliquis", "EpiPen",
  // F
  "Folic Acid", "Furosemide", "Flonase", "Flexeril", "Febrex", "Fefol", "Fluoxetine", "Fluticasone", "Famotidine", "Fenofibrate", "Fentanyl", "Finasteride", "Flagyl", "Fucidin",
  // G
  "Gabapentin", "Glucophage", "Glimisave", "Gelusil", "Glycomet", "Glipizide", "Gliclazide", "Gilenya", "Gaviscon",
  // H
  "Hydrochlorothiazide", "Humalog", "Hydrocodone", "Hylocid", "Hizentra", "Haloperidol", "Hydrocortisone", "Hydralazine", "Hyzaar",
  // I
  "Ibuprofen", "Ivermectin", "Insulin", "Imodium", "Inderal", "Itraconazole", "Imitrex", "Indomethacin", "Invega", "Isosorbide",
  // J
  "Januvia", "Jardiance", "Jublia", "Jevtana", "Jentadueto", "Jakafi",
  // K
  "Koflet", "Kenalog", "Keflex", "Ketorolac", "K-Dur", "Klonopin", "Klor-Con", "Keppra",
  // L
  "Lipitor", "Lasix", "Levothyroxine", "Lyrica", "Loratadine", "Losartan", "Liv 52", "Lopressor", "Lisinopril", "Lexapro", "Lantus", "Loperamide", "Luvox", "Lamotrigine", "Latanoprost",
  // M
  "Metformin", "Multivitamin", "Montelukast", "Mupirocin", "Meloxicam", "Metoprolol", "Myospaz", "Meftal Spas", "Mucinex", "Mirtazapine", "Methotrexate", "Methylprednisolone", "Modafinil", "Mobic",
  // N
  "Nexium", "Neurobion", "Nimesulide", "Norvasc", "Novolog", "Neosporin", "Nasonex", "Neurontin", "Niacin", "Nifedipine", "Nitrostat", "Naproxen",
  // O
  "Omeprazole", "Otrivin", "O2", "Ondansetron", "Olmesartan", "Oxycodone", "Oseltamivir", "Orthotricyclen", "Oxcarbazepine",
  // P
  "Paracetamol", "Pantocid", "Prednisone", "Plavix", "Prozac", "Pantoprazole", "Pentaloc", "Peditral", "Penicillin", "Phenytoin", "Pravastatin", "Propranolol", "Pepcid", "Prevacid", "Plan B",
  // Q
  "Qvar", "Quinapril", "Quetiapine", "Quinine", "Qtern",
  // R
  "Ranitidine", "Rosuvastatin", "Rantac", "Revital", "Ritalin", "Remicade", "Ramipril", "Risperdal", "Requip", "Restoril",
  // S
  "Saridon", "Septran", "Synthroid", "Singulair", "Spironolactone", "Symbicort", "Shelcal", "Solvin", "Sertraline", "Sildenafil", "Simvastatin", "Sudafed", "Seroquel", "Suboxone", "Spasmoproxivan",
  // T
  "Tylenol", "Telma 40", "Tramadol", "Torsemide", "Thyronorm", "Taxim-O", "Tamsulosin", "Trazodone", "Topamax", "Triamcinolone", "Tegretol", "Tamiflu",
  // U
  "Urimax", "Udiliv", "Ursocol", "Urorec", "Uloric",
  // V
  "Vitamin C", "Vitamin D3", "Volini", "Vicks Vaporub", "Valium", "Vasotec", "Vyvanse", "Ventolin", "Vytorin", "Viagra", "Varenicline", "Valtrex",
  // W
  "Warfarin", "Wygesic", "Wellbutrin", "Wymesone", "Wixela",
  // X
  "Xanax", "Xarelto", "Xyzal", "Xopenex", "Xalatan",
  // Y
  "Yasmin", "Yervoy", "Yaz", "Yonsa",
  // Z
  "Zantac", "Zoloft", "Zyrtec", "Zinconia", "Zifi", "Zyloric", "Zofran", "Zocor", "Zubsolv", "Zaponex"
];

function RxTermsAutocompleteInput({ value, onChange, placeholder, onSelectSuggestion }) {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [loadingSuggest, setLoadingSuggest] = useState(false);

  useEffect(() => {
    if (value.length < 1) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingSuggest(true);
      try {
        const response = await fetch(`https://clinicaltables.nlm.nih.gov/api/rxterms/v3/search?terms=${encodeURIComponent(value)}&limit=10`);
        const data = await response.json();
        
        let apiResults = [];
        if (data && data[1] && data[1].length > 0) {
          apiResults = data[1];
        }

        const localMatches = COMPREHENSIVE_DRUGS.filter(med => 
          med.toLowerCase().startsWith(value.toLowerCase())
        );

        // Combine NLM RxTerms API feedback & local medical database
        const combined = Array.from(new Set([...apiResults, ...localMatches])).slice(0, 10);
        setSuggestions(combined);
      } catch (err) {
        const localMatches = COMPREHENSIVE_DRUGS.filter(med => 
          med.toLowerCase().startsWith(value.toLowerCase())
        ).slice(0, 10);
        setSuggestions(localMatches);
      } finally {
        setLoadingSuggest(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="relative">
      <div className="relative flex items-center bg-white rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-amber-200 focus-within:border-amber-400 transition-all">
        <Pill size={14} className="absolute left-3 text-slate-400" />
        <input
          required
          type="text"
          placeholder={placeholder}
          className="w-full text-xs pl-9 pr-8 py-2.5 bg-transparent border-0 outline-none text-slate-700 focus:ring-0"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setShowSuggest(true);
          }}
          onFocus={() => setShowSuggest(true)}
          onBlur={() => setTimeout(() => setShowSuggest(false), 200)}
        />
        {loadingSuggest && (
          <div className="absolute right-3 flex items-center justify-center">
            <svg className="animate-spin h-3.5 w-3.5 text-amber-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        )}
      </div>
      
      {showSuggest && (value.length >= 1) && (suggestions.length > 0 || loadingSuggest) && (
        <div className="absolute z-[9999] w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto mv-scroll py-1.5">
          {loadingSuggest && suggestions.length === 0 ? (
            <p className="px-3 py-1.5 text-[10px] text-slate-400 animate-pulse">Loading suggestions...</p>
          ) : (
            suggestions.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onMouseDown={() => {
                  onSelectSuggestion(item);
                  setShowSuggest(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-600 hover:bg-amber-50/70 hover:text-amber-800 transition-colors font-medium cursor-pointer"
              >
                {item}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// Billing Ledger Page with Date Filters (1 Day, 1 Week, 1 Month, Custom Date range inputs)
function BillingTransactionsPage({ transactions }) {
  const [filterType, setFilterType] = useState("All"); // All, Hospital Consultation, Medicine Delivery
  const [dateRangeType, setDateRangeType] = useState("All"); // All, 1 Day, 1 Week, 1 Month, Custom
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const filteredTxns = useMemo(() => {
    const now = new Date();

    return transactions.filter((txn) => {
      // 1. Filter Category Type
      const matchType = filterType === "All" || txn.type === filterType;
      if (!matchType) return false;

      // 2. Filter Date Range
      if (dateRangeType === "All") return true;

      const txnDate = new Date(txn.date);
      const diffMs = Math.abs(now.getTime() - txnDate.getTime());
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (dateRangeType === "1 Day") {
        return diffDays <= 1;
      }
      if (dateRangeType === "1 Week") {
        return diffDays <= 7;
      }
      if (dateRangeType === "1 Month") {
        return diffDays <= 30;
      }
      if (dateRangeType === "Custom") {
        if (!customStart && !customEnd) return true;
        const startMatch = !customStart || txnDate >= new Date(customStart);
        const endMatch = !customEnd || txnDate <= new Date(customEnd + "T23:59:59");
        return startMatch && endMatch;
      }

      return true;
    });
  }, [transactions, filterType, dateRangeType, customStart, customEnd]);

  // Aggregate stats
  const totalPaid = useMemo(() => {
    return filteredTxns.reduce((sum, item) => sum + item.amount, 0);
  }, [filteredTxns]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Billing & Transactions" 
          subtitle="Track securely settled payments to clinics, consultation fees, and pharmacy medical centers" 
        />
        <a
          href="/payment.html"
          className="self-start sm:self-auto py-2.5 px-4 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white flex items-center gap-2 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
        >
          <CreditCard size={14} /> Open Universal Checkout Gateway →
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={CreditCard} label="Total Payments Settled" value={`₹${totalPaid}`} sub={`Across ${filteredTxns.length} transactions`} tone="blue" />
        <StatCard icon={Building2} label="Hospital Payments" value={`₹${filteredTxns.filter(t => t.type.includes("Hospital")).reduce((a,b)=>a+b.amount,0)}`} sub="Clinical Consultations" tone="emerald" />
        <StatCard icon={Pill} label="Pharmacy Payments" value={`₹${filteredTxns.filter(t => t.type.includes("Medicine")).reduce((a,b)=>a+b.amount,0)}`} sub="Medicine Home Delivery" tone="amber" />
      </div>

      <Card className="p-5 bg-white space-y-4">
        {/* Filters control ledger bar */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <select 
              value={filterType} 
              onChange={e => setFilterType(e.target.value)}
              className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-slate-700 cursor-pointer mv-select transition-all"
            >
              <option value="All">All Categories</option>
              <option value="Hospital Consultation">Hospital Consultations</option>
              <option value="Medicine Delivery">Medicine Pharmacy Delivery</option>
            </select>

            {/* Date filter select dropdown */}
            <select 
              value={dateRangeType} 
              onChange={e => setDateRangeType(e.target.value)}
              className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-slate-700 cursor-pointer mv-select transition-all"
            >
              <option value="All">All Dates</option>
              <option value="1 Day">Last 1 Day</option>
              <option value="1 Week">Last 1 Week</option>
              <option value="1 Month">Last 1 Month</option>
              <option value="Custom">Custom Date Range</option>
            </select>
          </div>

          {/* Custom Date Picker Fields */}
          {dateRangeType === "Custom" && (
            <div className="flex items-center gap-2 flex-wrap mv-fade-up">
              <input 
                type="date" 
                className="text-xs font-semibold border border-slate-200 rounded-lg px-2 py-1 outline-none text-slate-600"
                value={customStart}
                onChange={e => setCustomStart(e.target.value)}
                placeholder="Start Date"
              />
              <span className="text-xs text-slate-400">to</span>
              <input 
                type="date" 
                className="text-xs font-semibold border border-slate-200 rounded-lg px-2 py-1 outline-none text-slate-600"
                value={customEnd}
                onChange={e => setCustomEnd(e.target.value)}
                placeholder="End Date"
              />
            </div>
          )}
        </div>

        {/* Transaction History Ledger Table */}
        <div className="pt-2">
          <Table 
            columns={["Txn ID", "Date", "Recipient / Care Center", "Payment Type", "Paid Sum", "Receipt"]} 
            rows={filteredTxns} 
            renderRow={(txn, idx) => (
              <tr key={txn.id || idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="py-3.5 px-3 font-semibold text-slate-600">{txn.id}</td>
                <td className="py-3.5 px-3 text-slate-500 font-medium">
                  {txn.date ? (isNaN(new Date(txn.date).getTime()) ? txn.date : new Date(txn.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })) : "Recent"}
                </td>
                <td className="py-3.5 px-3 text-slate-700 font-semibold">{txn.recipient}</td>
                <td className="py-3.5 px-3">
                  <Badge tone={txn.type.includes("Hospital") ? "emerald" : "amber"}>
                    {txn.type}
                  </Badge>
                </td>
                <td className="py-3.5 px-3 font-extrabold text-slate-800">₹{txn.amount}</td>
                <td className="py-3.5 px-3">
                  <button 
                    type="button" 
                    onClick={() => downloadTransactionReceipt(txn)}
                    className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                    title="Download Payment Receipt (PDF)"
                  >
                    <Download size={15} />
                  </button>
                </td>
              </tr>
            )} 
          />
        </div>
      </Card>
    </div>
  );
}

function AppointmentsPage({
  upcomingAppointments, setUpcomingAppointments, pastAppointments, isBooking,
  setIsBooking, notifications, setNotifications, onOpenChat, facilities,
  setFacilities, setTransactions, medicineOrders, setMedicineOrders, patient,
  globalSearch = "", go, bookingCategory = "All", liveQueueTicket,
  onViewQueue, onCancelQueueTicket, nowServingNumber
}) {
  const [tab, setTab] = useState("upcoming");
  
  // Booking Wizard States
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  
  // Search and Category Filter
  const [searchFacility, setSearchFacility] = useState("");
  const [facilityFilter, setFacilityFilter] = useState(bookingCategory || "All");

  useEffect(() => {
    if (bookingCategory && bookingCategory !== "All") {
      setFacilityFilter(bookingCategory);
    }
  }, [bookingCategory]);

  const [searchDoctor, setSearchDoctor] = useState("");
  const [doctorSpecialtyFilter, setDoctorSpecialtyFilter] = useState("All");
  const [doctorRatingFilter, setDoctorRatingFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  // Pharmacy / Medicines Ordering System States
  const [medCart, setMedCart] = useState([]);
  const [medNameInput, setMedNameInput] = useState("");
  const [medQtyInput, setMedQtyInput] = useState(1);

  // Payment Form States with smart realistic defaults
  const [paymentMode, setPaymentMode] = useState("card");
  const [cardHolder, setCardHolder] = useState(patient?.name || "Ananya Sharma");
  const [cardNumber, setCardNumber] = useState("4532 8820 9910 8271");
  const [expiry, setExpiry] = useState("12/28");
  const [cvv, setCvv] = useState("882");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [clinicPaymentSettings, setClinicPaymentSettings] = useState({ upiId: "careplus@upi", clinicName: "CarePlus Clinic", consultationFee: 500 });
  const [clinicPaymentQrDataUrl, setClinicPaymentQrDataUrl] = useState("");

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/clinic/settings`)
      .then(res => res.json())
      .then(data => {
        if (data && data.upiId) {
          setClinicPaymentSettings(data);
          const upiString = `upi://pay?pa=${data.upiId}&pn=${encodeURIComponent(data.clinicName || "CarePlus Clinic")}&am=${data.consultationFee || 500}&cu=INR`;
          QRCode.toDataURL(upiString, { width: 220, margin: 1 })
            .then(url => setClinicPaymentQrDataUrl(url))
            .catch(() => {});
        }
      })
      .catch(() => {
        const upiString = `upi://pay?pa=careplus@upi&pn=CarePlus+Clinic&am=500&cu=INR`;
        QRCode.toDataURL(upiString, { width: 220, margin: 1 })
          .then(url => setClinicPaymentQrDataUrl(url))
          .catch(() => {});
      });
  }, []);

  const [selectedClinicQueue, setSelectedClinicQueue] = useState(null);

  const isClinicFacility = (f) => {
    if (!f) return false;
    const t = (f.type || "").toLowerCase();
    const n = (f.name || "").toLowerCase();
    const id = String(f.id || "").toLowerCase();
    return t.includes("clinic") || n.includes("clinic") || id.includes("clinic");
  };

  const todayFormatted = useMemo(() => {
    const today = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return {
      formatted: `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`,
      dayName: daysOfWeek[today.getDay()],
      dayNum: today.getDate(),
      month: months[today.getMonth()],
      year: today.getFullYear(),
    };
  }, []);

  const CLINIC_1_HOUR_SLOTS = [
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 01:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM"
  ];

  // Custom 1-Hour Time Slot Management
  const [customFromTime, setCustomFromTime] = useState("09:00");
  const [customToTime, setCustomToTime] = useState("10:00");

  const parseTimeToMinutes = (tStr) => {
    if (!tStr) return null;
    tStr = String(tStr).trim();
    const match24 = tStr.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      return parseInt(match24[1], 10) * 60 + parseInt(match24[2], 10);
    }
    const match12 = tStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match12) {
      let h = parseInt(match12[1], 10);
      const m = parseInt(match12[2], 10);
      const mer = match12[3].toUpperCase();
      if (mer === "PM" && h < 12) h += 12;
      if (mer === "AM" && h === 12) h = 0;
      return h * 60 + m;
    }
    return null;
  };

  const formatMinutesTo12h = (mins) => {
    if (mins === null || mins === undefined || isNaN(mins)) return "";
    let h = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    const mer = h >= 12 ? "PM" : "AM";
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    const hh = String(h).padStart(2, "0");
    const mm = String(m).padStart(2, "0");
    return `${hh}:${mm} ${mer}`;
  };

  const minutesToTimeInput = (mins) => {
    if (mins === null || mins === undefined || isNaN(mins)) return "09:00";
    const h = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  const get12hComponents = (timeStr) => {
    const mins = parseTimeToMinutes(timeStr) ?? 540;
    let h = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    const period = h >= 12 ? "PM" : "AM";
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return {
      hour: String(h).padStart(2, "0"),
      minute: String(m).padStart(2, "0"),
      period
    };
  };

  const make24hString = (hour, minute, period) => {
    let h = parseInt(hour, 10) || 12;
    const m = parseInt(minute, 10) || 0;
    if (period === "PM" && h < 12) h += 12;
    if (period === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  const fromParts = useMemo(() => get12hComponents(customFromTime), [customFromTime]);
  const toParts = useMemo(() => get12hComponents(customToTime), [customToTime]);

  const handleUpdateFromTime = (newHour, newMinute, newPeriod) => {
    const newFrom24 = make24hString(newHour, newMinute, newPeriod);
    setCustomFromTime(newFrom24);
    const m = parseTimeToMinutes(newFrom24);
    if (m !== null) {
      setCustomToTime(minutesToTimeInput(m + 60));
    }
  };

  const handleUpdateToTime = (newHour, newMinute, newPeriod) => {
    const newTo24 = make24hString(newHour, newMinute, newPeriod);
    setCustomToTime(newTo24);
  };

  const validateCustomSlot = (fromStr, toStr, doc) => {
    if (!fromStr || !toStr) {
      return { isValid: false, reason: "Please select both From and To consultation times." };
    }
    const fromMins = parseTimeToMinutes(fromStr);
    const toMins = parseTimeToMinutes(toStr);
    if (fromMins === null || toMins === null) {
      return { isValid: false, reason: "Invalid time format entered." };
    }
    if (toMins <= fromMins) {
      return { isValid: false, reason: "End time (To) must be strictly after start time (From)." };
    }
    const duration = toMins - fromMins;
    if (duration !== 60) {
      return {
        isValid: false,
        duration,
        reason: `Slot duration must be exactly 1 hour (currently ${duration} mins). e.g., 09:15 to 10:15.`
      };
    }

    // Doctor duty window: 09:00 AM (540 mins) to 05:00 PM (1020 mins)
    const dutyStartMins = 9 * 60;
    const dutyEndMins = 17 * 60;
    if (fromMins < dutyStartMins || toMins > dutyEndMins) {
      return {
        isValid: false,
        reason: "Selected slot must be within doctor's duty hours (09:00 AM – 05:00 PM)."
      };
    }

    // Doctor lunch break: 01:00 PM (780 mins) to 02:00 PM (840 mins)
    const lunchStartMins = 13 * 60;
    const lunchEndMins = 14 * 60;
    if (fromMins < lunchEndMins && toMins > lunchStartMins) {
      return {
        isValid: false,
        reason: "Doctor is unavailable during lunch break (01:00 PM – 02:00 PM). Please select a slot before 01:00 PM or after 02:00 PM."
      };
    }

    const slotLabel = `${formatMinutesTo12h(fromMins)} - ${formatMinutesTo12h(toMins)}`;
    return { isValid: true, slotLabel, fromMins, toMins };
  };

  const customSlotValidation = useMemo(() => {
    return validateCustomSlot(customFromTime, customToTime, selectedDoctor);
  }, [customFromTime, customToTime, selectedDoctor]);

  // Keep selectedTime synchronized for clinic bookings
  useEffect(() => {
    if (isClinicFacility(selectedFacility) && selectedDoctor) {
      if (customSlotValidation.isValid) {
        setSelectedTime(customSlotValidation.slotLabel);
      } else {
        setSelectedTime("");
      }
    }
  }, [customSlotValidation, selectedFacility, selectedDoctor]);

  // Purge any demo/test items in upcoming appointments and medicine orders on mount
  useEffect(() => {
    const isDemo = (item) => {
      if (!item) return false;
      const s = `${item.id || ""} ${item.doctor || ""} ${item.facility || ""} ${item.items || ""}`.toLowerCase();
      return s.includes("demo") || s.includes("test");
    };
    if (setUpcomingAppointments) {
      setUpcomingAppointments(prev => (Array.isArray(prev) ? prev.filter(item => !isDemo(item)) : []));
    }
    if (setMedicineOrders) {
      setMedicineOrders(prev => (Array.isArray(prev) ? prev.filter(item => !isDemo(item)) : []));
    }
  }, []);

  const getDoctorSlots = (doc, isClinic) => {
    if (!doc) return [];
    if (isClinic) {
      if (Array.isArray(doc.availableSlots) && doc.availableSlots.length > 0 && doc.availableSlots.some(s => s.includes("-"))) {
        return doc.availableSlots;
      }
      return CLINIC_1_HOUR_SLOTS;
    }
    return doc.availableSlots || doc.slots || ["09:00 AM", "10:30 AM", "02:00 PM", "04:30 PM"];
  };

  const isPharmacyFacility = (f) => {
    if (!f) return false;
    const t = (f.type || "").toLowerCase();
    const n = (f.name || "").toLowerCase();
    return t.includes("medical") || t.includes("pharmacy") || t.includes("store") || n.includes("pharmacy") || n.includes("chemist") || n.includes("medical");
  };

  const selectedPharmacyInventory = useMemo(() => {
    if (!selectedFacility || !isPharmacyFacility(selectedFacility)) return [];
    try {
      const saved = localStorage.getItem("mediverse_pharmacies_inventories");
      if (saved) {
        const stores = JSON.parse(saved);
        const match = Object.values(stores).find(s => 
          (s.name && selectedFacility.name && (
            s.name.toLowerCase().includes(selectedFacility.name.toLowerCase()) || 
            selectedFacility.name.toLowerCase().includes(s.name.toLowerCase())
          )) || s.id === selectedFacility.id
        );
        if (match && Array.isArray(match.inventory) && match.inventory.length > 0) {
          return match.inventory;
        }
      }
    } catch (e) {
      console.warn("Failed reading pharmacies inventories:", e);
    }
    return DEFAULT_PHARMACY_INVENTORY;
  }, [selectedFacility, upcomingAppointments, medicineOrders]);

  const data = tab === "upcoming" ? upcomingAppointments : pastAppointments;

  // Intercepting Browser Navigation Back Button smoothly using pushState
  useEffect(() => {
    if (isBooking) {
      window.history.pushState({ step: bookingStep, active: "appointments" }, "");
    }
  }, [bookingStep, isBooking]);

  useEffect(() => {
    const handlePopState = (event) => {
      if (isBooking) {
        if (event.state && event.state.step) {
          setBookingStep(event.state.step);
        } else {
          setIsBooking(false);
          setBookingStep(1);
        }
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isBooking]);

  const filteredFacilities = useMemo(() => {
    const finalSearch = (globalSearch || searchFacility).toLowerCase();
    let facs = facilities.filter((fac) => {
      const matchCategory = facilityFilter === "All" || fac.type === facilityFilter;
      const matchSearch = fac.name.toLowerCase().includes(finalSearch) || 
                          fac.address.toLowerCase().includes(finalSearch);
      return matchCategory && matchSearch;
    });

    if (sortBy === "nearest") {
      facs = [...facs].sort((a, b) => {
        const distA = getHaversineDistance(PATIENT_COORDS, a.coords);
        const distB = getHaversineDistance(PATIENT_COORDS, b.coords);
        return distA - distB;
      });
    }
    return facs;
  }, [facilities, facilityFilter, searchFacility, sortBy, globalSearch]);

  const availableSpecialties = useMemo(() => {
    if (!selectedFacility || !selectedFacility.doctors) return [];
    const specs = selectedFacility.doctors.map(d => d.specialty);
    return Array.from(new Set(specs));
  }, [selectedFacility]);

  const filteredDoctors = useMemo(() => {
    if (!selectedFacility) return [];
    return selectedFacility.doctors.filter((doc) => {
      const matchName = doc.name.toLowerCase().includes(searchDoctor.toLowerCase());
      const matchSpecialty = doctorSpecialtyFilter === "All" || doc.specialty === doctorSpecialtyFilter;
      
      let matchRating = true;
      if (doctorRatingFilter !== "All") {
        const docRatingNum = parseFloat(doc.rating);
        const minRating = parseFloat(doctorRatingFilter);
        matchRating = docRatingNum >= minRating;
      }
      
      return matchName && matchSpecialty && matchRating;
    });
  }, [selectedFacility, searchDoctor, doctorSpecialtyFilter, doctorRatingFilter]);

  const dateOptions = useMemo(() => {
    const dates = [];
    const today = new Date();
    const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    for (let i = 1; i <= 5; i++) {
      const nextDate = new Date();
      nextDate.setDate(today.getDate() + i);
      dates.push({
        dayName: daysOfWeek[nextDate.getDay()],
        dayNum: nextDate.getDate(),
        month: months[nextDate.getMonth()],
        year: nextDate.getFullYear(),
        formatted: `${nextDate.getDate()} ${months[nextDate.getMonth()]} ${nextDate.getFullYear()}`
      });
    }
    return dates;
  }, []);

  const handleFacilitySelect = (facility) => {
    setSelectedFacility(facility);
    setSelectedDoctor(null);
    if (isClinicFacility(facility)) {
      setSelectedDate(todayFormatted.formatted);
    } else {
      setSelectedDate("");
    }
    setSelectedTime("");
    setSearchDoctor("");
    setDoctorSpecialtyFilter("All");
    setDoctorRatingFilter("All");
    setMedCart([]);
    setMedNameInput("");
    setMedQtyInput(1);
    setBookingStep(2);
  };

  const handleAddToCart = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const rawName = (medNameInput || "").trim();
    if (!rawName) {
      showToast("Please enter or select a medicine name", "error");
      return;
    }
    const requestedQty = Math.max(1, parseInt(medQtyInput, 10) || 1);

    // Look for exact match, case-insensitive, or substring match in catalog
    const match = selectedPharmacyInventory.find(item => 
      item.name.toLowerCase() === rawName.toLowerCase()
    ) || selectedPharmacyInventory.find(item =>
      item.name.toLowerCase().includes(rawName.toLowerCase()) ||
      rawName.toLowerCase().includes(item.name.toLowerCase())
    );

    const finalName = match ? match.name : rawName;
    const finalPrice = match ? match.price : 45;
    const originalPrice = match ? (match.originalPrice || match.price) : 60;
    const discount = match ? (match.discount || 0) : 25;

    setMedCart(prev => {
      const idx = prev.findIndex(item => item.name.toLowerCase() === finalName.toLowerCase());
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          qty: updated[idx].qty + requestedQty
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: Date.now() + Math.floor(Math.random() * 1000),
          name: finalName,
          qty: requestedQty,
          price: finalPrice,
          originalPrice,
          discount
        }
      ];
    });

    showToast(`Added ${requestedQty}x "${finalName}" to cart!`, "success");
    setMedNameInput("");
    setMedQtyInput(1);
  };

  const handleAddCatalogItemDirectly = (item) => {
    const finalPrice = item.price;
    const originalPrice = item.originalPrice || item.price;
    const discount = item.discount || 0;

    setMedCart(prev => {
      const idx = prev.findIndex(c => c.name.toLowerCase() === item.name.toLowerCase());
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          qty: updated[idx].qty + 1
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: Date.now() + Math.floor(Math.random() * 1000),
          name: item.name,
          qty: 1,
          price: finalPrice,
          originalPrice,
          discount
        }
      ];
    });

    showToast(`Added 1x "${item.name}" to cart!`, "success");
  };

  const handleQuickAddMedicine = (medName) => {
    const rawName = (medName || "").trim();
    if (!rawName) return;

    const match = selectedPharmacyInventory.find(item => 
      item.name.toLowerCase() === rawName.toLowerCase()
    ) || selectedPharmacyInventory.find(item =>
      item.name.toLowerCase().includes(rawName.toLowerCase()) ||
      rawName.toLowerCase().includes(item.name.toLowerCase())
    );

    const finalName = match ? match.name : rawName;
    const finalPrice = match ? match.price : 45;
    const originalPrice = match ? (match.originalPrice || match.price) : 60;
    const discount = match ? (match.discount || 0) : 25;

    setMedCart(prev => {
      const idx = prev.findIndex(item => item.name.toLowerCase() === finalName.toLowerCase());
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          qty: updated[idx].qty + 1
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: Date.now() + Math.floor(Math.random() * 1000),
          name: finalName,
          qty: 1,
          price: finalPrice,
          originalPrice,
          discount
        }
      ];
    });

    showToast(`Added 1x "${finalName}" to cart!`, "success");
  };

  const handleUpdateCartQty = (itemId, delta) => {
    setMedCart(prev => prev.map(item => {
      if (item.id === itemId) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const handleRemoveFromCart = (itemId) => {
    setMedCart(prev => prev.filter(item => item.id !== itemId));
  };

  const cartTotalSum = useMemo(() => {
    return medCart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  }, [medCart]);

  const proceedToUniversalCheckout = () => {
    const isMedicineOrder = isPharmacyFacility(selectedFacility) || selectedFacility?.type === "Medical Center";
    const isClinic = isClinicFacility(selectedFacility);
    const subtotal = isMedicineOrder 
      ? cartTotalSum 
      : (parseInt(String(selectedDoctor?.fee || 500).replace(/[^\d]/g, ""), 10) || 500);

    const payload = {
      paymentType: isMedicineOrder ? "PHARMACY_ORDER" : "APPOINTMENT",
      customer: {
        id: patient?.id || "P101",
        name: patient?.name || "Priyanshu Shah",
        email: patient?.email || "priyanshu.shah@somaiya.edu",
        phone: patient?.phone || "+91 98209 11022",
        address: patient?.address || "Mumbai, India",
      },
      service: {
        title: isMedicineOrder ? (selectedFacility?.name || "MediVerse Pharmacy") : (selectedDoctor?.name || "Specialist Doctor"),
        subtitle: isMedicineOrder ? "Prescription & Healthcare Medicines" : (selectedDoctor?.specialty || "General Consultation"),
        provider: selectedFacility?.name || "MediVerse Health Partner",
        date: selectedDate || (isClinic ? todayFormatted.formatted : "Tomorrow"),
        time: selectedTime || (isClinic ? "09:00 AM - 10:00 AM" : "10:30 AM"),
        type: isMedicineOrder ? "Home Delivery Order" : isClinic ? "Clinic OPD Consultation (Same Day)" : "In-Person Consultation",
      },
      items: isMedicineOrder ? medCart.map(item => ({
        id: item.id,
        name: item.name,
        quantity: item.qty,
        unitPrice: item.price,
        totalPrice: item.price * item.qty,
      })) : [
        {
          id: "CONSULT-01",
          name: `${selectedDoctor?.name || 'Doctor'} Consultation Fee`,
          quantity: 1,
          unitPrice: subtotal,
          totalPrice: subtotal,
        }
      ],
      subtotal: subtotal,
      deliveryFee: isMedicineOrder ? 49 : 0,
      platformFee: 20,
      discount: 0,
      tax: Math.round(subtotal * 0.05),
      currency: "INR",
      metadata: {
        facilityId: selectedFacility?.id,
        facilityName: selectedFacility?.name,
        isClinic: isClinic,
        doctorId: selectedDoctor?.id,
        doctorName: selectedDoctor?.name,
        doctorPhone: selectedDoctor?.phone,
        doctorSpecialty: selectedDoctor?.specialty,
        slot: selectedTime,
        date: selectedDate || (isClinic ? todayFormatted.formatted : "Today"),
      }
    };

    try {
      sessionStorage.setItem("mediverse_checkout_payload", JSON.stringify(payload));
      localStorage.setItem("mediverse_checkout_payload", JSON.stringify(payload));
    } catch (e) {
      console.warn("Storage write error", e);
    }
    window.location.href = `/payment.html?type=${isMedicineOrder ? 'pharmacy' : 'appointment'}`;
  };

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    setIsProcessingPayment(true);
    const isClinic = isClinicFacility(selectedFacility);

    let queueTicket = null;
    let patientsAheadCount = 1;
    let estimatedWaitTime = "15-20 mins";

    if (isClinic && selectedDoctor) {
      try {
        const queueRes = await fetch(`${BACKEND_URL}/api/clinic/appointments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clinicId: selectedFacility.id || "CLINIC-1",
            doctorId: selectedDoctor.id || selectedDoctor.doctorId || "DOC-202",
            date: selectedDate || todayFormatted.formatted,
            startTime: selectedTime || "09:00 AM - 10:00 AM",
            patientName: patient?.name || "Patient",
            patientPhone: patient?.phone || "+91 98200 00000",
            patientEmail: patient?.email || "patient@mediverse.com",
            notes: `Online Clinic OPD Booking (${selectedTime})`
          })
        }).then(r => r.json()).catch(() => null);

        if (queueRes && (queueRes.queueNumber || queueRes.queueEntry)) {
          queueTicket = queueRes.queueNumber || (queueRes.queueEntry && queueRes.queueEntry.queueNumber);
          patientsAheadCount = queueRes.patientsAhead !== undefined ? queueRes.patientsAhead : 1;
          estimatedWaitTime = queueRes.estimatedWait || "15 mins";
        }
      } catch (err) {
        console.warn("Queue registration fallback:", err);
      }
      if (!queueTicket) {
        queueTicket = `Q${Math.floor(Math.random() * 4) + 1}`;
      }
      setSelectedClinicQueue({
        queueNumber: queueTicket,
        patientsAhead: patientsAheadCount,
        estimatedWait: estimatedWaitTime
      });
      try {
        localStorage.setItem("mediverse_live_queue", JSON.stringify({
          queueNumber: queueTicket,
          doctorName: selectedDoctor.name,
          clinicName: selectedFacility.name,
          time: selectedTime || "09:00 AM - 10:00 AM",
          date: selectedDate || todayFormatted.formatted,
          patientsAhead: patientsAheadCount,
          estimatedWait: estimatedWaitTime,
          timestamp: new Date().toISOString()
        }));
      } catch (e) {}
    }
    
    setTimeout(() => {
      setIsProcessingPayment(false);
      const isMedicineOrder = isPharmacyFacility(selectedFacility) || selectedFacility?.type === "Medical Center";
      const paymentAmount = isMedicineOrder ? cartTotalSum : (parseInt(String(selectedDoctor?.fee || 500).replace(/[^\d]/g, ""), 10) || 500);
      
      const newTxn = {
        id: `TXN-${Math.floor(10000 + Math.random() * 90000)}`,
        date: new Date().toISOString(),
        amount: paymentAmount,
        recipient: selectedFacility.name,
        type: isMedicineOrder ? "Medicine Delivery" : isClinic ? "Clinic Consultation" : "Hospital Consultation",
        status: "Success"
      };

      // Add to shared transactions ledger state
      setTransactions(prev => [newTxn, ...prev]);

      if (isMedicineOrder) {
        const newOrder = {
          id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
          date: new Date().toISOString(),
          facility: selectedFacility.name,
          items: medCart.map(i => `${i.name} (x${i.qty})`).join(", "),
          total: cartTotalSum,
          status: "Dispatched",
          phone: selectedFacility.phone || "+91 98199 00881"
        };
        setMedicineOrders(prev => [newOrder, ...prev]);

        // Synchronize incoming order and decrement inventory in persistent pharmacies store
        try {
          let stores = JSON.parse(localStorage.getItem('mediverse_pharmacies_inventories')) || {};
          let targetStoreKey = null;
          if (selectedFacility.id && stores[selectedFacility.id]) {
            targetStoreKey = selectedFacility.id;
          } else {
            for (const [key, store] of Object.entries(stores)) {
              if (key === selectedFacility.id || store.id === selectedFacility.id ||
                  (store.name && selectedFacility.name && (
                    store.name.toLowerCase().includes(selectedFacility.name.toLowerCase()) ||
                    selectedFacility.name.toLowerCase().includes(store.name.toLowerCase())
                  ))) {
                targetStoreKey = key;
                break;
              }
            }
          }
          if (targetStoreKey && stores[targetStoreKey]) {
            const store = stores[targetStoreKey];
            const storeOrder = {
              id: newOrder.id,
              date: newOrder.date,
              patient: patient.name || 'Online Patient',
              items: newOrder.items,
              total: newOrder.total,
              status: 'Pending'
            };
            if (!store.orders) store.orders = [];
            store.orders.unshift(storeOrder);
            if (!store.sales) store.sales = [];
            store.sales.unshift({
              id: `SALE-${Date.now()}`,
              date: newOrder.date,
              total: newOrder.total,
              customer: patient.name || 'Online Patient'
            });
            if (Array.isArray(store.inventory)) {
              medCart.forEach(item => {
                const idx = store.inventory.findIndex(m => m.name.toLowerCase() === item.name.toLowerCase());
                if (idx >= 0) {
                  store.inventory[idx].qty = Math.max(0, store.inventory[idx].qty - item.qty);
                }
              });
            }
            localStorage.setItem('mediverse_pharmacies_inventories', JSON.stringify(stores));
          }
        } catch(e) {
          console.warn("Error updating store inventory:", e);
        }

        // Clear cart after successful order placement
        setMedCart([]);

        setNotifications(prev => [
          {
            title: "Medicine Order Placed",
            detail: `Ordered ${medCart.length} item(s) from ${selectedFacility.name}. Paid ₹${cartTotalSum}.`,
            time: "Just now",
            type: "medicine",
            unread: true
          },
          ...prev
        ]);
      } else {
        const assignedQueue = queueTicket || (isClinic ? `Q${Math.floor(Math.random() * 4) + 1}` : undefined);
        const newAppointment = {
          id: Date.now(),
          doctor: selectedDoctor.name,
          specialty: selectedDoctor.specialty,
          date: selectedDate || todayFormatted.formatted,
          time: selectedTime,
          mode: "In-person",
          status: "Confirmed",
          facility: selectedFacility.name,
          phone: selectedDoctor.phone,
          fee: selectedDoctor.fee,
          paid: true,
          isClinic: isClinic,
          queueNumber: assignedQueue,
          workingHours: selectedDoctor.workingHours || (isClinic ? "09:00 AM – 05:00 PM" : undefined),
          lunchTime: selectedDoctor.lunchTime || (isClinic ? "01:00 PM – 02:00 PM" : undefined)
        };

        setUpcomingAppointments(prev => [newAppointment, ...prev]);
        
        if (selectedFacility?.beds) {
          setFacilities(prevFacs => prevFacs.map(f => {
            if (f.id === selectedFacility.id) {
              return {
                ...f,
                beds: {
                  ...f.beds,
                  general: Math.max(0, f.beds.general - 1)
                }
              };
            }
            return f;
          }));
        }

        setNotifications(prev => [
          {
            title: isClinic ? `Clinic OPD Booked (Queue ${assignedQueue})` : "Appointment Booked & Paid",
            detail: `${selectedDoctor.name} at ${selectedFacility.name} on ${selectedDate} at ${selectedTime}. ${assignedQueue ? `Queue Token: ${assignedQueue}.` : ''} Paid ${selectedDoctor.fee}.`,
            time: "Just now",
            type: "appointment",
            unread: true
          },
          ...prev
        ]);
      }

      setBookingStep(5);
    }, 1200);
  };

  if (isBooking) {
    const isMedicineOrder = isPharmacyFacility(selectedFacility) || selectedFacility?.type === "Medical Center";

    return (
      <div className="space-y-6 mv-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="mv-display text-2xl font-extrabold text-slate-800">
              {isMedicineOrder ? "Order Medicines" : "Book Appointment"}
            </h1>
          </div>
          {bookingStep < 5 && (
            <GhostButton icon={ChevronLeft} onClick={() => {
              if (bookingStep > 1) {
                setBookingStep(prev => prev - 1);
              } else {
                setIsBooking(false);
              }
            }}>
              Previous step
            </GhostButton>
          )}
        </div>

        {bookingStep < 5 && (
          <div className="w-full bg-white border border-slate-100 rounded-2xl p-4 flex justify-between items-center overflow-x-auto">
            <div className="flex items-center gap-2 shrink-0">
              <span className={`h-8 w-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 1 ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm" : "bg-slate-100 text-slate-400"
              }`}>1</span>
              <span className={`text-xs font-semibold ${bookingStep >= 1 ? "text-slate-800" : "text-slate-400"}`}>Choose Facility</span>
            </div>
            <div className="flex-1 h-[2px] bg-slate-100 mx-4 min-w-[20px]" />
            <div className="flex items-center gap-2 shrink-0">
              <span className={`h-8 w-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 2 ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm" : "bg-slate-100 text-slate-400"
              }`}>2</span>
              <span className={`text-xs font-semibold ${bookingStep >= 2 ? "text-slate-800" : "text-slate-400"}`}>
                {isMedicineOrder ? "Enter Medicines" : "Doctor & Schedule"}
              </span>
            </div>
            <div className="flex-1 h-[2px] bg-slate-100 mx-4 min-w-[20px]" />
            <div className="flex items-center gap-2 shrink-0">
              <span className={`h-8 w-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 3 ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm" : "bg-slate-100 text-slate-400"
              }`}>3</span>
              <span className={`text-xs font-semibold ${bookingStep >= 3 ? "text-slate-800" : "text-slate-400"}`}>Confirm Details</span>
            </div>
            <div className="flex-1 h-[2px] bg-slate-100 mx-4 min-w-[20px]" />
            <div className="flex items-center gap-2 shrink-0">
              <span className={`h-8 w-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 4 ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm" : "bg-slate-100 text-slate-400"
              }`}>4</span>
              <span className={`text-xs font-semibold ${bookingStep >= 4 ? "text-slate-800" : "text-slate-400"}`}>Payment</span>
            </div>
          </div>
        )}

        {/* STEP 1: CHOOSE FACILITY */}
        {bookingStep === 1 && (
          <div className="space-y-6 mv-fade-up">
            <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
              <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0 mv-scroll shrink-0">
                {["All", "Govt. Hospital", "Private Hospital", "Clinic", "Medical Center", "Ladies Special"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFacilityFilter(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer ${
                      facilityFilter === cat 
                        ? "bg-amber-500 border-amber-500 text-white shadow-sm" 
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto max-w-md">
                <select 
                  value={sortBy} 
                  onChange={e => setSortBy(e.target.value)}
                  className="text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-slate-700 cursor-pointer shadow-sm w-full sm:w-auto shrink-0 mv-select transition-all"
                >
                  <option value="default">Default Sorting</option>
                  <option value="nearest">Sort by Nearest to Me</option>
                </select>
                
                <div className="flex items-center relative flex-1 bg-white rounded-xl border border-slate-200 px-3 py-2 shadow-sm w-full">
                  <Search size={15} className="text-slate-400 mr-2" />
                  <input 
                    placeholder="Search name or location..."
                    className="w-full text-xs text-slate-700 bg-transparent outline-none placeholder:text-slate-400"
                    value={searchFacility}
                    onChange={(e) => setSearchFacility(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {filteredFacilities.length === 0 ? (
              <Card className="p-12 text-center border-dashed border-2 bg-white">
                <Building2 size={36} className="text-slate-300 mx-auto mb-2 animate-pulse" />
                <p className="text-sm font-semibold text-slate-500">No medical centers matched your criteria</p>
                <p className="text-xs text-slate-400 mt-1">Try resetting the filter or typing another keyword</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredFacilities.map((facility) => (
                  <Card key={facility.id} className="p-5 hover:border-amber-400 hover:shadow-md hover:shadow-amber-50/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
                    <div className="flex items-start md:items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <Building2 size={20} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base font-bold text-slate-700 truncate">{facility.name}</h4>
                          <Badge tone={
                            facility.type.includes("Govt") ? "emerald" :
                            facility.type.includes("Private") ? "blue" :
                            facility.type.includes("Ladies") ? "red" : "cyan"
                          }>
                            {facility.type === "Medical Center" ? "Pharmacy Store" : facility.type}
                          </Badge>
                          <span className="bg-slate-50 text-slate-500 border border-slate-200 text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm">
                            {getHaversineDistance(PATIENT_COORDS, facility.coords).toFixed(1)} km away
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1.5">
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <MapPin size={13} className="text-slate-400 shrink-0" /> {facility.address}
                          </p>
                          <a 
                            href={getGoogleMapsLink(facility.name, facility.address)} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs text-amber-600 hover:underline flex items-center gap-0.5 font-bold cursor-pointer shrink-0"
                          >
                            <Map size={12} className="text-amber-500 shrink-0" /> View Map Location (Google Maps)
                          </a>
                        </div>
                        {facility.doctors && facility.doctors.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mr-1">Doctors Available:</span>
                            {Array.from(new Set(facility.doctors.map(d => d.specialty))).map((spec, i) => (
                              <span key={i} className="bg-slate-100/80 text-slate-600 border border-slate-200/50 text-[10px] px-2 py-0.5 rounded-md font-semibold">
                                {spec}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="shrink-0 flex items-center justify-end w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <PrimaryButton 
                        onClick={() => handleFacilitySelect(facility)}
                        className="w-full md:w-auto cursor-pointer"
                      >
                        {isPharmacyFacility(facility) ? "Order Medicines" : "Select & Choose Doctors"}
                      </PrimaryButton>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 2 (A): SELECT DOCTOR & SCHEDULE */}
        {bookingStep === 2 && !isMedicineOrder && (
          <div className="space-y-6 mv-fade-up">
            <div className="p-5 bg-amber-50/60 border border-amber-200/60 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0"><Building2 size={16} /></div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 leading-snug">{selectedFacility?.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedFacility?.address} · {selectedFacility?.type}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <a 
                    href={getGoogleMapsLink(selectedFacility?.name, selectedFacility?.address)} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer flex-1 sm:flex-none"
                  >
                    <Map size={13} className="text-amber-500" /> Directions Map
                  </a>
                  <GhostButton className="flex-1 sm:flex-none justify-center" onClick={() => setBookingStep(1)}>Change Facility</GhostButton>
                </div>
              </div>

              {selectedFacility?.beds && selectedFacility.type !== "Clinic" && selectedFacility.type !== "Medical Center" && !selectedFacility.type?.toLowerCase().includes("clinic") && (
                <div className="p-4 bg-white/80 rounded-xl border border-amber-100/50 flex flex-col md:flex-row gap-3.5">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block md:mt-2 shrink-0">Emergency Capacity:</span>
                  <div className="grid grid-cols-3 gap-2 w-full text-center">
                    <div className={`p-2 rounded-lg border flex flex-col justify-center min-h-[64px] ${
                      selectedFacility.beds.icu > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-red-50 text-red-700 border-red-150 animate-pulse"
                    }`}>
                      <p className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wide opacity-80">ICU Beds</p>
                      <p className="text-xs sm:text-base font-extrabold mt-0.5">{selectedFacility.beds.icu > 0 ? `${selectedFacility.beds.icu} Free` : "Full"}</p>
                    </div>
                    <div className={`p-2 rounded-lg border flex flex-col justify-center min-h-[64px] ${
                      selectedFacility.beds.ventilator > 0 ? "bg-amber-50 text-amber-700 border-amber-100" : "bg-red-50 text-red-700 border-red-150 animate-pulse"
                    }`}>
                      <p className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wide opacity-80">Vents</p>
                      <p className="text-xs sm:text-base font-extrabold mt-0.5">{selectedFacility.beds.ventilator > 0 ? `${selectedFacility.beds.ventilator} Free` : "None"}</p>
                    </div>
                    <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 flex flex-col justify-center min-h-[64px]">
                      <p className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wide opacity-80">General</p>
                      <p className="text-xs sm:text-base font-extrabold mt-0.5">{selectedFacility.beds.general} Free</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
              <div className="flex items-center relative flex-1 bg-white rounded-xl border border-slate-200 px-3 py-2 shadow-sm">
                <Search size={15} className="text-slate-400 mr-2" />
                <input 
                  placeholder="Search doctor by name..."
                  className="w-full text-xs text-slate-700 bg-transparent outline-none placeholder:text-slate-400"
                  value={searchDoctor}
                  onChange={(e) => setSearchDoctor(e.target.value)}
                />
              </div>

              <select
                value={doctorSpecialtyFilter}
                onChange={(e) => setDoctorSpecialtyFilter(e.target.value)}
                className="text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-slate-700 cursor-pointer shadow-sm w-full md:w-auto min-w-[150px] mv-select transition-all animate-fade-in"
              >
                <option value="All">All Specialties</option>
                {availableSpecialties.map((spec) => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>

              <select
                value={doctorRatingFilter}
                onChange={(e) => setDoctorRatingFilter(e.target.value)}
                className="text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-slate-700 cursor-pointer shadow-sm w-full md:w-auto min-w-[140px] mv-select transition-all"
              >
                <option value="All">All Ratings</option>
                <option value="4.9">4.9 ★ & Above</option>
                <option value="4.8">4.8 ★ & Above</option>
                <option value="4.5">4.5 ★ & Above</option>
              </select>
            </div>

            {filteredDoctors.length === 0 ? (
              <Card className="p-12 text-center border-dashed border-2 bg-white">
                <User size={36} className="text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-500">No doctors matched your criteria</p>
                <p className="text-xs text-slate-400 mt-1">Try refining your keyword search</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredDoctors.map((doctor) => {
                  const isSelectedDoc = selectedDoctor?.id === doctor.id;
                  const isClinic = isClinicFacility(selectedFacility);
                  const doctorWorkingHours = doctor.workingHours || (isClinic ? "09:00 AM – 05:00 PM" : null);
                  const doctorLunchTime = doctor.lunchTime || (isClinic ? "01:00 PM – 02:00 PM" : null);
                  const doctorSlots = getDoctorSlots(doctor, isClinic);

                  return (
                    <Card key={doctor.id} className={`p-5 border transition-all bg-white ${isSelectedDoc ? "border-amber-400 shadow-sm" : ""}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-3">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                            {doctor.name.split(" ").slice(-1)[0][0]}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-700">{doctor.name}</p>
                            <p className="text-xs text-slate-400 mt-0.5">{doctor.specialty} · Rating {doctor.rating}⭐ · Consultation Fee: {doctor.fee}</p>
                            {isClinic && (
                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                                  <Clock size={12} className="text-emerald-600" />
                                  Available: {doctorWorkingHours}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
                                  <Clock size={12} className="text-amber-600" />
                                  Lunch Break: {doctorLunchTime}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <GhostButton 
                          className={isSelectedDoc ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 border-transparent cursor-pointer shadow-sm shadow-amber-500/20" : "cursor-pointer"}
                          onClick={() => {
                            setSelectedDoctor(doctor);
                            if (isClinic) {
                              setSelectedDate(todayFormatted.formatted);
                              setCustomFromTime("09:00");
                              setCustomToTime("10:00");
                              setSelectedTime("09:00 AM - 10:00 AM");
                            } else {
                              setSelectedDate("");
                              setSelectedTime("");
                            }
                          }}
                        >
                          {isSelectedDoc ? "Doctor Selected" : "Select Doctor"}
                        </GhostButton>
                      </div>

                      {isSelectedDoc && (
                        <div className="mt-5 pt-5 border-t border-slate-100/80 space-y-4 mv-fade-up">
                          {/* DATE SELECTION: Hospital shows multi-day picker; Clinic auto-scheduled */}
                          {!isClinic && (
                            <div>
                              <p className="text-xs font-semibold text-slate-500 mb-2">Choose Date</p>
                              <div className="flex gap-2 overflow-x-auto pb-1.5 mv-scroll">
                                {dateOptions.map((opt) => {
                                  const dateSelected = selectedDate === opt.formatted;
                                  return (
                                    <button
                                      key={opt.formatted}
                                      type="button"
                                      onClick={() => setSelectedDate(opt.formatted)}
                                      className={`px-3.5 py-2 rounded-xl text-center border shrink-0 transition-all flex flex-col items-center min-w-[75px] cursor-pointer ${
                                        dateSelected 
                                          ? "bg-amber-500 border-amber-500 text-white shadow-sm" 
                                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                                      }`}
                                    >
                                      <span className="text-[10px] uppercase font-semibold opacity-80">{opt.dayName}</span>
                                      <span className="text-sm font-extrabold mt-0.5">{opt.dayNum}</span>
                                      <span className="text-[9px] font-semibold">{opt.month}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {selectedDate && (
                            <div className="mv-fade-up space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-bold text-slate-700">
                                  {isClinic ? "Select Consultation Time (Custom 1-Hour Slot)" : "Available Time Slots"}
                                </p>
                                {isClinic && (
                                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                                    <Clock size={12} className="text-amber-500" />
                                    Gap: Exactly 1 Hour · Lunch (01:00 PM – 02:00 PM) Excluded
                                  </span>
                                )}
                              </div>

                              {isClinic ? (
                                <div className="p-4 bg-slate-50/80 border border-slate-200/90 rounded-2xl space-y-3.5">
                                  {/* Normal 12-Hour Clock System: From - To with AM / PM */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    {/* From Time Control */}
                                    <div className="p-3.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
                                      <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                          <Clock size={13} className="text-amber-500" />
                                          <span>From (Start Time):</span>
                                        </label>
                                        <span className="text-xs font-black text-amber-700 font-mono bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                          {fromParts.hour}:{fromParts.minute} {fromParts.period}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-1.5">
                                        {/* Hour Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Hour</label>
                                          <select
                                            value={fromParts.hour}
                                            onChange={(e) => handleUpdateFromTime(e.target.value, fromParts.minute, fromParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-black text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                                          >
                                            {["01","02","03","04","05","06","07","08","09","10","11","12"].map((h) => (
                                              <option key={h} value={h}>{h}</option>
                                            ))}
                                          </select>
                                        </div>

                                        <span className="font-black text-slate-300 text-lg self-end pb-1.5">:</span>

                                        {/* Minute Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Min</label>
                                          <select
                                            value={fromParts.minute}
                                            onChange={(e) => handleUpdateFromTime(fromParts.hour, e.target.value, fromParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-black text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                                          >
                                            {["00","05","10","15","20","25","30","35","40","45","50","55"].map((m) => (
                                              <option key={m} value={m}>{m}</option>
                                            ))}
                                          </select>
                                        </div>

                                        {/* AM / PM Segment */}
                                        <div className="self-end">
                                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">AM / PM</label>
                                          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateFromTime(fromParts.hour, fromParts.minute, "AM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                                                fromParts.period === "AM" ? "bg-amber-500 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                                              }`}
                                            >
                                              AM
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateFromTime(fromParts.hour, fromParts.minute, "PM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                                                fromParts.period === "PM" ? "bg-amber-500 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                                              }`}
                                            >
                                              PM
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                      <p className="text-[10px] text-slate-400 font-medium">Duty begins 09:00 AM</p>
                                    </div>

                                    {/* To Time Control */}
                                    <div className="p-3.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
                                      <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                          <Clock size={13} className="text-emerald-500" />
                                          <span>To (End Time):</span>
                                        </label>
                                        <span className="text-xs font-black text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                          {toParts.hour}:{toParts.minute} {toParts.period}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-1.5">
                                        {/* Hour Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Hour</label>
                                          <select
                                            value={toParts.hour}
                                            onChange={(e) => handleUpdateToTime(e.target.value, toParts.minute, toParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-black text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                                          >
                                            {["01","02","03","04","05","06","07","08","09","10","11","12"].map((h) => (
                                              <option key={h} value={h}>{h}</option>
                                            ))}
                                          </select>
                                        </div>

                                        <span className="font-black text-slate-300 text-lg self-end pb-1.5">:</span>

                                        {/* Minute Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Min</label>
                                          <select
                                            value={toParts.minute}
                                            onChange={(e) => handleUpdateToTime(toParts.hour, e.target.value, toParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-black text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                                          >
                                            {["00","05","10","15","20","25","30","35","40","45","50","55"].map((m) => (
                                              <option key={m} value={m}>{m}</option>
                                            ))}
                                          </select>
                                        </div>

                                        {/* AM / PM Segment */}
                                        <div className="self-end">
                                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">AM / PM</label>
                                          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateToTime(toParts.hour, toParts.minute, "AM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                                                toParts.period === "AM" ? "bg-emerald-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                                              }`}
                                            >
                                              AM
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateToTime(toParts.hour, toParts.minute, "PM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                                                toParts.period === "PM" ? "bg-emerald-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                                              }`}
                                            >
                                              PM
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                      <p className="text-[10px] text-slate-400 font-medium">Duty ends 05:00 PM · Auto 1-hour gap</p>
                                    </div>
                                  </div>

                                  {/* Validation feedback */}
                                  {customSlotValidation.isValid ? (
                                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800 font-semibold">
                                      <span className="flex items-center gap-1.5">
                                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                                        <span>Accepted 1-Hour Slot: <strong>{customSlotValidation.slotLabel}</strong></span>
                                      </span>
                                      <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                                        Duration: 60 mins
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-xs text-amber-800 font-semibold">
                                      <AlertCircle size={15} className="text-amber-600 shrink-0" />
                                      <span>{customSlotValidation.reason}</span>
                                    </div>
                                  )}

                                  {/* Quick 1-Hour Presets */}
                                  <div>
                                    <p className="text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                                      Quick Select 1-Hour Preset:
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {[
                                        { label: "09:00 AM – 10:00 AM", from: "09:00", to: "10:00" },
                                        { label: "10:00 AM – 11:00 AM", from: "10:00", to: "11:00" },
                                        { label: "11:00 AM – 12:00 PM", from: "11:00", to: "12:00" },
                                        { label: "12:00 PM – 01:00 PM", from: "12:00", to: "13:00" },
                                        { label: "02:00 PM – 03:00 PM", from: "14:00", to: "15:00" },
                                        { label: "03:00 PM – 04:00 PM", from: "15:00", to: "16:00" },
                                        { label: "04:00 PM – 05:00 PM", from: "16:00", to: "17:00" }
                                      ].map((preset) => {
                                        const isSelectedPreset = customFromTime === preset.from && customToTime === preset.to;
                                        return (
                                          <button
                                            key={preset.label}
                                            type="button"
                                            onClick={() => {
                                              setCustomFromTime(preset.from);
                                              setCustomToTime(preset.to);
                                            }}
                                            className={`py-1.5 px-2.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                                              isSelectedPreset
                                                ? "bg-amber-500 border-amber-500 text-white shadow-2xs"
                                                : "bg-white border-slate-200 text-slate-600 hover:border-amber-300 hover:bg-amber-50/30"
                                            }`}
                                          >
                                            {preset.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                  {doctorSlots.map((slot) => {
                                    const isSlotSelected = selectedTime === slot;
                                    return (
                                      <button
                                        key={slot}
                                        type="button"
                                        onClick={() => setSelectedTime(slot)}
                                        className={`py-2.5 px-3 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                                          isSlotSelected 
                                            ? "bg-amber-500 border-amber-500 text-white shadow-sm" 
                                            : "bg-white border-slate-200 text-slate-700 hover:border-amber-300 hover:bg-amber-50/30"
                                        }`}
                                      >
                                        {slot}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}

                          {selectedDate && selectedTime && (!isClinic || customSlotValidation.isValid) && (
                            <div className="flex justify-end pt-3 mv-fade-up">
                              <PrimaryButton onClick={() => setBookingStep(3)}>
                                Next: Confirm Details <ArrowRight size={15} />
                              </PrimaryButton>
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP 2 (B): MEDICINE ORDER DESK (With RxTerms Autocomplete) */}
        {bookingStep === 2 && isMedicineOrder && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mv-fade-up">
            <div className="lg:col-span-1 space-y-4">
              <Card className="p-5 bg-white">
                <h3 className="mv-display font-extrabold text-slate-800 text-sm mb-3">Add Medicines</h3>
                <form onSubmit={handleAddToCart} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Medicine Name (RxTerms API)</label>
                    <RxTermsAutocompleteInput 
                      placeholder="Type medicine name (e.g. be...)"
                      value={medNameInput}
                      onChange={setMedNameInput}
                      onSelectSuggestion={(val) => setMedNameInput(val)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Quantity</label>
                    <input 
                      required
                      type="number"
                      min={1}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-700"
                      value={medQtyInput}
                      onChange={e => setMedQtyInput(e.target.value)}
                    />
                  </div>
                  <PrimaryButton type="submit" icon={Plus} className="w-full justify-center">
                    Add to Cart
                  </PrimaryButton>
                </form>
              </Card>

              {/* Available Pharmacy Inventory Catalog */}
              <Card className="p-5 bg-white space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="mv-display font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                    <Boxes size={15} className="text-amber-500 hover:scale-110 transition-transform" /> Pharmacy Stock Catalog
                  </h3>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    {selectedPharmacyInventory.length} in stock
                  </span>
                </div>
                {selectedPharmacyInventory.length === 0 ? (
                  <p className="text-[11px] text-slate-400 font-medium py-3 text-center">Loading pharmacy catalog...</p>
                ) : (
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1 mv-scroll">
                    {selectedPharmacyInventory.map((item, idx) => (
                      <div 
                        key={item.id || idx} 
                        className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50/80 hover:bg-amber-50/50 border border-slate-150/70 hover:border-amber-200 transition-all select-none group"
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <p className="text-xs font-bold text-slate-800 truncate capitalize group-hover:text-amber-700 transition-colors">{item.name}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {item.discount > 0 ? (
                              <>
                                <span className="text-[11px] font-extrabold text-amber-600">₹{item.price}</span>
                                <span className="text-[9px] text-slate-400 line-through font-medium">₹{item.originalPrice}</span>
                                <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-1 py-0.2 rounded border border-emerald-100 leading-none">
                                  {item.discount}% OFF
                                </span>
                              </>
                            ) : (
                              <span className="text-[11px] font-extrabold text-slate-700">₹{item.price}</span>
                            )}
                            {item.category && (
                              <span className="text-[9px] text-slate-400 font-medium truncate hidden sm:inline">
                                · {item.category}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setMedNameInput(item.name);
                              setMedQtyInput(1);
                            }}
                            className="text-[10px] font-bold text-slate-600 bg-white border border-slate-200 hover:border-slate-300 px-2 py-1 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                            title="Set as name in form"
                          >
                            Select
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddCatalogItemDirectly(item)}
                            className="text-[10px] font-extrabold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 px-2.5 py-1 rounded-lg shadow-xs hover:shadow transition-all flex items-center gap-1 cursor-pointer"
                            title="Add 1 unit to cart immediately"
                          >
                            <Plus size={11} /> Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

            </div>

            {/* Shopping Cart List */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="p-5 bg-white">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-3">
                  <h3 className="mv-display font-extrabold text-slate-800 text-base flex items-center gap-2">
                    <Pill size={18} className="text-amber-600" /> Medicine Shopping Cart
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-semibold">{medCart.length} item(s)</span>
                    {medCart.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setMedCart([])}
                        className="text-[10px] font-bold text-slate-400 hover:text-red-500 underline transition-colors cursor-pointer"
                      >
                        Clear Cart
                      </button>
                    )}
                  </div>
                </div>

                {medCart.length === 0 ? (
                  <div className="py-8 text-center space-y-3">
                    <EmptyState 
                      icon={Pill} 
                      title="Your cart is empty" 
                      detail="Add any medicine using the form on the left, pick from the live catalog list, or type any custom brand (e.g. Dolo 650)." 
                    />
                    <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                      <span className="text-[11px] text-slate-400 font-medium">Quick Add:</span>
                      {["Dolo 650", "Paracetamol 500mg", "Amoxicillin 500mg", "Cetirizine 10mg", "Combiflam"].map(m => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            handleQuickAddMedicine(m);
                            setMedNameInput(m);
                            setMedQtyInput(1);
                          }}
                          className="text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/60 px-2 py-0.5 rounded-md transition-colors cursor-pointer"
                        >
                          + {m}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="divide-y divide-slate-100">
                      {medCart.map((item) => (
                        <div key={item.id} className="flex justify-between items-center py-3">
                          <div className="min-w-0 pr-3">
                            <p className="text-sm font-semibold text-slate-800 capitalize truncate">{item.name}</p>
                            <p className="text-xs text-slate-400 mt-0.5 flex items-center flex-wrap gap-2">
                              <span>₹{item.price} each</span>
                              {item.discount > 0 && (
                                <span className="font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded text-[9px] border border-emerald-100">
                                  {item.discount}% OFF (Save ₹{((item.originalPrice || item.price) - item.price) * item.qty})
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {/* Quantity buttons */}
                            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                              <button 
                                type="button"
                                onClick={() => handleUpdateCartQty(item.id, -1)}
                                className="px-2 py-1 text-slate-500 hover:text-amber-600 hover:bg-amber-50 text-xs font-bold transition-colors cursor-pointer"
                                title="Decrease quantity"
                              >
                                -
                              </button>
                              <span className="px-2 py-1 text-xs font-bold text-slate-700 min-w-[22px] text-center bg-white">{item.qty}</span>
                              <button 
                                type="button"
                                onClick={() => handleUpdateCartQty(item.id, 1)}
                                className="px-2 py-1 text-slate-500 hover:text-amber-600 hover:bg-amber-50 text-xs font-bold transition-colors cursor-pointer"
                                title="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-sm font-bold text-slate-800 min-w-[55px] text-right">₹{item.price * item.qty}</span>
                            <button 
                              type="button" 
                              onClick={() => handleRemoveFromCart(item.id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 cursor-pointer transition-colors"
                              title="Remove item"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-slate-200 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-slate-500">Cart Total Sum:</span>
                        <span className="text-xl font-extrabold text-amber-600">₹{cartTotalSum}</span>
                      </div>
                      
                      <div className="flex justify-end gap-2">
                        <GhostButton onClick={() => setBookingStep(1)}>Back to Facilities</GhostButton>
                        <PrimaryButton onClick={() => setBookingStep(3)}>
                          Proceed to Checkout <ArrowRight size={15} />
                        </PrimaryButton>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}

        {/* STEP 3: CONFIRM DETAILS */}
        {bookingStep === 3 && (
          <div className="max-w-xl mx-auto space-y-6 mv-fade-up">
            <Card className="p-6 border-t-4 border-t-amber-500 bg-white">
              <h3 className="mv-display font-extrabold text-slate-800 text-lg mb-4 text-center">
                Review {isMedicineOrder ? "Order" : "Booking"} Summary
              </h3>
              
              {!isMedicineOrder ? (
                <div className="space-y-4 divide-y divide-slate-100">
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-slate-400">Medical Facility</span>
                    <span className="text-sm font-semibold text-slate-700 text-right">{selectedFacility?.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-slate-400">Doctor</span>
                    <span className="text-sm font-semibold text-slate-700 text-right">{selectedDoctor?.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-slate-400">Specialty</span>
                    <span className="text-sm font-semibold text-slate-700 text-right">{selectedDoctor?.specialty}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-slate-400">Appointment Date</span>
                    <span className="text-sm font-semibold text-slate-700 text-right">{selectedDate}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-slate-400">Timeslot</span>
                    <span className="text-sm font-semibold text-slate-700 text-right">{selectedTime}</span>
                  </div>
                  {isClinicFacility(selectedFacility) && (
                    <div className="flex justify-between items-center py-2.5 bg-amber-50/70 -mx-6 px-6 border-y border-amber-200/60">
                      <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                        <Clock size={13} className="text-amber-600" /> Clinic Queue Token
                      </span>
                      <span className="text-xs font-extrabold text-amber-800 bg-amber-200/50 px-2 py-0.5 rounded-lg border border-amber-300/60">
                        Auto-assigned upon payment
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-slate-400">Consultation Fee</span>
                    <span className="text-sm font-bold text-slate-800 text-right">{selectedDoctor?.fee}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="text-xs font-medium text-slate-400">Pharmacy Center</span>
                    <span className="text-sm font-semibold text-slate-700">{selectedFacility?.name}</span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Ordered Items List:</p>
                    <div className="max-h-48 overflow-y-auto divide-y divide-slate-50 pr-1 mv-scroll">
                      {medCart.map(item => (
                        <div key={item.id} className="flex justify-between items-center py-2 text-xs">
                          <span className="text-slate-700 font-semibold capitalize">{item.name} (x{item.qty})</span>
                          <span className="text-slate-500 font-bold">₹{item.price * item.qty}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                    <span className="text-xs font-medium text-slate-400">Delivery Location</span>
                    <span className="text-xs font-semibold text-slate-600 truncate max-w-xs">{patient?.address || "Registered Address"}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                    <span className="text-sm font-bold text-slate-500">Grand Total Sum:</span>
                    <span className="text-lg font-extrabold text-amber-600">₹{cartTotalSum}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 mt-6 pt-2">
                <GhostButton className="justify-center" onClick={() => setBookingStep(2)}>
                  Edit Items/Slots
                </GhostButton>
                <button
                  type="button"
                  onClick={proceedToUniversalCheckout}
                  className="flex-1 py-3 px-6 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  Payment
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* STEP 4: PAYMENT GATEWAY */}
        {bookingStep === 4 && (
          <div className="max-w-md mx-auto space-y-6 mv-fade-up">
            <Card className="p-6 bg-white relative overflow-hidden">
              <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="mv-display font-bold text-slate-800 text-base">Secure Gateway Checkout</h3>
                  <p className="text-xs text-slate-400 mt-0.5">MediVerse Secure Payments</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Total Due</span>
                  <span className="text-lg font-extrabold text-amber-600">
                    {isMedicineOrder ? `₹${cartTotalSum}` : selectedDoctor?.fee}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-5">
                <button
                  type="button"
                  onClick={() => setPaymentMode("card")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    paymentMode === "card" ? "bg-amber-500 border-amber-500 text-white" : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  Credit/Debit Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode("upi")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    paymentMode === "upi" ? "bg-amber-500 border-amber-500 text-white" : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  UPI Payment
                </button>
              </div>

              <form onSubmit={handleProcessPayment} className="space-y-4">
                {paymentMode === "card" ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Card Holder Name</label>
                      <input 
                        required 
                        type="text" 
                        placeholder="Ananya Sharma" 
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-700"
                        value={cardHolder}
                        onChange={e => setCardHolder(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Card Number</label>
                      <input 
                        required 
                        type="text" 
                        placeholder="4532 8820 9910 8271" 
                        maxLength={19}
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-700"
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Expiration Date</label>
                        <input 
                          required 
                          type="text" 
                          placeholder="MM/YY" 
                          maxLength={5}
                          className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-700"
                          value={expiry}
                          onChange={e => setExpiry(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">CVV Security Code</label>
                        <input 
                          required 
                          type="password" 
                          placeholder="•••" 
                          maxLength={3}
                          className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-700"
                          value={cvv}
                          onChange={e => setCvv(e.target.value)}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-semibold text-slate-500">Clinic Verified UPI Address</label>
                        <button 
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(clinicPaymentSettings.upiId || "careplus@upi");
                            showToast("Clinic UPI ID copied to clipboard!");
                          }}
                          className="text-[10px] text-amber-600 hover:underline font-bold cursor-pointer flex items-center gap-1"
                        >
                          <Copy size={11} /> Copy UPI ID
                        </button>
                      </div>
                      <input 
                        type="text" 
                        readOnly
                        value={clinicPaymentSettings.upiId || "careplus@upi"}
                        className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700"
                      />
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                      <p className="text-[10px] text-slate-500 font-semibold">Scan QR in any payment app (GPay / PhonePe / Paytm / BHIM)</p>
                      {clinicPaymentQrDataUrl ? (
                        <img 
                          src={clinicPaymentQrDataUrl} 
                          alt="Clinic Payment QR" 
                          className="h-28 w-28 mx-auto border border-slate-200/80 rounded-xl mt-2 bg-white p-1 shadow-2xs" 
                        />
                      ) : (
                        <div className="h-28 w-28 bg-white mx-auto border border-slate-200/60 rounded-xl mt-2 flex items-center justify-center text-slate-400 font-semibold text-xs">
                          Loading QR...
                        </div>
                      )}
                      <p className="text-[10px] text-emerald-600 font-bold mt-1">Verified: {clinicPaymentSettings.clinicName || "CarePlus Clinic"} Desk</p>
                    </div>
                  </div>
                )}

                <div className="pt-3">
                  <PrimaryButton 
                    type="submit" 
                    className="w-full justify-center text-center cursor-pointer"
                    disabled={isProcessingPayment}
                  >
                    {isProcessingPayment ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Encrypting & Processing...
                      </span>
                    ) : `Pay & Place Order (${isMedicineOrder ? `₹${cartTotalSum}` : selectedDoctor?.fee})`}
                  </PrimaryButton>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* STEP 5: BOOKING CONFIRMED SUCCESS PANEL */}
        {bookingStep === 5 && (
          <div className="max-w-lg mx-auto space-y-6 mv-fade-up">
            <Card className="p-8 text-center bg-white border-t-4 border-t-emerald-500">
              <div className="h-16 w-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="mv-display font-extrabold text-slate-800 text-xl">
                {isMedicineOrder ? "Medicine Order Dispatched!" : "Booking & Payment Confirmed!"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {isMedicineOrder 
                  ? "Your order has been sent to delivery. Receipt sent to your email." 
                  : "Your reservation is active. Receipts were sent to email."
                }
              </p>

              {!isMedicineOrder ? (
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-left space-y-3 mt-6">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Physician</span>
                    <span className="text-sm font-bold text-slate-700">{selectedDoctor?.name} ({selectedDoctor?.specialty})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Date / Time</span>
                      <span className="text-xs font-semibold text-slate-600">{selectedDate} at {selectedTime}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Location</span>
                      <span className="text-xs font-semibold text-slate-600 truncate block">{selectedFacility?.name}</span>
                    </div>
                  </div>
                  
                  {isClinicFacility(selectedFacility) && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-black text-amber-900 tracking-wider">Clinic Queue Spot</span>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          {selectedClinicQueue?.patientsAhead !== undefined ? selectedClinicQueue.patientsAhead : 1} patient(s) ahead · {selectedClinicQueue?.estimatedWait || "15 mins wait"}
                        </p>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-white font-extrabold text-sm shadow-xs">
                        {selectedClinicQueue?.queueNumber || "Q1"}
                      </span>
                    </div>
                  )}
                  
                  <div className="pt-2.5 border-t border-slate-200/50 flex flex-col gap-2">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                          <Phone size={13} className="text-amber-500 shrink-0" /> Phone: {selectedDoctor?.phone}
                        </span>
                        <a 
                          href={getGoogleMapsLink(selectedFacility?.name, selectedFacility?.address)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-amber-600 hover:underline flex items-center gap-0.5 font-bold"
                        >
                          <Map size={11} className="text-amber-500" /> Open real directions in Google Maps
                        </a>
                      </div>
                      <Badge tone="emerald">Paid</Badge>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-left space-y-3 mt-6">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Pharmacy Source</span>
                    <span className="text-sm font-bold text-slate-700">{selectedFacility?.name}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Delivery Mode</span>
                      <span className="text-xs font-semibold text-slate-600">Home Delivery (2 hrs)</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Payment status</span>
                      <span className="text-xs font-bold text-emerald-600">Paid ₹{cartTotalSum}</span>
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200/50">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold block">Home Address</span>
                    <span className="text-xs text-slate-600 font-medium block">{patient.address}</span>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200/50 flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                      <Phone size={13} className="text-amber-500 shrink-0" /> Contact Store: {selectedFacility?.phone}
                    </span>
                    <a 
                      href={getGoogleMapsLink(selectedFacility?.name, selectedFacility?.address)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-amber-600 hover:underline flex items-center gap-0.5 font-bold"
                    >
                      <Map size={11} className="text-amber-500" /> View Store Map Location
                    </a>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mt-6">
                <GhostButton 
                  onClick={() => {
                    setIsBooking(false);
                    setBookingStep(1);
                    onOpenChat(selectedFacility?.name);
                  }}
                  icon={MessageSquare}
                  className="justify-center flex cursor-pointer"
                >
                  Chat with Support
                </GhostButton>
                <GhostButton 
                  onClick={() => {
                    showToast(`Delivery rider alert dispatched!`);
                  }}
                  icon={Clock}
                  className="justify-center text-amber-700 border-amber-200 hover:bg-amber-50/60 flex cursor-pointer"
                >
                  Track Delivery
                </GhostButton>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <PrimaryButton className="w-full justify-center" onClick={() => {
                  setIsBooking(false);
                  setBookingStep(1);
                  go("dashboard");
                }}>
                  Return to Dashboard
                </PrimaryButton>
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Appointments & Pharmacy Orders" 
        subtitle="Book care slots, consult doctors, and order home medicine packages" 
        action={<PrimaryButton icon={Plus} onClick={() => setIsBooking(true)}>Book or Order Now</PrimaryButton>} 
      />
      <div className="flex gap-2">
        {["upcoming", "past", "medicine orders"].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-colors cursor-pointer ${tab === t ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/25" : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
            {t}
          </button>
        ))}
      </div>
      
      {tab === "medicine orders" ? (
        <div className="space-y-3">
          {medicineOrders.length === 0 ? (
            <Card className="p-8 text-center">
              <EmptyState icon={Pill} title="No medicine orders found" detail="Order medicines from pharmacies to see them listed here." />
            </Card>
          ) : (
            medicineOrders.map((ord) => (
              <Card key={ord.id} className="p-4 flex flex-col gap-3.5 mv-fade-up bg-white">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-start gap-3">
                    <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5"><Pill size={18} /></div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-700 leading-snug">{ord.facility}</p>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">Order ID: {ord.id} · Items: <span className="text-slate-600 font-medium capitalize">{ord.items}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center sm:items-end gap-3 sm:gap-4 justify-between sm:justify-end w-full sm:w-auto shrink-0 pl-1 sm:pl-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-100/60">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold text-slate-600">{ord.date}</p>
                      <p className="text-sm font-bold text-slate-800 mt-0.5">₹{ord.total}</p>
                    </div>
                    <Badge tone={statusTone(ord.status)}>{ord.status}</Badge>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                      <Phone size={13} className="text-amber-500 shrink-0" /> Store Contact: <a href={`tel:${ord.phone}`} className="text-amber-600 hover:underline font-bold">{ord.phone}</a>
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => onOpenChat(ord.facility)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
                    >
                      <MessageSquare size={13} className="text-amber-500" /> Chat with Store
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        showToast(`Dispatched courier tracking link: Courier is on its way to your home address!`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-amber-600 cursor-pointer"
                    >
                      Track Delivery
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        if (setMedicineOrders) {
                          setMedicineOrders(prev => prev.filter(item => item.id !== ord.id));
                        }
                        showToast(`Order #${ord.id} removed.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 text-xs font-bold text-red-600 cursor-pointer"
                    >
                      <Trash2 size={13} className="text-red-500" /> Remove
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {data.length === 0 ? (
            <Card className="p-8 text-center">
              <EmptyState icon={CalendarDays} title="No active bookings found" detail="Click 'Book or Order Now' to schedule care slots or order medicines." />
            </Card>
          ) : (
            data.map((a) => (
              <Card key={a.id} className="p-4 flex flex-col gap-3.5 mv-fade-up bg-white">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-start gap-3">
                    <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5"><Stethoscope size={18} /></div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-700 leading-snug">{a.doctor}</p>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{a.specialty} · {a.mode} · {a.facility}</p>
                      {a.workingHours && (
                        <p className="text-[11px] text-emerald-700 font-semibold mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded text-emerald-700 border border-emerald-200/60">
                            <Clock size={11} className="text-emerald-600" /> Available: {a.workingHours}
                          </span>
                          {a.lunchTime && (
                            <span className="inline-flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded text-amber-700 border border-amber-200/60">
                              <Clock size={11} className="text-amber-600" /> Lunch: {a.lunchTime}
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center sm:items-end gap-3 sm:gap-4 justify-between sm:justify-end w-full sm:w-auto shrink-0 pl-1 sm:pl-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-100/60">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold text-slate-600">{a.date}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{a.time}</p>
                    </div>
                    <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                  </div>
                </div>
                
                {/* LIVE CLINIC QUEUE TELEMETRY & REMOTE WAITING */}
                <div className="p-4 bg-gradient-to-r from-amber-50/70 to-orange-50/50 border border-amber-200/80 rounded-2xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-amber-500 text-white font-black text-xs shadow-2xs">
                        Queue Ticket: {a.queueNumber || (liveQueueTicket?.queueNumber || "Q-1")}
                      </span>
                      <span className="text-xs font-semibold text-slate-700">
                        Serving Now: <strong className="text-emerald-600">{liveQueueTicket?.nowServing || nowServingNumber || "Q-1"}</strong>
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs font-semibold text-slate-700">
                        {liveQueueTicket?.patientsAhead !== undefined ? liveQueueTicket.patientsAhead : Math.max(0, ((a.id % 5) + 1) - 1)} ahead
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-800 bg-white px-2.5 py-1 rounded-lg border border-amber-200 shadow-2xs flex items-center gap-1">
                        <Clock size={12} className="text-amber-600" />
                        {liveQueueTicket?.estimatedWait || "15–20 mins"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/60">
                    <div className="flex items-center gap-2">
                      {a.status !== "checked-in" ? (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await fetch(`${BACKEND_URL}/api/clinic/queue/checkin`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ appointmentId: a.id, mobile: a.phone || patient?.phone })
                              }).catch(() => {});
                              showToast(`Check-in confirmed for ${a.doctor}! You are now active in the clinic queue.`);
                              if (setUpcomingAppointments) {
                                setUpcomingAppointments(prev => prev.map(item => item.id === a.id ? { ...item, status: "checked-in" } : item));
                              }
                            } catch (e) {
                              showToast("Check-in confirmed!");
                            }
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-2xs cursor-pointer flex items-center gap-1 transition-all"
                        >
                          <CheckCircle2 size={13} /> Check In at Clinic
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-100/70 border border-emerald-300 px-2.5 py-1 rounded-xl text-xs font-bold">
                          <CheckCircle2 size={12} /> Checked In
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewQueue ? onViewQueue({ ...a, doctorName: a.doctor }) : null}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <Eye size={13} /> View Live Queue
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelQueueTicket ? onCancelQueueTicket({ ...a, queueId: a.id }) : null}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <X size={13} /> Cancel
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                      <Phone size={13} className="text-amber-500 shrink-0" /> Contact: <a href={`tel:${a.phone}`} className="text-amber-600 hover:underline font-bold">{a.phone}</a>
                    </span>
                    <a 
                      href={getGoogleMapsLink(a.facility, "")}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-amber-600 hover:underline flex items-center gap-0.5 font-bold cursor-pointer"
                    >
                      <Map size={11} className="text-amber-500" /> View directions on Google Maps
                    </a>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => onOpenChat(a.doctor)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
                    >
                      <MessageSquare size={13} className="text-amber-500" /> Chat
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        showToast(`Late notification alert dispatched to ${a.doctor}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-amber-600 cursor-pointer"
                    >
                      <Clock size={13} className="text-amber-500" /> Send Late Update
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        showToast(`Reschedule request triggered for your appointment with ${a.doctor}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-amber-600 cursor-pointer"
                    >
                      Reschedule
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        if (setUpcomingAppointments) {
                          setUpcomingAppointments(prev => prev.filter(item => item.id !== a.id));
                        }
                        showToast(`Appointment with ${a.doctor} has been cancelled.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 text-xs font-bold text-red-600 cursor-pointer"
                    >
                      <Trash2 size={13} className="text-red-500" /> Cancel
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function RemindersPage({ reminders, setReminders }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [timePeriod, setTimePeriod] = useState("AM");

  const toggle = (id) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, taken: !r.taken } : r)));
  };

  const handleDelete = (id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const handleAddMedicine = (e) => {
    e.preventDefault();
    if (!name || !dosage || !time) return;
    
    const formattedTime = `${time} ${timePeriod}`;
    const newMed = {
      id: Date.now(),
      name,
      dosage,
      time: formattedTime,
      taken: false
    };

    setReminders(prev => [...prev, newMed]);
    setModalOpen(false);
    setName("");
    setDosage("");
    setTime("");
  };

  const takenCount = reminders.filter(r => r.taken).length;
  const totalCount = reminders.length;
  const percent = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

  const adherenceData = [
    { day: "Mon", taken: 3, missed: 0 },
    { day: "Tue", taken: 3, missed: 0 },
    { day: "Wed", taken: 2, missed: 1 },
    { day: "Thu", taken: 3, missed: 0 },
    { day: "Fri", taken: 3, missed: 0 },
    { day: "Sat", taken: 2, missed: 1 },
    { day: "Sun", taken: takenCount, missed: totalCount - takenCount },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Medicine Reminder" 
        subtitle="Today's schedule and weekly adherence tracking" 
        action={<PrimaryButton icon={Plus} onClick={() => setModalOpen(true)}>Add medicine</PrimaryButton>} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <SectionCard title="Today's schedule" icon={Pill}>
            <div className="space-y-3">
              {reminders.length === 0 ? (
                <EmptyState icon={Pill} title="No reminders set" detail="Add your first medicine reminder by clicking 'Add medicine' above." />
              ) : (
                reminders.map((r) => (
                  <div key={r.id} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors bg-white">
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${r.taken ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                        <Pill size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{r.name}</p>
                        <p className="text-xs text-slate-400">{r.dosage} · {r.time}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button 
                        type="button"
                        onClick={() => toggle(r.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          r.taken 
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" 
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {r.taken ? "✓ Taken" : "Mark taken"}
                      </button>
                      <button 
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete reminder"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <Card className="p-5 bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200/50 rounded-2xl">
            <h4 className="mv-display font-bold text-slate-700 text-sm mb-2 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-amber-600" /> Today's Adherence
            </h4>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-3xl font-extrabold text-slate-800">{percent}%</span>
              <span className="text-xs text-slate-400">({takenCount} of {totalCount} taken)</span>
            </div>
            
            <div className="w-full bg-slate-200/60 h-2 rounded-full overflow-hidden mt-3">
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-500" style={{ width: `${percent}%` }} />
            </div>
            
            {percent === 100 && totalCount > 0 && (
              <p className="text-xs font-semibold text-emerald-600 mt-4 flex items-center gap-1">
                🎉 Great job! You've taken all doses for today.
              </p>
            )}
          </Card>

          <SectionCard title="Weekly adherence" icon={Activity}>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adherenceData} margin={{ left: -25, top: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={20} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                  <Bar dataKey="taken" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="missed" stackId="a" fill="#f1f5f9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full mv-fade-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="mv-display font-bold text-slate-800 text-lg">Add Medicine Reminder</h3>
              <button className="text-slate-400 hover:text-slate-600 cursor-pointer" type="button" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddMedicine} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Medicine Name</label>
                <input required type="text" placeholder="e.g. Paracetamol 500mg" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={name} onChange={e => setName(e.target.value)} />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Dosage</label>
                <input required type="text" placeholder="e.g. 1 tablet, 2 drops, 5ml" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={dosage} onChange={e => setDosage(e.target.value)} />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Reminder Time</label>
                  <input required type="text" placeholder="e.g. 08:00, 01:30" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={time} onChange={e => setTime(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Period</label>
                  <select className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={timePeriod} onChange={e => setTimePeriod(e.target.value)}>
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2 justify-end">
                <GhostButton onClick={() => setModalOpen(false)}>Cancel</GhostButton>
                <PrimaryButton type="submit">Add Reminder</PrimaryButton>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

function NotificationsPage({ notifications, setNotifications }) {
  const iconMap = { appointment: CalendarDays, report: FileBarChart, medicine: Pill, vaccine: Syringe };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Notifications" 
        subtitle="Stay on top of everything happening with your care" 
        action={<GhostButton onClick={handleMarkAllRead}>Mark all as read</GhostButton>} 
      />
      <div className="space-y-2">
        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications" detail="You are all caught up!" />
        ) : (
          notifications.map((n, i) => {
            const Icon = iconMap[n.type] || Bell;
            return (
              <Card key={i} className={`p-4 flex items-start gap-3 mv-fade-up bg-white ${n.unread ? "border-amber-200 bg-amber-50/40" : ""}`}>
                <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 text-amber-600 flex items-center justify-center shrink-0"><Icon size={16} /></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-700">{n.title}</p>
                    <span className="text-[11px] text-slate-400">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{n.detail}</p>
                </div>
                {n.unread && <div className="h-2 w-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

function SettingsPage({ patient, setPatient }) {
  const [toggles, setToggles] = useState({ email: true, sms: false, push: true, twofa: true });
  
  const [name, setName] = useState(patient.name || "");
  const [phone, setPhone] = useState(patient.phone || "");
  const [address, setAddress] = useState(patient.address || "");
  const [gender, setGender] = useState(patient.gender || "Male");
  const [dob, setDob] = useState(patient.dob || "");
  const [age, setAge] = useState(patient.age || "");
  const [bloodGroup, setBloodGroup] = useState(patient.bloodGroup || "O+");
  const [height, setHeight] = useState(patient.height || "");
  const [weight, setWeight] = useState(patient.weight || "");
  
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const flip = (k) => setToggles((t) => ({ ...t, [k]: !t[k] }));
  
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updated = {
      ...patient,
      name,
      phone,
      address,
      gender,
      dob,
      age,
      bloodGroup,
      height,
      weight,
    };
    setPatient(updated);

    try {
      const s = JSON.parse(localStorage.getItem("mediverse_session")) || {};
      const userSuffix = s && s.email ? '_' + s.email : (s && s.id ? '_' + s.id : '');
      localStorage.setItem('mediverse_patient' + userSuffix, JSON.stringify(updated));
      localStorage.setItem("mediverse_session", JSON.stringify({
        ...s,
        name,
        phone,
        address,
        gender,
        dob,
        age,
        bloodGroup,
        height,
        weight,
      }));
    } catch (err) {}

    try {
      await fetch(`${BACKEND_URL}/api/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: patient.email,
          name,
          phone,
          address,
          gender,
          dob,
          age,
          bloodGroup,
          height,
          weight,
        }),
      });
    } catch (err) {}

    showBanner("Profile and health vitals saved successfully!");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) return;
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match!", "error");
      return;
    }
    setPatient(prev => ({
      ...prev,
      password: newPassword
    }));
    setPwModalOpen(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showBanner("Password changed successfully!");
  };

  const showBanner = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg("");
    }, 4000);
  };

  const Toggle = ({ k, label, detail }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        {detail && <p className="text-xs text-slate-400 mt-0.5">{detail}</p>}
      </div>
      <button 
        type="button" 
        onClick={() => flip(k)} 
        className={`h-6 w-11 rounded-full transition-colors relative shrink-0 focus:outline-none cursor-pointer ${
          toggles[k] ? "bg-amber-500" : "bg-slate-200"
        }`}
      >
        <span 
          className={`absolute top-1 left-1 h-4 w-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${
            toggles[k] ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage notifications, security and preferences" />
      
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center gap-2 mv-fade-up">
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Account Profile Details" icon={User}>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">User Name (Full Name)</label>
              <input required type="text" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Phone Number</label>
                <input required type="text" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Gender</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {["Male", "Female", "Other"].map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        gender === g
                          ? "bg-amber-500 border-amber-500 text-white"
                          : "border-slate-200 text-slate-700 hover:border-amber-300"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={e => setBloodGroup(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 cursor-pointer bg-white"
                >
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Age (yrs)</label>
                <input type="number" placeholder="e.g. 19" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={age} onChange={e => setAge(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Height</label>
                <input type="text" placeholder="e.g. 175 cm or 5'9''" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={height} onChange={e => setHeight(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Weight</label>
                <input type="text" placeholder="e.g. 68 kg" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700" value={weight} onChange={e => setWeight(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Home Address</label>
              <textarea required rows={2} className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 resize-none" value={address} onChange={e => setAddress(e.target.value)} />
            </div>
            <div className="pt-2">
              <PrimaryButton type="submit">Save Changes</PrimaryButton>
            </div>
          </form>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Notification preferences" icon={Bell}>
            <div className="divide-y divide-slate-50">
              <Toggle k="email" label="Email notifications" detail="Appointment and report updates" />
              <Toggle k="sms" label="SMS notifications" detail="Critical alerts only" />
              <Toggle k="push" label="Push notifications" detail="Real-time reminders on your device" />
            </div>
          </SectionCard>

          <SectionCard title="Security & Authentication" icon={Shield}>
            <div className="divide-y divide-slate-50 mb-4">
              <Toggle k="twofa" label="Two-factor authentication" detail="Extra layer of login security" />
            </div>
            <GhostButton className="w-full justify-center" onClick={() => setPwModalOpen(true)}>Change Account Password</GhostButton>
          </SectionCard>
        </div>
      </div>

      {pwModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full mv-fade-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="mv-display font-bold text-slate-800 text-lg">Change Password</h3>
              <button className="text-slate-400 hover:text-slate-600 cursor-pointer" type="button" onClick={() => setPwModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <PasswordInput 
                label="Current Password"
                placeholder="Enter current password"
                value={oldPassword}
                onChange={e => setOldPassword(e.target.value)}
                required
              />
              <PasswordInput 
                label="New Password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
              />
              <PasswordInput 
                label="Confirm New Password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
              
              <div className="flex gap-2 pt-2 justify-end">
                <GhostButton onClick={() => setPwModalOpen(false)}>Cancel</GhostButton>
                <PrimaryButton type="submit">Update Password</PrimaryButton>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SHELL: SIDEBAR + TOPBAR                                             */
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
          <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200 mt-1 w-fit">
            Patient Care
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
      <aside 
        className={`fixed lg:sticky top-0 h-screen mv-sidebar-matching z-50 flex flex-col transition-all duration-300 ${
          collapsed ? "w-20" : "w-72"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Brand header */}
        <div className="h-18 flex items-center justify-between px-5 border-b border-slate-200/80 shrink-0">
          <div onClick={() => go("dashboard")} className="cursor-pointer">
            <Logo collapsed={collapsed} />
          </div>
          <button 
            className="lg:hidden text-slate-400 hover:text-slate-700 cursor-pointer p-1" 
            type="button" 
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto mv-scroll py-5 px-3 space-y-6">
          {NAV.map((group) => (
            <div key={group.group}>
              {!collapsed && (
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold px-3 mb-2">
                  {group.group}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { go(item.id); setMobileOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
                        isActive 
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white font-extrabold shadow-md shadow-amber-500/25" 
                          : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-800"
                      }`}
                    >
                      <item.icon size={17} className={`shrink-0 ${isActive ? "text-white" : "text-slate-400 group-hover:text-amber-600"}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>




        {/* Footer actions */}
        <div className="p-3 border-t border-slate-200/80 shrink-0 space-y-1">
          <button 
            onClick={() => setCollapsed((c) => !c)} 
            type="button" 
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 text-xs font-bold cursor-pointer transition-colors"
          >
            {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse Navigation</>}
          </button>
          <button 
            onClick={() => {
              localStorage.removeItem("mediverse_session");
              window.location.href = "/auth.html";
            }} 
            type="button" 
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold cursor-pointer transition-colors"
          >
            <LogOut size={16} /> {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ active, setMobileOpen, notifCount, patient, go, globalSearch, setGlobalSearch }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = PAGE_TITLES[active];

  useEffect(() => {
    if (!menuOpen) return;
    const handleClose = () => setMenuOpen(false);
    document.addEventListener("click", handleClose);
    return () => document.removeEventListener("click", handleClose);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 h-18 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-8 gap-4 shadow-2xs">
      <div className="flex items-center gap-3 min-w-0">
        <button 
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer" 
          type="button" 
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden sm:flex">
            <Home size={12} className="text-amber-600" />
            <span>MediVerse</span>
            <ChevronRight size={11} className="text-slate-300" />
            <span className="text-amber-600">{meta?.group || "Patient Care"}</span>
          </div>
          <p className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">
            {meta?.label || "Command Dashboard"}
          </p>
        </div>
      </div>

      {/* Global Interactive Search Input */}
      <div className="hidden md:flex items-center max-w-sm w-full mx-2">
        <div className="relative w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input 
            type="text" 
            placeholder="Search records, medicines, doctors..." 
            value={globalSearch || ""} 
            onChange={(e) => setGlobalSearch(e.target.value)} 
            className="w-full bg-slate-100/90 focus:bg-white text-xs border border-transparent focus:border-amber-400 rounded-xl pl-9 pr-8 py-2.5 text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:shadow-xs"
          />
          {globalSearch && (
            <button 
              type="button"
              onClick={() => setGlobalSearch("")} 
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Quick Action Badges */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">


        {/* Notifications */}
        <button 
          onClick={() => go("notifications")} 
          type="button" 
          className="relative h-10 w-10 rounded-xl border border-slate-200/90 hover:border-slate-300 text-slate-600 flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Bell size={18} />
          {notifCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-black animate-pulse">
              {notifCount}
            </span>
          )}
        </button>

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={(e) => { e.stopPropagation(); setMenuOpen((m) => !m); }} 
            type="button" 
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center text-xs font-black shadow-xs">
              {patient.name ? patient.name.split(" ").map((n) => n[0]).join("") : "PT"}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-black text-slate-900 leading-tight">
                {patient.name ? patient.name.split(" ")[0] : "Patient"}
              </p>
              <p className="text-[10px] font-bold text-slate-400">
                {patient.bloodGroup ? `${patient.bloodGroup} • Verified` : "Active"}
              </p>
            </div>
            <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
          </button>

          {menuOpen && (
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 mv-fade-up z-[9999]"
            >
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-extrabold text-slate-900">{patient.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{patient.email}</p>
              </div>
              <button 
                onClick={() => { go("profile"); setMenuOpen(false); }} 
                className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
              >
                <User size={15} className="text-slate-400" /> Health Profile
              </button>
              <button 
                onClick={() => { go("settings"); setMenuOpen(false); }} 
                className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
              >
                <Settings size={15} className="text-slate-400" /> Account Settings
              </button>
              <div className="pt-1 border-t border-slate-100">
                <button 
                  onClick={() => { 
                    localStorage.removeItem("mediverse_session"); 
                    window.location.href = "/auth.html"; 
                  }} 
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

/* ------------------------------------------------------------------ */
/* UNIFIED QUEUE MODALS                                              */
/* ------------------------------------------------------------------ */
function ViewQueueModal({ isOpen, onClose, queueTicket, showToast }) {
  const [queueList, setQueueList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [doctorName, setDoctorName] = useState("");

  const fetchLiveList = async () => {
    setLoading(true);
    try {
      const docId = queueTicket?.doctorId;
      const clinicId = queueTicket?.clinicId || "CLINIC-1";
      let url = `${BACKEND_URL}/api/clinic/queue`;
      if (docId) {
        url += `?doctorId=${encodeURIComponent(docId)}&clinicId=${encodeURIComponent(clinicId)}`;
      } else {
        url += `?clinicId=${encodeURIComponent(clinicId)}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        let list = Array.isArray(data.queue) ? data.queue : [];
        if (queueTicket) {
          const hasUser = list.some(e => 
            (queueTicket.id && String(e.id) === String(queueTicket.id)) || 
            (queueTicket.queueNumber && String(e.queueNumber) === String(queueTicket.queueNumber)) || 
            (queueTicket.sequenceNumber && String(e.sequenceNumber) === String(queueTicket.sequenceNumber))
          );
          if (!hasUser) {
            list.unshift({
              id: queueTicket.id || 'my-ticket',
              sequenceNumber: queueTicket.sequenceNumber || 1,
              queueNumber: queueTicket.queueNumber || `Q-${queueTicket.sequenceNumber || 1}`,
              patientName: queueTicket.patientName || "You",
              source: queueTicket.source || "ONLINE_APPOINTMENT",
              status: queueTicket.status || "WAITING",
              appointmentSlot: queueTicket.appointmentSlot || queueTicket.time || "OPD Appointment"
            });
          }
        }
        setQueueList(list);
        if (data.currentlyServing?.doctorName) {
          setDoctorName(data.currentlyServing.doctorName);
        } else if (data.queue?.[0]?.doctorName) {
          setDoctorName(data.queue[0].doctorName);
        }
      }
    } catch (e) {
      console.warn("Queue fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchLiveList();
    }
  }, [isOpen, queueTicket]);

  if (!isOpen) return null;

  return (
    <div onClick={onClose} className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div onClick={e => e.stopPropagation()} className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              Live Roster
            </span>
            <h3 className="text-base font-black text-slate-900 mt-1">
              Queue for {queueTicket?.doctorName || doctorName || "Specialist Consultation"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {queueList.map((entry) => {
            const isUser = (queueTicket?.queueNumber && String(entry.queueNumber) === String(queueTicket.queueNumber)) ||
              (queueTicket?.sequenceNumber && String(entry.sequenceNumber) === String(queueTicket.sequenceNumber)) ||
              (entry.patientPhone && queueTicket?.patientPhone && entry.patientPhone === queueTicket.patientPhone);
            const isServing = entry.status === "in_consultation" || entry.status === "serving" || entry.status === "IN_CONSULTATION";
            const isCalled = entry.status === "called" || entry.status === "CALLED";
            const isOnline = entry.source === "ONLINE_APPOINTMENT" || entry.type === "online";

            return (
              <div
                key={entry.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  isUser
                    ? "bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/30"
                    : isServing
                    ? "bg-emerald-50/70 border-emerald-300"
                    : "bg-slate-50/70 border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`h-9 w-9 rounded-xl flex items-center justify-center font-black text-xs ${
                    isUser
                      ? "bg-amber-500 text-white shadow-2xs"
                      : isServing
                      ? "bg-emerald-600 text-white"
                      : "bg-white text-slate-700 border border-slate-200"
                  }`}>
                    {entry.queueNumber || entry.sequenceNumber || "—"}
                  </span>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {isUser ? "You (Your Spot)" : `${(entry.patientName || "Patient").split(" ")[0]} ${(entry.patientName || "").split(" ")[1]?.[0] || ""}.`}
                      </span>
                      {isUser && (
                        <span className="text-[10px] font-extrabold bg-amber-500 text-white px-2 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isOnline ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-purple-50 text-purple-700 border border-purple-200"
                      }`}>
                        {isOnline ? "Online Appt" : "Physical QR"}
                      </span>
                      {entry.appointmentSlot && (
                        <span className="text-[10px] text-slate-500">
                          {entry.appointmentSlot}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                    isServing
                      ? "bg-emerald-100 text-emerald-800"
                      : isCalled
                      ? "bg-amber-100 text-amber-800 animate-pulse"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    {isServing ? "Now Serving" : isCalled ? "Turn Called" : "Waiting"}
                  </span>
                </div>
              </div>
            );
          })}

          {queueList.length === 0 && !loading && (
            <div className="py-8 text-center text-xs text-slate-400">
              No active patients currently in this doctor's queue.
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={fetchLiveList}
            disabled={loading}
            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh Status
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function JoinPhysicalQueueModal({ isOpen, onClose, initialDoctorId, initialClinicId, patient, onJoined, showToast }) {
  const [doctorId, setDoctorId] = useState(initialDoctorId || "DOC-201");
  const [patientName, setPatientName] = useState(patient?.name || "");
  const [patientPhone, setPatientPhone] = useState(patient?.phone || "");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialDoctorId) setDoctorId(initialDoctorId);
    if (patient?.name) setPatientName(patient.name);
    if (patient?.phone) setPatientPhone(patient.phone);
  }, [isOpen, initialDoctorId, patient]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/clinic/queue/qr-join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId: initialClinicId || "CLINIC-1",
          doctorId: doctorId,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          reason: reason.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to join queue");
      }

      showToast(`🎉 Queue Ticket ${data.ticket || `#${data.sequenceNumber}`} assigned!`, "success");
      onJoined({
        id: data.queueEntry?.id,
        queueId: data.queueEntry?.id,
        queueNumber: data.ticket || `Q-${data.sequenceNumber}`,
        sequenceNumber: data.sequenceNumber,
        doctorName: data.doctorName,
        doctorId: doctorId,
        clinicName: data.clinicName,
        clinicId: initialClinicId || "CLINIC-1",
        patientsAhead: data.patientsAhead,
        estimatedWait: data.estimatedWait,
        status: "WAITING",
        source: "PHYSICAL_QR",
        time: "Walk-in QR Entry",
        date: new Date().toISOString().split("T")[0]
      });
      onClose();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <QrCode size={20} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">Walk-in QR Check-in</span>
              <h3 className="text-base font-black text-slate-900">Join Today's OPD Queue</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Select Doctor / Specialist *</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full text-xs font-bold border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-amber-300 text-slate-800 cursor-pointer"
            >
              <option value="DOC-201">Dr. Anjali Deshmukh (General Medicine)</option>
              <option value="DOC-202">Dr. Sneha Patil (Pediatrics)</option>
              <option value="DOC-203">Dr. Vikram Kulkarni (Dermatology)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Your Full Name *</label>
            <input
              required
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g. Priyanshu Shah"
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-amber-300 text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Number (for SMS & Queue Updates) *</label>
            <input
              required
              type="tel"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="+91 98000 00000"
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-amber-300 text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Symptoms / Reason (Optional)</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Fever, routine checkup"
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-amber-300 text-slate-800"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-extrabold rounded-xl shadow-sm cursor-pointer disabled:opacity-60 transition-all flex items-center gap-1.5"
            >
              {isSubmitting ? "Assigning Token..." : "Join Live Queue →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* APP MAIN                                                           */
/* ------------------------------------------------------------------ */
export default function App() {

  const [debugError, setDebugError] = useState("");
  useEffect(() => {
    window.setDebugError = setDebugError;
  }, []);
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  const userSuffix = useMemo(() => { try { const s = JSON.parse(localStorage.getItem("mediverse_session")); return s && s.email ? '_' + s.email : (s && s.id ? '_' + s.id : ''); } catch { return ''; } }, []);
  function lsInit(k, d) { try { return JSON.parse(localStorage.getItem(k + userSuffix)) || d; } catch { return d; } }

  useEffect(() => {
    setGlobalSearch("");
  }, [active]);

  // App-level Dynamic States — start empty, populated from session and scoped storage
  const [patient, setPatient] = useState(() => lsInit('mediverse_patient', EMPTY_PATIENT));
  useEffect(() => {
    if (patient && (patient.email || patient.name)) {
      try { localStorage.setItem('mediverse_patient' + userSuffix, JSON.stringify(patient)); } catch (e) {}
    }
  }, [patient, userSuffix]);
  const [upcomingAppointments, setUpcomingAppointments] = useState(() => lsInit('mediverse_upcoming', []));
  useEffect(() => { localStorage.setItem('mediverse_upcoming' + userSuffix, JSON.stringify(upcomingAppointments)); }, [upcomingAppointments, userSuffix]);
  
  const [pastAppointments, setPastAppointments] = useState(() => lsInit('mediverse_past', []));
  useEffect(() => { localStorage.setItem('mediverse_past' + userSuffix, JSON.stringify(pastAppointments)); }, [pastAppointments, userSuffix]);
  
  const [medicineOrders, setMedicineOrders] = useState(() => lsInit('mediverse_orders', []));
  useEffect(() => { localStorage.setItem('mediverse_orders' + userSuffix, JSON.stringify(medicineOrders)); }, [medicineOrders, userSuffix]);
  
  const [reminders, setReminders] = useState(() => lsInit('mediverse_reminders', DEFAULT_REMINDERS));
  useEffect(() => { localStorage.setItem('mediverse_reminders' + userSuffix, JSON.stringify(reminders)); }, [reminders, userSuffix]);

  const [vaccinations, setVaccinations] = useState(() => lsInit('mediverse_vaccinations', DEFAULT_VACCINATIONS));
  useEffect(() => { localStorage.setItem('mediverse_vaccinations' + userSuffix, JSON.stringify(vaccinations)); }, [vaccinations, userSuffix]);

  const [allergies, setAllergies] = useState(() => lsInit('mediverse_allergies', DEFAULT_ALLERGIES));
  useEffect(() => { localStorage.setItem('mediverse_allergies' + userSuffix, JSON.stringify(allergies)); }, [allergies, userSuffix]);

  const [medicalReports, setMedicalReports] = useState(() => lsInit('mediverse_reports', DEFAULT_MEDICAL_REPORTS));
  useEffect(() => { localStorage.setItem('mediverse_reports' + userSuffix, JSON.stringify(medicalReports)); }, [medicalReports, userSuffix]);

  const [ehrDocs, setEhrDocs] = useState(() => lsInit('mediverse_ehr', DEFAULT_EHR_DOCS));
  useEffect(() => { localStorage.setItem('mediverse_ehr' + userSuffix, JSON.stringify(ehrDocs)); }, [ehrDocs, userSuffix]);

  const [medicalHistory, setMedicalHistory] = useState(() => lsInit('mediverse_history', DEFAULT_MEDICAL_HISTORY));
  useEffect(() => { localStorage.setItem('mediverse_history' + userSuffix, JSON.stringify(medicalHistory)); }, [medicalHistory, userSuffix]);

  const [insurance, setInsurance] = useState(null);
  const [facilities, setFacilities] = useState(INITIAL_FACILITIES);
  const [transactions, setTransactions] = useState(() => {
    const saved = lsInit('mediverse_txns', []);
    return saved && saved.length > 0 ? saved : DEFAULT_TRANSACTIONS;
  });
  useEffect(() => { localStorage.setItem('mediverse_txns' + userSuffix, JSON.stringify(transactions)); }, [transactions, userSuffix]);
  const [notifications, setNotifications] = useState([]);

  // Live Queue Engine State
  const [liveQueueTicket, setLiveQueueTicket] = useState(() => {
    try {
      const q = localStorage.getItem("mediverse_live_queue");
      if (q) {
        const parsed = JSON.parse(q);
        if (parsed.status !== "CANCELLED" && parsed.status !== "Cancelled") return parsed;
      }
    } catch (e) {}
    return null;
  });
  const [nowServingNumber, setNowServingNumber] = useState("1");
  const [viewQueueModalOpen, setViewQueueModalOpen] = useState(false);
  const [viewQueueTicket, setViewQueueTicket] = useState(null);
  const [qrJoinModalOpen, setQrJoinModalOpen] = useState(false);
  const [qrDoctorId, setQrDoctorId] = useState("DOC-201");
  const [qrClinicId, setQrClinicId] = useState("CLINIC-1");

  // Function to refresh live queue status from server
  const refreshQueueStatus = async () => {
    try {
      let q = null;
      try { q = JSON.parse(localStorage.getItem("mediverse_live_queue")); } catch(e) {}
      const targetPhone = q?.patientPhone || patient?.phone;
      if (!targetPhone) return;
      const res = await fetch(`${BACKEND_URL}/api/clinic/queue/patient/${encodeURIComponent(targetPhone)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.hasActiveTicket && data.ticket) {
          const t = data.ticket;
          const updated = {
            id: t.id,
            queueId: t.id,
            queueNumber: t.ticketNumber || `Q-${t.sequenceNumber}`,
            sequenceNumber: t.sequenceNumber,
            doctorName: t.doctorName,
            doctorId: t.doctorId,
            clinicName: t.clinicName,
            clinicId: t.clinicId,
            time: t.appointmentSlot || "Immediate / Walk-in QR Entry",
            appointmentSlot: t.appointmentSlot,
            date: t.date,
            patientsAhead: t.patientsAhead,
            estimatedWait: t.estimatedWait,
            nowServing: t.nowServing || "1",
            status: t.status,
            timeStatus: t.timeStatus
          };
          setLiveQueueTicket(updated);
          if (t.nowServing) setNowServingNumber(t.nowServing);
          localStorage.setItem("mediverse_live_queue", JSON.stringify(updated));
        } else {
          setLiveQueueTicket(null);
          localStorage.removeItem("mediverse_live_queue");
        }
      }
    } catch (e) {
      console.warn("Queue status refresh warning:", e);
    }
  };

  // Socket.IO Real-time Connection for Patient Portal
  useEffect(() => {
    refreshQueueStatus();
    let socket;
    try {
      socket = io(BACKEND_URL, { transports: ["websocket", "polling"] });
      socket.on("connect", () => {
        console.log("Socket.IO connected to patient portal");
      });
      socket.on("queue-updated", () => {
        refreshQueueStatus();
      });
      socket.on("patient-turn-called", (payload) => {
        try {
          const cur = JSON.parse(localStorage.getItem("mediverse_live_queue"));
          if (cur && (String(cur.queueNumber) === String(payload.queueNumber) || String(cur.sequenceNumber) === String(payload.sequenceNumber))) {
            showToast(`🔔 It's your turn! ${payload.doctorName || 'Dr. Mehta'} is calling you into the consultation room!`, "success");
          }
        } catch (e) {}
        refreshQueueStatus();
      });
    } catch (e) {
      console.warn("Socket.IO init error:", e);
    }
    return () => {
      if (socket) socket.disconnect();
    };
  }, [patient?.phone]);

  // Handle URL Query Params (e.g. Scanning physical QR poster ?action=qr-join&doctorId=DOC-201&clinicId=CLINIC-1)
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("action") === "qr-join") {
        setQrDoctorId(urlParams.get("doctorId") || "DOC-201");
        setQrClinicId(urlParams.get("clinicId") || "CLINIC-1");
        setQrJoinModalOpen(true);
      }
    } catch (e) {}
  }, []);

  const handleViewQueue = (ticket) => {
    setViewQueueTicket(ticket || liveQueueTicket);
    setViewQueueModalOpen(true);
  };

  const handleCancelQueueTicket = async (ticket) => {
    if (!window.confirm("Are you sure you want to cancel your appointment and release your queue spot?")) {
      return;
    }
    try {
      const qId = ticket?.id || ticket?.queueId;
      await fetch(`${BACKEND_URL}/api/clinic/queue/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CANCEL",
          queueId: qId,
          doctorId: ticket?.doctorId,
          clinicId: ticket?.clinicId || "CLINIC-1"
        })
      });
      localStorage.removeItem("mediverse_live_queue");
      setLiveQueueTicket(null);
      setUpcomingAppointments(prev => prev.map(a => (a.id === ticket?.id || a.queueNumber === ticket?.queueNumber) ? { ...a, status: "Cancelled" } : a));
      showToast("Appointment & queue ticket cancelled. Your spot has been safely released.");
    } catch (e) {
      localStorage.removeItem("mediverse_live_queue");
      setLiveQueueTicket(null);
      showToast("Cancelled locally", "info");
    }
  };

  const handleQrJoinSuccess = (newTicket) => {
    setLiveQueueTicket(newTicket);
    localStorage.setItem("mediverse_live_queue", JSON.stringify(newTicket));
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("action");
      url.searchParams.delete("doctorId");
      url.searchParams.delete("clinicId");
      window.history.replaceState({}, "", url.pathname);
    } catch (e) {}
  };

  // Auth guard + seed state from session with friendly demo fallback
  useEffect(() => {
    let session = null;
    try { session = JSON.parse(localStorage.getItem("mediverse_session")); } catch {}

    // Strict role redirection: Non-patient accounts must immediately open their designated portal!
    if (session) {
      const emailLower = (session.email || "").toLowerCase().trim();
      if (emailLower === "chittorgarhjts@gmail.com" || session.role === "hospital") {
        session.role = "hospital";
        session.name = "Surana Hospital";
        session.hospitalName = "Surana Hospital";
        try { localStorage.setItem("mediverse_session", JSON.stringify(session)); } catch (e) {}
        window.location.replace("/hospital.html");
        return;
      }
      if (emailLower === "priyanshu.shah@somaiya.edu" || session.role === "medical") {
        window.location.replace("/medical.html");
        return;
      }
      if (emailLower === "purvishah855@gmail.com" || session.role === "clinic") {
        window.location.replace("/clinic.html");
        return;
      }
      if (session.role === "doctor") {
        window.location.replace("/doctor.html");
        return;
      }
      if (session.role === "bloodbank") {
        window.location.replace("/bloodbank.html");
        return;
      }
    }

    if (!session || session.role !== "patient") {
      session = {
        id: "2",
        role: "patient",
        name: "Priyanshu Shah",
        email: "priyanshushah628@gmail.com",
        phone: "+91 98000 00001",
        age: 19,
        gender: "Male",
        bloodGroup: "A+",
        address: "12 Bandra West, Mumbai, Maharashtra 400050"
      };
    }
    // Populate patient profile from auth session & scoped storage
    const localSaved = lsInit('mediverse_patient', null);
    setPatient(prev => ({
      ...prev,
      ...(localSaved || {}),
      name: localSaved?.name || session.name || "Patient",
      email: session.email || localSaved?.email || "priyanshushah628@gmail.com",
      phone: localSaved?.phone || session.phone || "+91 98000 00001",
      age: localSaved?.age || session.age || "",
      gender: localSaved?.gender || session.gender || "",
      dob: localSaved?.dob || session.dob || "",
      height: localSaved?.height || session.height || "",
      weight: localSaved?.weight || session.weight || "",
      bloodGroup: localSaved?.bloodGroup || session.bloodGroup || "",
      address: localSaved?.address || session.address || "",
      id: "MV-PT-" + String(session.id || "1").slice(-6).toUpperCase(),
      password: session.password || "",
    }));

    // If user has email, fetch latest profile from backend database to ensure freshness
    if (session.email) {
      fetch(`${BACKEND_URL}/api/auth/profile?email=${encodeURIComponent(session.email)}`)
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.user) {
            setPatient(p => {
              const updated = {
                ...p,
                name: data.user.name || p.name,
                phone: data.user.phone || p.phone,
                address: data.user.address || p.address,
                gender: data.user.gender || p.gender,
                dob: data.user.dob || p.dob,
                age: data.user.age || p.age,
                bloodGroup: data.user.bloodGroup || p.bloodGroup,
                height: data.user.height || p.height,
                weight: data.user.weight || p.weight,
              };
              try {
                localStorage.setItem('mediverse_patient' + userSuffix, JSON.stringify(updated));
                const cur = JSON.parse(localStorage.getItem("mediverse_session")) || {};
                if (cur && cur.role === "patient" && (cur.email || "").toLowerCase() !== "chittorgarhjts@gmail.com") {
                  localStorage.setItem("mediverse_session", JSON.stringify({ ...cur, ...updated }));
                }
              } catch (e) {}
              return updated;
            });
          }
        })
        .catch(() => {});
    }
    // Seed allergies from registration if any
    if (session.allergies?.length) {
      const seeded = session.allergies
        .filter(a => a && a.trim())
        .map((name, i) => ({ id: i + 1, name, severity: "Unknown", reaction: "Not specified" }));
      if (seeded.length) setAllergies(seeded);
    }

    // Load all facilities: Backend registered (Hospitals, Clinics, Medical Centers) + Local Pharmacies + INITIAL_FACILITIES
    async function loadAllFacilities() {
      try {
        let dbFacs = [];
        try {
          const res = await fetch(`${BACKEND_URL}/api/admin/facilities`);
          if (res.ok) {
            dbFacs = await res.json();
          }
        } catch (e) {
          console.warn("Backend facilities fetch error:", e);
        }

        let savedPharmacies = null;
        try {
          savedPharmacies = JSON.parse(localStorage.getItem("mediverse_pharmacies_inventories"));
        } catch(e) {}
        if (!savedPharmacies || Object.keys(savedPharmacies).length === 0) {
          savedPharmacies = {
            "fac-apollo-pharmacy": {
              id: "fac-apollo-pharmacy",
              name: "Apollo Pharmacy & Medical Store",
              address: "Linking Road, Bandra West, Mumbai 400050",
              phone: "+91 22 2640 9988",
              manager: "Rahil Shah",
              inventory: DEFAULT_PHARMACY_INVENTORY,
              orders: [],
              transactions: []
            }
          };
          try {
            localStorage.setItem("mediverse_pharmacies_inventories", JSON.stringify(savedPharmacies));
          } catch(e) {}
        }
        const stores = savedPharmacies || {};
        const customFacilities = Object.values(stores).map(store => ({
          id: store.id,
          name: store.name,
          type: "Medical Center",
          address: store.address || "Address not provided",
          coords: null,
          phone: store.phone || "",
          beds: { icu: 0, ventilator: 0, general: 0 },
          doctors: []
        }));

        const combined = [...dbFacs, ...INITIAL_FACILITIES, ...customFacilities];
        const uniqueDict = {};
        combined.forEach(f => {
          const key = (f.name || "").toLowerCase().trim();
          if (!uniqueDict[key]) {
            uniqueDict[key] = f;
          }
        });
        setFacilities(Object.values(uniqueDict));
      } catch (err) {
        if (window.setDebugError) window.setDebugError(err.toString());
      }
    }

    loadAllFacilities();

  }, []);

  // Booking mode state
  const [isBooking, setIsBooking] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  // Profile Edit fields inside Profile modal
  const [editName, setEditName] = useState(patient.name || "");
  const [editPhone, setEditPhone] = useState(patient.phone || "");
  const [editEmail, setEditEmail] = useState(patient.email || "");
  const [editAddress, setEditAddress] = useState(patient.address || "");
  const [editGender, setEditGender] = useState(patient.gender || "Male");
  const [editDob, setEditDob] = useState(patient.dob || "");
  const [editAge, setEditAge] = useState(patient.age || "");
  const [editBloodGroup, setEditBloodGroup] = useState(patient.bloodGroup || "O+");
  const [editHeight, setEditHeight] = useState(patient.height || "");
  const [editWeight, setEditWeight] = useState(patient.weight || "");
  const [editSaving, setEditSaving] = useState(false);

  // Live Chat Drawer States
  const [chatOpen, setChatOpen] = useState(false);
  const [chatDoctor, setChatDoctor] = useState("");
  const [chatMessage, setChatMessage] = useState("");
  const [chatLog, setChatLog] = useState([]);

  const unread = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);

  const [bookingCategory, setBookingCategory] = useState("All");

  const handleStartBooking = (category = "All") => {
    setBookingCategory(category);
    setIsBooking(true);
    setActive("appointments");
  };

  const handleOpenEditModal = () => {
    setEditName(patient.name || "");
    setEditPhone(patient.phone || "");
    setEditEmail(patient.email || "");
    setEditAddress(patient.address || "");
    setEditGender(patient.gender || "Male");
    setEditDob(patient.dob || "");
    setEditAge(patient.age || "");
    setEditBloodGroup(patient.bloodGroup || "O+");
    setEditHeight(patient.height || "");
    setEditWeight(patient.weight || "");
    setEditProfileOpen(true);
  };

  const handleSaveProfileModal = async (e) => {
    e.preventDefault();
    setEditSaving(true);
    const updated = {
      ...patient,
      name: editName,
      phone: editPhone,
      email: editEmail,
      address: editAddress,
      gender: editGender,
      dob: editDob,
      age: editAge,
      bloodGroup: editBloodGroup,
      height: editHeight,
      weight: editWeight,
    };
    setPatient(updated);

    try {
      localStorage.setItem('mediverse_patient' + userSuffix, JSON.stringify(updated));
      const s = JSON.parse(localStorage.getItem("mediverse_session")) || {};
      if (s && s.role === "patient" && (s.email || "").toLowerCase() !== "chittorgarhjts@gmail.com") {
        localStorage.setItem("mediverse_session", JSON.stringify({
          ...s,
          name: editName,
          phone: editPhone,
          email: editEmail,
          address: editAddress,
          gender: editGender,
          dob: editDob,
          age: editAge,
          bloodGroup: editBloodGroup,
          height: editHeight,
          weight: editWeight,
        }));
      }
    } catch (err) {
      console.error("Local storage sync error:", err);
    }

    try {
      await fetch(`${BACKEND_URL}/api/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: editEmail || patient.email,
          name: editName,
          phone: editPhone,
          address: editAddress,
          gender: editGender,
          dob: editDob,
          age: editAge,
          bloodGroup: editBloodGroup,
          height: editHeight,
          weight: editWeight,
        }),
      });
    } catch (err) {
      console.warn("Backend profile sync error:", err);
    }

    setEditSaving(false);
    setEditProfileOpen(false);
    showToast("Profile & health metrics saved successfully!", "success");
  };

  const handleOpenChat = (doctorName) => {
    setChatDoctor(doctorName);
    setChatLog([
      { sender: "doctor", text: `Hello Ananya, this is ${doctorName}. How can I assist you today?`, time: "10:00 AM" }
    ]);
    setChatOpen(true);
  };

  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    const sentText = chatMessage;
    const newMsg = {
      sender: "patient",
      text: sentText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatLog(prev => [...prev, newMsg]);
    setChatMessage("");

    // Simulated physician care provider response
    setTimeout(() => {
      let reply = `Thank you for updating me, Ananya. I have noted this in your consultation file. Please monitor your symptoms and reach out if anything changes.`;
      const lower = sentText.toLowerCase();
      if (lower.includes("fever") || lower.includes("temp") || lower.includes("dolo") || lower.includes("paracetamol")) {
        reply = `For your fever, ensure you take Dolo 650 or Paracetamol after meals and maintain hydration. If temperature exceeds 101°F, please take a tepid sponge bath and notify us immediately.`;
      } else if (lower.includes("pain") || lower.includes("headache") || lower.includes("body")) {
        reply = `I've noted the discomfort. You may take your prescribed analgesic with food. Rest in a quiet, dark room, and let me know if pain escalates.`;
      } else if (lower.includes("cough") || lower.includes("cold") || lower.includes("throat")) {
        reply = `For cough and throat irritation, warm saline gargles twice daily and warm fluids will help soothe mucosal tissues along with your prescribed cough syrup.`;
      } else if (lower.includes("medicine") || lower.includes("delivery") || lower.includes("order")) {
        reply = `Your medication dispatch is being coordinated with the pharmacy. You can track real-time delivery status under your Orders ledger.`;
      }
      setChatLog(prev => [
        ...prev,
        {
          sender: "doctor",
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1100);
  };

  const navigateTo = (pageId) => {
    setActive(pageId);
    if (pageId !== "appointments") {
      setIsBooking(false);
    }
  };

  return (
    <div className="mv-root min-h-screen mv-bg-canvas flex relative overflow-x-clip">
      {/* Decorative ambient glowing orbs */}
      <div className="mv-orb-hide fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-amber-400/12 via-orange-500/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="mv-orb-hide fixed bottom-0 left-64 w-[450px] h-[450px] bg-gradient-to-tr from-amber-400/8 via-orange-500/8 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <style>{FONTS}</style>
      <Sidebar active={active} go={navigateTo} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <Topbar active={active} setMobileOpen={setMobileOpen} notifCount={unread} patient={patient} go={navigateTo} globalSearch={globalSearch} setGlobalSearch={setGlobalSearch} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <div key={active} className="mv-fade-up">
            {active === "dashboard" && (
              <DashboardPage 
                patient={patient} 
                upcomingAppointments={upcomingAppointments} 
                reminders={reminders} 
                go={navigateTo} 
                onStartBooking={handleStartBooking} 
                onOpenChat={handleOpenChat}
                liveQueueTicket={liveQueueTicket}
                onViewQueue={handleViewQueue}
                onCancelQueueTicket={handleCancelQueueTicket}
                onOpenQrJoin={() => setQrJoinModalOpen(true)}
                nowServingNumber={nowServingNumber}
              />
            )}
            {active === "profile" && (
              <ProfilePage 
                patient={patient} 
                onOpenEditModal={handleOpenEditModal} 
              />
            )}
            {active === "history" && <MedicalHistoryPage medicalHistory={medicalHistory} />}
            {active === "ehr" && <EHRPage globalSearch={globalSearch} ehrDocs={ehrDocs} />}
            {active === "vaccination" && (
              <VaccinationPage 
                vaccinations={vaccinations} 
                setVaccinations={setVaccinations} 
              />
            )}
            {active === "allergies" && (
              <AllergiesPage 
                allergies={allergies} 
                setAllergies={setAllergies} 
              />
            )}
            {active === "insurance" && (
              <InsurancePage 
                patient={patient} 
                insurance={insurance}
              />
            )}
            {active === "reports" && (
              <ReportsPage 
                reports={medicalReports} 
                setReports={setMedicalReports} 
                globalSearch={globalSearch}
              />
            )}
            {active === "meds_ai" && <MedicineInfoAIPage />}
            {active === "billing" && (
              <BillingTransactionsPage 
                transactions={transactions} 
              />
            )}
            {active === "appointments" && (
              <AppointmentsPage 
                upcomingAppointments={upcomingAppointments} 
                setUpcomingAppointments={setUpcomingAppointments} 
                pastAppointments={pastAppointments} 
                isBooking={isBooking}
                setIsBooking={setIsBooking}
                notifications={notifications}
                setNotifications={setNotifications}
                onOpenChat={handleOpenChat}
                facilities={facilities}
                setFacilities={setFacilities}
                setTransactions={setTransactions}
                medicineOrders={medicineOrders}
                setMedicineOrders={setMedicineOrders}
                patient={patient}
                globalSearch={globalSearch}
                go={navigateTo}
                bookingCategory={bookingCategory}
                liveQueueTicket={liveQueueTicket}
                onViewQueue={handleViewQueue}
                onCancelQueueTicket={handleCancelQueueTicket}
                nowServingNumber={nowServingNumber}
              />
            )}
            {active === "reminders" && (
              <RemindersPage 
                reminders={reminders} 
                setReminders={setReminders} 
              />
            )}
            {active === "notifications" && (
              <NotificationsPage 
                notifications={notifications} 
                setNotifications={setNotifications} 
              />
            )}
            {active === "settings" && (
              <SettingsPage 
                patient={patient} 
                setPatient={setPatient} 
              />
            )}
          </div>
        </main>
      </div>

      {editProfileOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="p-6 sm:p-8 max-w-xl w-full my-8 mv-fade-up bg-white rounded-3xl border border-slate-200/90 shadow-2xl relative max-h-[90vh] overflow-y-auto mv-scroll">
            <div className="flex justify-between items-start mb-5 pb-4 border-b border-slate-100">
              <div>
                <h3 className="mv-display font-extrabold text-slate-800 text-xl">Edit Profile & Health Details</h3>
                <p className="text-xs text-slate-400 mt-0.5">Update your personal contact information and health vitals</p>
              </div>
              <button 
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors" 
                type="button" 
                onClick={() => setEditProfileOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveProfileModal} className="space-y-5">
              {/* Section 1: Personal Credentials */}
              <div className="space-y-3.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                  <User size={14} /> Personal Information
                </h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Legal Name <span className="text-rose-500">*</span></label>
                  <input 
                    required 
                    type="text" 
                    className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white" 
                    value={editName} 
                    onChange={e => setEditName(e.target.value)} 
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number <span className="text-rose-500">*</span></label>
                    <input 
                      required 
                      type="tel" 
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white" 
                      value={editPhone} 
                      onChange={e => setEditPhone(e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address <span className="text-rose-500">*</span></label>
                    <input 
                      required 
                      type="email" 
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white" 
                      value={editEmail} 
                      onChange={e => setEditEmail(e.target.value)} 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Home Address <span className="text-rose-500">*</span></label>
                  <textarea 
                    required 
                    rows={2} 
                    className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white resize-none" 
                    value={editAddress} 
                    onChange={e => setEditAddress(e.target.value)} 
                  />
                </div>
              </div>

              {/* Section 2: Health & Physical Metrics */}
              <div className="space-y-3.5 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                  <Activity size={14} /> Health & Physical Vitals
                </h4>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Gender <span className="text-rose-500">*</span></label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Male", "Female", "Other"].map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setEditGender(g)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
                          editGender === g
                            ? "bg-amber-500 border-amber-500 text-white shadow-xs"
                            : "border-slate-200 text-slate-700 hover:border-amber-300 bg-slate-50 hover:bg-white"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Blood Group</label>
                    <select
                      value={editBloodGroup}
                      onChange={e => setEditBloodGroup(e.target.value)}
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white cursor-pointer"
                    >
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Age (yrs)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 19"
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white" 
                      value={editAge} 
                      onChange={e => setEditAge(e.target.value)} 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth</label>
                    <input 
                      type="date" 
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white" 
                      value={editDob} 
                      onChange={e => {
                        setEditDob(e.target.value);
                        if (e.target.value) {
                          const y = new Date(e.target.value).getFullYear();
                          const curY = new Date().getFullYear();
                          if (y && curY >= y) setEditAge(String(curY - y));
                        }
                      }} 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Height</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 175 cm or 5'9''"
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white" 
                      value={editHeight} 
                      onChange={e => setEditHeight(e.target.value)} 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Weight</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 68 kg"
                    className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-700 bg-slate-50 focus:bg-white" 
                    value={editWeight} 
                    onChange={e => setEditWeight(e.target.value)} 
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 justify-end">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-extrabold shadow-sm active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {editSaving ? "Saving Changes..." : "Save Profile & Vitals"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {chatOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 h-[450px] shadow-2xl rounded-2xl border border-slate-200 bg-white flex flex-col overflow-hidden mv-fade-up">
          <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-xs">
                {chatDoctor.split(" ").slice(-1)[0][0]}
              </div>
              <div>
                <p className="text-xs font-bold leading-tight">{chatDoctor}</p>
                <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">Online • Care Provider</p>
              </div>
            </div>
            <button 
              type="button" 
              onClick={() => setChatOpen(false)}
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-3.5 mv-scroll">
            {chatLog.map((msg, idx) => {
              const isPatient = msg.sender === "patient";
              return (
                <div 
                  key={idx} 
                  className={`flex flex-col max-w-[80%] ${isPatient ? "ml-auto items-end" : "mr-auto items-start"}`}
                >
                  <div className={`p-3 rounded-2xl text-xs font-medium ${
                    isPatient 
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-tr-none shadow-xs" 
                      : "bg-white text-slate-700 border border-slate-200/60 rounded-tl-none"
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.time}</span>
                </div>
              );
            })}
          </div>

          <form 
            onSubmit={handleSendChatMessage}
            className="p-3 border-t border-slate-200 flex items-center gap-2 bg-white"
          >
            <input 
              required
              type="text" 
              placeholder="Type message to doctor..."
              className="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-1 focus:ring-amber-200 focus:border-amber-400 text-slate-700"
              value={chatMessage}
              onChange={e => setChatMessage(e.target.value)}
            />
            <button 
              type="submit" 
              className="h-8 w-8 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white flex items-center justify-center shrink-0 cursor-pointer shadow-md shadow-amber-500/20"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      {/* View Queue Modal */}
      <ViewQueueModal
        isOpen={viewQueueModalOpen}
        onClose={() => setViewQueueModalOpen(false)}
        queueTicket={viewQueueTicket || liveQueueTicket}
        showToast={showToast}
      />

      {/* Join Physical Queue Modal */}
      <JoinPhysicalQueueModal
        isOpen={qrJoinModalOpen}
        onClose={() => setQrJoinModalOpen(false)}
        initialDoctorId={qrDoctorId}
        initialClinicId={qrClinicId}
        patient={patient}
        onJoined={handleQrJoinSuccess}
        showToast={showToast}
      />

      {/* Floating Toast Notification Container */}
      <ToastContainer />
    </div>
  );
}




