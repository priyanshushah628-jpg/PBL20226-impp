import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard, User, FileText, Bell, Settings, Search, ChevronDown,
  ChevronRight, ChevronLeft, Menu, X, Plus, Download, Heart, Activity, Droplet,
  TrendingUp, TrendingDown, CheckCircle2, AlertCircle, AlertTriangle, MapPin, Mail,
  Phone, Shield, ShieldCheck, Sparkles, Stethoscope, Edit, Eye, EyeOff, MoreVertical, Filter,
  ArrowRight, ClipboardList, CreditCard, LogOut, Home, Check, Info, Building2,
  Syringe, CalendarDays, Pill, Clock, FileBarChart, Trash2, Send, MessageSquare, Map, Boxes,
  Truck, Ambulance, Zap, BadgeCheck, QrCode, Copy, Lock, RefreshCw, Paperclip, FileCheck, CheckCheck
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
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, ui-sans-serif, system-ui, sans-serif; color: #181C1A; }
.mv-serif { font-family: 'Cormorant Garamond', Georgia, serif; letter-spacing: -0.015em; }
.mv-display { font-family: 'Cormorant Garamond', Georgia, serif; letter-spacing: -0.015em; }
.mv-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace; font-variant-numeric: tabular-nums; }
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #CFC7B8; border-radius: 9999px; }
.mv-scroll::-webkit-scrollbar-thumb:hover { background: #9A6B42; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 240; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 240; animation: mv-pulse-line 2.6s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.mv-fade-up { animation: mv-fade-up 0.35s ease; }
.mv-select {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23575B56' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1rem;
  padding-right: 2.25rem !important;
}
.mv-select:hover {
  border-color: #9A6B42;
  background-color: #EDE8DF;
}
.mv-select:focus {
  border-color: #2F5D50;
  box-shadow: 0 0 0 2px #E3ECE8;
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
/* Sidebar matching bg */
.mv-sidebar-matching { background: #FCFBF8; border-right: 1px solid #DFD9CE; }
/* Better touch targets on mobile */
@media (max-width: 640px) {
  button, a, [role="button"] { min-height: 36px; }
  input, select, textarea { font-size: 16px !important; }
}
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

const ROLE_PORTAL = {
  patient: "/patient.html",
  medical: "/medical.html",
  clinic: "/clinic.html",
  hospital: "/hospital.html",
  doctor: "/doctor.html",
  bloodbank: "/bloodbank.html",
};

function getPatientAuthToken() {
  try {
    const s = JSON.parse(localStorage.getItem("mediverse_session"));
    return (
      s?.token ||
      localStorage.getItem("mediverse_token") ||
      (s?.email ? localStorage.getItem(`token_${s.email}`) : "") ||
      ""
    );
  } catch {
    return localStorage.getItem("mediverse_token") || "";
  }
}

function getAuthHeaders(includeJson = false) {
  const token = getPatientAuthToken();
  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function syncPatientRecordToBackend(recordType, title, data, recordedDate) {
  if (!getPatientAuthToken()) return null;
  try {
    const res = await fetch(`${BACKEND_URL}/api/patient/records`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        recordType,
        title,
        data,
        recordedDate: recordedDate || new Date().toISOString().split("T")[0]
      })
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return null;
}

async function updatePatientRecordOnBackend(backendId, payload) {
  if (!backendId || !getPatientAuthToken()) return null;
  try {
    const res = await fetch(`${BACKEND_URL}/api/patient/records/${backendId}`, {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload)
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return null;
}

async function deletePatientRecordFromBackend(backendId) {
  if (!backendId || !getPatientAuthToken()) return false;
  try {
    const res = await fetch(`${BACKEND_URL}/api/patient/records/${backendId}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

function normalizePatientChatMessage(m, fallbackRoom = "") {
  if (!m || typeof m !== "object") return null;
  const role = m.senderRole || m.sender || "doctor";
  const isPat = String(role).toLowerCase() === "patient";
  const ts = m.timestamp || m.createdAt || new Date().toISOString();
  return {
    id: m.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    roomId: m.roomId || m.conversationId || fallbackRoom,
    conversationId: m.conversationId || m.roomId || fallbackRoom,
    sender: isPat ? "patient" : "doctor",
    senderRole: isPat ? "patient" : "doctor",
    senderName: m.senderName || (isPat ? "Patient" : "Doctor"),
    recipientName: m.recipientName || "",
    doctorId: m.doctorId ? String(m.doctorId) : "",
    doctorName: m.doctorName || (!isPat ? m.senderName : m.recipientName) || "",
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

function normalizeEhrDoc(doc) {
  const category = doc?.category || doc?.type || "Clinical Document";
  const type = doc?.type || doc?.category || "Clinical Document";
  return {
    ...doc,
    id: doc?.id || `ehr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: doc?.name || doc?.fileName || "Clinical Document",
    type,
    category,
    doctor: doc?.doctor || doc?.facility || "MediVerse Care",
    date: doc?.date || new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
  };
}

function normalizeReminder(r) {
  const medName = r?.name || r?.medicine || r?.medicineName || "Medication";
  return {
    ...r,
    name: medName,
    medicine: r?.medicine || medName,
    taken: Boolean(r?.taken),
  };
}

function normalizeVaccination(v) {
  const vacName = v?.name || v?.vaccine || "Vaccination";
  return {
    ...v,
    name: vacName,
    vaccine: v?.vaccine || vacName,
  };
}

export const DEFAULT_EHR_DOCS = [
  { id: "ehr-1", name: "Discharge Summary — Acute Bronchitis", type: "Hospital Records", category: "Hospital Records", doctor: "Dr. Rohan Mehta", date: "14 Jul 2026", facility: "Apollo Hospital Bandra" },
  { id: "ehr-2", name: "Cardiology Consultation Note & ECG", type: "Consultations", category: "Consultations", doctor: "Dr. Rohan Mehta", date: "02 Jul 2026", facility: "Apollo Hospital Bandra" },
  { id: "ehr-3", name: "Annual Health Checkup Summary", type: "Preventive Care", category: "Preventive Care", doctor: "Dr. Sneha Patil", date: "15 Jan 2026", facility: "Bandra Wellness Clinic" },
];

export const DEFAULT_MEDICAL_HISTORY = [
  { id: "mh-1", condition: "Seasonal Allergic Rhinitis", diagnosed: "Mar 2023", doctor: "Dr. Kavita Iyer", status: "Active" },
  { id: "mh-2", condition: "Mild Vitamin D Deficiency", diagnosed: "Jan 2025", doctor: "Dr. Rajesh Sharma", status: "Resolved" },
  { id: "mh-3", condition: "Gastritis / Acid Reflux", diagnosed: "Aug 2025", doctor: "Dr. Rohan Mehta", status: "Controlled" },
];

export const DEFAULT_REMINDERS = [
  { id: "rem-1", name: "Dolo 650", medicine: "Dolo 650", dosage: "1 tablet after meals", frequency: "Twice daily (Morning & Night)", time: "09:00 AM, 09:00 PM", status: "Active", taken: false },
  { id: "rem-2", name: "Cetirizine 10mg", medicine: "Cetirizine 10mg", dosage: "1 tablet before sleep", frequency: "Once daily (Bedtime)", time: "10:00 PM", status: "Active", taken: false },
];

export const DEFAULT_VACCINATIONS = [
  { id: "vac-1", name: "COVID-19 Booster (Covishield)", vaccine: "COVID-19 Booster (Covishield)", date: "15 Dec 2023", center: "KEM Government Hospital", batch: "COV-9921", status: "Completed" },
  { id: "vac-2", name: "Influenza / Flu Quadrivalent", vaccine: "Influenza / Flu Quadrivalent", date: "10 Oct 2025", center: "Apollo Hospital Bandra", batch: "FLU-4412", status: "Completed" },
  { id: "vac-3", name: "Hepatitis B Booster Dose", vaccine: "Hepatitis B Booster Dose", date: "04 May 2024", center: "Bandra Wellness Clinic", batch: "HEP-1102", status: "Completed" },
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
      { id: "doctor_chat", label: "Doctor Chat", icon: MessageSquare },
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
    <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-xl border shadow-lg font-medium text-sm flex items-center gap-2 z-[9999] animate-fade-up ${toast.type === 'error' ? 'bg-[#A95335] border-[#8E432A] text-[#FCFBF8]' : 'bg-[#181C1A] border-[#2F5D50]/50 text-[#FCFBF8]'}`}>
      {toast.message}
    </div>
  );
}
// --- END TOAST SYSTEM ---

function Badge({ children, tone = "amber" }) {
  const tones = {
    blue: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    emerald: "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]",
    amber: "bg-[#F5EFE6] text-[#9A6B42] border-[#E4D5C1]",
    red: "bg-[#F7ECE8] text-[#A95335] border-[#E8CFC6]",
    slate: "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]",
    cyan: "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tones[tone] || tones.amber}`}>
      {children}
    </span>
  );
}

function statusTone(status) {
  const map = {
    Confirmed: "emerald", Pending: "amber", Completed: "slate", Active: "emerald",
    "Up to date": "emerald", "Due soon": "amber", Managed: "amber", Resolved: "slate",
    Reviewed: "emerald", Severe: "red", High: "red", Moderate: "amber", Mild: "amber",
    Unknown: "slate", Paid: "emerald", Success: "emerald", Normal: "emerald", Review: "amber"
  };
  return map[status] || "amber";
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] shadow-[0_1px_2px_rgba(24,28,26,0.03)] hover:border-[#CFC7B8] transition-all duration-300 ${className}`}>
      {children}
    </div>
  );
}

function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 mb-5 pb-3.5 border-b border-[#EDE8DF]">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] text-[#9A6B42] border border-[#DFD9CE] flex items-center justify-center shrink-0">
                <Icon size={18} strokeWidth={1.6} />
              </div>
            )}
            <div>
              <h3 className="mv-serif font-semibold text-[#181C1A] text-xl leading-tight">{title}</h3>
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

function StatCard({ icon: Icon, label, value, sub, trend, tone = "amber" }) {
  const iconTones = {
    blue: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    cyan: "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]",
    emerald: "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]",
    amber: "bg-[#F5EFE6] text-[#9A6B42] border-[#E4D5C1]",
  };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className="flex items-center justify-between">
        <div className={`h-10 w-10 rounded-xl border flex items-center justify-center ${iconTones[tone] || iconTones.amber}`}>
          <Icon size={18} strokeWidth={1.6} />
        </div>
        {trend && (
          <span className={`mv-mono text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-[#2F5D50]" : "text-[#A95335]"}`}>
            {trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mv-mono text-2xl font-semibold text-[#181C1A] mt-3.5">{value}</p>
      <p className="text-xs font-semibold text-[#575B56] mt-1">{label}</p>
      {sub && <p className="text-[11px] text-[#8A8D86] mt-1">{sub}</p>}
    </Card>
  );
}

function EmptyState({ icon: Icon = Info, title, detail }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="h-12 w-12 rounded-full bg-[#EDE8DF] border border-[#DFD9CE] text-[#8A8D86] flex items-center justify-center mb-3">
        <Icon size={20} strokeWidth={1.5} />
      </div>
      <p className="text-sm font-semibold text-[#181C1A]">{title}</p>
      {detail && <p className="text-xs text-[#575B56] mt-1 max-w-xs">{detail}</p>}
    </div>
  );
}

function Table({ columns, rows, renderRow }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" detail="Records will appear here once available." />;
  return (
    <div className="overflow-x-auto mv-scroll -mx-1">
      <table className="w-full text-sm min-w-[560px]">
        <thead>
          <tr className="text-left text-[#8A8D86] text-[11px] uppercase tracking-[0.1em] border-b border-[#DFD9CE]">
            {columns.map((c) => (
              <th key={c} className="py-2.5 px-3 font-semibold">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDE8DF]">{rows.map((row, i) => renderRow(row, i))}</tbody>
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
      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs sm:text-sm font-semibold shadow-xs active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {Icon && <Icon size={15} strokeWidth={1.75} />} {children}
    </button>
  );
}

function GhostButton({ children, icon: Icon, onClick, className = "", type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] text-xs sm:text-sm font-medium hover:bg-[#EDE8DF] hover:border-[#CFC7B8] active:scale-[0.98] transition-all cursor-pointer ${className}`}
    >
      {Icon && <Icon size={15} strokeWidth={1.6} />} {children}
    </button>
  );
}

function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DFD9CE] mb-7 mv-fade-up">
      <div>
        <h1 className="mv-serif text-3xl sm:text-4xl font-semibold text-[#181C1A] tracking-tight leading-tight">{title}</h1>
        {subtitle && <p className="text-xs sm:text-sm text-[#575B56] mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function PasswordInput({ value, onChange, placeholder, required = false, label }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-semibold text-[#575B56] mb-1">{label}</label>}
      <div className="relative flex items-center bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] focus-within:ring-2 focus-within:ring-[#E3ECE8] focus-within:border-[#2F5D50] transition-all">
        <input
          required={required}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          className="w-full text-sm px-3 py-2 bg-transparent outline-none pr-10 text-[#181C1A] placeholder:text-[#8A8D86]"
          value={value}
          onChange={onChange}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 text-[#8A8D86] hover:text-[#181C1A] focus:outline-none cursor-pointer"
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
function simulatePDFDownload(reportName, patientObj = null, dataUrl = null) {
  if (dataUrl) {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = reportName.replace(/\s+/g, "_");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }
  const pName = (patientObj?.name || "Patient").replace(/[()]/g, "");
  const pId = (patientObj?.id || "MV-PT").replace(/[()]/g, "");
  const safeReport = String(reportName || "Clinical Report").replace(/[()]/g, "");
  const dummyPDF = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << >> >>\nendobj\n4 0 obj\n<< /Length 140 >>\nstream\nBT /F1 20 Tf 50 700 Td (MediVerse Diagnostics Laboratory Record) Tj ET\nBT /F1 12 Tf 50 670 Td (Patient: ${pName}   ID: ${pId}) Tj ET\nBT /F1 14 Tf 50 630 Td (Diagnostic Report: ${safeReport}) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000010 00000 n\n0000000059 00000 n\n0000000118 00000 n\n0000000222 00000 n\ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n411\n%%EOF`;
  const blob = new Blob([dummyPDF], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const tempLink = document.createElement("a");
  tempLink.href = url;
  tempLink.download = `${safeReport.replace(/\s+/g, "_")}_Record.pdf`;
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
      {/* Warm Ivory Editorial Suite Header */}
      <div className="rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] p-6 sm:p-8 shadow-[0_1px_3px_rgba(24,28,26,0.03)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A6B42]">
              PATIENT HEALTH SUITE
            </p>
            <h1 className="mv-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#181C1A] leading-tight">
              Good day, {patient.name ? patient.name.split(" ")[0] : "Patient"}
            </h1>

            <div className="pt-3.5 mt-3 border-t border-[#DFD9CE] flex flex-wrap items-center gap-y-2 text-xs">
              <div className="flex items-center gap-1.5 pr-4 border-r border-[#DFD9CE]">
                <span className="text-[#8A8D86]">Blood Group</span>
                <span className="mv-mono font-medium text-[#181C1A]">{patient.bloodGroup || "O+"}</span>
              </div>
              <div className="flex items-center gap-1.5 px-4 border-r border-[#DFD9CE]">
                <span className="text-[#8A8D86]">Age</span>
                <span className="mv-mono font-medium text-[#181C1A]">
                  {patient.age ? `${patient.age} yrs` : "—"}{patient.gender ? ` · ${patient.gender}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-4 border-r border-[#DFD9CE]">
                <span className="text-[#8A8D86]">Vault:</span>
                <span className="inline-flex items-center gap-1 mv-mono font-medium text-[#2F5D50]">
                  <ShieldCheck size={13} strokeWidth={1.6} /> ABDM Verified
                </span>
              </div>
              <div className="flex items-center gap-1.5 pl-4">
                <span className="text-[#8A8D86]">Sync:</span>
                <span className="inline-flex items-center gap-1.5 mv-mono font-medium text-[#2F5D50]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2F5D50]" /> Live
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onStartBooking("All")}
              className="px-5 py-2.5 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs sm:text-sm font-semibold shadow-xs active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
            >
              <CalendarDays size={15} strokeWidth={1.6} /> Book Visit
            </button>
            <button
              type="button"
              onClick={() => go("meds_ai")}
              className="px-5 py-2.5 rounded-full bg-[#FCFBF8] hover:bg-[#EDE8DF] border border-[#DFD9CE] text-[#181C1A] text-xs sm:text-sm font-semibold active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles size={15} strokeWidth={1.6} className="text-[#9A6B42]" /> Medicine AI
            </button>
          </div>
        </div>
      </div>

      {/* Live Active Queue Card */}
      {liveQueueTicket && (
        <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#2F5D50]/35 shadow-[0_2px_12px_rgba(47,93,80,0.06)] animate-fade-up space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DFD9CE]">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2F5D50] animate-ping"></span>
              <span className="text-xs font-medium text-[#575B56]">
                Doctor: <strong className="text-[#181C1A] font-semibold">{liveQueueTicket.doctorName || "OPD Specialist"}</strong>
              </span>
            </div>
            {liveQueueTicket.timeStatus && (
              <span className="mv-mono text-[11px] font-medium text-[#2F5D50] bg-[#E3ECE8] border border-[#C5D9D2] px-2.5 py-0.5 rounded-full">
                {liveQueueTicket.timeStatus}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
              <p className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-[0.12em]">Your Queue #</p>
              <p className="mv-mono text-2xl sm:text-3xl font-semibold text-[#9A6B42] mt-1">{liveQueueTicket.queueNumber || "Q-1"}</p>
            </div>
            <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
              <p className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-[0.12em]">Now Serving</p>
              <p className="mv-mono text-2xl sm:text-3xl font-semibold text-[#2F5D50] mt-1">{liveQueueTicket.nowServing || nowServingNumber || "Q-1"}</p>
            </div>
            <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
              <p className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-[0.12em]">People Ahead</p>
              <p className="mv-mono text-2xl sm:text-3xl font-semibold text-[#181C1A] mt-1">{liveQueueTicket.patientsAhead ?? 0}</p>
            </div>
            <div className="p-3.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
              <p className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-[0.12em]">Estimated Wait</p>
              <p className="mv-mono text-lg sm:text-xl font-semibold text-[#181C1A] mt-1.5">{liveQueueTicket.estimatedWait || "~15 mins"}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
            <div className="text-xs text-[#575B56]">
              <span className="font-medium text-[#8A8D86]">Appointment:</span>{" "}
              <strong className="mv-mono text-[#181C1A] font-medium">{liveQueueTicket.time || liveQueueTicket.appointmentSlot || "Immediate / Walk-in QR Entry"}</strong>
              {liveQueueTicket.timeStatus && (
                <span className="ml-2 mv-mono text-[11px] font-medium text-[#9A6B42] bg-[#F5EFE6] border border-[#E4D5C1] px-2 py-0.5 rounded-full">
                  {liveQueueTicket.timeStatus}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onViewQueue ? onViewQueue(liveQueueTicket) : go("appointments")}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs font-semibold rounded-full cursor-pointer flex items-center justify-center gap-1.5 transition-all"
              >
                <Eye size={14} strokeWidth={1.6} /> View Queue
              </button>
              <button
                type="button"
                onClick={() => onCancelQueueTicket ? onCancelQueueTicket(liveQueueTicket) : null}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#F7ECE8] hover:bg-[#E8CFC6]/50 text-[#A95335] border border-[#E8CFC6] text-xs font-semibold rounded-full cursor-pointer flex items-center justify-center gap-1.5 transition-all"
              >
                <X size={14} strokeWidth={1.6} /> Cancel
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
          className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] hover:border-[#9A6B42]/60 shadow-[0_1px_2px_rgba(24,28,26,0.03)] transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center group-hover:bg-[#181C1A] group-hover:text-[#FCFBF8] transition-colors">
              <CalendarDays size={18} strokeWidth={1.6} />
            </div>
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#EDE8DF] border border-[#DFD9CE] text-[#575B56] uppercase tracking-[0.12em]">
              Appointments
            </span>
          </div>
          <div className="mt-4">
            <p className="mv-mono text-3xl font-semibold text-[#181C1A] tracking-tight">{upcomingAppointments.length}</p>
            <p className="text-xs font-semibold text-[#575B56] mt-1">Upcoming Consultations</p>
            <p className="text-[11px] text-[#8A8D86] mt-1.5 truncate">
              {nextApp ? `Next: ${nextApp.doctor} (${nextApp.date})` : "No visits scheduled"}
            </p>
          </div>
        </div>

        {/* Card 2: Medicines Adherence */}
        <div 
          onClick={() => go("reminders")}
          className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] hover:border-[#2F5D50]/60 shadow-[0_1px_2px_rgba(24,28,26,0.03)] transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-[#E3ECE8] border border-[#C5D9D2] text-[#2F5D50] flex items-center justify-center group-hover:bg-[#2F5D50] group-hover:text-[#FCFBF8] transition-colors">
              <Pill size={18} strokeWidth={1.6} />
            </div>
            <span className="mv-mono text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#E3ECE8] border border-[#C5D9D2] text-[#2F5D50] uppercase tracking-[0.1em]">
              {adherencePercent}% Taken
            </span>
          </div>
          <div className="mt-4">
            <p className="mv-mono text-3xl font-semibold text-[#181C1A] tracking-tight">
              {takenCount} <span className="text-lg text-[#8A8D86] font-normal">/ {totalCount}</span>
            </p>
            <p className="text-xs font-semibold text-[#575B56] mt-1">Daily Medicine Schedule</p>
            <div className="w-full bg-[#EDE8DF] rounded-full h-1.5 mt-2.5 overflow-hidden">
              <div 
                className="bg-[#2F5D50] h-full rounded-full transition-all duration-500" 
                style={{ width: `${adherencePercent}%` }} 
              />
            </div>
          </div>
        </div>

        {/* Card 3: Health Records Vault */}
        <div 
          onClick={() => go("reports")}
          className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] hover:border-[#2F5D50]/60 shadow-[0_1px_2px_rgba(24,28,26,0.03)] transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#181C1A] flex items-center justify-center group-hover:bg-[#181C1A] group-hover:text-[#FCFBF8] transition-colors">
              <FileBarChart size={18} strokeWidth={1.6} />
            </div>
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#E3ECE8] border border-[#C5D9D2] text-[#2F5D50] uppercase tracking-[0.1em]">
              Encrypted Vault
            </span>
          </div>
          <div className="mt-4">
            <p className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">Verified</p>
            <p className="text-xs font-semibold text-[#575B56] mt-1">PDF Reports & Lab EHR</p>
            <p className="text-[11px] text-[#8A8D86] mt-1.5 truncate">
              Ready for 1-Click Download
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Split: Upcoming Visits & Medicine Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column (8 cols): Upcoming Appointments */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#DFD9CE]">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center">
                <CalendarDays size={17} strokeWidth={1.6} />
              </div>
              <div>
                <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Upcoming Appointments</h3>
              </div>
            </div>
            <button 
              onClick={() => go("appointments")} 
              className="text-xs font-semibold text-[#9A6B42] hover:text-[#181C1A] flex items-center gap-1 cursor-pointer transition-colors"
            >
              View All Appointments <ArrowRight size={14} />
            </button>
          </div>

          <div className="space-y-3.5">
            {upcomingAppointments.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] text-center space-y-3">
                <div className="h-12 w-12 rounded-full bg-[#EDE8DF] border border-[#DFD9CE] text-[#8A8D86] flex items-center justify-center mx-auto">
                  <CalendarDays size={22} strokeWidth={1.5} />
                </div>
                <p className="text-sm font-semibold text-[#181C1A]">No appointments scheduled</p>
                <button 
                  type="button"
                  onClick={() => onStartBooking("All")} 
                  className="px-5 py-2 bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] rounded-full text-xs font-semibold cursor-pointer transition-all"
                >
                  Schedule Appointment
                </button>
              </div>
            ) : (
              upcomingAppointments.slice(0, 3).map((a) => (
                <div 
                  key={a.id} 
                  className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] hover:border-[#CFC7B8] transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="h-12 w-12 rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center font-semibold text-sm mv-serif">
                        {a.doctor.split(" ").slice(-1)[0][0]}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-[#181C1A]">{a.doctor}</h4>
                          <span className="text-[10px] font-semibold text-[#2F5D50] bg-[#E3ECE8] px-2.5 py-0.5 rounded-full border border-[#C5D9D2]">
                            {a.specialty}
                          </span>
                        </div>
                        <p className="text-xs text-[#575B56] mt-0.5">
                          {a.facility} · <span className="font-semibold text-[#181C1A]">{a.mode}</span>
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right bg-[#F6F3EC] sm:bg-transparent p-2.5 sm:p-0 rounded-xl w-full sm:w-auto">
                      <p className="mv-mono text-xs font-semibold text-[#181C1A]">{a.date}</p>
                      <p className="mv-mono text-xs font-medium text-[#9A6B42]">{a.time}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EDE8DF] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs">
                      <a 
                        href={`tel:${a.phone}`} 
                        className="mv-mono flex items-center gap-1.5 font-medium text-[#575B56] hover:text-[#181C1A] transition-colors"
                      >
                        <Phone size={13} strokeWidth={1.6} className="text-[#9A6B42]" /> {a.phone}
                      </a>
                      <a 
                        href={getGoogleMapsLink(a.facility, "")} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="flex items-center gap-1 font-semibold text-[#2F5D50] hover:underline"
                      >
                        <Map size={13} strokeWidth={1.6} className="text-[#2F5D50]" /> Directions on Maps
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        type="button" 
                        onClick={() => onOpenChat(a.doctor)} 
                        className="px-3.5 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:border-[#2F5D50] hover:bg-[#E3ECE8]/50 text-xs font-semibold text-[#181C1A] flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <MessageSquare size={13} strokeWidth={1.6} className="text-[#2F5D50]" /> Chat Doctor
                      </button>
                      <button 
                        type="button" 
                        onClick={() => {
                          showToast(`Alert dispatched to ${a.doctor}: "Patient is running 15 min late."`);
                        }} 
                        className="px-3.5 py-1.5 rounded-full border border-[#E4D5C1] bg-[#F5EFE6] hover:bg-[#EDE8DF] text-xs font-semibold text-[#9A6B42] flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Clock size={13} strokeWidth={1.6} className="text-[#9A6B42]" /> Running 15m Late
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
          <div className="flex items-center justify-between pb-2 border-b border-[#DFD9CE]">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center">
                <Pill size={17} strokeWidth={1.6} />
              </div>
              <div>
                <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Today's Medicines</h3>
              </div>
            </div>
            <button 
              onClick={() => go("reminders")} 
              className="text-xs font-semibold text-[#9A6B42] hover:text-[#181C1A] cursor-pointer transition-colors"
            >
              Manage →
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] space-y-3.5">
            {reminders.length === 0 ? (
              <p className="text-xs text-[#8A8D86] text-center py-6">No medicine reminders configured.</p>
            ) : (
              reminders.map((r) => (
                <div 
                  key={r.id} 
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] hover:bg-[#EDE8DF]/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-semibold ${
                      r.taken ? "bg-[#E3ECE8] text-[#2F5D50]" : "bg-[#F5EFE6] text-[#9A6B42]"
                    }`}>
                      {r.taken ? <CheckCircle2 size={16} strokeWidth={1.6} /> : <Clock size={16} strokeWidth={1.6} />}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#181C1A] leading-tight">{r.name || r.medicine || r.medicineName || "Medication"}</p>
                      <p className="mv-mono text-[10px] text-[#575B56] mt-0.5">{r.dosage} · {r.time}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    r.taken ? "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]" : "bg-[#F5EFE6] text-[#9A6B42] border-[#E4D5C1]"
                  }`}>
                    {r.taken ? "Completed" : "Scheduled"}
                  </span>
                </div>
              ))
            )}

            <button 
              type="button"
              onClick={() => onStartBooking("Medical Center")}
              className="w-full mt-2 py-2.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:border-[#2F5D50] hover:bg-[#E3ECE8]/60 text-xs font-semibold text-[#181C1A] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Pill size={13} strokeWidth={1.6} className="text-[#2F5D50]" /> Order Pharmacy Refill
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

function ProfilePage({ patient, onOpenEditModal }) {
  const formatDob = () => {
    if (patient.dob) return patient.dob;
    return "Not set";
  };

  const formatAge = () => {
    if (patient.age) return `${patient.age} yrs`;
    if (patient.dob) {
      const y = new Date(patient.dob).getFullYear();
      const curY = new Date().getFullYear();
      if (!isNaN(y) && curY >= y) return `${curY - y} yrs`;
    }
    return "Not set";
  };

  const formatHeightWeight = () => {
    if (patient.height && patient.weight) return `${patient.height} / ${patient.weight}`;
    if (patient.height) return `${patient.height}`;
    if (patient.weight) return `${patient.weight}`;
    return "Not set (Click Edit profile to add)";
  };

  const rows = [
    { label: "Full name", value: patient.name || "—", icon: User, mono: false },
    { label: "Patient ID", value: patient.id || "—", icon: ClipboardList, mono: true },
    { label: "Date of birth", value: formatDob(), icon: CalendarDays, mono: true },
    { label: "Age", value: formatAge(), icon: Clock, mono: true },
    { label: "Gender", value: patient.gender || "Not set", icon: User, mono: false },
    { label: "Blood group", value: patient.bloodGroup || "Not set", icon: Droplet, mono: true },
    { label: "Height / Weight", value: formatHeightWeight(), icon: Activity, mono: true },
    { label: "Phone", value: patient.phone || "—", icon: Phone, mono: true },
    { label: "Email", value: patient.email || "—", icon: Mail, mono: false },
    { label: "Address", value: patient.address || "—", icon: MapPin, mono: false },
  ];
  const initials = (patient.name || "PT").split(" ").filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "PT";
  return (
    <div className="space-y-6">
      <PageHeader title="Profile" subtitle="Your personal and contact information" action={<GhostButton icon={Edit} onClick={onOpenEditModal}>Edit profile</GhostButton>} />
      <Card className="p-6 sm:p-8 mv-fade-up">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-[#DFD9CE]">
          <div className="h-20 w-20 rounded-2xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center text-3xl font-semibold mv-serif">
            {initials}
          </div>
          <div className="text-center sm:text-left flex-1">
            <h2 className="mv-serif text-2xl font-semibold text-[#181C1A]">{patient.name || "Patient"}</h2>
            <p className="mv-mono text-xs text-[#575B56] mt-0.5">{patient.id || "—"}</p>
            <div className="flex gap-2 mt-3 justify-center sm:justify-start">
              <Badge tone="emerald"><ShieldCheck size={12} /> Verified patient</Badge>
              {patient.bloodGroup && <Badge tone="amber"><span className="mv-mono">{patient.bloodGroup}</span></Badge>}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-6">
          {rows.map((r) => (
            <div key={r.label} className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center shrink-0"><r.icon size={15} strokeWidth={1.6} /></div>
              <div>
                <p className="text-[11px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold">{r.label}</p>
                <p className={`text-sm text-[#181C1A] font-medium mt-0.5 ${r.mono ? "mv-mono" : ""}`}>{r.value}</p>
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
        <Card className="p-12 flex flex-col items-center justify-center text-center bg-[#FCFBF8] border-dashed border border-[#DFD9CE]">
          <ClipboardList size={38} strokeWidth={1.4} className="text-[#8A8D86] mb-4" />
          <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">No Medical History Found</h3>
          <p className="text-sm text-[#575B56] mt-1 max-w-sm">There are no diagnosed conditions recorded in your medical history yet. They will appear here once added by a doctor.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Medical History" subtitle="Diagnosed conditions and their status over time" />
      <SectionCard title="Conditions" icon={ClipboardList}>
        <Table columns={["Condition", "Diagnosed", "Doctor", "Status"]} rows={medicalHistory} renderRow={(r, i) => (
          <tr key={i} className="hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3.5 px-3 font-semibold text-[#181C1A]">{r.condition}</td>
            <td className="py-3.5 px-3 mv-mono text-xs text-[#575B56]">{r.diagnosed}</td>
            <td className="py-3.5 px-3 text-[#575B56]">{r.doctor}</td>
            <td className="py-3.5 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function EHRPage({ globalSearch = "", ehrDocs = [], setEhrDocs, patient }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [previewDoc, setPreviewDoc] = useState(null);
  const fileInputRef = React.useRef(null);

  const normalizedDocs = useMemo(
    () => (Array.isArray(ehrDocs) ? ehrDocs.map(normalizeEhrDoc) : []),
    [ehrDocs]
  );

  const filteredDocs = useMemo(() => {
    const finalSearch = (globalSearch || searchTerm || "").toLowerCase().trim();
    if (!finalSearch) return normalizedDocs;
    return normalizedDocs.filter((d) =>
      (d.name || "").toLowerCase().includes(finalSearch) ||
      (d.doctor || "").toLowerCase().includes(finalSearch) ||
      (d.type || d.category || "").toLowerCase().includes(finalSearch) ||
      (d.facility || "").toLowerCase().includes(finalSearch)
    );
  }, [searchTerm, globalSearch, normalizedDocs]);

  const handleUploadFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      const todayStr = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const newDoc = normalizeEhrDoc({
        id: `ehr-${Date.now()}`,
        name: cleanTitle || file.name,
        fileName: file.name,
        type: "Uploaded Record",
        category: "Uploaded Record",
        doctor: patient?.name || "Patient Upload",
        facility: "Personal Health Vault",
        date: todayStr,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        dataUrl: typeof reader.result === "string" ? reader.result : null,
      });
      if (setEhrDocs) {
        setEhrDocs((prev) => [newDoc, ...(Array.isArray(prev) ? prev : [])]);
      }
      showToast(`Health record "${file.name}" uploaded and saved!`);
      const saved = await syncPatientRecordToBackend("ehr", newDoc.name, newDoc, new Date().toISOString().split("T")[0]);
      if (saved && saved.id && setEhrDocs) {
        setEhrDocs((prev) => prev.map((d) => (d.id === newDoc.id ? { ...d, backendId: saved.id } : d)));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDeleteEhr = async (doc) => {
    if (setEhrDocs) {
      setEhrDocs((prev) => prev.filter((d) => d.id !== doc.id));
    }
    if (doc.backendId || /^\d+$/.test(String(doc.id))) {
      await deletePatientRecordFromBackend(doc.backendId || doc.id);
    }
    showToast("Health record removed.");
  };

  if (normalizedDocs.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Electronic Health Records" subtitle="All your documents, reports and prescriptions in one place" />
        <Card className="p-12 flex flex-col items-center justify-center text-center bg-[#FCFBF8] border-dashed border border-[#DFD9CE]">
          <FileText size={38} strokeWidth={1.4} className="text-[#8A8D86] mb-4" />
          <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">No Health Records Found</h3>
          <p className="text-sm text-[#575B56] mt-1 max-w-sm mb-6">Your Electronic Health Records (EHR) folder is empty. Records uploaded by you or your care team will appear here.</p>
          <input type="file" accept=".pdf,image/*,.txt,.doc,.docx" className="hidden" ref={fileInputRef} onChange={handleUploadFile} />
          <PrimaryButton icon={Plus} onClick={() => fileInputRef.current?.click()}>
            Upload Record
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Electronic Health Records"
        subtitle="All your documents, reports and prescriptions in one place"
        action={
          <>
            <input type="file" accept=".pdf,image/*,.txt,.doc,.docx" className="hidden" ref={fileInputRef} onChange={handleUploadFile} />
            <PrimaryButton icon={Plus} onClick={() => fileInputRef.current?.click()}>
              Upload Record
            </PrimaryButton>
          </>
        }
      />

      <div className="flex items-center relative max-w-md bg-[#FCFBF8] rounded-full border border-[#DFD9CE] px-4 py-2.5 focus-within:border-[#2F5D50] focus-within:ring-2 focus-within:ring-[#E3ECE8] transition-all">
        <Search size={16} className="text-[#8A8D86] mr-2 shrink-0" />
        <input
          placeholder="Filter records by name, doctor or type..."
          className="w-full text-sm text-[#181C1A] bg-transparent focus:outline-none placeholder:text-[#8A8D86]"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredDocs.length === 0 ? (
          <div className="sm:col-span-2 bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-8 text-center">
            <EmptyState icon={FileText} title="No records match your filter" detail="Try searching for a different keyword." />
          </div>
        ) : (
          filteredDocs.map((d) => (
            <Card key={d.id || d.name} className="p-5 flex items-center justify-between gap-3 mv-fade-up">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] text-[#9A6B42] border border-[#DFD9CE] flex items-center justify-center shrink-0"><FileText size={18} strokeWidth={1.6} /></div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#181C1A] truncate">{d.name}</p>
                  <p className="text-xs text-[#575B56] mt-0.5 truncate">{d.type || d.category || "Clinical Record"} · <span className="mv-mono">{d.date}</span> · {d.doctor}</p>
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(d)}
                  aria-label="Preview document"
                  title="Preview document"
                  className="h-8 w-8 rounded-full border border-[#DFD9CE] text-[#575B56] flex items-center justify-center hover:bg-[#EDE8DF] hover:text-[#181C1A] cursor-pointer transition-colors"
                >
                  <Eye size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => simulatePDFDownload(d.name, patient, d.dataUrl)}
                  aria-label="Download document"
                  className="h-8 w-8 rounded-full border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center hover:bg-[#E3ECE8] cursor-pointer transition-colors"
                  title="Download report PDF"
                >
                  <Download size={14} />
                </button>
                {d.backendId && (
                  <button
                    type="button"
                    onClick={() => handleDeleteEhr(d)}
                    aria-label="Delete uploaded record"
                    className="h-8 w-8 rounded-full border border-[#DFD9CE] text-[#8A8D86] hover:text-[#A95335] flex items-center justify-center hover:bg-[#F7ECE8] cursor-pointer transition-colors"
                    title="Delete record"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {previewDoc && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#FCFBF8] rounded-2xl shadow-2xl border border-[#DFD9CE] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden mv-fade-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DFD9CE]">
              <div className="min-w-0 pr-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A6B42]">{previewDoc.type || previewDoc.category}</span>
                <h3 className="mv-serif font-semibold text-[#181C1A] text-xl truncate">{previewDoc.name}</h3>
              </div>
              <button
                type="button"
                aria-label="Close document preview"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F6F3EC] mv-scroll">
              {previewDoc.dataUrl && previewDoc.mimeType?.startsWith("image/") ? (
                <img src={previewDoc.dataUrl} alt={previewDoc.name} className="w-full max-h-[55vh] object-contain rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : previewDoc.dataUrl && previewDoc.mimeType === "application/pdf" ? (
                <iframe src={previewDoc.dataUrl} title={previewDoc.name} className="w-full h-[55vh] rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : (
                <div className="bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#EDE8DF] pb-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#8A8D86] uppercase tracking-[0.14em]">MediVerse Verified Clinical Record</p>
                      <p className="mv-serif text-lg font-semibold text-[#181C1A] mt-0.5">{previewDoc.name}</p>
                    </div>
                    <Badge tone="emerald"><ShieldCheck size={12} /> Verified</Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                      <span className="text-[#8A8D86] font-semibold block">Patient</span>
                      <span className="text-[#181C1A] font-semibold">{patient?.name || "Patient"} (<span className="mv-mono">{patient?.id || "MV-PT"}</span>)</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                      <span className="text-[#8A8D86] font-semibold block">Document Category</span>
                      <span className="text-[#181C1A] font-semibold">{previewDoc.type || previewDoc.category}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                      <span className="text-[#8A8D86] font-semibold block">Clinician / Source</span>
                      <span className="text-[#181C1A] font-semibold">{previewDoc.doctor || "MediVerse Care Team"}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                      <span className="text-[#8A8D86] font-semibold block">Facility & Date</span>
                      <span className="text-[#181C1A] font-semibold">{previewDoc.facility || "MediVerse Partner"} · <span className="mv-mono">{previewDoc.date}</span></span>
                    </div>
                  </div>
                  {previewDoc.fileName && (
                    <p className="text-xs text-[#575B56]">Original File: <strong className="mv-mono text-[#181C1A]">{previewDoc.fileName}</strong></p>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#DFD9CE] bg-[#FCFBF8] flex justify-end gap-2.5">
              <GhostButton onClick={() => setPreviewDoc(null)}>Close</GhostButton>
              <PrimaryButton icon={Download} onClick={() => simulatePDFDownload(previewDoc.name, patient, previewDoc.dataUrl)}>
                Download Document
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function VaccinationPage({ vaccinations, setVaccinations }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [due, setDue] = useState("");
  const [center, setCenter] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !date) {
      showToast("Please enter vaccine name and administered date.", "error");
      return;
    }
    const newVac = {
      id: Date.now(),
      name: trimmedName,
      vaccine: trimmedName,
      date,
      due: due || null,
      center: center.trim() || "MediVerse Partner Clinic",
      status: "Completed",
    };
    setVaccinations(prev => [newVac, ...(Array.isArray(prev) ? prev : [])]);
    setModalOpen(false);
    setName("");
    setDate("");
    setDue("");
    setCenter("");
    showToast(`Vaccination "${trimmedName}" saved!`);
    const saved = await syncPatientRecordToBackend("vaccination", trimmedName, newVac, date);
    if (saved && saved.id) {
      setVaccinations(prev => prev.map(v => v.id === newVac.id ? { ...v, backendId: saved.id } : v));
    }
  };

  const handleDeleteVac = async (id) => {
    const target = vaccinations.find(v => v.id === id);
    setVaccinations(prev => prev.filter(v => v.id !== id));
    if (target?.backendId || /^\d+$/.test(String(id))) {
      await deletePatientRecordFromBackend(target?.backendId || id);
    }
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
          <tr key={r.id || i} className="hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3.5 px-3 font-semibold text-[#181C1A]">{r.name || r.vaccine || "Vaccination"}</td>
            <td className="py-3.5 px-3 mv-mono text-xs text-[#575B56]">{r.date}</td>
            <td className="py-3.5 px-3 mv-mono text-xs text-[#575B56]">{r.due || "—"}</td>
            <td className="py-3.5 px-3">
              <button 
                type="button" 
                onClick={() => handleDeleteVac(r.id)}
                aria-label="Delete vaccination record"
                className="p-1.5 text-[#8A8D86] hover:text-[#A95335] rounded-full hover:bg-[#F7ECE8] transition-colors cursor-pointer"
                title="Delete record"
              >
                <Trash2 size={14} />
              </button>
            </td>
          </tr>
        )} />
      </SectionCard>

      {modalOpen && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#FCFBF8] rounded-2xl shadow-2xl border border-[#DFD9CE] w-full max-w-md mv-fade-up overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 px-7 pt-7 pb-5 border-b border-[#DFD9CE]">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] text-[#9A6B42] border border-[#DFD9CE] flex items-center justify-center shrink-0">
                  <Syringe size={20} strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="mv-serif font-semibold text-[#181C1A] text-xl leading-tight">Add Vaccination Record</h3>
                  <p className="text-xs text-[#575B56] mt-0.5">Track your immunization history</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="px-7 py-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Vaccine Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Hepatitis B Dose 2"
                  className="w-full text-sm border border-[#DFD9CE] rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8] transition-all"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Administered Date</label>
                  <input
                    required
                    type="date"
                    className="w-full text-sm border border-[#DFD9CE] rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8] transition-all"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Next Due Date <span className="font-normal text-[#8A8D86]">(Optional)</span></label>
                  <input
                    type="date"
                    className="w-full text-sm border border-[#DFD9CE] rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8] transition-all"
                    value={due}
                    onChange={e => setDue(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Center / Clinic <span className="font-normal text-[#8A8D86]">(Optional)</span></label>
                <input
                  type="text"
                  placeholder="e.g. Apollo Hospital Bandra"
                  className="w-full text-sm border border-[#DFD9CE] rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8] transition-all"
                  value={center}
                  onChange={e => setCenter(e.target.value)}
                />
              </div>
              {/* Footer */}
              <div className="flex gap-3 pt-2 justify-end">
                <GhostButton onClick={() => setModalOpen(false)}>Cancel</GhostButton>
                <PrimaryButton type="submit">Save Record</PrimaryButton>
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

  const handleAddAllergy = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedReaction = reaction.trim();
    if (!trimmedName || !trimmedReaction) {
      showToast("Please enter both allergen and reaction symptoms.", "error");
      return;
    }
    const newAllergy = { id: Date.now(), name: trimmedName, severity: severity || "Mild", reaction: trimmedReaction };
    setAllergies(prev => [newAllergy, ...(Array.isArray(prev) ? prev : [])]);
    setModalOpen(false);
    setName("");
    setSeverity("Mild");
    setReaction("");
    showToast(`Allergy "${trimmedName}" added!`);
    const saved = await syncPatientRecordToBackend("allergy", trimmedName, newAllergy);
    if (saved && saved.id) {
      setAllergies(prev => prev.map(a => a.id === newAllergy.id ? { ...a, backendId: saved.id } : a));
    }
  };

  const handleDeleteAllergy = async (id) => {
    const target = allergies.find(a => a.id === id);
    setAllergies(prev => prev.filter(a => a.id !== id));
    if (target?.backendId) {
      await deletePatientRecordFromBackend(target.backendId);
    }
  };

  const handleChangeSeverity = async (id, newSeverity) => {
    const target = allergies.find(a => a.id === id);
    setAllergies(prev => prev.map(a => a.id === id ? { ...a, severity: newSeverity } : a));
    if (target?.backendId) {
      await updatePatientRecordOnBackend(target.backendId, { data: { ...target, severity: newSeverity } });
    }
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
          <Card key={a.id || a.name} className="p-5 mv-fade-up flex flex-col justify-between min-h-[160px]">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="h-9 w-9 rounded-xl bg-[#F7ECE8] border border-[#E8CFC6] text-[#A95335] flex items-center justify-center"><AlertTriangle size={16} strokeWidth={1.6} /></div>
                
                <select 
                  aria-label={`Severity for ${a.name}`}
                  value={a.severity || "Mild"}
                  onChange={(e) => handleChangeSeverity(a.id, e.target.value)}
                  className="text-xs font-semibold bg-[#F6F3EC] border border-[#DFD9CE] rounded-lg px-2.5 py-1.5 outline-none text-[#181C1A] cursor-pointer mv-select appearance-none transition-all"
                >
                  <option value="Mild">Mild</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Severe">Severe</option>
                  <option value="High">High</option>
                </select>
              </div>
              <p className="text-sm font-semibold text-[#181C1A] mt-2">{a.name}</p>
              <p className="text-xs text-[#575B56] mt-1">{a.reaction}</p>
            </div>

            <div className="flex justify-end pt-3 mt-2 border-t border-[#EDE8DF]">
              <button 
                type="button" 
                onClick={() => handleDeleteAllergy(a.id)}
                className="p-1.5 text-[#8A8D86] hover:text-[#A95335] rounded-full hover:bg-[#F7ECE8] transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
              >
                <Trash2 size={13} /> Remove Allergy
              </button>
            </div>
          </Card>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full mv-fade-up">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#EDE8DF]">
              <h3 className="mv-serif font-semibold text-[#181C1A] text-xl">Add Allergy</h3>
              <button className="p-1 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer" aria-label="Close modal" type="button" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddAllergy} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Allergen / Substance</label>
                <input required type="text" placeholder="e.g. Shellfish, Latex" className="w-full text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Severity</label>
                <select className="w-full text-sm border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#FCFBF8] mv-select appearance-none cursor-pointer" value={severity} onChange={e => setSeverity(e.target.value)}>
                  <option value="Mild">Mild</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Severe">Severe</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Reaction Symptoms</label>
                <input required type="text" placeholder="e.g. Hives, shortness of breath" className="w-full text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={reaction} onChange={e => setReaction(e.target.value)} />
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

function InsurancePage({ patient, insurance: propInsurance, uploadedPolicy, setUploadedPolicy }) {
  const fileInputRef = React.useRef(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeInsurance] = useState(propInsurance || {
    provider: "Star Health Comprehensive",
    policyNo: "POL-STAR-8829-MH",
    plan: "Family Health Optima Platinum",
    validity: "31 Dec 2026",
    coverage: "₹5,00,000",
    balance: "₹4,30,000",
    status: "Active & Cashless"
  });

  const handlePolicyUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const policyMeta = {
        name: file.name,
        size: file.size,
        mimeType: file.type || "application/pdf",
        uploadedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        dataUrl: typeof reader.result === "string" ? reader.result : null,
      };
      if (setUploadedPolicy) {
        setUploadedPolicy(policyMeta);
      }
      showToast(`Insurance policy "${file.name}" uploaded and saved!`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDownloadECard = () => {
    const holder = patient?.name || "Verified Patient";
    const holderId = patient?.id || "MV-PT";
    const blood = patient?.bloodGroup || "—";
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>MediVerse Digital Health Insurance E-Card</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #F6F3EC; margin: 0; padding: 32px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
  .card { width: 540px; max-width: 100%; border-radius: 18px; background: #121716; color: #FCFBF8; padding: 28px; border: 1px solid rgba(154,107,66,0.4); box-shadow: 0 20px 40px rgba(18,23,22,0.18); }
  .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(252,251,248,0.16); padding-bottom: 14px; margin-bottom: 18px; }
  .brand { font-size: 18px; font-weight: 700; }
  .badge { background: rgba(227,236,232,0.16); border: 1px solid rgba(227,236,232,0.35); color: #E3ECE8; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 18px; font-size: 13px; }
  .lbl { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #CFC7B8; display: block; margin-bottom: 2px; }
  .val { font-weight: 600; color: #FCFBF8; }
  .btn { padding: 10px 20px; border-radius: 999px; border: none; background: #181C1A; color: #FCFBF8; font-weight: 600; cursor: pointer; }
  @media print { .btn { display: none; } body { background: #fff; padding: 0; } }
</style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div class="brand">MediVerse Ai · Digital Health E-Card</div>
      <div class="badge">${activeInsurance.status}</div>
    </div>
    <div class="grid">
      <div><span class="lbl">Card Holder</span><span class="val">${holder}</span></div>
      <div><span class="lbl">Patient ID</span><span class="val">${holderId} · Blood: ${blood}</span></div>
      <div><span class="lbl">Insurer</span><span class="val">${activeInsurance.provider}</span></div>
      <div><span class="lbl">Policy Number</span><span class="val">${activeInsurance.policyNo}</span></div>
      <div><span class="lbl">Plan Type</span><span class="val">${activeInsurance.plan}</span></div>
      <div><span class="lbl">Valid Until</span><span class="val">${activeInsurance.validity}</span></div>
      <div><span class="lbl">Total Sum Insured</span><span class="val">${activeInsurance.coverage}</span></div>
      <div><span class="lbl">Cashless Balance</span><span class="val">${activeInsurance.balance}</span></div>
    </div>
  </div>
  <button class="btn" onclick="window.print()">Print / Save as PDF</button>
</body>
</html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MediVerse_E_Card_${activeInsurance.policyNo}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Digital Insurance E-Card downloaded!");
  };

  const rows = [
    { label: "Insurer", value: activeInsurance.provider, mono: false },
    { label: "Policy Number", value: activeInsurance.policyNo, mono: true },
    { label: "Plan Type", value: activeInsurance.plan, mono: false },
    { label: "Valid Until", value: activeInsurance.validity, mono: true },
    { label: "Total Sum Insured", value: activeInsurance.coverage, mono: true },
    { label: "Cashless Balance", value: activeInsurance.balance, mono: true },
  ];

  return (
    <div className="space-y-8 mv-fade-up">
      <PageHeader 
        title="Digital Insurance & Health Card" 
        subtitle="Cashless medical coverage and claims ledger" 
        action={
          <div className="flex flex-wrap gap-2.5">
            <input 
              type="file" 
              accept="image/*,.pdf" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handlePolicyUpload} 
            />
            <GhostButton icon={Download} onClick={() => fileInputRef.current?.click()}>
              Upload Policy PDF
            </GhostButton>
            <PrimaryButton icon={CreditCard} onClick={handleDownloadECard}>
              Download E-Card
            </PrimaryButton>
          </div>
        }
      />

      <div className="space-y-6">
        {/* Digital Health Insurance E-Card */}
        <div className="rounded-2xl bg-[#121716] text-[#FCFBF8] border border-[#9A6B42]/40 p-6 sm:p-7 shadow-[0_12px_32px_-12px_rgba(18,23,22,0.28)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/15">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9966B]">Digital Health E-Card</p>
              <h3 className="mv-serif text-2xl font-semibold mt-0.5">{patient?.name || "Verified Patient"}</h3>
              <p className="mv-mono text-xs text-[#CFC7B8] mt-0.5">{patient?.id || "MV-PT"} · Blood Group: {patient?.bloodGroup || "—"}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#E3ECE8]/15 border border-[#E3ECE8]/30 text-[#E3ECE8] text-xs font-semibold">
              {activeInsurance.status}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            {rows.map((r) => (
              <div key={r.label}>
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#CFC7B8] font-semibold">{r.label}</p>
                <p className={`font-semibold text-[#FCFBF8] mt-0.5 ${r.mono ? "mv-mono" : ""}`}>{r.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Uploaded Policy Preview Card */}
        {uploadedPolicy && (
          <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] text-[#9A6B42] border border-[#DFD9CE] flex items-center justify-center shrink-0">
                <FileText size={18} strokeWidth={1.6} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#181C1A] truncate">{uploadedPolicy.name}</p>
                <p className="text-xs text-[#575B56] mt-0.5">
                  Uploaded <span className="mv-mono">{uploadedPolicy.uploadedAt}</span> · <span className="mv-mono">{uploadedPolicy.size ? `${Math.max(1, Math.round(uploadedPolicy.size / 1024))} KB` : "Policy Document"}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <GhostButton icon={Eye} onClick={() => setPreviewOpen(true)}>Preview</GhostButton>
              {uploadedPolicy.dataUrl && (
                <GhostButton icon={Download} onClick={() => simulatePDFDownload(uploadedPolicy.name, patient, uploadedPolicy.dataUrl)}>Download</GhostButton>
              )}
              <button
                type="button"
                aria-label="Remove uploaded policy"
                onClick={() => {
                  if (setUploadedPolicy) setUploadedPolicy(null);
                  showToast("Uploaded policy removed.");
                }}
                className="p-2 rounded-full border border-[#E8CFC6] text-[#A95335] hover:bg-[#F7ECE8] cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </Card>
        )}

        {/* Coverage Details & Claims Table */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE]">
              <p className="text-xs font-semibold text-[#8A8D86] uppercase tracking-[0.1em]">Total Sum Insured</p>
              <p className="mv-mono text-2xl font-semibold text-[#181C1A] mt-1.5">{activeInsurance.coverage}</p>
              <span className="text-[11px] font-semibold text-[#2F5D50] mt-1 inline-block">Platinum Tier</span>
            </div>
            <div className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE]">
              <p className="text-xs font-semibold text-[#8A8D86] uppercase tracking-[0.1em]">Remaining Cashless Balance</p>
              <p className="mv-mono text-2xl font-semibold text-[#9A6B42] mt-1.5">{activeInsurance.balance}</p>
              <span className="text-[11px] font-semibold text-[#575B56] mt-1 inline-block">Zero Co-pay</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#DFD9CE] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EDE8DF]">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] text-[#9A6B42] border border-[#DFD9CE] flex items-center justify-center">
                  <FileBarChart size={17} strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Recent Insurance Claims</h3>
                </div>
              </div>
              <span className="mv-mono text-xs font-semibold text-[#2F5D50] bg-[#E3ECE8] border border-[#C5D9D2] px-3 py-1 rounded-full">
                3 Claims Processed
              </span>
            </div>

            <div className="overflow-x-auto mv-scroll -mx-2">
              <table className="w-full text-left text-xs min-w-[500px]">
                <thead>
                  <tr className="border-b border-[#DFD9CE] text-[#8A8D86] font-semibold uppercase text-[10px] tracking-[0.12em]">
                    <th className="py-2.5 px-3">Claim ID</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Facility</th>
                    <th className="py-2.5 px-3">Treatment</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE8DF]">
                  {DEFAULT_INSURANCE_CLAIMS.map((c) => (
                    <tr key={c.id} className="hover:bg-[#EDE8DF]/40 transition-colors">
                      <td className="py-3 px-3 mv-mono font-semibold text-[#181C1A]">{c.id}</td>
                      <td className="py-3 px-3 mv-mono text-[#575B56]">{c.date}</td>
                      <td className="py-3 px-3 text-[#181C1A] font-medium">{c.facility}</td>
                      <td className="py-3 px-3 text-[#575B56]">{c.treatment}</td>
                      <td className="py-3 px-3 mv-mono font-semibold text-[#181C1A]">{c.amount}</td>
                      <td className="py-3 px-3 text-right">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E3ECE8] text-[#2F5D50] border border-[#C5D9D2] text-[10px] font-semibold">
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

      {previewOpen && uploadedPolicy && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#FCFBF8] rounded-2xl shadow-2xl border border-[#DFD9CE] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden mv-fade-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DFD9CE]">
              <div className="min-w-0 pr-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A6B42]">Uploaded Insurance Policy</span>
                <h3 className="mv-serif font-semibold text-[#181C1A] text-xl truncate">{uploadedPolicy.name}</h3>
              </div>
              <button
                type="button"
                aria-label="Close policy preview"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 bg-[#F6F3EC]">
              {uploadedPolicy.dataUrl && uploadedPolicy.mimeType?.startsWith("image/") ? (
                <img src={uploadedPolicy.dataUrl} alt={uploadedPolicy.name} className="w-full max-h-[60vh] object-contain rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : uploadedPolicy.dataUrl && uploadedPolicy.mimeType === "application/pdf" ? (
                <iframe src={uploadedPolicy.dataUrl} title={uploadedPolicy.name} className="w-full h-[60vh] rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : (
                <div className="bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] p-6 text-sm text-[#181C1A]">
                  Policy file <strong>{uploadedPolicy.name}</strong> uploaded on <span className="mv-mono">{uploadedPolicy.uploadedAt}</span>.
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-[#DFD9CE] bg-[#FCFBF8] flex justify-end gap-2">
              <GhostButton onClick={() => setPreviewOpen(false)}>Close</GhostButton>
              {uploadedPolicy.dataUrl && (
                <PrimaryButton icon={Download} onClick={() => simulatePDFDownload(uploadedPolicy.name, patient, uploadedPolicy.dataUrl)}>
                  Download Policy
                </PrimaryButton>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReportsPage({ reports, setReports, globalSearch = "", patient }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [previewReport, setPreviewReport] = useState(null);
  const fileInputRef = React.useRef(null);

  const filteredReports = useMemo(() => {
    const finalSearch = (globalSearch || searchTerm || "").toLowerCase();
    return (reports || []).filter(r =>
      (r.name || "").toLowerCase().includes(finalSearch) ||
      (r.lab || "").toLowerCase().includes(finalSearch)
    );
  }, [reports, searchTerm, globalSearch]);

  const handleUploadReport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      const todayStr = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      const newReport = {
        id: `rep-${Date.now()}`,
        name: cleanName || file.name,
        fileName: file.name,
        lab: "Patient Uploaded",
        date: todayStr,
        status: "Reviewed",
        mimeType: file.type || "application/pdf",
        dataUrl: typeof reader.result === "string" ? reader.result : null,
      };
      if (setReports) {
        setReports(prev => [newReport, ...(Array.isArray(prev) ? prev : [])]);
      }
      showToast(`Report "${file.name}" uploaded and saved!`);
      const saved = await syncPatientRecordToBackend("report", newReport.name, newReport, new Date().toISOString().split("T")[0]);
      if (saved && saved.id && setReports) {
        setReports(prev => prev.map(r => r.id === newReport.id ? { ...r, backendId: saved.id } : r));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDeleteReport = async (rep) => {
    if (setReports) {
      setReports(prev => prev.filter(r => r.id !== rep.id));
    }
    if (rep.backendId) {
      await deletePatientRecordFromBackend(rep.backendId);
    }
    showToast("Report removed.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medical Reports"
        subtitle="Lab and diagnostic reports from your care team"
        action={
          <>
            <input
              type="file"
              accept=".pdf,image/*,.txt,.csv"
              className="hidden"
              ref={fileInputRef}
              onChange={handleUploadReport}
            />
            <PrimaryButton icon={Plus} onClick={() => fileInputRef.current?.click()}>
              Upload Report
            </PrimaryButton>
          </>
        }
      />

      <div className="flex items-center relative max-w-md bg-[#FCFBF8] rounded-full border border-[#DFD9CE] px-4 py-2.5 focus-within:border-[#2F5D50] focus-within:ring-2 focus-within:ring-[#E3ECE8] transition-all">
        <Search size={16} className="text-[#8A8D86] mr-2 shrink-0" />
        <input 
          placeholder="Filter reports by name or lab..."
          className="w-full text-sm text-[#181C1A] bg-transparent focus:outline-none placeholder:text-[#8A8D86]"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <SectionCard title="All reports" icon={FileBarChart}>
        <Table columns={["Report", "Lab", "Date", "Status", "Actions"]} rows={filteredReports} renderRow={(r, i) => (
          <tr key={r.id || i} className="hover:bg-[#EDE8DF]/40 transition-colors">
            <td className="py-3.5 px-3 font-semibold text-[#181C1A]">{r.name}</td>
            <td className="py-3.5 px-3 text-[#575B56]">{r.lab}</td>
            <td className="py-3.5 px-3 mv-mono text-xs text-[#575B56]">{r.date}</td>
            <td className="py-3.5 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            <td className="py-3.5 px-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewReport(r)}
                  aria-label="Preview document"
                  title="Preview report"
                  className="text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] p-2 rounded-full transition-all cursor-pointer flex items-center justify-center"
                >
                  <Eye size={16} />
                </button>
                <button 
                  type="button" 
                  onClick={() => simulatePDFDownload(r.name, patient, r.dataUrl)} 
                  aria-label="Download report"
                  className="text-[#2F5D50] hover:bg-[#E3ECE8] p-2 rounded-full transition-all cursor-pointer flex items-center justify-center"
                  title={`Download ${r.name} Report (PDF)`}
                >
                  <Download size={16} />
                </button>
                {r.backendId && (
                  <button
                    type="button"
                    onClick={() => handleDeleteReport(r)}
                    aria-label="Delete report"
                    className="text-[#8A8D86] hover:text-[#A95335] hover:bg-[#F7ECE8] p-2 rounded-full transition-all cursor-pointer flex items-center justify-center"
                    title="Delete uploaded report"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </td>
          </tr>
        )} />
      </SectionCard>

      {previewReport && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#FCFBF8] rounded-2xl shadow-2xl border border-[#DFD9CE] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden mv-fade-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DFD9CE]">
              <div className="min-w-0 pr-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A6B42]">{previewReport.lab}</span>
                <h3 className="mv-serif font-semibold text-[#181C1A] text-xl truncate">{previewReport.name}</h3>
              </div>
              <button
                type="button"
                aria-label="Close report preview"
                onClick={() => setPreviewReport(null)}
                className="p-1.5 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 bg-[#F6F3EC]">
              {previewReport.dataUrl && previewReport.mimeType?.startsWith("image/") ? (
                <img src={previewReport.dataUrl} alt={previewReport.name} className="w-full max-h-[55vh] object-contain rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : previewReport.dataUrl && previewReport.mimeType === "application/pdf" ? (
                <iframe src={previewReport.dataUrl} title={previewReport.name} className="w-full h-[55vh] rounded-xl border border-[#DFD9CE] bg-[#FCFBF8]" />
              ) : (
                <div className="bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] p-6 space-y-3 text-xs">
                  <p className="mv-serif text-lg font-semibold text-[#181C1A]">{previewReport.name}</p>
                  <p className="text-[#575B56]">Patient: <strong className="text-[#181C1A]">{patient?.name || "Patient"}</strong> (<span className="mv-mono">{patient?.id || "MV-PT"}</span>)</p>
                  <p className="text-[#575B56]">Diagnostic Lab: <strong className="text-[#181C1A]">{previewReport.lab}</strong></p>
                  <p className="text-[#575B56]">Report Date: <strong className="mv-mono text-[#181C1A]">{previewReport.date}</strong></p>
                  <p className="text-[#575B56]">Status: <Badge tone={statusTone(previewReport.status)}>{previewReport.status}</Badge></p>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-[#DFD9CE] bg-[#FCFBF8] flex justify-end gap-2">
              <GhostButton onClick={() => setPreviewReport(null)}>Close</GhostButton>
              <PrimaryButton icon={Download} onClick={() => simulatePDFDownload(previewReport.name, patient, previewReport.dataUrl)}>
                Download Report
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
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
      
      <Card className="p-6">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1 flex items-center bg-[#F6F3EC] border border-[#DFD9CE] rounded-full px-4 py-2.5 focus-within:ring-2 focus-within:ring-[#E3ECE8] focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8] transition-all">
            <Search size={18} className="text-[#8A8D86] mr-2.5 shrink-0" />
            <input 
              required
              type="text" 
              placeholder="Enter brand or medicine name (e.g. Neurobion Forte, Dolo 650, Crocin, Calpol, Zerodol-P)..." 
              className="w-full text-sm bg-transparent outline-none text-[#181C1A] placeholder:text-[#8A8D86]"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <PrimaryButton id="medSearchBtn" type="submit" icon={Sparkles} disabled={loading} className="justify-center">
            {loading ? "Searching..." : "Search Medicine"}
          </PrimaryButton>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-[11px] font-semibold text-[#8A8D86] uppercase tracking-[0.1em]">Try Examples:</span>
          {["Neurobion Forte", "Dolo 650", "Crocin", "Calpol", "Zerodol-P", "Paracetamol", "Pred Forte"].map((ex) => (
            <button 
              key={ex}
              type="button" 
              onClick={() => loadExample(ex)}
              className="px-3 py-1 rounded-full bg-[#EDE8DF] hover:bg-[#E3ECE8] border border-[#DFD9CE] text-xs font-medium text-[#575B56] hover:text-[#2F5D50] transition-colors cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </Card>

      {loading && (
        <Card className="p-8 text-center flex flex-col items-center justify-center">
          <svg className="animate-spin h-8 w-8 text-[#2F5D50] mb-3" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm font-semibold text-[#575B56]">Querying Indian Medicine Database...</p>
        </Card>
      )}

      {error && (
        <div className="p-5 bg-[#F5EFE6] border border-[#E4D5C1] text-[#181C1A] rounded-2xl text-sm font-medium flex items-center gap-3">
          <AlertCircle size={20} className="shrink-0 text-[#9A6B42]" />
          <div>
            <p className="font-semibold">{error}</p>
            <p className="text-xs text-[#575B56] mt-0.5">Please check spelling or search with an Indian brand name like Neurobion Forte, Dolo 650, or Crocin.</p>
          </div>
        </div>
      )}

      {result && (
        <Card className="p-6 sm:p-7 space-y-6 mv-fade-up border-l-4 border-l-[#2F5D50]">
          {/* Header & Source Badge */}
          <div className="border-b border-[#EDE8DF] pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`text-[10px] font-semibold uppercase tracking-[0.14em] px-3 py-1 rounded-full border ${
                resultSource === "indian_medicine_api"
                  ? "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]"
                  : "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]"
              }`}>
                {resultSource === "indian_medicine_api" ? "Source: Indian Medicine Database" : "Source: FDA"}
              </span>
              {result.form && (
                <span className="text-[11px] font-semibold text-[#575B56] bg-[#F6F3EC] px-3 py-0.5 rounded-full border border-[#DFD9CE]">
                  Dosage Form: {result.form}
                </span>
              )}
            </div>
            
            <h3 className="mv-serif font-semibold text-[#181C1A] text-3xl mt-3 capitalize">{result.name}</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-3 pt-3 border-t border-[#EDE8DF] text-xs">
              <p className="text-[#575B56]">
                <span className="font-semibold text-[#181C1A]">Brand Name:</span> {result.brandName || result.name}
              </p>
              <p className="text-[#575B56]">
                <span className="font-semibold text-[#181C1A]">Manufacturer:</span> {result.manufacturer}
              </p>
              {result.strength && (
                <p className="text-[#575B56]">
                  <span className="font-semibold text-[#181C1A]">Strength:</span> <span className="mv-mono">{result.strength}</span>
                </p>
              )}
              {result.package && (
                <p className="text-[#575B56]">
                  <span className="font-semibold text-[#181C1A]">Package Information:</span> {result.package}
                </p>
              )}
            </div>
          </div>

          {/* Detailed Clinical Bento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-[#181C1A] uppercase tracking-[0.12em] flex items-center gap-1.5">
                  <Pill size={14} className="text-[#2F5D50]" /> Composition / Active Ingredients
                </h4>
                <div className="text-xs text-[#181C1A] font-medium mt-1.5 leading-relaxed bg-[#E3ECE8]/60 p-3.5 rounded-xl border border-[#C5D9D2]">
                  {result.composition || "Active pharmaceutical ingredients conforming to standard pharmacopeia."}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#181C1A] uppercase tracking-[0.12em] flex items-center gap-1.5">
                  <Activity size={14} className="text-[#9A6B42]" /> Purpose & Indications
                </h4>
                <div className="text-xs text-[#575B56] mt-1.5 leading-relaxed bg-[#F6F3EC] p-3.5 rounded-xl border border-[#DFD9CE] max-h-48 overflow-y-auto mv-scroll">
                  {result.purpose || "Prescribed for therapeutic healthcare management under medical supervision."}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-[#181C1A] uppercase tracking-[0.12em] flex items-center gap-1.5">
                  <Clock size={14} className="text-[#9A6B42]" /> Dosage & Administration
                </h4>
                <div className="text-xs text-[#575B56] mt-1.5 leading-relaxed bg-[#F6F3EC] p-3.5 rounded-xl border border-[#DFD9CE] max-h-48 overflow-y-auto mv-scroll">
                  {result.dosage || "Administer strictly as instructed by your prescribing doctor or clinical label."}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#A95335] uppercase tracking-[0.12em] flex items-center gap-1.5">
                  <AlertTriangle size={14} className="text-[#A95335]" /> Warnings & Precautions
                </h4>
                <div className="text-xs text-[#A95335] mt-1.5 leading-relaxed bg-[#F7ECE8] p-3.5 rounded-xl border border-[#E8CFC6] max-h-48 overflow-y-auto mv-scroll">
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
      <div className="relative flex items-center bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] focus-within:ring-2 focus-within:ring-[#E3ECE8] focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8] transition-all">
        <Pill size={14} className="absolute left-3 text-[#8A8D86]" />
        <input
          required
          type="text"
          placeholder={placeholder}
          className="w-full text-xs pl-9 pr-8 py-2.5 bg-transparent border-0 outline-none text-[#181C1A] placeholder:text-[#8A8D86] focus:ring-0"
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
            <svg className="animate-spin h-3.5 w-3.5 text-[#2F5D50]" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        )}
      </div>
      
      {showSuggest && (value.length >= 1) && (suggestions.length > 0 || loadingSuggest) && (
        <div className="absolute z-[9999] w-full mt-1 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl shadow-lg max-h-48 overflow-y-auto mv-scroll py-1.5">
          {loadingSuggest && suggestions.length === 0 ? (
            <p className="px-3 py-1.5 text-[10px] text-[#8A8D86] animate-pulse">Loading suggestions...</p>
          ) : (
            suggestions.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onMouseDown={() => {
                  onSelectSuggestion(item);
                  setShowSuggest(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] transition-colors font-medium cursor-pointer"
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DFD9CE] mb-7 mv-fade-up">
        <div>
          <h1 className="mv-serif text-3xl sm:text-4xl font-semibold text-[#181C1A] tracking-tight leading-tight">Billing & Transactions</h1>
          <p className="text-xs sm:text-sm text-[#575B56] mt-1">Track securely settled payments to clinics, consultation fees, and pharmacy medical centers</p>
        </div>
        <a
          href="/payment.html"
          className="self-start sm:self-auto py-2.5 px-5 rounded-full text-xs font-semibold bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] flex items-center gap-2 transition-all cursor-pointer shrink-0"
        >
          <CreditCard size={14} /> Open Universal Checkout Gateway →
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={CreditCard} label="Total Payments Settled" value={`₹${totalPaid}`} sub={`Across ${filteredTxns.length} transactions`} tone="blue" />
        <StatCard icon={Building2} label="Hospital Payments" value={`₹${filteredTxns.filter(t => t.type.includes("Hospital")).reduce((a,b)=>a+b.amount,0)}`} sub="Clinical Consultations" tone="emerald" />
        <StatCard icon={Pill} label="Pharmacy Payments" value={`₹${filteredTxns.filter(t => t.type.includes("Medicine")).reduce((a,b)=>a+b.amount,0)}`} sub="Medicine Home Delivery" tone="amber" />
      </div>

      <Card className="p-5 space-y-4">
        {/* Filters control ledger bar */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <select 
              value={filterType} 
              onChange={e => setFilterType(e.target.value)}
              className="text-xs font-semibold bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none text-[#181C1A] cursor-pointer mv-select appearance-none transition-all"
            >
              <option value="All">All Categories</option>
              <option value="Hospital Consultation">Hospital Consultations</option>
              <option value="Medicine Delivery">Medicine Pharmacy Delivery</option>
            </select>

            {/* Date filter select dropdown */}
            <select 
              value={dateRangeType} 
              onChange={e => setDateRangeType(e.target.value)}
              className="text-xs font-semibold bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none text-[#181C1A] cursor-pointer mv-select appearance-none transition-all"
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
                className="text-xs font-medium bg-[#F6F3EC] border border-[#DFD9CE] rounded-lg px-2.5 py-1.5 outline-none text-[#181C1A]"
                value={customStart}
                onChange={e => setCustomStart(e.target.value)}
                placeholder="Start Date"
              />
              <span className="text-xs text-[#8A8D86]">to</span>
              <input 
                type="date" 
                className="text-xs font-medium bg-[#F6F3EC] border border-[#DFD9CE] rounded-lg px-2.5 py-1.5 outline-none text-[#181C1A]"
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
              <tr key={txn.id || idx} className="hover:bg-[#EDE8DF]/40 transition-colors">
                <td className="py-3.5 px-3 mv-mono font-semibold text-[#181C1A]">{txn.id}</td>
                <td className="py-3.5 px-3 mv-mono text-xs text-[#575B56]">
                  {txn.date ? (isNaN(new Date(txn.date).getTime()) ? txn.date : new Date(txn.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })) : "Recent"}
                </td>
                <td className="py-3.5 px-3 text-[#181C1A] font-medium">{txn.recipient}</td>
                <td className="py-3.5 px-3">
                  <Badge tone={txn.type.includes("Hospital") ? "emerald" : "amber"}>
                    {txn.type}
                  </Badge>
                </td>
                <td className="py-3.5 px-3 mv-mono font-semibold text-[#181C1A]">₹{txn.amount}</td>
                <td className="py-3.5 px-3">
                  <button 
                    type="button" 
                    onClick={() => downloadTransactionReceipt(txn)}
                    className="p-1.5 text-[#2F5D50] hover:bg-[#E3ECE8] rounded-full transition-colors cursor-pointer"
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
  const [facilityFilter, setFacilityFilter] = useState(
    bookingCategory === "Pharmacy Store" ? "Medical Center" : (typeof bookingCategory === "string" ? bookingCategory : "All")
  );

  useEffect(() => {
    if (typeof bookingCategory === "string" && bookingCategory && bookingCategory !== "All") {
      setFacilityFilter(bookingCategory === "Pharmacy Store" ? "Medical Center" : bookingCategory);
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

  // Payment Form States
  const [paymentMode, setPaymentMode] = useState("card");
  const [cardHolder, setCardHolder] = useState(patient?.name || "");
  useEffect(() => {
    if (patient?.name && !cardHolder) {
      setCardHolder(patient.name);
    }
  }, [patient?.name]);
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
      const matchCategory =
        facilityFilter === "All" ||
        (facilityFilter === "Medical Center"
          ? (fac.type === "Medical Center" || isPharmacyFacility(fac))
          : fac.type === facilityFilter);
      const matchSearch = (fac.name || "").toLowerCase().includes(finalSearch) || 
                          (fac.address || "").toLowerCase().includes(finalSearch);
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
        id: patient?.id || "",
        name: patient?.name || "Patient",
        email: patient?.email || "",
        phone: patient?.phone || "",
        address: patient?.address || "",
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
    const isMedicineOrder = isPharmacyFacility(selectedFacility) || selectedFacility?.type === "Medical Center";

    let queueTicket = null;
    let patientsAheadCount = 1;
    let estimatedWaitTime = "15-20 mins";

    if (!isMedicineOrder && selectedDoctor) {
      const bookingPayload = {
        facilityId: selectedFacility.id,
        hospitalId: selectedFacility.id,
        clinicId: selectedFacility.id || (isClinic ? "CLINIC-1" : "HOSP-1"),
        facilityName: selectedFacility.name,
        facilityType: selectedFacility.type,
        doctorId: selectedDoctor.doctorId || selectedDoctor.id || "DOC-202",
        doctorName: selectedDoctor.name,
        specialty: selectedDoctor.specialty,
        date: selectedDate || todayFormatted.formatted,
        startTime: selectedTime || (isClinic ? "09:00 AM - 10:00 AM" : "10:30 AM"),
        slot: selectedTime || (isClinic ? "09:00 AM - 10:00 AM" : "10:30 AM"),
        patientId: patient?.id || "",
        patientName: patient?.name || "Patient",
        patientPhone: patient?.phone || "",
        patientEmail: patient?.email || "",
        type: isClinic ? "online" : "In-Person OPD",
        status: "scheduled",
        paymentStatus: "paid",
        notes: isClinic
          ? `Online Clinic OPD Booking (${selectedTime})`
          : `Online Hospital OPD Booking (${selectedFacility.name} · ${selectedTime})`
      };

      if (isClinic) {
        try {
          const queueRes = await fetch(`${BACKEND_URL}/api/clinic/appointments`, {
            method: "POST",
            headers: getAuthHeaders(true),
            body: JSON.stringify(bookingPayload)
          }).then(r => r.ok ? r.json() : null).catch(() => null);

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
      } else {
        // Hospital Doctor Booking (Private Hospital / Govt. Hospital): POST to /api/appointments
        // with fallback to /api/clinic/appointments so Hospital Doctors receive booked patients in DB
        try {
          let res = await fetch(`${BACKEND_URL}/api/appointments`, {
            method: "POST",
            headers: getAuthHeaders(true),
            body: JSON.stringify(bookingPayload)
          });
          if (!res.ok) {
            await fetch(`${BACKEND_URL}/api/clinic/appointments`, {
              method: "POST",
              headers: getAuthHeaders(true),
              body: JSON.stringify(bookingPayload)
            }).catch(() => null);
          }
        } catch (err) {
          console.warn("Hospital appointment sync warning:", err);
        }
      }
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
        const orderPayload = {
          items: medCart.map(i => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })),
          totalAmount: cartTotalSum,
          medicalCenterId: selectedFacility.medicalCenterId || selectedFacility.id || "MED-1",
          medicalName: selectedFacility.name,
          deliveryAddress: patient?.address || "",
          paymentMethod: paymentMode === "upi" ? "UPI" : "Card",
          paymentStatus: "Paid",
          patientName: patient?.name || "Patient",
          patientPhone: patient?.phone || "",
          patientEmail: patient?.email || ""
        };

        let serverOrder = null;
        fetch(`${BACKEND_URL}/api/medicines/orders`, {
          method: "POST",
          headers: getAuthHeaders(true),
          body: JSON.stringify(orderPayload)
        })
          .then(r => (r.ok ? r.json() : null))
          .then(data => {
            if (data?.order) {
              serverOrder = data.order;
              setMedicineOrders(prev =>
                prev.map(o =>
                  o.id === localOrderId
                    ? { ...o, id: serverOrder.orderNumber || o.id, backendId: serverOrder.id, status: serverOrder.status || o.status }
                    : o
                )
              );
            }
          })
          .catch(() => {});

        const localOrderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
        const newOrder = {
          id: localOrderId,
          date: new Date().toISOString(),
          facility: selectedFacility.name,
          items: medCart.map(i => `${i.name} (x${i.qty})`).join(", "),
          total: cartTotalSum,
          status: "Pending",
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DFD9CE]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A6B42]">
              {isMedicineOrder ? "PHARMACY CONCIERGE" : "CLINICAL SCHEDULING"}
            </p>
            <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">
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
          <div className="w-full bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-4 flex justify-between items-center overflow-x-auto">
            <div className="flex items-center gap-2.5 shrink-0">
              <span className={`mv-mono h-8 w-8 rounded-full font-semibold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 1 ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#EDE8DF] text-[#8A8D86]"
              }`}>1</span>
              <span className={`text-xs font-semibold ${bookingStep >= 1 ? "text-[#181C1A]" : "text-[#8A8D86]"}`}>Choose Facility</span>
            </div>
            <div className={`flex-1 h-[1px] mx-4 min-w-[20px] ${bookingStep >= 2 ? "bg-[#2F5D50]" : "bg-[#DFD9CE]"}`} />
            <div className="flex items-center gap-2.5 shrink-0">
              <span className={`mv-mono h-8 w-8 rounded-full font-semibold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 2 ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#EDE8DF] text-[#8A8D86]"
              }`}>2</span>
              <span className={`text-xs font-semibold ${bookingStep >= 2 ? "text-[#181C1A]" : "text-[#8A8D86]"}`}>
                {isMedicineOrder ? "Enter Medicines" : "Doctor & Schedule"}
              </span>
            </div>
            <div className={`flex-1 h-[1px] mx-4 min-w-[20px] ${bookingStep >= 3 ? "bg-[#2F5D50]" : "bg-[#DFD9CE]"}`} />
            <div className="flex items-center gap-2.5 shrink-0">
              <span className={`mv-mono h-8 w-8 rounded-full font-semibold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 3 ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#EDE8DF] text-[#8A8D86]"
              }`}>3</span>
              <span className={`text-xs font-semibold ${bookingStep >= 3 ? "text-[#181C1A]" : "text-[#8A8D86]"}`}>Confirm Details</span>
            </div>
            <div className={`flex-1 h-[1px] mx-4 min-w-[20px] ${bookingStep >= 4 ? "bg-[#2F5D50]" : "bg-[#DFD9CE]"}`} />
            <div className="flex items-center gap-2.5 shrink-0">
              <span className={`mv-mono h-8 w-8 rounded-full font-semibold text-xs flex items-center justify-center transition-all ${
                bookingStep >= 4 ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#EDE8DF] text-[#8A8D86]"
              }`}>4</span>
              <span className={`text-xs font-semibold ${bookingStep >= 4 ? "text-[#181C1A]" : "text-[#8A8D86]"}`}>Payment</span>
            </div>
          </div>
        )}

        {/* STEP 1: CHOOSE FACILITY */}
        {bookingStep === 1 && (
          <div className="space-y-6 mv-fade-up">
            <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
              <div className="flex gap-1.5 overflow-x-auto pb-1 lg:pb-0 mv-scroll shrink-0">
                {[
                  { label: "All", value: "All" },
                  { label: "Govt. Hospital", value: "Govt. Hospital" },
                  { label: "Private Hospital", value: "Private Hospital" },
                  { label: "Clinic", value: "Clinic" },
                  { label: "Pharmacy Store", value: "Medical Center" },
                  { label: "Ladies Special", value: "Ladies Special" },
                ].map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setFacilityFilter(cat.value)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all border shrink-0 cursor-pointer ${
                      facilityFilter === cat.value 
                        ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]" 
                        : "bg-[#FCFBF8] border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto lg:min-w-[400px]">
                <select 
                  aria-label="Sort facilities"
                  value={sortBy} 
                  onChange={e => setSortBy(e.target.value)}
                  className="text-xs font-semibold bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none text-[#181C1A] cursor-pointer w-full sm:w-auto shrink-0 mv-select appearance-none transition-all"
                >
                  <option value="default">Default Sorting</option>
                  <option value="nearest">Sort by Nearest to Me</option>
                </select>
                
                <div className="flex items-center relative flex-1 min-w-[220px] bg-[#FCFBF8] rounded-full border border-[#DFD9CE] px-3.5 py-2 focus-within:border-[#2F5D50] focus-within:ring-2 focus-within:ring-[#E3ECE8] w-full">
                  <Search size={15} className="text-[#8A8D86] mr-2 shrink-0" />
                  <input 
                    placeholder="Search facility or location..."
                    className="w-full min-w-0 text-xs text-[#181C1A] bg-transparent outline-none placeholder:text-[#8A8D86]"
                    value={searchFacility}
                    onChange={(e) => setSearchFacility(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {filteredFacilities.length === 0 ? (
              <Card className="p-12 text-center border-dashed border border-[#DFD9CE]">
                <Building2 size={36} strokeWidth={1.4} className="text-[#8A8D86] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#181C1A]">No medical centers matched your criteria</p>
                <p className="text-xs text-[#575B56] mt-1">Try resetting the filter or typing another keyword</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredFacilities.map((facility) => (
                  <Card key={facility.id} className="p-5 hover:border-[#9A6B42]/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start md:items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center shrink-0">
                        <Building2 size={20} strokeWidth={1.6} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="mv-serif text-lg font-semibold text-[#181C1A] truncate">{facility.name}</h4>
                          <Badge tone={
                            facility.type.includes("Govt") ? "emerald" :
                            facility.type.includes("Private") ? "blue" :
                            facility.type.includes("Ladies") ? "red" : "cyan"
                          }>
                            {facility.type === "Medical Center" ? "Pharmacy Store" : facility.type}
                          </Badge>
                          <span className="mv-mono bg-[#F6F3EC] text-[#575B56] border border-[#DFD9CE] text-[10px] px-2.5 py-0.5 rounded-full font-medium">
                            {getHaversineDistance(PATIENT_COORDS, facility.coords).toFixed(1)} km away
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1.5">
                          <p className="text-xs text-[#575B56] flex items-center gap-1">
                            <MapPin size={13} className="text-[#8A8D86] shrink-0" /> {facility.address}
                          </p>
                          <a 
                            href={getGoogleMapsLink(facility.name, facility.address)} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs text-[#2F5D50] hover:underline flex items-center gap-1 font-semibold cursor-pointer shrink-0"
                          >
                            <Map size={12} className="text-[#2F5D50] shrink-0" /> View Map Location (Google Maps)
                          </a>
                        </div>
                        {facility.doctors && facility.doctors.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-[0.1em] mr-1">Doctors Available:</span>
                            {Array.from(new Set(facility.doctors.map(d => d.specialty))).map((spec, i) => (
                              <span key={i} className="bg-[#EDE8DF] text-[#575B56] border border-[#DFD9CE] text-[10px] px-2 py-0.5 rounded-full font-medium">
                                {spec}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="shrink-0 flex items-center justify-end w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-[#EDE8DF]">
                      <PrimaryButton 
                        onClick={() => handleFacilitySelect(facility)}
                        className="w-full md:w-auto justify-center cursor-pointer"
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
            <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center shrink-0"><Building2 size={17} strokeWidth={1.6} /></div>
                  <div>
                    <h4 className="mv-serif text-lg font-semibold text-[#181C1A] leading-snug">{selectedFacility?.name}</h4>
                    <p className="text-xs text-[#575B56] mt-0.5">{selectedFacility?.address} · {selectedFacility?.type}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <a 
                    href={getGoogleMapsLink(selectedFacility?.name, selectedFacility?.address)} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#2F5D50] hover:bg-[#E3ECE8] cursor-pointer flex-1 sm:flex-none transition-colors"
                  >
                    <Map size={13} className="text-[#2F5D50]" /> Directions Map
                  </a>
                  <GhostButton className="flex-1 sm:flex-none justify-center" onClick={() => setBookingStep(1)}>Change Facility</GhostButton>
                </div>
              </div>

              {selectedFacility?.beds && selectedFacility.type !== "Clinic" && selectedFacility.type !== "Medical Center" && !selectedFacility.type?.toLowerCase().includes("clinic") && (
                <div className="p-4 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] flex flex-col md:flex-row gap-3.5">
                  <span className="text-[10px] font-semibold text-[#8A8D86] uppercase tracking-[0.12em] block md:mt-2 shrink-0">Emergency Capacity:</span>
                  <div className="grid grid-cols-3 gap-2.5 w-full text-center">
                    <div className={`p-2.5 rounded-xl border flex flex-col justify-center min-h-[64px] ${
                      selectedFacility.beds.icu > 0 ? "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]" : "bg-[#F7ECE8] text-[#A95335] border-[#E8CFC6]"
                    }`}>
                      <p className="text-[9px] sm:text-[10px] uppercase font-semibold tracking-[0.1em] opacity-85">ICU Beds</p>
                      <p className="mv-mono text-xs sm:text-base font-semibold mt-0.5">{selectedFacility.beds.icu > 0 ? `${selectedFacility.beds.icu} Free` : "Full"}</p>
                    </div>
                    <div className={`p-2.5 rounded-xl border flex flex-col justify-center min-h-[64px] ${
                      selectedFacility.beds.ventilator > 0 ? "bg-[#F5EFE6] text-[#9A6B42] border-[#E4D5C1]" : "bg-[#F7ECE8] text-[#A95335] border-[#E8CFC6]"
                    }`}>
                      <p className="text-[9px] sm:text-[10px] uppercase font-semibold tracking-[0.1em] opacity-85">Vents</p>
                      <p className="mv-mono text-xs sm:text-base font-semibold mt-0.5">{selectedFacility.beds.ventilator > 0 ? `${selectedFacility.beds.ventilator} Free` : "None"}</p>
                    </div>
                    <div className="p-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] flex flex-col justify-center min-h-[64px]">
                      <p className="text-[9px] sm:text-[10px] uppercase font-semibold tracking-[0.1em] text-[#8A8D86]">General</p>
                      <p className="mv-mono text-xs sm:text-base font-semibold mt-0.5">{selectedFacility.beds.general} Free</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
              <div className="flex items-center relative flex-1 bg-[#FCFBF8] rounded-full border border-[#DFD9CE] px-3.5 py-2 focus-within:border-[#2F5D50] focus-within:ring-2 focus-within:ring-[#E3ECE8]">
                <Search size={15} className="text-[#8A8D86] mr-2" />
                <input 
                  placeholder="Search doctor by name..."
                  className="w-full text-xs text-[#181C1A] bg-transparent outline-none placeholder:text-[#8A8D86]"
                  value={searchDoctor}
                  onChange={(e) => setSearchDoctor(e.target.value)}
                />
              </div>

              <select
                aria-label="Filter by specialty"
                value={doctorSpecialtyFilter}
                onChange={(e) => setDoctorSpecialtyFilter(e.target.value)}
                className="text-xs font-semibold bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none text-[#181C1A] cursor-pointer w-full md:w-auto min-w-[150px] mv-select appearance-none transition-all animate-fade-in"
              >
                <option value="All">All Specialties</option>
                {availableSpecialties.map((spec) => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>

              <select
                aria-label="Filter by rating"
                value={doctorRatingFilter}
                onChange={(e) => setDoctorRatingFilter(e.target.value)}
                className="text-xs font-semibold bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none text-[#181C1A] cursor-pointer w-full md:w-auto min-w-[140px] mv-select appearance-none transition-all"
              >
                <option value="All">All Ratings</option>
                <option value="4.9">4.9 & Above</option>
                <option value="4.8">4.8 & Above</option>
                <option value="4.5">4.5 & Above</option>
              </select>
            </div>

            {filteredDoctors.length === 0 ? (
              <Card className="p-12 text-center border-dashed border border-[#DFD9CE]">
                <User size={36} strokeWidth={1.4} className="text-[#8A8D86] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#181C1A]">No doctors matched your criteria</p>
                <p className="text-xs text-[#575B56] mt-1">Try refining your keyword search</p>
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
                    <Card key={doctor.id} className={`p-5 border transition-all ${isSelectedDoc ? "border-[#2F5D50] ring-1 ring-[#2F5D50]/20" : ""}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-3.5">
                          <div className="h-12 w-12 rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center font-semibold text-base mv-serif shrink-0">
                            {doctor.name.split(" ").slice(-1)[0][0]}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#181C1A]">{doctor.name}</p>
                            <p className="text-xs text-[#575B56] mt-0.5">
                              {doctor.specialty} · Rating <span className="mv-mono text-[#181C1A]">{doctor.rating}/5</span> · Consultation Fee: <span className="mv-mono font-semibold text-[#9A6B42]">{doctor.fee}</span>
                            </p>
                            {isClinic && (
                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                <span className="mv-mono inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E3ECE8] text-[#2F5D50] border border-[#C5D9D2] text-[11px] font-medium">
                                  <Clock size={12} className="text-[#2F5D50]" />
                                  Available: {doctorWorkingHours}
                                </span>
                                <span className="mv-mono inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5EFE6] text-[#9A6B42] border border-[#E4D5C1] text-[11px] font-medium">
                                  <Clock size={12} className="text-[#9A6B42]" />
                                  Lunch Break: {doctorLunchTime}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        {isSelectedDoc ? (
                          <PrimaryButton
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
                            Doctor Selected
                          </PrimaryButton>
                        ) : (
                          <GhostButton 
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
                            Select Doctor
                          </GhostButton>
                        )}
                      </div>

                      {isSelectedDoc && (
                        <div className="mt-5 pt-5 border-t border-[#EDE8DF] space-y-4 mv-fade-up">
                          {/* DATE SELECTION: Hospital shows multi-day picker; Clinic auto-scheduled */}
                          {!isClinic && (
                            <div>
                              <p className="text-xs font-semibold text-[#575B56] mb-2">Choose Date</p>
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
                                          ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]" 
                                          : "bg-[#FCFBF8] border-[#DFD9CE] text-[#575B56] hover:border-[#9A6B42]"
                                      }`}
                                    >
                                      <span className="text-[10px] uppercase font-semibold opacity-80">{opt.dayName}</span>
                                      <span className="mv-mono text-sm font-semibold mt-0.5">{opt.dayNum}</span>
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
                                <p className="text-xs font-semibold text-[#181C1A]">
                                  {isClinic ? "Select Consultation Time (Custom 1-Hour Slot)" : "Available Time Slots"}
                                </p>
                                {isClinic && (
                                  <span className="text-[11px] font-medium text-[#575B56] flex items-center gap-1.5">
                                    <Clock size={12} className="text-[#9A6B42]" />
                                    Gap: Exactly 1 Hour · Lunch (01:00 PM – 02:00 PM) Excluded
                                  </span>
                                )}
                              </div>

                              {isClinic ? (
                                <div className="p-4 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl space-y-3.5">
                                  {/* Normal 12-Hour Clock System: From - To with AM / PM */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    {/* From Time Control */}
                                    <div className="p-3.5 bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] space-y-2">
                                      <div className="flex items-center justify-between">
                                        <label className="text-xs font-semibold text-[#181C1A] flex items-center gap-1.5">
                                          <Clock size={13} className="text-[#9A6B42]" />
                                          <span>From (Start Time):</span>
                                        </label>
                                        <span className="text-xs font-semibold text-[#9A6B42] mv-mono bg-[#F5EFE6] px-2 py-0.5 rounded-md border border-[#E4D5C1]">
                                          {fromParts.hour}:{fromParts.minute} {fromParts.period}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-1.5">
                                        {/* Hour Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-semibold text-[#8A8D86] mb-0.5">Hour</label>
                                          <select
                                            aria-label="Start hour"
                                            value={fromParts.hour}
                                            onChange={(e) => handleUpdateFromTime(e.target.value, fromParts.minute, fromParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] mv-mono font-semibold text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] cursor-pointer mv-select appearance-none"
                                          >
                                            {["01","02","03","04","05","06","07","08","09","10","11","12"].map((h) => (
                                              <option key={h} value={h}>{h}</option>
                                            ))}
                                          </select>
                                        </div>

                                        <span className="font-semibold text-[#8A8D86] text-lg self-end pb-1.5">:</span>

                                        {/* Minute Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-semibold text-[#8A8D86] mb-0.5">Min</label>
                                          <select
                                            aria-label="Start minute"
                                            value={fromParts.minute}
                                            onChange={(e) => handleUpdateFromTime(fromParts.hour, e.target.value, fromParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] mv-mono font-semibold text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] cursor-pointer mv-select appearance-none"
                                          >
                                            {["00","05","10","15","20","25","30","35","40","45","50","55"].map((m) => (
                                              <option key={m} value={m}>{m}</option>
                                            ))}
                                          </select>
                                        </div>

                                        {/* AM / PM Segment */}
                                        <div className="self-end">
                                          <label className="block text-[10px] font-semibold text-[#8A8D86] mb-0.5">AM / PM</label>
                                          <div className="flex bg-[#EDE8DF] p-0.5 rounded-xl border border-[#DFD9CE]">
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateFromTime(fromParts.hour, fromParts.minute, "AM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                                fromParts.period === "AM" ? "bg-[#181C1A] text-[#FCFBF8]" : "text-[#575B56] hover:text-[#181C1A]"
                                              }`}
                                            >
                                              AM
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateFromTime(fromParts.hour, fromParts.minute, "PM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                                fromParts.period === "PM" ? "bg-[#181C1A] text-[#FCFBF8]" : "text-[#575B56] hover:text-[#181C1A]"
                                              }`}
                                            >
                                              PM
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                      <p className="text-[10px] text-[#8A8D86] font-medium">Duty begins <span className="mv-mono">09:00 AM</span></p>
                                    </div>

                                    {/* To Time Control */}
                                    <div className="p-3.5 bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] space-y-2">
                                      <div className="flex items-center justify-between">
                                        <label className="text-xs font-semibold text-[#181C1A] flex items-center gap-1.5">
                                          <Clock size={13} className="text-[#2F5D50]" />
                                          <span>To (End Time):</span>
                                        </label>
                                        <span className="text-xs font-semibold text-[#2F5D50] mv-mono bg-[#E3ECE8] px-2 py-0.5 rounded-md border border-[#C5D9D2]">
                                          {toParts.hour}:{toParts.minute} {toParts.period}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-1.5">
                                        {/* Hour Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-semibold text-[#8A8D86] mb-0.5">Hour</label>
                                          <select
                                            aria-label="End hour"
                                            value={toParts.hour}
                                            onChange={(e) => handleUpdateToTime(e.target.value, toParts.minute, toParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] mv-mono font-semibold text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] cursor-pointer mv-select appearance-none"
                                          >
                                            {["01","02","03","04","05","06","07","08","09","10","11","12"].map((h) => (
                                              <option key={h} value={h}>{h}</option>
                                            ))}
                                          </select>
                                        </div>

                                        <span className="font-semibold text-[#8A8D86] text-lg self-end pb-1.5">:</span>

                                        {/* Minute Dropdown */}
                                        <div className="flex-1">
                                          <label className="block text-[10px] font-semibold text-[#8A8D86] mb-0.5">Min</label>
                                          <select
                                            aria-label="End minute"
                                            value={toParts.minute}
                                            onChange={(e) => handleUpdateToTime(toParts.hour, e.target.value, toParts.period)}
                                            className="w-full px-2.5 py-1.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] mv-mono font-semibold text-[#181C1A] text-sm focus:outline-none focus:border-[#2F5D50] cursor-pointer mv-select appearance-none"
                                          >
                                            {["00","05","10","15","20","25","30","35","40","45","50","55"].map((m) => (
                                              <option key={m} value={m}>{m}</option>
                                            ))}
                                          </select>
                                        </div>

                                        {/* AM / PM Segment */}
                                        <div className="self-end">
                                          <label className="block text-[10px] font-semibold text-[#8A8D86] mb-0.5">AM / PM</label>
                                          <div className="flex bg-[#EDE8DF] p-0.5 rounded-xl border border-[#DFD9CE]">
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateToTime(toParts.hour, toParts.minute, "AM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                                toParts.period === "AM" ? "bg-[#2F5D50] text-[#FCFBF8]" : "text-[#575B56] hover:text-[#181C1A]"
                                              }`}
                                            >
                                              AM
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateToTime(toParts.hour, toParts.minute, "PM")}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                                toParts.period === "PM" ? "bg-[#2F5D50] text-[#FCFBF8]" : "text-[#575B56] hover:text-[#181C1A]"
                                              }`}
                                            >
                                              PM
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                      <p className="text-[10px] text-[#8A8D86] font-medium">Duty ends <span className="mv-mono">05:00 PM</span> · Auto 1-hour gap</p>
                                    </div>
                                  </div>

                                  {/* Validation feedback */}
                                  {customSlotValidation.isValid ? (
                                    <div className="p-2.5 bg-[#E3ECE8] border border-[#C5D9D2] rounded-xl flex items-center justify-between text-xs text-[#2F5D50] font-semibold">
                                      <span className="flex items-center gap-1.5">
                                        <CheckCircle2 size={15} className="text-[#2F5D50] shrink-0" />
                                        <span>Accepted 1-Hour Slot: <strong className="mv-mono">{customSlotValidation.slotLabel}</strong></span>
                                      </span>
                                      <span className="mv-mono text-[11px] bg-[#FCFBF8] text-[#2F5D50] px-2.5 py-0.5 rounded-full border border-[#C5D9D2] font-semibold">
                                        Duration: 60 mins
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="p-2.5 bg-[#F5EFE6] border border-[#E4D5C1] rounded-xl flex items-center gap-2 text-xs text-[#9A6B42] font-semibold">
                                      <AlertCircle size={15} className="text-[#9A6B42] shrink-0" />
                                      <span>{customSlotValidation.reason}</span>
                                    </div>
                                  )}

                                  {/* Quick 1-Hour Presets */}
                                  <div>
                                    <p className="text-[11px] font-semibold text-[#575B56] mb-1.5 uppercase tracking-[0.1em]">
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
                                            className={`mv-mono py-1.5 px-3 text-xs font-medium rounded-full border transition-all cursor-pointer ${
                                              isSelectedPreset
                                                ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]"
                                                : "bg-[#FCFBF8] border-[#DFD9CE] text-[#575B56] hover:border-[#2F5D50] hover:bg-[#E3ECE8]/50"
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
                                        className={`mv-mono py-2.5 px-3 text-xs font-semibold rounded-full border text-center transition-all cursor-pointer ${
                                          isSlotSelected 
                                            ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]" 
                                            : "bg-[#FCFBF8] border-[#DFD9CE] text-[#181C1A] hover:border-[#2F5D50] hover:bg-[#E3ECE8]/50"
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
              <Card className="p-5">
                <h3 className="mv-serif font-semibold text-[#181C1A] text-lg mb-3">Add Medicines</h3>
                <form onSubmit={handleAddToCart} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Medicine Name (RxTerms API)</label>
                    <RxTermsAutocompleteInput 
                      placeholder="Type medicine name (e.g. be...)"
                      value={medNameInput}
                      onChange={setMedNameInput}
                      onSelectSuggestion={(val) => setMedNameInput(val)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Quantity</label>
                    <input 
                      required
                      type="number"
                      min={1}
                      className="w-full mv-mono text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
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
              <Card className="p-5 space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#EDE8DF]">
                  <h3 className="mv-serif font-semibold text-[#181C1A] text-base flex items-center gap-1.5">
                    <Boxes size={16} className="text-[#9A6B42]" /> Pharmacy Stock Catalog
                  </h3>
                  <span className="mv-mono text-[10px] font-semibold text-[#2F5D50] bg-[#E3ECE8] px-2.5 py-0.5 rounded-full border border-[#C5D9D2]">
                    {selectedPharmacyInventory.length} in stock
                  </span>
                </div>
                {selectedPharmacyInventory.length === 0 ? (
                  <p className="text-[11px] text-[#8A8D86] font-medium py-3 text-center">Loading pharmacy catalog...</p>
                ) : (
                  <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1 mv-scroll">
                    {selectedPharmacyInventory.map((item, idx) => (
                      <div 
                        key={item.id || idx} 
                        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-2.5 rounded-xl bg-[#F6F3EC] hover:bg-[#EDE8DF]/70 border border-[#DFD9CE] transition-all select-none group"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#181C1A] capitalize group-hover:text-[#2F5D50] transition-colors leading-snug">{item.name}</p>
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                            {item.discount > 0 ? (
                              <>
                                <span className="mv-mono text-[11px] font-semibold text-[#181C1A]">₹{item.price}</span>
                                <span className="mv-mono text-[9px] text-[#8A8D86] line-through">₹{item.originalPrice}</span>
                                <span className="mv-mono text-[9px] font-semibold text-[#2F5D50] bg-[#E3ECE8] px-1.5 py-0.5 rounded-full border border-[#C5D9D2] leading-none">
                                  {item.discount}% OFF
                                </span>
                              </>
                            ) : (
                              <span className="mv-mono text-[11px] font-semibold text-[#181C1A]">₹{item.price}</span>
                            )}
                            {item.category && (
                              <span className="text-[10px] text-[#575B56]">
                                · {item.category}
                              </span>
                            )}
                            {item.qty !== undefined && (
                              <span className="mv-mono text-[10px] text-[#2F5D50] font-medium">
                                · {item.qty} in stock
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => {
                              setMedNameInput(item.name);
                              setMedQtyInput(1);
                            }}
                            className="text-[10px] font-semibold text-[#575B56] bg-[#FCFBF8] border border-[#DFD9CE] hover:border-[#9A6B42] px-2.5 py-1 rounded-full hover:bg-[#EDE8DF] transition-all cursor-pointer"
                            title="Set as name in form"
                          >
                            Select
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddCatalogItemDirectly(item)}
                            className="text-[10px] font-semibold text-[#FCFBF8] bg-[#181C1A] hover:bg-[#2F5D50] px-2.5 py-1 rounded-full transition-all flex items-center gap-1 cursor-pointer"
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
              <Card className="p-5">
                <div className="flex justify-between items-center pb-3 border-b border-[#EDE8DF] mb-3">
                  <h3 className="mv-serif font-semibold text-[#181C1A] text-xl flex items-center gap-2">
                    <Pill size={18} className="text-[#2F5D50]" /> Medicine Shopping Cart
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="mv-mono text-xs text-[#8A8D86] font-medium">{medCart.length} item(s)</span>
                    {medCart.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setMedCart([])}
                        className="text-[11px] font-semibold text-[#8A8D86] hover:text-[#A95335] underline transition-colors cursor-pointer"
                      >
                        Clear Cart
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Add chips stay accessible whether cart is empty or already has items */}
                <div className="flex flex-wrap items-center gap-1.5 pb-3 mb-3 border-b border-[#EDE8DF]">
                  <span className="text-[11px] text-[#575B56] font-semibold mr-1">Quick Add:</span>
                  {["Dolo 650", "Paracetamol 500mg", "Amoxicillin 500mg", "Cetirizine 10mg", "Combiflam"].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        handleQuickAddMedicine(m);
                        setMedNameInput(m);
                        setMedQtyInput(1);
                      }}
                      className="text-[11px] font-semibold text-[#9A6B42] bg-[#F5EFE6] hover:bg-[#EDE8DF] border border-[#E4D5C1] px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                    >
                      + {m}
                    </button>
                  ))}
                </div>

                {medCart.length === 0 ? (
                  <div className="py-6 text-center space-y-2">
                    <div className="flex flex-col items-center justify-center text-center py-6 px-4">
                      <div className="h-12 w-12 rounded-full bg-[#EDE8DF] border border-[#DFD9CE] text-[#8A8D86] flex items-center justify-center mb-3">
                        <Pill size={20} strokeWidth={1.5} />
                      </div>
                      <p className="text-sm font-semibold text-[#181C1A]">Your cart is empty</p>
                      <p className="text-xs text-[#575B56] mt-1 max-w-sm">
                        Add any medicine using the form <span className="lg:hidden font-semibold text-[#181C1A]">above</span><span className="hidden lg:inline font-semibold text-[#181C1A]">on the left</span>, pick from the Pharmacy Stock Catalog, or tap Quick Add above.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="divide-y divide-[#EDE8DF]">
                      {medCart.map((item) => (
                        <div key={item.id} className="flex justify-between items-center py-3">
                          <div className="min-w-0 pr-3">
                            <p className="text-sm font-semibold text-[#181C1A] capitalize truncate">{item.name}</p>
                            <p className="text-xs text-[#575B56] mt-0.5 flex items-center flex-wrap gap-2">
                              <span className="mv-mono">₹{item.price} each</span>
                              {item.discount > 0 && (
                                <span className="mv-mono font-semibold text-[#2F5D50] bg-[#E3ECE8] px-2 py-0.5 rounded-full text-[9px] border border-[#C5D9D2]">
                                  {item.discount}% OFF (Save ₹{((item.originalPrice || item.price) - item.price) * item.qty})
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {/* Quantity buttons */}
                            <div className="flex items-center border border-[#DFD9CE] rounded-full overflow-hidden bg-[#F6F3EC]">
                              <button 
                                type="button"
                                onClick={() => handleUpdateCartQty(item.id, -1)}
                                className="px-2.5 py-1 text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] text-xs font-semibold transition-colors cursor-pointer"
                                title="Decrease quantity"
                              >
                                -
                              </button>
                              <span className="mv-mono px-2 py-1 text-xs font-semibold text-[#181C1A] min-w-[22px] text-center bg-[#FCFBF8]">{item.qty}</span>
                              <button 
                                type="button"
                                onClick={() => handleUpdateCartQty(item.id, 1)}
                                className="px-2.5 py-1 text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] text-xs font-semibold transition-colors cursor-pointer"
                                title="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                            <span className="mv-mono text-sm font-semibold text-[#181C1A] min-w-[55px] text-right">₹{item.price * item.qty}</span>
                            <button 
                              type="button" 
                              onClick={() => handleRemoveFromCart(item.id)}
                              className="p-1.5 text-[#8A8D86] hover:text-[#A95335] rounded-full hover:bg-[#F7ECE8] cursor-pointer transition-colors"
                              title="Remove item"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-[#DFD9CE] space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-[#575B56]">Cart Total Sum:</span>
                        <span className="mv-mono text-xl font-semibold text-[#181C1A]">₹{cartTotalSum}</span>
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
            <Card className="p-6 border-t-4 border-t-[#9A6B42]">
              <h3 className="mv-serif font-semibold text-[#181C1A] text-2xl mb-4 text-center">
                Review {isMedicineOrder ? "Order" : "Booking"} Summary
              </h3>
              
              {!isMedicineOrder ? (
                <div className="space-y-4 divide-y divide-[#EDE8DF]">
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-[#8A8D86]">Medical Facility</span>
                    <span className="text-sm font-semibold text-[#181C1A] text-right">{selectedFacility?.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-[#8A8D86]">Doctor</span>
                    <span className="text-sm font-semibold text-[#181C1A] text-right">{selectedDoctor?.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-[#8A8D86]">Specialty</span>
                    <span className="text-sm font-semibold text-[#181C1A] text-right">{selectedDoctor?.specialty}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-[#8A8D86]">Appointment Date</span>
                    <span className="mv-mono text-sm font-semibold text-[#181C1A] text-right">{selectedDate}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-[#8A8D86]">Timeslot</span>
                    <span className="mv-mono text-sm font-semibold text-[#181C1A] text-right">{selectedTime}</span>
                  </div>
                  {isClinicFacility(selectedFacility) && (
                    <div className="flex justify-between items-center py-2.5 bg-[#E3ECE8]/60 -mx-6 px-6 border-y border-[#C5D9D2]">
                      <span className="text-xs font-semibold text-[#181C1A] flex items-center gap-1.5">
                        <Clock size={13} className="text-[#2F5D50]" /> Clinic Queue Token
                      </span>
                      <span className="text-xs font-semibold text-[#2F5D50] bg-[#FCFBF8] px-2.5 py-0.5 rounded-full border border-[#C5D9D2]">
                        Auto-assigned upon payment
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs font-medium text-[#8A8D86]">Consultation Fee</span>
                    <span className="mv-mono text-sm font-semibold text-[#181C1A] text-right">{selectedDoctor?.fee}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-[#EDE8DF]">
                    <span className="text-xs font-medium text-[#8A8D86]">Pharmacy Center</span>
                    <span className="text-sm font-semibold text-[#181C1A]">{selectedFacility?.name}</span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#8A8D86] uppercase tracking-[0.1em]">Ordered Items List:</p>
                    <div className="max-h-48 overflow-y-auto divide-y divide-[#EDE8DF] pr-1 mv-scroll">
                      {medCart.map(item => (
                        <div key={item.id} className="flex justify-between items-center py-2 text-xs">
                          <span className="text-[#181C1A] font-semibold capitalize">{item.name} (<span className="mv-mono">x{item.qty}</span>)</span>
                          <span className="mv-mono text-[#575B56] font-semibold">₹{item.price * item.qty}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-[#EDE8DF]">
                    <span className="text-xs font-medium text-[#8A8D86]">Delivery Location</span>
                    <span className="text-xs font-semibold text-[#575B56] truncate max-w-xs">{patient?.address || "Registered Address"}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-[#DFD9CE]">
                    <span className="text-sm font-semibold text-[#575B56]">Grand Total Sum:</span>
                    <span className="mv-mono text-lg font-semibold text-[#9A6B42]">₹{cartTotalSum}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 mt-6 pt-2">
                <GhostButton className="justify-center" onClick={() => setBookingStep(2)}>
                  Edit Items/Slots
                </GhostButton>
                <button
                  type="button"
                  onClick={() => setBookingStep(4)}
                  className="flex-1 py-2.5 px-6 rounded-full text-sm font-semibold bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  Proceed to Payment
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* STEP 4: PAYMENT GATEWAY */}
        {bookingStep === 4 && (
          <div className="max-w-md mx-auto space-y-6 mv-fade-up">
            <Card className="p-6 relative overflow-hidden">
              <div className="flex justify-between items-center mb-5 pb-4 border-b border-[#EDE8DF]">
                <div>
                  <h3 className="mv-serif font-semibold text-[#181C1A] text-xl">Secure Gateway Checkout</h3>
                  <p className="text-xs text-[#575B56] mt-0.5">MediVerse Secure Payments</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Total Due</span>
                  <span className="mv-mono text-lg font-semibold text-[#9A6B42]">
                    {isMedicineOrder ? `₹${cartTotalSum}` : selectedDoctor?.fee}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-5">
                <button
                  type="button"
                  onClick={() => setPaymentMode("card")}
                  className={`py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    paymentMode === "card" ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]" : "bg-[#FCFBF8] border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF]"
                  }`}
                >
                  Credit/Debit Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode("upi")}
                  className={`py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    paymentMode === "upi" ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]" : "bg-[#FCFBF8] border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF]"
                  }`}
                >
                  UPI Payment
                </button>
              </div>

              <form onSubmit={handleProcessPayment} className="space-y-4">
                {paymentMode === "card" ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#575B56] mb-1">Card Holder Name</label>
                      <input 
                        required 
                        type="text" 
                        placeholder="Cardholder full name" 
                        className="w-full text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
                        value={cardHolder}
                        onChange={e => setCardHolder(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#575B56] mb-1">Card Number</label>
                      <input 
                        required 
                        type="text" 
                        placeholder="4532 8820 9910 8271" 
                        maxLength={19}
                        className="w-full mv-mono text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#575B56] mb-1">Expiration Date</label>
                        <input 
                          required 
                          type="text" 
                          placeholder="MM/YY" 
                          maxLength={5}
                          className="w-full mv-mono text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
                          value={expiry}
                          onChange={e => setExpiry(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#575B56] mb-1">CVV Security Code</label>
                        <input 
                          required 
                          type="password" 
                          placeholder="•••" 
                          maxLength={3}
                          className="w-full mv-mono text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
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
                        <label className="block text-xs font-semibold text-[#575B56]">Clinic Verified UPI Address</label>
                        <button 
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(clinicPaymentSettings.upiId || "careplus@upi");
                            showToast("Clinic UPI ID copied to clipboard!");
                          }}
                          className="text-[10px] text-[#2F5D50] hover:underline font-semibold cursor-pointer flex items-center gap-1"
                        >
                          <Copy size={11} /> Copy UPI ID
                        </button>
                      </div>
                      <input 
                        type="text" 
                        readOnly
                        value={clinicPaymentSettings.upiId || "careplus@upi"}
                        className="w-full text-xs mv-mono font-semibold bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A]"
                      />
                    </div>
                    <div className="p-3 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] text-center">
                      <p className="text-[10px] text-[#575B56] font-semibold">Scan QR in any payment app (GPay / PhonePe / Paytm / BHIM)</p>
                      {clinicPaymentQrDataUrl ? (
                        <img 
                          src={clinicPaymentQrDataUrl} 
                          alt="Clinic Payment QR" 
                          className="h-28 w-28 mx-auto border border-[#DFD9CE] rounded-xl mt-2 bg-[#FCFBF8] p-1" 
                        />
                      ) : (
                        <div className="h-28 w-28 bg-[#FCFBF8] mx-auto border border-[#DFD9CE] rounded-xl mt-2 flex items-center justify-center text-[#8A8D86] font-semibold text-xs">
                          Loading QR...
                        </div>
                      )}
                      <p className="text-[10px] text-[#2F5D50] font-semibold mt-1.5">Verified: {clinicPaymentSettings.clinicName || "CarePlus Clinic"} Desk</p>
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
                        <svg className="animate-spin h-4 w-4 text-[#FCFBF8]" fill="none" viewBox="0 0 24 24">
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
            <Card className="p-8 text-center border-t-4 border-t-[#2F5D50]">
              <div className="h-16 w-16 bg-[#E3ECE8] text-[#2F5D50] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#C5D9D2]">
                <CheckCircle2 size={34} strokeWidth={1.6} />
              </div>
              <h3 className="mv-serif font-semibold text-[#181C1A] text-2xl">
                {isMedicineOrder ? "Medicine Order Dispatched!" : "Booking & Payment Confirmed!"}
              </h3>
              <p className="text-xs text-[#575B56] mt-1">
                {isMedicineOrder 
                  ? "Your order has been sent to delivery. Receipt sent to your email." 
                  : "Your reservation is active. Receipts were sent to email."
                }
              </p>

              {!isMedicineOrder ? (
                <div className="p-4 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl text-left space-y-3 mt-6">
                  <div>
                    <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Physician</span>
                    <span className="text-sm font-semibold text-[#181C1A]">{selectedDoctor?.name} ({selectedDoctor?.specialty})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Date / Time</span>
                      <span className="mv-mono text-xs font-semibold text-[#181C1A]">{selectedDate} at {selectedTime}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Location</span>
                      <span className="text-xs font-semibold text-[#181C1A] truncate block">{selectedFacility?.name}</span>
                    </div>
                  </div>
                  
                  {isClinicFacility(selectedFacility) && (
                    <div className="p-3 bg-[#E3ECE8] rounded-xl border border-[#C5D9D2] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-[#2F5D50] tracking-[0.12em]">Clinic Queue Spot</span>
                        <p className="text-xs font-medium text-[#181C1A] mt-0.5">
                          <span className="mv-mono">{selectedClinicQueue?.patientsAhead !== undefined ? selectedClinicQueue.patientsAhead : 1}</span> patient(s) ahead · <span className="mv-mono">{selectedClinicQueue?.estimatedWait || "15 mins wait"}</span>
                        </p>
                      </div>
                      <span className="mv-mono px-3.5 py-1.5 rounded-full bg-[#181C1A] text-[#FCFBF8] font-semibold text-sm">
                        {selectedClinicQueue?.queueNumber || "Q1"}
                      </span>
                    </div>
                  )}
                  
                  <div className="pt-2.5 border-t border-[#DFD9CE] flex flex-col gap-2">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="mv-mono text-xs text-[#575B56] font-medium flex items-center gap-1">
                          <Phone size={13} className="text-[#9A6B42] shrink-0" /> Phone: {selectedDoctor?.phone}
                        </span>
                        <a 
                          href={getGoogleMapsLink(selectedFacility?.name, selectedFacility?.address)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-[#2F5D50] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <Map size={11} className="text-[#2F5D50]" /> Open real directions in Google Maps
                        </a>
                      </div>
                      <Badge tone="emerald">Paid</Badge>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl text-left space-y-3 mt-6">
                  <div>
                    <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Pharmacy Source</span>
                    <span className="text-sm font-semibold text-[#181C1A]">{selectedFacility?.name}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Delivery Mode</span>
                      <span className="text-xs font-semibold text-[#181C1A]">Home Delivery (2 hrs)</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Payment status</span>
                      <span className="mv-mono text-xs font-semibold text-[#2F5D50]">Paid ₹{cartTotalSum}</span>
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-[#DFD9CE]">
                    <span className="text-[10px] text-[#8A8D86] uppercase tracking-[0.12em] font-semibold block">Home Address</span>
                    <span className="text-xs text-[#575B56] font-medium block">{patient.address}</span>
                  </div>
                  <div className="pt-2.5 border-t border-[#DFD9CE] flex flex-col gap-1">
                    <span className="mv-mono text-xs text-[#575B56] font-medium flex items-center gap-1">
                      <Phone size={13} className="text-[#9A6B42] shrink-0" /> Contact Store: {selectedFacility?.phone}
                    </span>
                    <a 
                      href={getGoogleMapsLink(selectedFacility?.name, selectedFacility?.address)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[#2F5D50] hover:underline flex items-center gap-1 font-semibold"
                    >
                      <Map size={11} className="text-[#2F5D50]" /> View Store Map Location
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
                  className="justify-center text-[#9A6B42] border-[#E4D5C1] hover:bg-[#F5EFE6] flex cursor-pointer"
                >
                  Track Delivery
                </GhostButton>
              </div>

              <div className="mt-6 pt-4 border-t border-[#EDE8DF]">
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
      <div className="flex gap-2 flex-wrap">
        {["upcoming", "past", "medicine orders"].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold capitalize transition-colors cursor-pointer ${tab === t ? "bg-[#181C1A] text-[#FCFBF8]" : "bg-[#FCFBF8] border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF]"}`}>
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
              <Card key={ord.id} className="p-5 flex flex-col gap-3.5 mv-fade-up">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-start gap-3">
                    <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center shrink-0 mt-0.5"><Pill size={18} strokeWidth={1.6} /></div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#181C1A] leading-snug">{ord.facility}</p>
                      <p className="text-xs text-[#575B56] mt-0.5 leading-relaxed">Order ID: <span className="mv-mono">{ord.id}</span> · Items: <span className="text-[#181C1A] font-medium capitalize">{ord.items}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center sm:items-end gap-3 sm:gap-4 justify-between sm:justify-end w-full sm:w-auto shrink-0 pl-1 sm:pl-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[#EDE8DF]">
                    <div className="text-left sm:text-right">
                      <p className="mv-mono text-xs font-medium text-[#575B56]">{ord.date}</p>
                      <p className="mv-mono text-sm font-semibold text-[#181C1A] mt-0.5">₹{ord.total}</p>
                    </div>
                    <Badge tone={statusTone(ord.status)}>{ord.status}</Badge>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#EDE8DF] gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="mv-mono text-xs text-[#575B56] font-medium flex items-center gap-1">
                      <Phone size={13} className="text-[#9A6B42] shrink-0" /> Store Contact: <a href={`tel:${ord.phone}`} className="text-[#2F5D50] hover:underline font-semibold">{ord.phone}</a>
                    </span>
                  </div>
                  
                  <div className="flex gap-2 flex-wrap">
                    <button 
                      type="button" 
                      onClick={() => onOpenChat(ord.facility)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-xs font-semibold text-[#181C1A] cursor-pointer"
                    >
                      <MessageSquare size={13} className="text-[#2F5D50]" /> Chat with Store
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        showToast(`Dispatched courier tracking link: Courier is on its way to your home address!`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E4D5C1] bg-[#F5EFE6] hover:bg-[#EDE8DF] text-xs font-semibold text-[#9A6B42] cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E8CFC6] bg-[#F7ECE8] hover:bg-[#E8CFC6]/50 text-xs font-semibold text-[#A95335] cursor-pointer"
                    >
                      <Trash2 size={13} className="text-[#A95335]" /> Remove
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
              <Card key={a.id} className="p-5 flex flex-col gap-3.5 mv-fade-up">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-start gap-3">
                    <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center shrink-0 mt-0.5"><Stethoscope size={18} strokeWidth={1.6} /></div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#181C1A] leading-snug">{a.doctor}</p>
                      <p className="text-xs text-[#575B56] mt-0.5 leading-relaxed">{a.specialty} · {a.mode} · {a.facility}</p>
                      {a.workingHours && (
                        <p className="mv-mono text-[11px] font-medium mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 bg-[#E3ECE8] px-2 py-0.5 rounded-full text-[#2F5D50] border border-[#C5D9D2]">
                            <Clock size={11} className="text-[#2F5D50]" /> Available: {a.workingHours}
                          </span>
                          {a.lunchTime && (
                            <span className="inline-flex items-center gap-1 bg-[#F5EFE6] px-2 py-0.5 rounded-full text-[#9A6B42] border border-[#E4D5C1]">
                              <Clock size={11} className="text-[#9A6B42]" /> Lunch: {a.lunchTime}
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center sm:items-end gap-3 sm:gap-4 justify-between sm:justify-end w-full sm:w-auto shrink-0 pl-1 sm:pl-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[#EDE8DF]">
                    <div className="text-left sm:text-right">
                      <p className="mv-mono text-xs font-semibold text-[#181C1A]">{a.date}</p>
                      <p className="mv-mono text-[11px] text-[#575B56] mt-0.5">{a.time}</p>
                    </div>
                    <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                  </div>
                </div>
                
                {/* LIVE CLINIC QUEUE TELEMETRY & REMOTE WAITING */}
                <div className="p-4 bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="mv-mono px-3 py-1 rounded-full bg-[#181C1A] text-[#FCFBF8] font-semibold text-xs">
                        Queue Ticket: {a.queueNumber || (liveQueueTicket?.queueNumber || "Q-1")}
                      </span>
                      <span className="text-xs font-medium text-[#575B56]">
                        Serving Now: <strong className="mv-mono text-[#2F5D50]">{liveQueueTicket?.nowServing || nowServingNumber || "Q-1"}</strong>
                      </span>
                      <span className="text-xs text-[#8A8D86]">·</span>
                      <span className="mv-mono text-xs font-medium text-[#181C1A]">
                        {liveQueueTicket?.patientsAhead !== undefined ? liveQueueTicket.patientsAhead : Math.max(0, ((a.id % 5) + 1) - 1)} ahead
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="mv-mono text-xs font-semibold text-[#9A6B42] bg-[#FCFBF8] px-3 py-1 rounded-full border border-[#DFD9CE] flex items-center gap-1">
                        <Clock size={12} className="text-[#9A6B42]" />
                        {liveQueueTicket?.estimatedWait || "15–20 mins"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DFD9CE]">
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
                          className="px-3.5 py-1.5 bg-[#2F5D50] hover:bg-[#181C1A] text-[#FCFBF8] rounded-full text-xs font-semibold cursor-pointer flex items-center gap-1 transition-all"
                        >
                          <CheckCircle2 size={13} /> Check In at Clinic
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#2F5D50] bg-[#E3ECE8] border border-[#C5D9D2] px-3 py-1 rounded-full text-xs font-semibold">
                          <CheckCircle2 size={12} /> Checked In
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewQueue ? onViewQueue({ ...a, doctorName: a.doctor }) : null}
                        className="px-3.5 py-1.5 bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] rounded-full text-xs font-semibold cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <Eye size={13} /> View Live Queue
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelQueueTicket ? onCancelQueueTicket({ ...a, queueId: a.id }) : null}
                        className="px-3.5 py-1.5 bg-[#F7ECE8] hover:bg-[#E8CFC6]/50 text-[#A95335] border border-[#E8CFC6] rounded-full text-xs font-semibold cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <X size={13} /> Cancel
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#EDE8DF] gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="mv-mono text-xs text-[#575B56] font-medium flex items-center gap-1">
                      <Phone size={13} className="text-[#9A6B42] shrink-0" /> Contact: <a href={`tel:${a.phone}`} className="text-[#2F5D50] hover:underline font-semibold">{a.phone}</a>
                    </span>
                    <a 
                      href={getGoogleMapsLink(a.facility, "")}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[#2F5D50] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <Map size={11} className="text-[#2F5D50]" /> View directions on Google Maps
                    </a>
                  </div>
                  
                  <div className="flex gap-2 flex-wrap">
                    <button 
                      type="button" 
                      onClick={() => onOpenChat(a.doctor)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-xs font-semibold text-[#181C1A] cursor-pointer"
                    >
                      <MessageSquare size={13} className="text-[#2F5D50]" /> Chat
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        showToast(`Late notification alert dispatched to ${a.doctor}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E4D5C1] bg-[#F5EFE6] hover:bg-[#EDE8DF] text-xs font-semibold text-[#9A6B42] cursor-pointer"
                    >
                      <Clock size={13} className="text-[#9A6B42]" /> Send Late Update
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        showToast(`Reschedule request triggered for your appointment with ${a.doctor}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-xs font-semibold text-[#575B56] cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E8CFC6] bg-[#F7ECE8] hover:bg-[#E8CFC6]/50 text-xs font-semibold text-[#A95335] cursor-pointer"
                    >
                      <Trash2 size={13} className="text-[#A95335]" /> Cancel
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

  const toggle = async (id) => {
    const target = reminders.find((r) => r.id === id);
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, taken: !r.taken } : r)));
    if (target?.backendId) {
      await updatePatientRecordOnBackend(target.backendId, { data: { ...target, taken: !target.taken } });
    }
  };

  const handleDelete = async (id) => {
    const target = reminders.find((r) => r.id === id);
    setReminders(prev => prev.filter(r => r.id !== id));
    if (target?.backendId) {
      await deletePatientRecordFromBackend(target.backendId);
    }
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedDosage = dosage.trim();
    const trimmedTime = time.trim();
    if (!trimmedName || !trimmedDosage || !trimmedTime) return;
    
    const formattedTime = `${trimmedTime} ${timePeriod}`;
    const newMed = {
      id: Date.now(),
      name: trimmedName,
      medicine: trimmedName,
      dosage: trimmedDosage,
      time: formattedTime,
      status: "Active",
      taken: false
    };

    setReminders(prev => [...(Array.isArray(prev) ? prev : []), newMed]);
    setModalOpen(false);
    setName("");
    setDosage("");
    setTime("");
    showToast(`Medicine reminder "${trimmedName}" added!`);
    const saved = await syncPatientRecordToBackend("medicine", trimmedName, newMed);
    if (saved && saved.id) {
      setReminders(prev => prev.map(r => r.id === newMed.id ? { ...r, backendId: saved.id } : r));
    }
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
                  <div key={r.id} className="flex items-center justify-between p-3.5 rounded-xl border border-[#DFD9CE] hover:border-[#CFC7B8] transition-colors bg-[#F6F3EC]">
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${r.taken ? "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]" : "bg-[#F5EFE6] text-[#9A6B42] border-[#E4D5C1]"}`}>
                        <Pill size={16} strokeWidth={1.6} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#181C1A]">{r.name || r.medicine || r.medicineName || "Medication"}</p>
                        <p className="mv-mono text-xs text-[#575B56]">{r.dosage} · {r.time}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2.5">
                      <button 
                        type="button"
                        onClick={() => toggle(r.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                          r.taken 
                            ? "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2] hover:bg-[#D5E3DD]" 
                            : "bg-[#FCFBF8] text-[#181C1A] border-[#DFD9CE] hover:bg-[#EDE8DF]"
                        }`}
                      >
                        {r.taken ? (
                          <span className="inline-flex items-center gap-1"><Check size={12} strokeWidth={2} /> Taken</span>
                        ) : "Mark taken"}
                      </button>
                      <button 
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        className="p-2 text-[#8A8D86] hover:text-[#A95335] rounded-full hover:bg-[#F7ECE8] transition-colors cursor-pointer"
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
          <Card className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
            <h4 className="mv-serif font-semibold text-[#181C1A] text-lg mb-2 flex items-center gap-2">
              <CheckCircle2 size={17} className="text-[#2F5D50]" /> Today's Adherence
            </h4>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="mv-mono text-3xl font-semibold text-[#181C1A]">{percent}%</span>
              <span className="mv-mono text-xs text-[#575B56]">({takenCount} of {totalCount} taken)</span>
            </div>
            
            <div className="w-full bg-[#EDE8DF] h-2 rounded-full overflow-hidden mt-3">
              <div className="bg-[#2F5D50] h-full rounded-full transition-all duration-500" style={{ width: `${percent}%` }} />
            </div>
            
            {percent === 100 && totalCount > 0 && (
              <p className="text-xs font-semibold text-[#2F5D50] mt-4 flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Great job! You've taken all doses for today.
              </p>
            )}
          </Card>

          <SectionCard title="Weekly adherence" icon={Activity}>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adherenceData} margin={{ left: -25, top: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDE8DF" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#8A8D86" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#8A8D86" }} axisLine={false} tickLine={false} width={20} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #DFD9CE", backgroundColor: "#FCFBF8", fontSize: 12, color: "#181C1A" }} />
                  <Bar dataKey="taken" stackId="a" fill="#2F5D50" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="missed" stackId="a" fill="#DFD9CE" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full mv-fade-up">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#EDE8DF]">
              <h3 className="mv-serif font-semibold text-[#181C1A] text-xl">Add Medicine Reminder</h3>
              <button className="p-1 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer" aria-label="Close modal" type="button" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddMedicine} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Medicine Name</label>
                <input required type="text" placeholder="e.g. Paracetamol 500mg" className="w-full text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={name} onChange={e => setName(e.target.value)} />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Dosage</label>
                <input required type="text" placeholder="e.g. 1 tablet, 2 drops, 5ml" className="w-full text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={dosage} onChange={e => setDosage(e.target.value)} />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#575B56] mb-1">Reminder Time</label>
                  <input required type="text" placeholder="e.g. 08:00, 01:30" className="w-full mv-mono text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={time} onChange={e => setTime(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1">Period</label>
                  <select aria-label="Time period" className="w-full text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#FCFBF8] mv-select appearance-none cursor-pointer" value={timePeriod} onChange={e => setTimePeriod(e.target.value)}>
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
      <div className="space-y-2.5">
        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications" detail="You are all caught up!" />
        ) : (
          notifications.map((n, i) => {
            const Icon = iconMap[n.type] || Bell;
            return (
              <Card key={i} className={`p-4 flex items-start gap-3 mv-fade-up ${n.unread ? "border-[#9A6B42]/60 bg-[#F5EFE6]/40" : ""}`}>
                <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center shrink-0"><Icon size={16} strokeWidth={1.6} /></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#181C1A]">{n.title}</p>
                    <span className="mv-mono text-[11px] text-[#8A8D86]">{n.time}</span>
                  </div>
                  <p className="text-xs text-[#575B56] mt-0.5">{n.detail}</p>
                </div>
                {n.unread && <div className="h-2 w-2 rounded-full bg-[#2F5D50] mt-1.5 shrink-0" />}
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

  useEffect(() => {
    setName(patient.name || "");
    setPhone(patient.phone || "");
    setAddress(patient.address || "");
    setGender(patient.gender || "Male");
    setDob(patient.dob || "");
    setAge(patient.age || "");
    setBloodGroup(patient.bloodGroup || "O+");
    setHeight(patient.height || "");
    setWeight(patient.weight || "");
  }, [patient]);
  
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
        headers: getAuthHeaders(true),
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
        <p className="text-sm font-medium text-[#181C1A]">{label}</p>
        {detail && <p className="text-xs text-[#575B56] mt-0.5">{detail}</p>}
      </div>
      <button 
        type="button" 
        onClick={() => flip(k)} 
        className={`h-6 w-11 rounded-full transition-colors relative shrink-0 focus:outline-none cursor-pointer ${
          toggles[k] ? "bg-[#2F5D50]" : "bg-[#DFD9CE]"
        }`}
      >
        <span 
          className={`absolute top-1 left-1 h-4 w-4 bg-[#FCFBF8] rounded-full shadow-xs transition-transform duration-200 ${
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
        <div className="p-4 bg-[#E3ECE8] border border-[#C5D9D2] text-[#2F5D50] rounded-xl text-sm font-semibold flex items-center gap-2 mv-fade-up">
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Account Profile Details" icon={User}>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">User Name (Full Name)</label>
              <input required type="text" className="w-full text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Phone Number</label>
                <input required type="text" className="w-full mv-mono text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Gender</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {["Male", "Female", "Other"].map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        gender === g
                          ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]"
                          : "border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:border-[#9A6B42]"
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
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Blood Group</label>
                <select
                  aria-label="Blood Group"
                  value={bloodGroup}
                  onChange={e => setBloodGroup(e.target.value)}
                  className="w-full mv-mono text-sm border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] cursor-pointer bg-[#FCFBF8] mv-select appearance-none"
                >
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Age (yrs)</label>
                <input type="number" placeholder="e.g. 19" className="w-full mv-mono text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={age} onChange={e => setAge(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Height</label>
                <input type="text" placeholder="e.g. 175 cm or 5'9''" className="w-full mv-mono text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={height} onChange={e => setHeight(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1">Weight</label>
                <input type="text" placeholder="e.g. 68 kg" className="w-full mv-mono text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A]" value={weight} onChange={e => setWeight(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Home Address</label>
              <textarea required rows={2} className="w-full text-sm bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] resize-none" value={address} onChange={e => setAddress(e.target.value)} />
            </div>
            <div className="pt-2">
              <PrimaryButton type="submit">Save Changes</PrimaryButton>
            </div>
          </form>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Notification preferences" icon={Bell}>
            <div className="divide-y divide-[#EDE8DF]">
              <Toggle k="email" label="Email notifications" detail="Appointment and report updates" />
              <Toggle k="sms" label="SMS notifications" detail="Critical alerts only" />
              <Toggle k="push" label="Push notifications" detail="Real-time reminders on your device" />
            </div>
          </SectionCard>

          <SectionCard title="Security & Authentication" icon={Shield}>
            <div className="divide-y divide-[#EDE8DF] mb-4">
              <Toggle k="twofa" label="Two-factor authentication" detail="Extra layer of login security" />
            </div>
            <GhostButton className="w-full justify-center" onClick={() => setPwModalOpen(true)}>Change Account Password</GhostButton>
          </SectionCard>
        </div>
      </div>

      {pwModalOpen && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full mv-fade-up">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#EDE8DF]">
              <h3 className="mv-serif font-semibold text-[#181C1A] text-xl">Change Password</h3>
              <button className="p-1 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer" aria-label="Close modal" type="button" onClick={() => setPwModalOpen(false)}><X size={18} /></button>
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
      <div className="h-10 w-10 rounded-xl bg-[#181C1A] border border-[#9A6B42]/40 flex items-center justify-center text-[#FCFBF8] shrink-0">
        <Activity size={19} strokeWidth={1.6} className="text-[#C9966B]" />
      </div>
      {!collapsed && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 leading-none">
            <span className="mv-serif font-semibold text-[#181C1A] text-xl tracking-tight">
              MediVerse
            </span>
            <span className="mv-serif italic font-semibold text-[#9A6B42] text-xl">
              Ai
            </span>
          </div>
          <span className="text-[9px] uppercase tracking-[0.16em] font-semibold text-[#2F5D50] bg-[#E3ECE8] px-2 py-0.5 rounded-full border border-[#C5D9D2] mt-1 w-fit">
            Patient Care
          </span>
        </div>
      )}
    </div>
  );
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handleResize = () => {
      if (mq.matches) {
        setMobileOpen(false);
      }
    };
    handleResize();
    mq.addEventListener("change", handleResize);
    window.addEventListener("resize", handleResize);
    return () => {
      mq.removeEventListener("change", handleResize);
      window.removeEventListener("resize", handleResize);
    };
  }, [setMobileOpen]);

  return (
    <>
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-[#121716]/45 backdrop-blur-xs z-40 lg:hidden" 
          onClick={() => setMobileOpen(false)} 
        />
      )}
      <aside 
        className={`fixed inset-y-0 left-0 lg:sticky lg:top-0 h-[100dvh] max-h-[100dvh] mv-sidebar-matching z-50 flex flex-col transition-[transform,width] duration-300 ${
          collapsed ? "w-20" : "w-72"
        } ${
          mobileOpen
            ? "translate-x-0 visible pointer-events-auto"
            : "max-lg:-translate-x-full max-lg:invisible max-lg:pointer-events-none lg:translate-x-0 lg:visible lg:pointer-events-auto"
        }`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#DFD9CE] shrink-0">
          <div onClick={() => { go("dashboard"); setMobileOpen(false); }} className="cursor-pointer">
            <Logo collapsed={collapsed} />
          </div>
          <button 
            className="lg:hidden text-[#8A8D86] hover:text-[#181C1A] cursor-pointer p-1.5 rounded-full hover:bg-[#EDE8DF]" 
            type="button" 
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 min-h-0 overflow-y-auto mv-scroll py-4 px-3 space-y-5">
          {NAV.map((group) => (
            <div key={group.group}>
              {!collapsed && (
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] font-semibold px-3 mb-1.5">
                  {group.group}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { go(item.id); setMobileOpen(false); }}
                      style={{ minHeight: "34px" }}
                      className={`group w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-all relative cursor-pointer ${
                        isActive 
                          ? "bg-[#EDE8DF] text-[#181C1A] font-semibold" 
                          : "text-[#575B56] font-medium hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#2F5D50]" />
                      )}
                      <item.icon size={16} strokeWidth={1.6} className={`shrink-0 ${isActive ? "text-[#2F5D50]" : "text-[#8A8D86] group-hover:text-[#181C1A]"}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer actions */}
        <div className="p-3 border-t border-[#DFD9CE] shrink-0 space-y-1 bg-[#FCFBF8]">
          <button 
            onClick={() => setCollapsed((c) => !c)} 
            type="button" 
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] text-xs font-semibold cursor-pointer transition-colors"
          >
            {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse Navigation</>}
          </button>
          <button 
            onClick={() => {
              localStorage.removeItem("mediverse_session");
              localStorage.removeItem("mediverse_token");
              window.location.href = "/auth.html?role=patient";
            }} 
            type="button" 
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[#575B56] hover:bg-[#F7ECE8] hover:text-[#A95335] text-xs font-semibold cursor-pointer transition-colors"
          >
            <LogOut size={16} strokeWidth={1.6} /> {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({
  active, setMobileOpen, notifCount, patient, go, globalSearch, setGlobalSearch,
  ehrDocs = [], medicalReports = [], reminders = [], facilities = [], onStartBooking
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const meta = PAGE_TITLES[active];
  const searchBoxRef = React.useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClose = () => setMenuOpen(false);
    document.addEventListener("click", handleClose);
    return () => document.removeEventListener("click", handleClose);
  }, [menuOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const quickResults = useMemo(() => {
    const q = (globalSearch || "").trim().toLowerCase();
    if (!q) return { docs: [], reports: [], meds: [], doctors: [], total: 0 };

    const docs = (ehrDocs || [])
      .filter((d) =>
        (d.name || "").toLowerCase().includes(q) ||
        (d.doctor || "").toLowerCase().includes(q) ||
        (d.type || d.category || "").toLowerCase().includes(q)
      )
      .slice(0, 3);

    const reports = (medicalReports || [])
      .filter((r) =>
        (r.name || "").toLowerCase().includes(q) ||
        (r.lab || "").toLowerCase().includes(q)
      )
      .slice(0, 3);

    const reminderMeds = (reminders || [])
      .map((r) => ({ id: r.id, name: r.name || r.medicine || "Medication", sub: `${r.dosage || ""} · Reminder`, page: "reminders" }))
      .filter((m) => m.name.toLowerCase().includes(q));

    const catalogMeds = DEFAULT_PHARMACY_INVENTORY
      .filter((m) => m.name.toLowerCase().includes(q) || (m.category || "").toLowerCase().includes(q))
      .map((m) => ({ id: m.id, name: m.name, sub: `₹${m.price} · ${m.category}`, page: "meds_ai" }));

    const meds = [...reminderMeds, ...catalogMeds].slice(0, 4);

    const doctors = [];
    (facilities || []).forEach((fac) => {
      if ((fac.name || "").toLowerCase().includes(q) || (fac.address || "").toLowerCase().includes(q)) {
        doctors.push({ id: fac.id, title: fac.name, sub: `${fac.type === "Medical Center" ? "Pharmacy Store" : fac.type} · ${fac.address || ""}`, type: fac.type });
      }
      (fac.doctors || []).forEach((doc) => {
        if ((doc.name || "").toLowerCase().includes(q) || (doc.specialty || "").toLowerCase().includes(q)) {
          doctors.push({ id: `${fac.id}-${doc.id}`, title: doc.name, sub: `${doc.specialty} · ${fac.name}`, type: fac.type });
        }
      });
    });

    const trimmedDoctors = doctors.slice(0, 4);
    const total = docs.length + reports.length + meds.length + trimmedDoctors.length;
    return { docs, reports, meds, doctors: trimmedDoctors, total };
  }, [globalSearch, ehrDocs, medicalReports, reminders, facilities]);

  const initials = (patient.name || "PT").split(" ").filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "PT";

  const renderSearchDropdown = () => {
    if (!searchOpen || !(globalSearch || "").trim()) return null;
    return (
      <div className="absolute left-0 right-0 top-full mt-2 bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] shadow-xl py-2 z-[120] max-h-80 overflow-y-auto mv-scroll">
        {quickResults.total === 0 ? (
          <p className="px-4 py-3 text-xs text-[#8A8D86] font-medium">No matching records, medicines, or doctors found.</p>
        ) : (
          <div className="divide-y divide-[#EDE8DF]">
            {quickResults.docs.length > 0 && (
              <div className="py-1.5">
                <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A8D86]">Health Records (EHR)</p>
                {quickResults.docs.map((d) => (
                  <button
                    key={d.id || d.name}
                    type="button"
                    onClick={() => { go("ehr"); setSearchOpen(false); }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#EDE8DF]/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileText size={14} className="text-[#9A6B42] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#181C1A] truncate">{d.name}</p>
                      <p className="text-[10px] text-[#575B56] truncate">{d.type || d.category} · {d.doctor}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {quickResults.reports.length > 0 && (
              <div className="py-1.5">
                <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A8D86]">Medical Reports</p>
                {quickResults.reports.map((r) => (
                  <button
                    key={r.id || r.name}
                    type="button"
                    onClick={() => { go("reports"); setSearchOpen(false); }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#EDE8DF]/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileBarChart size={14} className="text-[#9A6B42] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#181C1A] truncate">{r.name}</p>
                      <p className="text-[10px] text-[#575B56] truncate">{r.lab} · <span className="mv-mono">{r.date}</span></p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {quickResults.meds.length > 0 && (
              <div className="py-1.5">
                <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A8D86]">Medicines</p>
                {quickResults.meds.map((m) => (
                  <button
                    key={m.id || m.name}
                    type="button"
                    onClick={() => { go(m.page); setSearchOpen(false); }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#EDE8DF]/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Pill size={14} className="text-[#2F5D50] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#181C1A] truncate">{m.name}</p>
                      <p className="text-[10px] text-[#575B56] truncate">{m.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {quickResults.doctors.length > 0 && (
              <div className="py-1.5">
                <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A8D86]">Doctors & Facilities</p>
                {quickResults.doctors.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      if (onStartBooking) onStartBooking(doc.type || "All");
                      else go("appointments");
                      setSearchOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#EDE8DF]/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Stethoscope size={14} className="text-[#9A6B42] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#181C1A] truncate">{doc.title}</p>
                      <p className="text-[10px] text-[#575B56] truncate">{doc.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FCFBF8]/90 backdrop-blur-md border-b border-[#DFD9CE]" ref={searchBoxRef}>
      <div className="h-16 flex items-center justify-between px-4 sm:px-8 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button 
            className="lg:hidden p-2 rounded-full text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] cursor-pointer shrink-0" 
            type="button" 
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <div className="items-center gap-1.5 text-[10px] font-semibold text-[#8A8D86] uppercase tracking-[0.14em] hidden sm:flex">
              <Home size={11} className="text-[#9A6B42]" />
              <span>MediVerse</span>
              <ChevronRight size={11} className="text-[#CFC7B8]" />
              <span className="text-[#9A6B42]">{meta?.group || "Patient Care"}</span>
            </div>
            <p className="mv-serif text-xl sm:text-2xl font-semibold text-[#181C1A] tracking-tight truncate leading-tight">
              {meta?.label || "Command Dashboard"}
            </p>
          </div>
        </div>

        {/* Global Interactive Search Input (Desktop / Tablet) */}
        <div className="hidden md:flex items-center max-w-sm w-full mx-2">
          <div className="relative w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8D86] pointer-events-none" />
            <input 
              type="text" 
              aria-label="Search records, medicines, doctors"
              placeholder="Search records, medicines, doctors..." 
              value={globalSearch || ""} 
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => { setGlobalSearch(e.target.value); setSearchOpen(true); }} 
              className="w-full bg-[#F6F3EC] focus:bg-[#FCFBF8] text-xs border border-[#DFD9CE] focus:border-[#2F5D50] rounded-full pl-9 pr-8 py-2 text-[#181C1A] outline-none transition-all placeholder:text-[#8A8D86]"
            />
            {globalSearch && (
              <button 
                type="button"
                aria-label="Clear search"
                onClick={() => { setGlobalSearch(""); setSearchOpen(false); }} 
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8D86] hover:text-[#181C1A] p-0.5 cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
            {renderSearchDropdown()}
          </div>
        </div>

        {/* Quick Action Badges */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            aria-label="Toggle search"
            onClick={() => { setMobileSearchOpen((v) => !v); setSearchOpen(true); }}
            className="md:hidden h-10 w-10 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:border-[#9A6B42] text-[#575B56] flex items-center justify-center hover:bg-[#EDE8DF] transition-colors cursor-pointer"
          >
            <Search size={17} strokeWidth={1.6} />
          </button>

          {/* Notifications */}
          <button 
            onClick={() => go("notifications")} 
            type="button" 
            aria-label="Notifications"
            className="relative h-10 w-10 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:border-[#9A6B42] text-[#575B56] flex items-center justify-center hover:bg-[#EDE8DF] transition-colors cursor-pointer"
          >
            <Bell size={17} strokeWidth={1.6} />
            {notifCount > 0 && (
              <span className="mv-mono absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#A95335] text-[#FCFBF8] text-[9px] flex items-center justify-center font-semibold">
                {notifCount}
              </span>
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button 
              onClick={(e) => { e.stopPropagation(); setMenuOpen((m) => !m); }} 
              type="button" 
              aria-label="Account menu"
              className="flex items-center gap-2.5 p-1 pr-2 rounded-full border border-transparent hover:border-[#DFD9CE] hover:bg-[#EDE8DF]/60 transition-colors cursor-pointer"
            >
              <div className="h-9 w-9 rounded-full bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center text-xs font-semibold mv-serif">
                {initials}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-[#181C1A] leading-tight">
                  {patient.name ? patient.name.split(" ")[0] : "Patient"}
                </p>
                <p className="mv-mono text-[10px] font-medium text-[#575B56]">
                  {patient.bloodGroup ? `${patient.bloodGroup} · Verified` : "Active"}
                </p>
              </div>
              <ChevronDown size={14} className="text-[#8A8D86] hidden sm:block" />
            </button>

            {menuOpen && (
              <div 
                onClick={(e) => e.stopPropagation()} 
                className="absolute right-0 mt-2 w-52 bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] shadow-xl py-2 mv-fade-up z-[120]"
              >
                <div className="px-4 py-2 border-b border-[#EDE8DF]">
                  <p className="text-xs font-semibold text-[#181C1A]">{patient.name || "Patient"}</p>
                  <p className="text-[10px] text-[#8A8D86] truncate">{patient.email}</p>
                </div>
                <button 
                  onClick={() => { go("profile"); setMenuOpen(false); }} 
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#181C1A] hover:bg-[#EDE8DF] flex items-center gap-2.5 cursor-pointer"
                >
                  <User size={15} className="text-[#9A6B42]" /> Health Profile
                </button>
                <button 
                  onClick={() => { go("settings"); setMenuOpen(false); }} 
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#181C1A] hover:bg-[#EDE8DF] flex items-center gap-2.5 cursor-pointer"
                >
                  <Settings size={15} className="text-[#9A6B42]" /> Account Settings
                </button>
                <div className="pt-1 border-t border-[#EDE8DF]">
                  <button 
                    onClick={() => { 
                      localStorage.removeItem("mediverse_session"); 
                      localStorage.removeItem("mediverse_token");
                      window.location.href = "/auth.html?role=patient"; 
                    }} 
                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#A95335] hover:bg-[#F7ECE8] flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="md:hidden px-4 pb-3">
          <div className="relative w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8D86] pointer-events-none" />
            <input 
              type="text" 
              aria-label="Search records, medicines, doctors"
              placeholder="Search records, medicines, doctors..." 
              value={globalSearch || ""} 
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => { setGlobalSearch(e.target.value); setSearchOpen(true); }} 
              className="w-full bg-[#F6F3EC] focus:bg-[#FCFBF8] text-xs border border-[#DFD9CE] focus:border-[#2F5D50] rounded-full pl-9 pr-8 py-2.5 text-[#181C1A] outline-none transition-all placeholder:text-[#8A8D86]"
            />
            {globalSearch && (
              <button 
                type="button"
                aria-label="Clear search"
                onClick={() => { setGlobalSearch(""); setSearchOpen(false); }} 
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8D86] hover:text-[#181C1A] p-0.5 cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
            {renderSearchDropdown()}
          </div>
        </div>
      )}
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
    <div onClick={onClose} className="fixed inset-0 z-[9999] bg-[#121716]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div onClick={e => e.stopPropagation()} className="bg-[#FCFBF8] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#DFD9CE] animate-in fade-in zoom-in-95 space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#DFD9CE]">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2F5D50] bg-[#E3ECE8] px-2.5 py-0.5 rounded-full border border-[#C5D9D2]">
              Live Roster
            </span>
            <h3 className="mv-serif text-xl font-semibold text-[#181C1A] mt-1.5">
              Queue for {queueTicket?.doctorName || doctorName || "Specialist Consultation"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 mv-scroll">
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
                className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  isUser
                    ? "bg-[#F5EFE6] border-[#9A6B42] ring-1 ring-[#9A6B42]/25"
                    : isServing
                    ? "bg-[#E3ECE8] border-[#C5D9D2]"
                    : "bg-[#F6F3EC] border-[#DFD9CE]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`mv-mono h-9 w-9 rounded-xl flex items-center justify-center font-semibold text-xs ${
                    isUser
                      ? "bg-[#181C1A] text-[#FCFBF8]"
                      : isServing
                      ? "bg-[#2F5D50] text-[#FCFBF8]"
                      : "bg-[#FCFBF8] text-[#181C1A] border border-[#DFD9CE]"
                  }`}>
                    {entry.queueNumber || entry.sequenceNumber || "—"}
                  </span>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#181C1A]">
                        {isUser ? "You (Your Spot)" : `${(entry.patientName || "Patient").split(" ")[0]} ${(entry.patientName || "").split(" ")[1]?.[0] || ""}.`}
                      </span>
                      {isUser && (
                        <span className="text-[10px] font-semibold bg-[#9A6B42] text-[#FCFBF8] px-2 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        isOnline ? "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]" : "bg-[#F5EFE6] text-[#9A6B42] border-[#E4D5C1]"
                      }`}>
                        {isOnline ? "Online Appt" : "Physical QR"}
                      </span>
                      {entry.appointmentSlot && (
                        <span className="mv-mono text-[10px] text-[#575B56]">
                          {entry.appointmentSlot}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
                    isServing
                      ? "bg-[#E3ECE8] text-[#2F5D50] border-[#C5D9D2]"
                      : isCalled
                      ? "bg-[#F5EFE6] text-[#9A6B42] border-[#E4D5C1] animate-pulse"
                      : "bg-[#FCFBF8] text-[#575B56] border-[#DFD9CE]"
                  }`}>
                    {isServing ? "Now Serving" : isCalled ? "Turn Called" : "Waiting"}
                  </span>
                </div>
              </div>
            );
          })}

          {queueList.length === 0 && !loading && (
            <div className="py-8 text-center text-xs text-[#8A8D86]">
              No active patients currently in this doctor's queue.
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[#DFD9CE] flex items-center justify-between">
          <button
            onClick={fetchLiveList}
            disabled={loading}
            className="text-xs font-semibold text-[#2F5D50] hover:text-[#181C1A] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh Status
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs font-semibold rounded-full cursor-pointer transition-colors"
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

      showToast(`Queue Ticket ${data.ticket || `#${data.sequenceNumber}`} assigned!`, "success");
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
    <div className="fixed inset-0 z-[100] bg-[#121716]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FCFBF8] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#DFD9CE] animate-in fade-in zoom-in-95 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#DFD9CE]">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center">
              <QrCode size={19} strokeWidth={1.6} />
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A6B42]">Walk-in QR Check-in</span>
              <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Join Today's OPD Queue</h3>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close modal" className="p-1 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#575B56] mb-1">Select Doctor / Specialist *</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full text-xs font-semibold border border-[#DFD9CE] rounded-xl px-3 py-2.5 bg-[#F6F3EC] focus:bg-[#FCFBF8] outline-none focus:border-[#2F5D50] text-[#181C1A] cursor-pointer mv-select appearance-none"
            >
              <option value="DOC-201">Dr. Anjali Deshmukh (General Medicine)</option>
              <option value="DOC-202">Dr. Sneha Patil (Pediatrics)</option>
              <option value="DOC-203">Dr. Vikram Kulkarni (Dermatology)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#575B56] mb-1">Your Full Name *</label>
            <input
              required
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g. Priyanshu Shah"
              className="w-full text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#575B56] mb-1">Mobile Number (for SMS & Queue Updates) *</label>
            <input
              required
              type="tel"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="+91 98000 00000"
              className="w-full mv-mono text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#575B56] mb-1">Symptoms / Reason (Optional)</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Fever, routine checkup"
              className="w-full text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] text-[#181C1A]"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#EDE8DF]">
            <GhostButton onClick={onClose}>Cancel</GhostButton>
            <PrimaryButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Assigning Token..." : "Join Live Queue →"}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* NATIVE IN-APP DOCTOR CHAT PAGE (ZERO WHATSAPP)                     */
/* ------------------------------------------------------------------ */
function DoctorChatPage({
  patient,
  connectedDoctors,
  chatDoctor,
  chatLog,
  chatMessage,
  setChatMessage,
  onSelectDoctor,
  onSendMessage,
  onUploadFile,
  onTyping,
  typingDoctor,
  ehrDocs = [],
  medicalReports = [],
  onShareReport
}) {
  const [searchDoc, setSearchDoc] = useState("");
  const [reportPickerOpen, setReportPickerOpen] = useState(false);
  const fileRef = React.useRef(null);
  const endRef = React.useRef(null);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [chatLog, chatDoctor]);

  const filteredDoctors = useMemo(() => {
    const q = searchDoc.trim().toLowerCase();
    if (!q) return connectedDoctors;
    return connectedDoctors.filter(
      (d) =>
        (d.name || "").toLowerCase().includes(q) ||
        (d.specialty || "").toLowerCase().includes(q) ||
        (d.facility || "").toLowerCase().includes(q)
    );
  }, [connectedDoctors, searchDoc]);

  const activeDocObj = useMemo(
    () => connectedDoctors.find((d) => d.name === chatDoctor) || null,
    [connectedDoctors, chatDoctor]
  );

  const shareableDocs = useMemo(() => {
    const ehrs = (ehrDocs || []).map((d) => ({ ...d, sourceType: "EHR Record" }));
    const reps = (medicalReports || []).map((r) => ({ ...r, sourceType: "Lab Report" }));
    return [...ehrs, ...reps];
  }, [ehrDocs, medicalReports]);

  return (
    <div className="space-y-6 mv-fade-up">
      <PageHeader
        title="Doctor Chat"
        subtitle="Real-time clinical messaging and report sharing with your connected doctors"
      />

      <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
        {/* Left Pane: Connected Doctors */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#DFD9CE] flex flex-col bg-[#FCFBF8]">
          <div className="p-4 border-b border-[#EDE8DF] space-y-2.5">
            <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Connected Doctors (<span className="mv-mono text-sm">{connectedDoctors.length}</span>)</h3>
            <div className="flex items-center gap-2 bg-[#F6F3EC] border border-[#DFD9CE] focus-within:border-[#2F5D50] rounded-full px-3.5 py-2">
              <Search size={14} className="text-[#8A8D86]" />
              <input
                value={searchDoc}
                onChange={(e) => setSearchDoc(e.target.value)}
                placeholder="Search doctor or hospital..."
                className="w-full text-xs bg-transparent outline-none text-[#181C1A] placeholder:text-[#8A8D86]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#EDE8DF] mv-scroll max-h-[480px]">
            {filteredDoctors.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#8A8D86]">
                No connected doctors found. Book an appointment to start chatting with a doctor.
              </div>
            ) : (
              filteredDoctors.map((doc) => {
                const isSelected = chatDoctor === doc.name;
                return (
                  <button
                    key={doc.key || doc.name}
                    type="button"
                    onClick={() => onSelectDoctor(doc.name, doc)}
                    className={`w-full text-left p-3.5 flex items-start justify-between gap-2.5 transition-colors cursor-pointer relative ${
                      isSelected ? "bg-[#EDE8DF] border-l-[3px] border-l-[#2F5D50]" : "hover:bg-[#F6F3EC]"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className={`h-9 w-9 rounded-xl font-semibold text-xs flex items-center justify-center shrink-0 mv-serif ${
                        isSelected ? "bg-[#181C1A] text-[#FCFBF8]" : "bg-[#F5EFE6] border border-[#E4D5C1] text-[#9A6B42]"
                      }`}>
                        {(doc.name || "DR").split(" ").slice(-1)[0][0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#181C1A] truncate">{doc.name}</p>
                        <p className="text-[10px] font-medium text-[#9A6B42] truncate">
                          {doc.specialty || "Specialist"}{doc.facility ? ` · ${doc.facility}` : ""}
                        </p>
                        <p className="text-[11px] text-[#575B56] truncate mt-0.5">
                          {typingDoctor === doc.name ? (
                            <span className="text-[#2F5D50] font-semibold">Typing...</span>
                          ) : (
                            (typeof doc.lastMessage === "string"
                              ? doc.lastMessage
                              : (doc.lastMessage?.content || doc.lastMessage?.text || (doc.lastMessage?.attachmentName ? `Attachment: ${doc.lastMessage.attachmentName}` : ""))) || "Click to message doctor"
                          )}
                        </p>
                      </div>
                    </div>
                    {doc.unreadCount > 0 && (
                      <span className="mv-mono px-1.5 py-0.5 rounded-full bg-[#2F5D50] text-[#FCFBF8] text-[10px] font-semibold shrink-0">
                        {doc.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Active Doctor Conversation */}
        <div className="md:col-span-8 flex flex-col bg-[#F6F3EC]">
          {!chatDoctor ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <MessageSquare size={34} strokeWidth={1.4} className="text-[#8A8D86] mb-3" />
              <p className="mv-serif text-xl font-semibold text-[#181C1A]">Select a Doctor to Start Chatting</p>
              <p className="text-xs text-[#575B56] mt-1 max-w-sm">
                Share lab reports, EHR records, or follow-up symptoms directly with your connected hospital or clinic physician.
              </p>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 bg-[#FCFBF8] border-b border-[#DFD9CE] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-xl bg-[#181C1A] text-[#FCFBF8] font-semibold text-xs flex items-center justify-center shrink-0 mv-serif">
                    {chatDoctor.split(" ").slice(-1)[0][0]}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-[#181C1A] truncate">{chatDoctor}</h4>
                    <p className="text-[11px] text-[#575B56] truncate">
                      {typingDoctor === chatDoctor
                        ? "Doctor is typing..."
                        : `${activeDocObj?.specialty || "Care Provider"}${activeDocObj?.facility ? ` · ${activeDocObj.facility}` : ""}`}
                    </p>
                  </div>
                </div>
                <Badge tone="emerald">Encrypted In-App Chat</Badge>
              </div>

              <div className="flex-1 p-4 space-y-3 overflow-y-auto mv-scroll max-h-[400px]">
                {chatLog.map((msg, idx) => {
                  const isPatient = msg.sender === "patient";
                  return (
                    <div key={msg.id || idx} className={`flex flex-col max-w-[78%] ${isPatient ? "ml-auto items-end" : "mr-auto items-start"}`}>
                      <div
                        className={`p-3 rounded-2xl text-xs font-medium space-y-2 ${
                          isPatient
                            ? "bg-[#181C1A] text-[#FCFBF8] rounded-tr-none"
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
                          <div className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 ${isPatient ? "bg-[#2F5D50] border-[#E3ECE8]/25 text-[#FCFBF8]" : "bg-[#F6F3EC] border-[#DFD9CE] text-[#181C1A]"}`}>
                            <div className="flex items-center gap-2 min-w-0">
                              <FileCheck size={15} className="shrink-0" />
                              <div className="min-w-0">
                                <p className="font-semibold truncate">{msg.reportData?.title || msg.attachmentName || "Medical Report"}</p>
                                <p className={`mv-mono text-[10px] ${isPatient ? "text-[#E3ECE8]" : "text-[#575B56]"}`}>
                                  {msg.reportData?.date || "Shared Health Record"}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => simulatePDFDownload(msg.attachmentName || msg.reportData?.title || "Report", patient, msg.attachmentUrl)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 ${
                                isPatient ? "bg-[#FCFBF8] text-[#181C1A]" : "bg-[#181C1A] text-[#FCFBF8]"
                              }`}
                            >
                              <Download size={11} /> Download
                            </button>
                          </div>
                        )}

                        {msg.text && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}
                      </div>

                      <div className="mv-mono flex items-center gap-1.5 text-[10px] text-[#8A8D86] mt-1 px-1">
                        <span>{msg.time}</span>
                        {isPatient && (
                          <span className={`inline-flex items-center gap-0.5 font-semibold ${msg.read ? "text-[#2F5D50]" : "text-[#8A8D86]"}`}>
                            {msg.read ? <CheckCheck size={12} /> : <Check size={11} />}
                            {msg.read ? "Read" : "Sent"}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              <form onSubmit={onSendMessage} className="p-3 bg-[#FCFBF8] border-t border-[#DFD9CE] flex items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,.pdf,.txt,.doc,.docx"
                  className="hidden"
                  onChange={onUploadFile}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="p-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] cursor-pointer transition-colors"
                  title="Attach image or file"
                >
                  <Paperclip size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setReportPickerOpen(true)}
                  className="px-3 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                  title="Attach uploaded EHR or Lab Report"
                >
                  <FileCheck size={14} className="text-[#2F5D50]" />
                  <span className="hidden sm:inline">Attach EHR</span>
                </button>
                <input
                  type="text"
                  placeholder={`Message ${chatDoctor}...`}
                  className="flex-1 text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-full px-4 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] placeholder:text-[#8A8D86]"
                  value={chatMessage}
                  onChange={(e) => {
                    setChatMessage(e.target.value);
                    if (onTyping) onTyping();
                  }}
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                >
                  <Send size={14} /> Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Share EHR / Report Picker Modal */}
      {reportPickerOpen && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4">
          <Card className="p-5 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EDE8DF]">
              <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Share EHR Document or Lab Report</h3>
              <button type="button" onClick={() => setReportPickerOpen(false)} className="p-1 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"><X size={16} /></button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2 mv-scroll">
              {shareableDocs.length === 0 ? (
                <p className="text-xs text-[#575B56] py-6 text-center">No uploaded EHR records or lab reports yet.</p>
              ) : (
                shareableDocs.map((doc, i) => (
                  <button
                    key={doc.id || i}
                    type="button"
                    onClick={() => {
                      setReportPickerOpen(false);
                      onShareReport(doc);
                    }}
                    className="w-full text-left p-3 rounded-xl border border-[#DFD9CE] hover:border-[#2F5D50] hover:bg-[#E3ECE8]/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#181C1A] truncate">{doc.name}</span>
                      <Badge tone="amber">{doc.sourceType}</Badge>
                    </div>
                    <p className="text-[11px] text-[#575B56] mt-0.5"><span className="mv-mono">{doc.date}</span> &bull; {doc.lab || doc.doctor || doc.facility}</p>
                  </button>
                ))
              )}
            </div>
          </Card>
        </div>
      )}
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
  const socketRef = React.useRef(null);
  const activeChatRoomRef = React.useRef("");

  const sessionObj = useMemo(() => {
    try {
      const s = JSON.parse(localStorage.getItem("mediverse_session"));
      return s && typeof s === "object" ? s : null;
    } catch {
      return null;
    }
  }, []);

  const isAuthorizedPatient = Boolean(sessionObj && sessionObj.role === "patient");

  const userSuffix = useMemo(() => {
    if (!sessionObj) return "";
    if (sessionObj.email) return "_" + sessionObj.email.toLowerCase().trim();
    if (sessionObj.id) return "_" + sessionObj.id;
    return "";
  }, [sessionObj]);

  const legacySuffix = useMemo(() => {
    if (!sessionObj) return "";
    if (sessionObj.email) return "_" + sessionObj.email;
    if (sessionObj.id) return "_" + sessionObj.id;
    return "";
  }, [sessionObj]);

  function lsInit(k, d) {
    try {
      const raw = localStorage.getItem(k + userSuffix) ?? (legacySuffix && legacySuffix !== userSuffix ? localStorage.getItem(k + legacySuffix) : null);
      if (raw !== null) return JSON.parse(raw) ?? d;
      return d;
    } catch {
      return d;
    }
  }

  function lsSafeSet(k, v) {
    if (!userSuffix) return;
    try {
      localStorage.setItem(k + userSuffix, JSON.stringify(v));
    } catch (e) {
      console.warn("Storage write warning for", k, e);
    }
  }

  useEffect(() => {
    setGlobalSearch("");
  }, [active]);

  // App-level Dynamic States — populated strictly from authenticated patient session & scoped storage
  const [patient, setPatient] = useState(() => lsInit('mediverse_patient', EMPTY_PATIENT));
  useEffect(() => {
    if (patient && (patient.email || patient.name)) {
      lsSafeSet('mediverse_patient', patient);
    }
  }, [patient, userSuffix]);
  const [upcomingAppointments, setUpcomingAppointments] = useState(() => lsInit('mediverse_upcoming', []));
  useEffect(() => { lsSafeSet('mediverse_upcoming', upcomingAppointments); }, [upcomingAppointments, userSuffix]);
  
  const [pastAppointments, setPastAppointments] = useState(() => lsInit('mediverse_past', []));
  useEffect(() => { lsSafeSet('mediverse_past', pastAppointments); }, [pastAppointments, userSuffix]);
  
  const [medicineOrders, setMedicineOrders] = useState(() => lsInit('mediverse_orders', []));
  useEffect(() => { lsSafeSet('mediverse_orders', medicineOrders); }, [medicineOrders, userSuffix]);
  
  const [reminders, setReminders] = useState(() => {
    const saved = lsInit('mediverse_reminders', DEFAULT_REMINDERS);
    return (Array.isArray(saved) ? saved : DEFAULT_REMINDERS).map(normalizeReminder);
  });
  useEffect(() => { lsSafeSet('mediverse_reminders', reminders); }, [reminders, userSuffix]);

  const [vaccinations, setVaccinations] = useState(() => {
    const saved = lsInit('mediverse_vaccinations', DEFAULT_VACCINATIONS);
    return (Array.isArray(saved) ? saved : DEFAULT_VACCINATIONS).map(normalizeVaccination);
  });
  useEffect(() => { lsSafeSet('mediverse_vaccinations', vaccinations); }, [vaccinations, userSuffix]);

  const [allergies, setAllergies] = useState(() => lsInit('mediverse_allergies', DEFAULT_ALLERGIES));
  useEffect(() => { lsSafeSet('mediverse_allergies', allergies); }, [allergies, userSuffix]);

  const [medicalReports, setMedicalReports] = useState(() => lsInit('mediverse_reports', DEFAULT_MEDICAL_REPORTS));
  useEffect(() => { lsSafeSet('mediverse_reports', medicalReports); }, [medicalReports, userSuffix]);

  const [ehrDocs, setEhrDocs] = useState(() => {
    const saved = lsInit('mediverse_ehr', DEFAULT_EHR_DOCS);
    return (Array.isArray(saved) ? saved : DEFAULT_EHR_DOCS).map(normalizeEhrDoc);
  });
  useEffect(() => { lsSafeSet('mediverse_ehr', ehrDocs); }, [ehrDocs, userSuffix]);

  const [medicalHistory, setMedicalHistory] = useState(() => lsInit('mediverse_history', DEFAULT_MEDICAL_HISTORY));
  useEffect(() => { lsSafeSet('mediverse_history', medicalHistory); }, [medicalHistory, userSuffix]);

  const [uploadedPolicy, setUploadedPolicy] = useState(() => lsInit('mediverse_insurance_policy', null));
  useEffect(() => {
    if (!userSuffix) return;
    try {
      if (uploadedPolicy) {
        localStorage.setItem('mediverse_insurance_policy' + userSuffix, JSON.stringify(uploadedPolicy));
      } else {
        localStorage.removeItem('mediverse_insurance_policy' + userSuffix);
      }
    } catch (e) {}
  }, [uploadedPolicy, userSuffix]);

  const [insurance, setInsurance] = useState(null);
  const [facilities, setFacilities] = useState(INITIAL_FACILITIES);
  const [transactions, setTransactions] = useState(() => {
    const saved = lsInit('mediverse_txns', []);
    return saved && saved.length > 0 ? saved : DEFAULT_TRANSACTIONS;
  });
  useEffect(() => { lsSafeSet('mediverse_txns', transactions); }, [transactions, userSuffix]);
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

  const [backendDoctors, setBackendDoctors] = useState([]);
  const [chatConversations, setChatConversations] = useState([]);
  const [chatThreads, setChatThreads] = useState(() => lsInit("mediverse_chat_threads", {}));
  const [chatTypingDoctor, setChatTypingDoctor] = useState("");
  const [activeChatDoctorMeta, setActiveChatDoctorMeta] = useState(null);
  const [drawerReportPickerOpen, setDrawerReportPickerOpen] = useState(false);
  const drawerFileRef = React.useRef(null);
  const activeChatDoctorRef = React.useRef("");
  const activeTabRef = React.useRef(active);

  useEffect(() => {
    activeTabRef.current = active;
  }, [active]);

  // Hydrate patient health records, orders, appointments & chat conversations from backend DB
  const refreshPatientBackendData = React.useCallback(async () => {
    if (!isAuthorizedPatient || !getPatientAuthToken()) return;
    const headers = getAuthHeaders();
    const [recRes, ordRes, apptRes, convRes] = await Promise.allSettled([
      fetch(`${BACKEND_URL}/api/patient/records`, { headers }),
      fetch(`${BACKEND_URL}/api/medicines/orders`, { headers }),
      fetch(`${BACKEND_URL}/api/appointments`, { headers }),
      fetch(`${BACKEND_URL}/api/chat/conversations`, { headers })
    ]);

    if (recRes.status === "fulfilled" && recRes.value.ok) {
      const records = await recRes.value.json();
      if (Array.isArray(records) && records.length > 0) {
        const dbEhr = [];
        const dbReports = [];
        const dbVacs = [];
        const dbAllergies = [];
        const dbMeds = [];

        records.forEach((rec) => {
          const d = rec.data && typeof rec.data === "object" ? rec.data : {};
          const rt = String(rec.recordType || "").toLowerCase();
          if (rt === "ehr" || rt === "prescription") {
            dbEhr.push(normalizeEhrDoc({
              ...d,
              id: d.id || `db-ehr-${rec.id}`,
              backendId: rec.id,
              name: d.name || rec.title || "Clinical Document",
              type: d.type || (rt === "prescription" ? "Prescription" : "Uploaded Record"),
              category: d.category || (rt === "prescription" ? "Prescription" : "Uploaded Record"),
              date: d.date || rec.recordedDate
            }));
          } else if (rt === "report" || rt === "lab_report") {
            dbReports.push({
              ...d,
              id: d.id || `db-rep-${rec.id}`,
              backendId: rec.id,
              name: d.name || rec.title || "Medical Report",
              lab: d.lab || "Diagnostic Lab",
              date: d.date || rec.recordedDate,
              status: d.status || "Reviewed"
            });
          } else if (rt === "vaccination") {
            dbVacs.push(normalizeVaccination({
              ...d,
              id: d.id || `db-vac-${rec.id}`,
              backendId: rec.id,
              name: d.name || d.vaccine || rec.title,
              date: d.date || rec.recordedDate
            }));
          } else if (rt === "allergy") {
            dbAllergies.push({
              ...d,
              id: d.id || `db-alg-${rec.id}`,
              backendId: rec.id,
              name: d.name || d.allergen || rec.title,
              severity: d.severity || "Mild",
              reaction: d.reaction || d.note || "Not specified"
            });
          } else if (rt === "medicine" || rt === "medication" || rt === "reminder") {
            dbMeds.push(normalizeReminder({
              ...d,
              id: d.id || `db-med-${rec.id}`,
              backendId: rec.id,
              name: d.name || d.medicine || d.medicineName || rec.title
            }));
          }
        });

        const mergeByKey = (dbItems, localItems, keyFn) => {
          const seen = new Set();
          const out = [];
          [...dbItems, ...(Array.isArray(localItems) ? localItems : [])].forEach((item) => {
            const k = keyFn(item);
            if (!k || seen.has(k)) return;
            seen.add(k);
            out.push(item);
          });
          return out;
        };

        if (dbEhr.length) setEhrDocs((prev) => mergeByKey(dbEhr, prev, (x) => String(x.backendId || x.id || x.name)));
        if (dbReports.length) setMedicalReports((prev) => mergeByKey(dbReports, prev, (x) => String(x.backendId || x.id || x.name)));
        if (dbVacs.length) setVaccinations((prev) => mergeByKey(dbVacs, prev, (x) => String(x.backendId || x.id || `${x.name}_${x.date}`)));
        if (dbAllergies.length) setAllergies((prev) => mergeByKey(dbAllergies, prev, (x) => String(x.backendId || x.id || x.name)));
        if (dbMeds.length) setReminders((prev) => mergeByKey(dbMeds, prev, (x) => String(x.backendId || x.id || x.name)));
      }
    }

    if (ordRes.status === "fulfilled" && ordRes.value.ok) {
      const orders = await ordRes.value.json();
      if (Array.isArray(orders) && orders.length > 0) {
        const mapped = orders.map((o) => ({
          id: o.orderNumber || `ORD-${o.id}`,
          backendId: o.id,
          date: o.createdAt || new Date().toISOString(),
          facility: o.medicalName || "MediVerse Medical Center",
          items: Array.isArray(o.items) ? o.items.map((i) => `${i.name} (x${i.qty || i.quantity || 1})`).join(", ") : String(o.items || ""),
          total: o.totalAmount || 0,
          status: o.status || "Pending",
          phone: "+91 98199 00881"
        }));
        setMedicineOrders((prev) => {
          const seen = new Set(mapped.map((m) => String(m.id)));
          const rest = (Array.isArray(prev) ? prev : []).filter((p) => !seen.has(String(p.id)));
          return [...mapped, ...rest];
        });
      }
    }

    if (apptRes.status === "fulfilled" && apptRes.value.ok) {
      const appts = await apptRes.value.json();
      if (Array.isArray(appts) && appts.length > 0) {
        const up = [];
        const past = [];
        appts.forEach((a) => {
          const st = String(a.status || "Confirmed").toLowerCase();
          const item = {
            id: a.id,
            doctorId: a.doctorId,
            doctor: a.doctorName || "Doctor",
            specialty: a.specialty || "General Medicine",
            date: a.date,
            time: a.startTime || a.time || "10:00 AM",
            mode: a.type || "In-Person OPD",
            status: a.status || "Confirmed",
            facility: a.facilityName || a.hospitalName || "Surana Hospital",
            phone: a.doctorPhone || "+91 98200 10420",
            paid: a.paymentStatus === "paid",
            queueNumber: a.queueNumber
          };
          if (st === "completed" || st === "cancelled") past.push(item);
          else up.push(item);
        });
        setUpcomingAppointments((prev) => {
          const ids = new Set(up.map((u) => String(u.id)));
          const rest = (Array.isArray(prev) ? prev : []).filter((p) => !ids.has(String(p.id)));
          return [...up, ...rest];
        });
        if (past.length) {
          setPastAppointments((prev) => {
            const ids = new Set(past.map((u) => String(u.id)));
            const rest = (Array.isArray(prev) ? prev : []).filter((p) => !ids.has(String(p.id)));
            return [...past, ...rest];
          });
        }
      }
    }

    if (convRes.status === "fulfilled" && convRes.value.ok) {
      const cData = await convRes.value.json();
      const list = Array.isArray(cData) ? cData : (Array.isArray(cData?.conversations) ? cData.conversations : []);
      setChatConversations(list);
    }
  }, [isAuthorizedPatient]);

  useEffect(() => {
    refreshPatientBackendData();
  }, [refreshPatientBackendData]);

  // Socket.IO Real-time Connection for Patient Portal (Queue + Appointments + Prescriptions + Chat)
  useEffect(() => {
    if (!isAuthorizedPatient) return;
    refreshQueueStatus();
    let socket;
    try {
      const token = getPatientAuthToken();
      socket = io(BACKEND_URL, {
        auth: { token },
        transports: ["websocket", "polling"]
      });
      socketRef.current = socket;

      socket.on("connect", () => {
        if (sessionObj?.id) socket.emit("join-user-room", String(sessionObj.id));
        if (sessionObj?.email) socket.emit("join-user-room", sessionObj.email.toLowerCase().trim());
        if (patient?.email) socket.emit("join-user-room", patient.email.toLowerCase().trim());
        if (activeChatRoomRef.current) {
          socket.emit("join-chat-room", activeChatRoomRef.current);
        }
      });

      socket.on("queue-updated", () => {
        refreshQueueStatus();
      });

      socket.on("patient-turn-called", (payload) => {
        try {
          const cur = JSON.parse(localStorage.getItem("mediverse_live_queue"));
          if (cur && (String(cur.queueNumber) === String(payload.queueNumber) || String(cur.sequenceNumber) === String(payload.sequenceNumber))) {
            showToast(`It's your turn! ${payload.doctorName || "Your doctor"} is calling you into the consultation room!`, "success");
          }
        } catch (e) {}
        refreshQueueStatus();
      });

      socket.on("appointment:new", (payload) => {
        const appt = payload?.appointment || payload;
        if (!appt) return;
        refreshPatientBackendData();
        setNotifications((prev) => [
          {
            title: "Appointment Confirmed",
            detail: `${appt.doctorName || "Doctor"} scheduled for ${appt.date || "today"} at ${appt.startTime || appt.time || ""}`,
            time: "Just now",
            type: "appointment",
            unread: true
          },
          ...prev
        ]);
      });

      socket.on("appointment:updated", (payload) => {
        const appt = payload?.appointment || payload;
        if (!appt) return;
        refreshPatientBackendData();
        setNotifications((prev) => [
          {
            title: "Appointment Status Updated",
            detail: `${appt.doctorName || "Doctor"} appointment is now ${appt.status || "updated"}`,
            time: "Just now",
            type: "appointment",
            unread: true
          },
          ...prev
        ]);
      });

      const handlePrescriptionOrConsult = (payload) => {
        refreshPatientBackendData();
        const docName = payload?.doctorName || payload?.consultation?.doctorName || "Your Doctor";
        const diagnosis = payload?.diagnosis || payload?.consultation?.diagnosis || "Consultation Completed";
        const newEhr = normalizeEhrDoc({
          id: `rx-${Date.now()}`,
          name: `Digital Rx — ${diagnosis}`,
          type: "Prescription",
          category: "Prescription",
          doctor: docName,
          date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          facility: payload?.hospitalName || "Surana Hospital"
        });
        setEhrDocs((prev) => [newEhr, ...(Array.isArray(prev) ? prev : [])]);
        setNotifications((prev) => [
          {
            title: "New Digital Prescription",
            detail: `${docName} issued a Digital Rx (${diagnosis}). View in Health Records.`,
            time: "Just now",
            type: "report",
            unread: true
          },
          ...prev
        ]);
        showToast(`New Digital Prescription received from ${docName}!`, "success");
      };

      socket.on("consultation:completed", handlePrescriptionOrConsult);
      socket.on("prescription:new", handlePrescriptionOrConsult);

      const handleIncomingChatMsg = (rawIncoming) => {
        const incoming = normalizePatientChatMessage(rawIncoming, activeChatRoomRef.current);
        if (!incoming || incoming.sender === "patient") return;
        const targetRoom = incoming.roomId || activeChatRoomRef.current;

        setChatThreads((prev) => {
          const existing = prev[targetRoom] || [];
          if (incoming.id && existing.some((m) => String(m.id) === String(incoming.id))) return prev;
          const nextThread = [...existing, incoming];
          lsSafeSet("mediverse_chat_threads", { ...(prev || {}), [targetRoom]: nextThread });
          return { ...prev, [targetRoom]: nextThread };
        });

        if (targetRoom && activeChatRoomRef.current === targetRoom) {
          setChatLog((prev) => {
            if (incoming.id && prev.some((m) => String(m.id) === String(incoming.id))) return prev;
            return [...prev, incoming];
          });
          if (activeTabRef.current === "doctor_chat" || chatOpen) {
            fetch(`${BACKEND_URL}/api/chat/read`, {
              method: "PUT",
              headers: getAuthHeaders(true),
              body: JSON.stringify({ roomId: targetRoom, conversationId: targetRoom })
            }).catch(() => {});
          }
        } else {
          setNotifications((prev) => [
            {
              title: `Message from ${incoming.senderName || "Doctor"}`,
              detail: incoming.text || incoming.attachmentName || "Sent an attachment",
              time: incoming.time,
              type: "appointment",
              unread: true
            },
            ...prev
          ]);
          showToast(`New message from ${incoming.senderName || "Doctor"}`, "info");
        }
      };

      socket.on("chat:message", handleIncomingChatMsg);
      socket.on("chat-message", handleIncomingChatMsg);

      socket.on("chat:read", (payload) => {
        if (!payload) return;
        const room = payload.roomId || payload.conversationId || activeChatRoomRef.current;
        const readAt = payload.readAt || new Date().toISOString();
        if (room) {
          setChatThreads((prev) => {
            const list = prev[room] || [];
            const updated = list.map((m) => (m.sender === "patient" ? { ...m, read: true, status: "Read", readAt } : m));
            lsSafeSet("mediverse_chat_threads", { ...(prev || {}), [room]: updated });
            return { ...prev, [room]: updated };
          });
        }
        if (!room || room === activeChatRoomRef.current) {
          setChatLog((prev) => prev.map((m) => (m.sender === "patient" ? { ...m, read: true, status: "Read", readAt } : m)));
        }
      });

      socket.on("chat:typing", (payload) => {
        if (!payload || payload.senderRole === "patient" || payload.sender === "patient") return;
        const docName = payload.doctorName || payload.senderName || activeChatDoctorRef.current;
        if (docName) {
          setChatTypingDoctor(docName);
          setTimeout(() => setChatTypingDoctor(""), 2500);
        }
      });
    } catch (e) {
      console.warn("Socket.IO init error:", e);
    }
    return () => {
      if (socket) socket.disconnect();
      socketRef.current = null;
    };
  }, [patient?.phone, patient?.email, isAuthorizedPatient, refreshPatientBackendData]);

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

  // Strict Auth Guard + bind real authenticated patient profile
  useEffect(() => {
    let session = null;
    try { session = JSON.parse(localStorage.getItem("mediverse_session")); } catch {}

    if (!session || typeof session !== "object" || !session.role) {
      localStorage.removeItem("mediverse_session");
      window.location.replace("/auth.html?role=patient");
      return;
    }

    if (session.role !== "patient") {
      window.location.replace(ROLE_PORTAL[session.role] || "/auth.html?role=patient");
      return;
    }

    // Populate patient profile from real auth session & scoped storage
    const localSaved = lsInit('mediverse_patient', null);
    const sameUser = !localSaved?.email || !session.email || localSaved.email.toLowerCase().trim() === session.email.toLowerCase().trim();
    const scopedSaved = sameUser ? localSaved : null;

    setPatient(prev => ({
      ...prev,
      ...(scopedSaved || {}),
      name: session.name || scopedSaved?.name || "Patient",
      email: session.email || scopedSaved?.email || "",
      phone: session.phone || scopedSaved?.phone || "",
      age: session.age ?? scopedSaved?.age ?? "",
      gender: session.gender || scopedSaved?.gender || "",
      dob: session.dob || scopedSaved?.dob || "",
      height: session.height || scopedSaved?.height || "",
      weight: session.weight || scopedSaved?.weight || "",
      bloodGroup: session.bloodGroup || scopedSaved?.bloodGroup || "",
      address: session.address || scopedSaved?.address || "",
      id: session.id ? ("MV-PT-" + String(session.id).slice(-6).toUpperCase()) : (scopedSaved?.id || ""),
      password: "",
    }));

    // Fetch latest profile from backend database using Bearer token
    if (session.email || session.id) {
      const profileQuery = session.email ? `email=${encodeURIComponent(session.email)}` : `id=${encodeURIComponent(session.id)}`;
      fetch(`${BACKEND_URL}/api/auth/profile?${profileQuery}`, {
        headers: getAuthHeaders()
      })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.user) {
            setPatient(p => {
              const updated = {
                ...p,
                name: data.user.name || p.name,
                email: data.user.email || p.email,
                phone: data.user.phone || p.phone,
                address: data.user.address || p.address,
                gender: data.user.gender || p.gender,
                dob: data.user.dob || p.dob,
                age: data.user.age ?? p.age,
                bloodGroup: data.user.bloodGroup || p.bloodGroup,
                height: data.user.height || p.height,
                weight: data.user.weight || p.weight,
              };
              try {
                lsSafeSet('mediverse_patient', updated);
                const cur = JSON.parse(localStorage.getItem("mediverse_session")) || {};
                if (cur && cur.role === "patient") {
                  localStorage.setItem("mediverse_session", JSON.stringify({ ...cur, ...updated }));
                }
              } catch (e) {}
              return updated;
            });
          }
        })
        .catch(() => {});
    }
    // Seed allergies from registration only if patient has no saved allergies yet
    const hasSavedAllergies = Boolean(localStorage.getItem('mediverse_allergies' + userSuffix));
    if (!hasSavedAllergies && session.allergies?.length) {
      const seeded = session.allergies
        .filter(a => a && a.trim())
        .map((name, i) => ({ id: i + 1, name: name.trim(), severity: "Mild", reaction: "Not specified" }));
      if (seeded.length) setAllergies(seeded);
    }

    // Load all facilities & real doctors: Backend registered (Hospitals, Clinics, Medical Centers) + /api/admin/doctors + Local Pharmacies + INITIAL_FACILITIES
    async function loadAllFacilities() {
      try {
        let dbFacs = [];
        let dbDocs = [];
        const [facRes, docRes] = await Promise.allSettled([
          fetch(`${BACKEND_URL}/api/admin/facilities`),
          fetch(`${BACKEND_URL}/api/admin/doctors`, { headers: getAuthHeaders() })
        ]);
        if (facRes.status === "fulfilled" && facRes.value.ok) {
          dbFacs = await facRes.value.json();
        }
        if (docRes.status === "fulfilled" && docRes.value.ok) {
          const parsedDocs = await docRes.value.json();
          if (Array.isArray(parsedDocs)) {
            dbDocs = parsedDocs;
            setBackendDoctors(parsedDocs);
          }
        }

        // Ensure all hospital/clinic doctors from /api/admin/doctors are attached to matching facilities
        if (Array.isArray(dbFacs) && dbDocs.length > 0) {
          dbFacs = dbFacs.map((fac) => {
            const existingDocs = Array.isArray(fac.doctors) ? fac.doctors : [];
            const existingNames = new Set(existingDocs.map((d) => (d.name || "").toLowerCase()));
            const matchedExtra = dbDocs
              .filter((d) => {
                const sameHospId = fac.hospitalId && d.hospitalId && String(fac.hospitalId) === String(d.hospitalId);
                const sameHospName = fac.name && d.hospitalName && fac.name.toLowerCase() === d.hospitalName.toLowerCase();
                return (sameHospId || sameHospName) && !existingNames.has((d.name || "").toLowerCase());
              })
              .map((d) => ({
                id: d.id,
                doctorId: d.doctorId || `DOC-${d.id}`,
                name: d.name.startsWith("Dr.") ? d.name : `Dr. ${d.name}`,
                specialty: d.specialty || "General Medicine",
                experience: "8 yrs",
                rating: 4.8,
                reviews: 32,
                fee: "₹600",
                phone: d.phone || "+91 98200 10420",
                hospitalId: d.hospitalId || fac.hospitalId || null,
                workingHours: "09:00 AM – 05:00 PM",
                lunchTime: "01:00 PM – 02:00 PM",
                availableSlots: ["09:00 AM", "10:30 AM", "02:00 PM", "04:30 PM"]
              }));
            return { ...fac, doctors: [...existingDocs, ...matchedExtra] };
          });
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
    const safeCat = typeof category === "string" ? category : "All";
    setBookingCategory(safeCat === "Pharmacy Store" ? "Medical Center" : safeCat);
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
        headers: getAuthHeaders(true),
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

  const getChatRoomId = (doctorName) => {
    const pKey = (patient?.email || patient?.id || "patient").toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const dKey = String(doctorName || "doctor").toLowerCase().replace(/[^a-z0-9]+/g, "_");
    return `chat_${pKey}_${dKey}`;
  };

  const persistChatThread = (roomId, messages) => {
    setChatThreads((prev) => {
      const next = { ...(prev || {}), [roomId]: messages };
      lsSafeSet("mediverse_chat_threads", next);
      return next;
    });
  };

  // Connected doctors list for Doctor Chat tab (backend conversations + booked appointments + backend hospital doctors)
  const connectedDoctorsList = useMemo(() => {
    const docMap = new globalThis.Map();
    const addDoc = (docObj) => {
      const cleanName = (docObj?.name || docObj?.doctorName || docObj?.doctor || "").trim();
      if (!cleanName) return;
      const key = cleanName.toLowerCase();
      const existing = docMap.get(key) || {};
      const resolvedDoctorId =
        docObj.preferBackendId
          ? (docObj.doctorId || existing.doctorId || "")
          : (existing.doctorId && !String(existing.doctorId).startsWith("doc-") ? existing.doctorId : (docObj.doctorId || existing.doctorId || ""));
      const canonicalRoom =
        existing.roomId && String(existing.roomId).startsWith("chat-")
          ? existing.roomId
          : (docObj.roomId || docObj.conversationId || (resolvedDoctorId && patient?.id && !String(resolvedDoctorId).startsWith("doc-") ? `chat-${resolvedDoctorId}-${patient.id}` : getChatRoomId(cleanName)));
      const threadMsgs = chatThreads?.[canonicalRoom] || [];
      const lastMsg = threadMsgs.length > 0 ? threadMsgs[threadMsgs.length - 1] : null;
      const unreadLocal = threadMsgs.filter((m) => m.sender === "doctor" && !m.read).length;
      const extractPreview = (val) => {
        if (!val) return "";
        if (typeof val === "string") return val;
        if (typeof val === "object") {
          return String(val.content || val.text || (val.attachmentName ? `Attachment: ${val.attachmentName}` : "") || "");
        }
        return String(val);
      };
      docMap.set(key, {
        key,
        name: cleanName,
        doctorId: resolvedDoctorId,
        specialty: existing.specialty || docObj.specialty || "General Medicine",
        facility: (docObj.preferBackendId ? (docObj.facility || docObj.hospitalName) : (existing.facility || docObj.facility || docObj.hospitalName)) || "Surana Hospital",
        roomId: canonicalRoom,
        lastMessage: extractPreview(docObj.lastMessage) || lastMsg?.text || (lastMsg?.attachmentName ? `Attachment: ${lastMsg.attachmentName}` : extractPreview(existing.lastMessage)) || "",
        unreadCount: Math.max(Number(docObj.unreadCount || 0), unreadLocal, existing.unreadCount || 0)
      });
    };

    chatConversations.forEach((c) => addDoc({ name: c.doctorName || c.name, doctorId: c.doctorId, specialty: c.specialty, facility: c.hospitalName, roomId: c.conversationId || c.roomId, lastMessage: c.lastMessage, unreadCount: c.unreadCount, preferBackendId: true }));
    backendDoctors.forEach((d) => addDoc({ name: d.name?.startsWith("Dr.") ? d.name : `Dr. ${d.name}`, doctorId: d.doctorId || d.id, specialty: d.specialty, facility: d.hospitalName || "Surana Hospital", preferBackendId: true }));
    upcomingAppointments.forEach((a) => addDoc({ name: a.doctor, doctorId: a.doctorId, specialty: a.specialty, facility: a.facility }));
    pastAppointments.forEach((a) => addDoc({ name: a.doctor, doctorId: a.doctorId, specialty: a.specialty, facility: a.facility }));
    facilities.forEach((f) => {
      if (Array.isArray(f.doctors)) {
        f.doctors.forEach((d) => addDoc({ name: d.name, doctorId: d.doctorId || d.id, specialty: d.specialty, facility: f.name }));
      }
    });

    return Array.from(docMap.values());
  }, [chatConversations, upcomingAppointments, pastAppointments, backendDoctors, facilities, chatThreads, patient?.email, patient?.id]);

  const handleOpenChat = async (doctorName, doctorMeta = null) => {
    const cleanDoctor = doctorName || "Care Provider";
    const matchedDoc = doctorMeta || connectedDoctorsList.find((d) => d.name.toLowerCase() === cleanDoctor.toLowerCase()) || null;
    const roomId = matchedDoc?.roomId || getChatRoomId(cleanDoctor);
    activeChatRoomRef.current = roomId;
    activeChatDoctorRef.current = cleanDoctor;
    setChatDoctor(cleanDoctor);
    setActiveChatDoctorMeta(matchedDoc);

    if (!doctorMeta?.inlineOnly) {
      setChatOpen(true);
    }

    if (socketRef.current) {
      socketRef.current.emit("join-chat-room", roomId);
    }

    const firstName = patient?.name?.trim()?.split(" ")[0] || "there";
    const defaultThread = [
      {
        id: `greet-${roomId}`,
        roomId,
        sender: "doctor",
        senderName: cleanDoctor,
        recipientName: patient?.name || "Patient",
        text: `Hello ${firstName}, this is ${cleanDoctor}. How can I assist you today?`,
        timestamp: new Date().toISOString(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        read: true,
        status: "Read"
      },
    ];

    const localThread = Array.isArray(chatThreads?.[roomId]) && chatThreads[roomId].length > 0
      ? chatThreads[roomId]
      : defaultThread;
    setChatLog(localThread);

    // Mark incoming messages read on server & via Socket.IO
    const nowIso = new Date().toISOString();
    if (socketRef.current) {
      socketRef.current.emit("chat:read", {
        roomId,
        conversationId: roomId,
        doctorId: matchedDoc?.doctorId || "",
        doctorName: cleanDoctor,
        patientId: patient?.id || "",
        patientEmail: patient?.email || "",
        readerRole: "patient",
        readAt: nowIso
      });
    }
    fetch(`${BACKEND_URL}/api/chat/read`, {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ roomId, conversationId: roomId, doctorId: matchedDoc?.doctorId || "", doctorName: cleanDoctor })
    }).catch(() => {});

    // Try new /api/chat/messages endpoint first, then fallback to /api/chat
    try {
      const q = `conversationId=${encodeURIComponent(roomId)}&roomId=${encodeURIComponent(roomId)}&doctorId=${encodeURIComponent(matchedDoc?.doctorId || "")}&doctorName=${encodeURIComponent(cleanDoctor)}`;
      let res = await fetch(`${BACKEND_URL}/api/chat/messages?${q}`, { headers: getAuthHeaders() });
      if (!res.ok) {
        res = await fetch(`${BACKEND_URL}/api/chat?roomId=${encodeURIComponent(roomId)}&doctor=${encodeURIComponent(cleanDoctor)}`, { headers: getAuthHeaders() });
      }
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data?.messages) ? data.messages : (Array.isArray(data) ? data : null);
        if (rawList && rawList.length > 0) {
          const normalized = rawList.map((m) => normalizePatientChatMessage(m, roomId)).filter(Boolean);
          setChatLog(normalized);
          persistChatThread(roomId, normalized);
        }
      }
    } catch (err) {}
  };

  const sendChatAttachmentOrText = async ({ text = "", messageType = "text", attachmentName = "", attachmentUrl = "", attachmentMime = "", reportData = null }) => {
    if (!chatDoctor) return;
    if (!text.trim() && !attachmentUrl && !reportData) return;

    const roomId = activeChatRoomRef.current || getChatRoomId(chatDoctor);
    const nowIso = new Date().toISOString();
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newMsg = normalizePatientChatMessage({
      id: `msg-${Date.now()}`,
      roomId,
      conversationId: roomId,
      sender: "patient",
      senderRole: "patient",
      senderName: patient?.name || "Patient",
      recipientName: chatDoctor,
      doctorId: activeChatDoctorMeta?.doctorId || "",
      doctorName: chatDoctor,
      patientId: (() => {
        try {
          const s = JSON.parse(localStorage.getItem("mediverse_session"));
          return s?.id ? String(s.id) : "";
        } catch { return ""; }
      })(),
      patientEmail: patient?.email || "",
      text: text.trim(),
      messageType,
      attachmentName,
      attachmentUrl,
      attachmentMime,
      reportData,
      timestamp: nowIso,
      time: nowTime,
      read: false,
      status: "Sent"
    }, roomId);

    setChatLog((prev) => {
      const next = [...prev, newMsg];
      persistChatThread(roomId, next);
      return next;
    });

    if (socketRef.current) {
      socketRef.current.emit("chat:message", newMsg);
      socketRef.current.emit("chat-message", newMsg);
    }

    const payload = {
      conversationId: roomId,
      roomId,
      doctorId: activeChatDoctorMeta?.doctorId || "",
      doctorName: chatDoctor,
      patientId: (() => {
        try {
          const s = JSON.parse(localStorage.getItem("mediverse_session"));
          return s?.id ? String(s.id) : "";
        } catch { return ""; }
      })(),
      patientEmail: patient?.email || "",
      patientName: patient?.name || "Patient",
      senderRole: "patient",
      sender: "patient",
      messageType,
      content: text.trim(),
      text: text.trim(),
      attachmentName,
      attachmentUrl,
      attachmentMime,
      reportData,
      timestamp: nowIso
    };

    try {
      let res = await fetch(`${BACKEND_URL}/api/chat/messages`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        res = await fetch(`${BACKEND_URL}/api/chat`, {
          method: "POST",
          headers: getAuthHeaders(true),
          body: JSON.stringify(payload)
        });
      }
      if (res.ok) {
        const data = await res.json();
        const saved = data?.message ? normalizePatientChatMessage(data.message, roomId) : null;
        if (saved) {
          setChatLog((prev) => {
            const next = prev.map((m) => (m.id === newMsg.id ? saved : m));
            persistChatThread(roomId, next);
            return next;
          });
        }
      }
    } catch (err) {}
  };

  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    const sentText = chatMessage.trim();
    setChatMessage("");
    await sendChatAttachmentOrText({ text: sentText, messageType: "text" });
  };

  const handleChatFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const isImage = file.type.startsWith("image/");
      await sendChatAttachmentOrText({
        text: isImage ? `Shared image: ${file.name}` : `Shared medical document: ${file.name}`,
        messageType: isImage ? "image" : "report",
        attachmentName: file.name,
        attachmentUrl: dataUrl,
        attachmentMime: file.type || "application/octet-stream"
      });
      showToast(`Sent "${file.name}" to ${chatDoctor}`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleShareReportInChat = async (doc) => {
    await sendChatAttachmentOrText({
      text: `Shared ${doc.sourceType || "Health Record"}: ${doc.name} (${doc.date || "Recent"})`,
      messageType: "report",
      attachmentName: doc.fileName || `${doc.name}.pdf`,
      attachmentUrl: doc.dataUrl || "",
      attachmentMime: doc.mimeType || "application/pdf",
      reportData: {
        id: doc.id,
        title: doc.name,
        date: doc.date,
        source: doc.lab || doc.doctor || doc.facility || "Patient Vault"
      }
    });
    showToast(`Shared "${doc.name}" with ${chatDoctor}`);
  };

  const handlePatientChatTyping = () => {
    if (!socketRef.current || !chatDoctor) return;
    const roomId = activeChatRoomRef.current || getChatRoomId(chatDoctor);
    socketRef.current.emit("chat:typing", {
      roomId,
      conversationId: roomId,
      doctorId: activeChatDoctorMeta?.doctorId || "",
      doctorName: chatDoctor,
      patientId: (() => {
        try {
          const s = JSON.parse(localStorage.getItem("mediverse_session"));
          return s?.id ? String(s.id) : "";
        } catch { return ""; }
      })(),
      patientEmail: patient?.email || "",
      senderRole: "patient"
    });
  };

  useEffect(() => {
    if (active === "doctor_chat" && !chatDoctor && connectedDoctorsList.length > 0) {
      handleOpenChat(connectedDoctorsList[0].name, { ...connectedDoctorsList[0], inlineOnly: true });
    }
  }, [active, chatDoctor, connectedDoctorsList]);

  const navigateTo = (pageId) => {
    setActive(pageId);
    if (pageId !== "appointments") {
      setIsBooking(false);
    }
  };

  if (!isAuthorizedPatient) {
    return null;
  }

  return (
    <div className="mv-root min-h-screen bg-[#F6F3EC] mv-bg-canvas flex relative overflow-x-clip">
      <style>{FONTS}</style>
      <Sidebar active={active} go={navigateTo} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      
      <div className="flex-1 min-w-0 flex flex-col relative">
        <Topbar
          active={active}
          setMobileOpen={setMobileOpen}
          notifCount={unread}
          patient={patient}
          go={navigateTo}
          globalSearch={globalSearch}
          setGlobalSearch={setGlobalSearch}
          ehrDocs={ehrDocs}
          medicalReports={medicalReports}
          reminders={reminders}
          facilities={facilities}
          onStartBooking={handleStartBooking}
        />
        <main className="flex-1 p-4 pb-20 sm:p-6 sm:pb-8 lg:p-8 max-w-7xl w-full mx-auto">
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
            {active === "ehr" && <EHRPage globalSearch={globalSearch} ehrDocs={ehrDocs} setEhrDocs={setEhrDocs} patient={patient} />}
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
                uploadedPolicy={uploadedPolicy}
                setUploadedPolicy={setUploadedPolicy}
              />
            )}
            {active === "reports" && (
              <ReportsPage 
                reports={medicalReports} 
                setReports={setMedicalReports} 
                globalSearch={globalSearch}
                patient={patient}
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
            {active === "doctor_chat" && (
              <DoctorChatPage
                patient={patient}
                connectedDoctors={connectedDoctorsList}
                chatDoctor={chatDoctor || connectedDoctorsList[0]?.name || ""}
                chatLog={chatDoctor ? chatLog : (connectedDoctorsList[0] ? (chatThreads?.[connectedDoctorsList[0].roomId] || []) : [])}
                chatMessage={chatMessage}
                setChatMessage={setChatMessage}
                onSelectDoctor={(docName, docMeta) => handleOpenChat(docName, { ...docMeta, inlineOnly: true })}
                onSendMessage={handleSendChatMessage}
                onUploadFile={handleChatFileUpload}
                onTyping={handlePatientChatTyping}
                typingDoctor={chatTypingDoctor}
                ehrDocs={ehrDocs}
                medicalReports={medicalReports}
                onShareReport={handleShareReportInChat}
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
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="p-6 sm:p-8 max-w-xl w-full my-8 mv-fade-up bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] shadow-2xl relative max-h-[90vh] overflow-y-auto mv-scroll">
            <div className="flex justify-between items-start mb-5 pb-4 border-b border-[#DFD9CE]">
              <div>
                <h3 className="mv-serif font-semibold text-[#181C1A] text-2xl">Edit Profile & Health Details</h3>
                <p className="text-xs text-[#575B56] mt-0.5">Update your personal contact information and health vitals</p>
              </div>
              <button 
                className="p-1.5 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer transition-colors" 
                type="button" 
                aria-label="Close modal"
                onClick={() => setEditProfileOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveProfileModal} className="space-y-5">
              {/* Section 1: Personal Credentials */}
              <div className="space-y-3.5">
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6B42] flex items-center gap-1.5">
                  <User size={14} /> Personal Information
                </h4>
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1">Full Legal Name <span className="text-[#A95335]">*</span></label>
                  <input 
                    required 
                    type="text" 
                    className="w-full text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8]" 
                    value={editName} 
                    onChange={e => setEditName(e.target.value)} 
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Phone Number <span className="text-[#A95335]">*</span></label>
                    <input 
                      required 
                      type="tel" 
                      className="w-full mv-mono text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8]" 
                      value={editPhone} 
                      onChange={e => setEditPhone(e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Email Address <span className="text-[#A95335]">*</span></label>
                    <input 
                      required 
                      type="email" 
                      className="w-full text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8]" 
                      value={editEmail} 
                      onChange={e => setEditEmail(e.target.value)} 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1">Home Address <span className="text-[#A95335]">*</span></label>
                  <textarea 
                    required 
                    rows={2} 
                    className="w-full text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8] resize-none" 
                    value={editAddress} 
                    onChange={e => setEditAddress(e.target.value)} 
                  />
                </div>
              </div>

              {/* Section 2: Health & Physical Metrics */}
              <div className="space-y-3.5 pt-3 border-t border-[#EDE8DF]">
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6B42] flex items-center gap-1.5">
                  <Activity size={14} /> Health & Physical Vitals
                </h4>
                
                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Gender <span className="text-[#A95335]">*</span></label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Male", "Female", "Other"].map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setEditGender(g)}
                        className={`py-2 px-3 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          editGender === g
                            ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]"
                            : "border-[#DFD9CE] text-[#575B56] hover:border-[#9A6B42] bg-[#F6F3EC] hover:bg-[#FCFBF8]"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Blood Group</label>
                    <select
                      aria-label="Blood Group"
                      value={editBloodGroup}
                      onChange={e => setEditBloodGroup(e.target.value)}
                      className="w-full mv-mono text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8] cursor-pointer mv-select appearance-none"
                    >
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Age (yrs)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 19"
                      className="w-full mv-mono text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8]" 
                      value={editAge} 
                      onChange={e => setEditAge(e.target.value)} 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Date of Birth</label>
                    <input 
                      type="date" 
                      className="w-full mv-mono text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8]" 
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
                    <label className="block text-xs font-semibold text-[#575B56] mb-1">Height</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 175 cm or 5'9''"
                      className="w-full mv-mono text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8]" 
                      value={editHeight} 
                      onChange={e => setEditHeight(e.target.value)} 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#575B56] mb-1">Weight</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 68 kg"
                    className="w-full mv-mono text-sm border border-[#DFD9CE] rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#E3ECE8] focus:border-[#2F5D50] outline-none text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8]" 
                    value={editWeight} 
                    onChange={e => setEditWeight(e.target.value)} 
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-[#EDE8DF] justify-end">
                <GhostButton onClick={() => setEditProfileOpen(false)}>Cancel</GhostButton>
                <PrimaryButton type="submit" disabled={editSaving}>
                  {editSaving ? "Saving Changes..." : "Save Profile & Vitals"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {chatOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 h-[480px] shadow-2xl rounded-2xl border border-[#DFD9CE] bg-[#FCFBF8] flex flex-col overflow-hidden mv-fade-up">
          <div className="bg-[#181C1A] text-[#FCFBF8] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-full bg-[#2F5D50] text-[#FCFBF8] flex items-center justify-center font-semibold text-xs shrink-0 mv-serif">
                {chatDoctor.split(" ").slice(-1)[0][0]}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-tight truncate">{chatDoctor}</p>
                <p className="text-[10px] text-[#E3ECE8] font-medium mt-0.5 truncate">
                  {chatTypingDoctor === chatDoctor ? "Doctor is typing..." : "Online · In-App Care Chat"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setChatOpen(false);
                  setActive("doctor_chat");
                }}
                className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[#FCFBF8] cursor-pointer"
                title="Open full Doctor Chat page"
              >
                Full View
              </button>
              <button 
                type="button" 
                onClick={() => setChatOpen(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-[#F6F3EC] space-y-3.5 mv-scroll">
            {chatLog.map((msg, idx) => {
              const isPatient = msg.sender === "patient";
              return (
                <div 
                  key={msg.id || idx} 
                  className={`flex flex-col max-w-[82%] ${isPatient ? "ml-auto items-end" : "mr-auto items-start"}`}
                >
                  <div className={`p-3 rounded-2xl text-xs font-medium space-y-2 ${
                    isPatient 
                      ? "bg-[#181C1A] text-[#FCFBF8] rounded-tr-none" 
                      : "bg-[#FCFBF8] text-[#181C1A] border border-[#DFD9CE] rounded-tl-none"
                  }`}>
                    {msg.messageType === "image" && msg.attachmentUrl && (
                      <img src={msg.attachmentUrl} alt={msg.attachmentName || "Image"} className="max-h-40 rounded-xl object-contain bg-[#FCFBF8]" />
                    )}
                    {msg.messageType === "report" && (
                      <div className={`p-2 rounded-xl border flex items-center justify-between gap-2 ${isPatient ? "bg-[#2F5D50] border-[#E3ECE8]/25 text-[#FCFBF8]" : "bg-[#F6F3EC] border-[#DFD9CE] text-[#181C1A]"}`}>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <FileCheck size={14} className="shrink-0" />
                          <span className="truncate font-semibold">{msg.reportData?.title || msg.attachmentName || "Report"}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => simulatePDFDownload(msg.attachmentName || msg.reportData?.title || "Report", patient, msg.attachmentUrl)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer shrink-0 ${isPatient ? "bg-[#FCFBF8] text-[#181C1A]" : "bg-[#181C1A] text-[#FCFBF8]"}`}
                        >
                          Save
                        </button>
                      </div>
                    )}
                    {msg.text && <div>{msg.text}</div>}
                  </div>
                  <div className="mv-mono flex items-center gap-1.5 text-[9px] text-[#8A8D86] mt-1 px-1">
                    <span>{msg.time}</span>
                    {isPatient && (
                      <span className={`inline-flex items-center gap-0.5 font-semibold ${msg.read ? "text-[#2F5D50]" : "text-[#8A8D86]"}`}>
                        {msg.read ? <CheckCheck size={11} /> : <Check size={10} />}
                        {msg.read ? "Read" : "Sent"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <form 
            onSubmit={handleSendChatMessage}
            className="p-2.5 border-t border-[#DFD9CE] flex items-center gap-1.5 bg-[#FCFBF8]"
          >
            <input ref={drawerFileRef} type="file" accept="image/*,.pdf,.txt,.doc,.docx" className="hidden" onChange={handleChatFileUpload} />
            <button
              type="button"
              onClick={() => drawerFileRef.current?.click()}
              className="h-8 w-8 rounded-full border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF] flex items-center justify-center shrink-0 cursor-pointer"
              title="Attach image or document"
            >
              <Paperclip size={13} />
            </button>
            <button
              type="button"
              onClick={() => setDrawerReportPickerOpen(true)}
              className="h-8 w-8 rounded-full border border-[#DFD9CE] text-[#2F5D50] hover:bg-[#E3ECE8] flex items-center justify-center shrink-0 cursor-pointer"
              title="Share EHR / Lab Report"
            >
              <FileCheck size={13} />
            </button>
            <input 
              type="text" 
              placeholder="Type message to doctor..."
              className="flex-1 text-xs bg-[#F6F3EC] focus:bg-[#FCFBF8] border border-[#DFD9CE] rounded-full px-3.5 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] placeholder:text-[#8A8D86]"
              value={chatMessage}
              onChange={e => {
                setChatMessage(e.target.value);
                handlePatientChatTyping();
              }}
            />
            <button 
              type="submit" 
              className="h-8 w-8 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      {drawerReportPickerOpen && (
        <div className="fixed inset-0 bg-[#121716]/60 backdrop-blur-xs z-[110] flex items-center justify-center p-4">
          <Card className="p-5 max-w-md w-full space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#EDE8DF]">
              <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Share EHR / Lab Report with {chatDoctor}</h3>
              <button type="button" onClick={() => setDrawerReportPickerOpen(false)} className="p-1 rounded-full text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"><X size={16} /></button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2 mv-scroll">
              {[...ehrDocs.map((d) => ({ ...d, sourceType: "EHR Record" })), ...medicalReports.map((r) => ({ ...r, sourceType: "Lab Report" }))].map((doc, idx) => (
                <button
                  key={doc.id || idx}
                  type="button"
                  onClick={() => {
                    setDrawerReportPickerOpen(false);
                    handleShareReportInChat(doc);
                  }}
                  className="w-full text-left p-2.5 rounded-xl border border-[#DFD9CE] hover:border-[#2F5D50] hover:bg-[#E3ECE8]/50 text-xs cursor-pointer transition-colors"
                >
                  <p className="font-semibold text-[#181C1A] truncate">{doc.name}</p>
                  <p className="text-[10px] text-[#575B56]">{doc.sourceType} · <span className="mv-mono">{doc.date}</span></p>
                </button>
              ))}
            </div>
          </Card>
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




