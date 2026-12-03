import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, Building2, Pill, Boxes, FileBarChart, Settings,
  Search, Bell, ChevronDown, ChevronRight, ChevronLeft, Menu, X, Plus,
  Download, AlertTriangle, User, LogOut, Home, Filter, Trash2, Edit2,
  CheckCircle2, ShoppingBag, Truck, MapPin, Receipt, Wallet, CreditCard, Tag, Activity,
  Barcode, Users, MessageCircle, Banknote, ClipboardList, Landmark, Store, ShieldCheck, Mail
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from "recharts";

import MedicalBilling from "./mediverse-medical-billing";
import MedicalReports from "./mediverse-medical-reports";
import MedicalFinancials from "./mediverse-medical-financials";
import MedicalStaff from "./mediverse-medical-staff";
import MedicalCustomers from "./mediverse-medical-customers";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif; color: #181C1A; background-color: #F6F3EC; overflow-x: clip; }
.mv-serif, .mv-display { font-family: 'Cormorant Garamond', Georgia, serif !important; letter-spacing: -0.015em; }
.mv-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important; font-variant-numeric: tabular-nums; }
@layer base {
  .mv-root h1, .mv-root h2, .mv-root .mv-serif, .mv-root .mv-display {
    font-family: 'Cormorant Garamond', Georgia, serif !important;
    letter-spacing: -0.015em;
  }
}
.mv-root .mv-bg-canvas { background-color: #F6F3EC !important; background-image: none !important; }
.mv-root .mv-sidebar-matching { background: #FCFBF8 !important; border-right: 1px solid #DFD9CE !important; box-shadow: none !important; height: 100vh; min-height: 100vh; min-height: 100dvh; }
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #CFC8BA; border-radius: 8px; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 240; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 240; animation: mv-pulse-line 2.6s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
.mv-select {
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23575B56' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1rem;
  padding-right: 2.25rem !important;
}
.mv-select:hover {
  border-color: #9A6B42;
  background-color: #FCFBF8;
}
.mv-select:focus {
  border-color: #2F5D50;
  box-shadow: 0 0 0 2px rgba(47, 93, 80, 0.2);
}
`;

// Helper component matching SoBo editorial style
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
    <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-xl text-[#FCFBF8] font-medium text-sm flex items-center gap-2 z-[9999] mv-fade-up ${toast.type === 'error' ? 'bg-[#A95335]' : 'bg-[#181C1A] border border-[#2F5D50]/50'}`}>
      {toast.message}
    </div>
  );
}
// --- END TOAST SYSTEM ---

function Badge({ children, tone = "amber" }) {
  const tones = {
    blue: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    emerald: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    amber: "bg-[#F7F1E8] text-[#9A6B42] border-[#E3D2BE]",
    red: "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]",
    cyan: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]",
    slate: "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${tones[tone] || tones.amber}`}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-5 ${className}`}>
      {children}
    </div>
  );
}

function SectionCard({ title, icon: Icon, children, action, className = "" }) {
  return (
    <Card className={`p-6 transition-colors ${className}`}>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          {Icon && <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center"><Icon size={18} /></div>}
          <h3 className="mv-serif font-semibold text-[#181C1A] text-xl leading-tight">{title}</h3>
        </div>
        {action && <div>{action}</div>}
      </div>
      <div>{children}</div>
    </Card>
  );
}

function PageHeader({ title, action, subtitle }) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-[#DFD9CE] mb-6">
      <div>
        <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm font-medium text-[#575B56] mt-1">{subtitle}</p>}
      </div>
      {action && <div className="w-full sm:w-auto shrink-0">{action}</div>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, tone = "amber" }) {
  const tones = {
    blue: { box: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]" },
    emerald: { box: "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]" },
    amber: { box: "bg-[#F7F1E8] text-[#9A6B42] border-[#E3D2BE]" },
    red: { box: "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]" },
    rose: { box: "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]" },
  };
  const activeTone = tones[tone] || tones.amber;
  return (
    <Card className="relative overflow-hidden bg-[#FCFBF8] border-[#DFD9CE] p-5">
      <div className="relative z-10">
        <div className="flex items-center gap-3.5 mb-3.5">
          <div className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${activeTone.box}`}>
            <Icon size={18} />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#575B56]">{label}</p>
        </div>
        <div className="min-w-0">
          <h4 className="mv-mono text-2xl sm:text-3xl font-bold text-[#181C1A] tracking-tight truncate">{value}</h4>
          {sub && <p className="text-xs font-medium text-[#575B56] mt-1 truncate">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

function PrimaryButton({ children, icon: Icon, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-2 px-4 py-2.5 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] rounded-xl text-xs font-bold transition-all cursor-pointer ${className}`}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

function GhostButton({ children, icon: Icon, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-2 px-4 py-2 border border-[#DFD9CE] hover:border-[#9A6B42] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] rounded-xl text-xs font-bold transition-all cursor-pointer ${className}`}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

function Table({ columns, rows, renderRow }) {
  return (
    <div className="overflow-x-auto mv-scroll -mx-5 px-5">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#DFD9CE]">
            {columns.map((c) => (
              <th key={c} className="pb-3 pt-1 px-3 text-[10px] font-bold uppercase tracking-wider text-[#575B56]">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#DFD9CE]/60">
          {rows.map((r, i) => renderRow(r, i))}
        </tbody>
      </table>
    </div>
  );
}

// No demo stores — stores are created from auth session registration profile

const COMPREHENSIVE_DRUGS = [
  "Aspirin", "Amoxicillin", "Atorvastatin", "Amlodipine", "Albuterol", "Azithromycin", "Allegra", "Abilify", "Advil", "Aleve", "Acyclovir", "Allopurinol",
  "Benadryl", "Betadine", "Buscopan", "Beplex", "Becosules", "Baclofen", "Buprenorphine", "Budesonide", "Bisoprolol", "Brilinta",
  "Cetirizine", "Crocin", "Combiflam", "Ciprofloxacin", "Clopidogrel", "Coreg", "Cialis", "Crestor", "Celebrex", "Claritin", "Calpol",
  "Dolo 650", "Digene", "Dulcolax", "Depakote", "Diazepam", "Dexona", "Disprin", "Doxycycline", "Duloxetine",
  "Erythromycin", "Enalapril", "Evion", "Eltroxin", "Escitalopram", "Esomeprazole",
  "Folic Acid", "Furosemide", "Flonase", "Fluoxetine", "Fluticasone", "Famotidine", "Fenofibrate",
  "Gabapentin", "Glucophage", "Gelusil", "Glycomet", "Glipizide",
  "Ibuprofen", "Ivermectin", "Insulin", "Imodium", "Inderal",
  "Januvia", "Jardiance", "Liv 52", "Lopressor", "Lisinopril", "Lexapro", "Lyrica",
  "Metformin", "Multivitamin", "Montelukast", "Mupirocin", "Meloxicam", "Metoprolol", "Myospaz", "Meftal Spas",
  "Nexium", "Neurobion", "Nimesulide", "Norvasc", "Neosporin", "Naproxen",
  "Omeprazole", "Otrivin", "Ondansetron", "Olmesartan",
  "Paracetamol", "Pantocid", "Prednisone", "Prozac", "Pantoprazole", "Penicillin",
  "Ranitidine", "Rosuvastatin", "Rantac", "Ritalin",
  "Saridon", "Septran", "Synthroid", "Singulair", "Sertraline", "Sildenafil",
  "Tylenol", "Telma 40", "Tramadol", "Thyronorm", "Tamsulosin",
  "Urimax", "Udiliv", "Volini", "Valium", "Vasotec", "Ventolin", "Viagra", "Warfarin", "Xanax", "Zoloft", "Zyrtec"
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
      <div className="relative flex items-center bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] focus-within:border-[#2F5D50] transition-all">
        <Pill size={14} className="absolute left-3 text-[#575B56]" />
        <input
          required
          type="text"
          placeholder={placeholder}
          className="w-full text-xs pl-9 pr-8 py-2.5 bg-transparent border-0 outline-none text-[#181C1A] focus:ring-0 font-medium"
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
        <div className="absolute z-[9999] w-full mt-1 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl max-h-48 overflow-y-auto mv-scroll py-1.5">
          {loadingSuggest && suggestions.length === 0 ? (
            <p className="px-3 py-1.5 text-[10px] text-[#575B56] animate-pulse">Loading suggestions...</p>
          ) : (
            suggestions.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onMouseDown={() => {
                  onSelectSuggestion(item);
                  setShowSuggest(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#181C1A] hover:bg-[#EDE8DF] transition-colors font-medium cursor-pointer"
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

const ROLE_PORTAL_MAP = {
  patient: "/patient.html",
  medical: "/medical.html",
  clinic: "/clinic.html",
  hospital: "/hospital.html",
  doctor: "/doctor.html",
  bloodbank: "/bloodbank.html",
};

function getRawMedicalSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && typeof s === "object" ? s : null;
  } catch (e) {
    return null;
  }
}

function parseExpiryDate(expStr) {
  if (!expStr || typeof expStr !== "string") return null;
  const trimmed = expStr.trim();
  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const [, d, m, y] = dmy.map(Number);
    return new Date(y, m - 1, d);
  }
  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function isMedicineExpired(expStr) {
  const expDate = parseExpiryDate(expStr);
  if (!expDate) return false;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  return expDate.getTime() < todayStart.getTime();
}

export default function MedicalCenterPortal() {
  const rawSession = getRawMedicalSession();
  const isMedicalAuthed = Boolean(rawSession && rawSession.role === "medical");

  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [storesData, setStoresDataState] = useState(() => {
    try {
      const saved = localStorage.getItem("mediverse_pharmacies_inventories");
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const setStoresData = React.useCallback((updater) => {
    setStoresDataState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try {
        localStorage.setItem("mediverse_pharmacies_inventories", JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  }, []);

  useEffect(() => {
    const s = getRawMedicalSession();
    if (!s || !s.role) {
      window.location.replace("/auth.html?role=medical");
      return;
    }
    if (s.role !== "medical") {
      window.location.replace(ROLE_PORTAL_MAP[s.role] || "/auth.html?role=medical");
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Sync cross-tab changes (e.g., Patient Portal placing an order)
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "mediverse_pharmacies_inventories") {
        try {
          if (e.newValue) setStoresDataState(JSON.parse(e.newValue));
        } catch (err) {}
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Auth guard + auto-create/restore store scoped strictly to current user session
  useEffect(() => {
    const session = getRawMedicalSession();
    if (!session || session.role !== "medical") return;

    const emailLower = (session.email || "").trim().toLowerCase();
    const isPrimarySomaiya = emailLower === "priyanshushah628@gmail.com";
    const resolvedMedicalName = isPrimarySomaiya
      ? (session.medicalName && session.medicalName !== "Priyanshu Pharmacy & Medical Store" ? session.medicalName : "Somaiya Medical Center")
      : (session.medicalName || (session.ownerName ? session.ownerName + "'s Pharmacy" : (session.name || "Medical Center")));
    const defaultOwner = session.ownerName || (isPrimarySomaiya ? "Priyanshu Shah" : session.name) || "Store Manager";

    const storeKey = "store_" + (session.id || emailLower.replace(/[^a-z0-9]/g, "_") || "medical");
    const savedActiveStoreKey = localStorage.getItem(`mediverse_active_store_${emailLower}`);

    const defaultMeds = [
      { id: "MED-1", name: "Paracetamol 500mg", qty: 250, price: 30, originalPrice: 30, mfgDate: "2024-01-15", expDate: "2027-12-30", category: "Analgesic" },
      { id: "MED-2", name: "Amoxicillin 250mg", qty: 120, price: 85, originalPrice: 85, mfgDate: "2024-02-10", expDate: "2026-11-20", category: "Antibiotic" },
      { id: "MED-3", name: "Cetirizine 10mg", qty: 45, price: 25, originalPrice: 25, mfgDate: "2024-03-05", expDate: "2027-01-15", category: "Antihistamine" },
      { id: "MED-4", name: "Dolo 650", qty: 320, price: 40, originalPrice: 40, mfgDate: "2024-04-12", expDate: "2027-09-12", category: "Fever & Pain" },
      { id: "MED-5", name: "Azithromycin 500mg", qty: 35, price: 140, originalPrice: 140, mfgDate: "2024-05-18", expDate: "2026-10-30", category: "Antibiotic" },
      { id: "MED-6", name: "Pantoprazole 40mg", qty: 180, price: 75, originalPrice: 75, mfgDate: "2024-06-22", expDate: "2027-04-25", category: "Antacid" }
    ];

    setStoresData(prev => {
      if (prev[storeKey]) {
        const existing = { ...prev[storeKey] };
        if (isPrimarySomaiya && existing.name === "Priyanshu Pharmacy & Medical Store") {
          existing.name = resolvedMedicalName;
        }
        if (!existing.sales || existing.sales.length === 0) {
          existing.sales = [
            { id: "SALE-1", date: new Date().toISOString(), total: 450, customerName: "Ananya Sharma", items: [{ name: "Paracetamol 500mg", qty: 1 }, { name: "Cetirizine 10mg", qty: 1 }] }
          ];
        } else {
          existing.sales = existing.sales.map(s => ({
            ...s,
            customerName: s.customerName || s.customer || "Walk-in Customer",
            items: s.items || [{ name: "Paracetamol 500mg", qty: 1 }]
          }));
        }
        if (!existing.purchases) existing.purchases = [];
        if (!existing.expenses) existing.expenses = [];
        if (!existing.employees || existing.employees.length === 0) {
          existing.employees = [
            { id: "EMP-1", name: defaultOwner, position: "Chief Pharmacist", phone: session.phone || "+91 98000 00002", joiningDate: "2025-01-15", salary: 45000, paidSalary: 0, payments: [], status: "Active" }
          ];
        } else {
          existing.employees = existing.employees.map(emp => ({
            ...emp,
            position: emp.position || emp.role || "Pharmacist",
            joiningDate: emp.joiningDate || "2025-01-15",
            salary: Number(emp.salary) > 0 ? Number(emp.salary) : 45000,
            paidSalary: emp.paidSalary || 0,
            payments: emp.payments || []
          }));
        }
        if (!existing.customers) existing.customers = [];
        if (!existing.communications) existing.communications = [];
        if (!existing.inventory || existing.inventory.length === 0) existing.inventory = defaultMeds;
        if (!existing.manager || existing.manager === "Rahil Shah" || existing.manager === "Store Manager") {
          existing.manager = defaultOwner;
        }
        if (!existing.bankDetails) {
          existing.bankDetails = {
            accountHolderName: defaultOwner,
            accountNumber: "50100492817293",
            bankName: "HDFC Bank",
            ifscCode: "HDFC0001234",
            branchName: "Bandra West, Mumbai",
            accountType: "Current",
            upiId: "priyanshu@okhdfcbank",
            razorpayKeyId: "rzp_live_mediverse_942"
          };
        }
        const nextMap = { ...prev, [storeKey]: existing };
        const chosenId = (savedActiveStoreKey && nextMap[savedActiveStoreKey]) ? savedActiveStoreKey : storeKey;
        setSelectedStoreId(chosenId);
        return nextMap;
      }

      const newStore = {
        id: storeKey,
        ownerEmail: emailLower,
        name: resolvedMedicalName,
        address: session.address || "Hill Road, Bandra West, Mumbai",
        manager: defaultOwner,
        phone: session.phone || "+91 98000 00002",
        licenseNo: "MH-TZ4-284920",
        gstNo: "27AABCU9603R1ZX",
        bankDetails: {
          accountHolderName: defaultOwner,
          accountNumber: "50100492817293",
          bankName: "HDFC Bank",
          ifscCode: "HDFC0001234",
          branchName: "Bandra West, Mumbai",
          accountType: "Current",
          upiId: "priyanshu@okhdfcbank",
          razorpayKeyId: "rzp_live_mediverse_942"
        },
        inventory: defaultMeds,
        orders: [],
        transactions: [
          { id: "TXN-M101", date: new Date(Date.now() - 86400000).toISOString(), amount: 450, patient: "Ananya Sharma", items: "Paracetamol 500mg, Cetirizine 10mg", status: "Success" }
        ],
        sales: [
          { id: "SALE-1", date: new Date().toISOString(), total: 450, customerName: "Ananya Sharma", items: [{ name: "Paracetamol 500mg", qty: 1 }, { name: "Cetirizine 10mg", qty: 1 }] }
        ],
        purchases: [],
        expenses: [],
        employees: [
          { id: "EMP-1", name: defaultOwner, position: "Chief Pharmacist", phone: session.phone || "+91 98000 00002", joiningDate: "2025-01-15", salary: 45000, paidSalary: 0, payments: [], status: "Active" }
        ],
        customers: [
          { id: "CUST-1", name: "Ananya Sharma", phone: "+91 98000 00001", visits: 3 }
        ],
        communications: []
      };
      const updated = { ...prev, [storeKey]: newStore };
      const chosenId = (savedActiveStoreKey && updated[savedActiveStoreKey]) ? savedActiveStoreKey : storeKey;
      setSelectedStoreId(chosenId);
      return updated;
    });
  }, []);

  useEffect(() => {
    const session = getRawMedicalSession();
    const emailLower = (session?.email || "").trim().toLowerCase();
    if (emailLower && selectedStoreId) {
      try {
        localStorage.setItem(`mediverse_active_store_${emailLower}`, selectedStoreId);
      } catch (e) {}
    }
  }, [selectedStoreId]);

  // Add New Store modal state
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreAddress, setNewStoreAddress] = useState("");
  const [newStoreManager, setNewStoreManager] = useState("");
  const [newStorePhone, setNewStorePhone] = useState("");

  // State bindings for adding inventory
  const [medName, setMedName] = useState("");
  const [medPrice, setMedPrice] = useState("");
  const [medQty, setMedQty] = useState("");
  const [medMfgDate, setMedMfgDate] = useState("");
  const [medExpDate, setMedExpDate] = useState("");
  const [inventorySearch, setInventorySearch] = useState("");

  // Account & Bank Details Modal state (Priyanshu Shah / Razorpay settlement)
  const [showAccountBankModal, setShowAccountBankModal] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    ownerName: "Priyanshu Shah",
    storeName: "Priyanshu Pharmacy & Medical Store",
    email: "priyanshu.shah@somaiya.edu",
    phone: "+91 98000 00002",
    address: "Hill Road, Bandra West, Mumbai",
    licenseNo: "MH-TZ4-284920",
    gstNo: "27AABCU9603R1ZX",
    accountHolderName: "Priyanshu Shah",
    accountNumber: "50100492817293",
    confirmAccountNumber: "50100492817293",
    bankName: "HDFC Bank",
    ifscCode: "HDFC0001234",
    branchName: "Bandra West, Mumbai",
    accountType: "Current",
    upiId: "priyanshu@okhdfcbank",
    razorpayKeyId: "rzp_live_mediverse_942"
  });

  // Settings edit bindings
  const [editStoreName, setEditStoreName] = useState("");
  const [editStoreAddress, setEditStoreAddress] = useState("");
  const [editStorePhone, setEditStorePhone] = useState("");
  const [editStoreManager, setEditStoreManager] = useState("");

  const currentStore = useMemo(() => {
    return storesData[selectedStoreId];
  }, [storesData, selectedStoreId]);

  // Sync state values on location change and load scoped bank details
  useEffect(() => {
    let session = null;
    try { session = JSON.parse(localStorage.getItem("mediverse_session")); } catch {}
    const emailKey = session?.email || "priyanshu.shah@somaiya.edu";
    let savedBank = null;
    try { savedBank = JSON.parse(localStorage.getItem("mediverse_bank_details_" + emailKey)); } catch {}

    if (currentStore) {
      setEditStoreName(currentStore.name || "");
      setEditStoreAddress(currentStore.address || "");
      setEditStorePhone(currentStore.phone || "");
      setEditStoreManager(currentStore.manager || "");

      const owner = currentStore.manager || session?.ownerName || session?.name || "Priyanshu Shah";
      if (savedBank) {
        setBankDetails(savedBank);
      } else {
        setBankDetails({
          ownerName: owner,
          storeName: currentStore.name || "Priyanshu Pharmacy & Medical Store",
          email: session?.email || "priyanshu.shah@somaiya.edu",
          phone: currentStore.phone || "+91 98000 00002",
          address: currentStore.address || "Hill Road, Bandra West, Mumbai",
          licenseNo: currentStore.licenseNo || "MH-TZ4-284920",
          gstNo: currentStore.gstNo || "27AABCU9603R1ZX",
          accountHolderName: currentStore.bankDetails?.accountHolderName || owner,
          accountNumber: currentStore.bankDetails?.accountNumber || "50100492817293",
          confirmAccountNumber: currentStore.bankDetails?.accountNumber || "50100492817293",
          bankName: currentStore.bankDetails?.bankName || "HDFC Bank",
          ifscCode: currentStore.bankDetails?.ifscCode || "HDFC0001234",
          branchName: currentStore.bankDetails?.branchName || "Bandra West, Mumbai",
          accountType: currentStore.bankDetails?.accountType || "Current",
          upiId: currentStore.bankDetails?.upiId || "priyanshu@okhdfcbank",
          razorpayKeyId: currentStore.bankDetails?.razorpayKeyId || "rzp_live_mediverse_942"
        });
      }
    }
  }, [selectedStoreId, currentStore]);

  const handleSaveBankDetails = (e) => {
    e.preventDefault();
    if (bankDetails.accountNumber && bankDetails.confirmAccountNumber && bankDetails.accountNumber !== bankDetails.confirmAccountNumber) {
      showToast("Bank account numbers do not match!", "error");
      return;
    }

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      if (!store) return prev;
      const updatedStore = {
        ...store,
        name: bankDetails.storeName || store.name,
        manager: bankDetails.ownerName || store.manager,
        phone: bankDetails.phone || store.phone,
        address: bankDetails.address || store.address,
        licenseNo: bankDetails.licenseNo || store.licenseNo,
        gstNo: bankDetails.gstNo || store.gstNo,
        bankDetails: {
          accountHolderName: bankDetails.accountHolderName,
          bankName: bankDetails.bankName,
          accountNumber: bankDetails.accountNumber,
          ifscCode: bankDetails.ifscCode,
          branchName: bankDetails.branchName,
          accountType: bankDetails.accountType,
          upiId: bankDetails.upiId,
          razorpayKeyId: bankDetails.razorpayKeyId
        }
      };

      const updatedAll = {
        ...prev,
        [selectedStoreId]: updatedStore
      };

      try {
        localStorage.setItem("mediverse_pharmacies_inventories", JSON.stringify(updatedAll));
        let session = JSON.parse(localStorage.getItem("mediverse_session")) || {};
        session.name = bankDetails.ownerName;
        session.ownerName = bankDetails.ownerName;
        session.medicalName = bankDetails.storeName;
        session.phone = bankDetails.phone;
        session.address = bankDetails.address;
        localStorage.setItem("mediverse_session", JSON.stringify(session));
        localStorage.setItem("mediverse_bank_details_" + (session.email || "priyanshu.shah@somaiya.edu"), JSON.stringify(bankDetails));
      } catch (err) {}

      return updatedAll;
    });

    setShowAccountBankModal(false);
    showToast("Bank and Store details saved successfully!");
  };

  // Transaction filter/sort bindings
  const [txSearchAmount, setTxSearchAmount] = useState("");
  const [txDateFilter, setTxDateFilter] = useState("all");
  const [txStartDate, setTxStartDate] = useState("");
  const [txEndDate, setTxEndDate] = useState("");
  const [txSortBy, setTxSortBy] = useState("newest");

  // Add New Store handler
  const handleAddNewStore = (e) => {
    e.preventDefault();
    const name = newStoreName.trim();
    const address = newStoreAddress.trim();
    const manager = newStoreManager.trim();
    const phone = newStorePhone.trim();
    if (!name || !address || !manager || !phone) return;

    const newId = "store_" + Date.now();
    const newStore = {
      id: newId,
      name,
      address,
      manager,
      phone,
      inventory: [],
      orders: [],
      transactions: [],
      sales: [],
      purchases: [],
      expenses: [],
      employees: [],
      customers: [],
      communications: []
    };

    setStoresData(prev => {
      const updated = { ...prev, [newId]: newStore };
      localStorage.setItem("mediverse_pharmacies_inventories", JSON.stringify(updated));
      return updated;
    });

    setSelectedStoreId(newId);
    setShowAddStoreModal(false);
    setNewStoreName("");
    setNewStoreAddress("");
    setNewStoreManager("");
    setNewStorePhone("");
    setActiveTab("dashboard");
  };

  // Long press for discount
  const [discountModalMed, setDiscountModalMed] = useState(null);
  const [discountPercentInput, setDiscountPercentInput] = useState("");
  const [holdingMedName, setHoldingMedName] = useState("");
  const [holdingPercent, setHoldingPercent] = useState(0);

  const handleRowStartHold = (item) => {
    window._isLongPressActive = false;
    setHoldingMedName(item.name);
    setHoldingPercent(0);
    
    let start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / 2000) * 100);
      setHoldingPercent(pct);
      if (elapsed >= 2000) {
        clearInterval(interval);
        window._isLongPressActive = true;
        // Trigger modal
        setDiscountModalMed(item);
        setDiscountPercentInput(item.discount ? String(item.discount) : "");
        setHoldingMedName("");
        setHoldingPercent(0);
      }
    }, 50);
    
    window._holdInterval = interval;
  };

  const handleRowEndHold = () => {
    if (window._holdInterval) {
      clearInterval(window._holdInterval);
      window._holdInterval = null;
    }
    setHoldingMedName("");
    setHoldingPercent(0);
  };

  const getItemKey = (item) => item?.id || (item?.name + '_' + (item?.expDate || 'noexp'));

  const handleRowClick = (item) => {
    if (window._isLongPressActive) {
      window._isLongPressActive = false;
      return;
    }
    handleToggleSelectMed(item);
  };

  const handleSaveDiscount = (e) => {
    e.preventDefault();
    if (!discountModalMed) return;

    const discountVal = parseFloat(discountPercentInput);
    if (isNaN(discountVal) || discountVal < 0 || discountVal > 100) {
      showToast("Please enter a valid discount percentage between 0 and 100.", "error");
      return;
    }

    const targetKey = getItemKey(discountModalMed);

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      if (!store) return prev;
      const updatedInv = (store.inventory || []).map(item => {
        if (getItemKey(item) === targetKey) {
          const basePrice = item.originalPrice || item.price;
          const discountedPrice = discountVal > 0 
            ? Math.round(basePrice * (1 - discountVal / 100))
            : basePrice;
          return {
            ...item,
            originalPrice: basePrice,
            discount: discountVal,
            price: discountedPrice
          };
        }
        return item;
      });

      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInv
        }
      };
    });

    setDiscountModalMed(null);
    setDiscountPercentInput("");
    showToast(`Discount of ${discountVal}% applied to ${discountModalMed.name}!`);
  };

  // In-App Chat-style selection and edit states
  const [selectedMeds, setSelectedMeds] = useState([]);
  const [editPriceModalMed, setEditPriceModalMed] = useState(null);
  const [editPriceInput, setEditPriceInput] = useState("");
  const [editQtyInput, setEditQtyInput] = useState("");
  const [showBulkDiscountModal, setShowBulkDiscountModal] = useState(false);
  const [bulkDiscountInput, setBulkDiscountInput] = useState("");

  const handleToggleSelectMed = (item) => {
    const key = typeof item === 'string' ? item : getItemKey(item);
    setSelectedMeds(prev => {
      if (prev.includes(key)) {
        return prev.filter(k => k !== key);
      } else {
        return [...prev, key];
      }
    });
  };

  const handleBulkDeleteMeds = () => {
    if (selectedMeds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete the ${selectedMeds.length} selected item(s)?`)) return;

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      if (!store) return prev;
      const updatedInv = (store.inventory || []).filter(item => !selectedMeds.includes(getItemKey(item)));
      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInv
        }
      };
    });
    setSelectedMeds([]);
    showToast("Selected medicines deleted successfully!");
  };

  const handleApplyBulkDiscount = (e) => {
    e.preventDefault();
    const discountVal = parseFloat(bulkDiscountInput);
    if (isNaN(discountVal) || discountVal < 0 || discountVal > 100) {
      showToast("Please enter a valid discount percentage.", "error");
      return;
    }

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      if (!store) return prev;
      const updatedInv = (store.inventory || []).map(item => {
        if (selectedMeds.includes(getItemKey(item))) {
          const basePrice = item.originalPrice || item.price;
          const discountedPrice = discountVal > 0 
            ? Math.round(basePrice * (1 - discountVal / 100))
            : basePrice;
          return {
            ...item,
            originalPrice: basePrice,
            discount: discountVal,
            price: discountedPrice
          };
        }
        return item;
      });
      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInv
        }
      };
    });
    setShowBulkDiscountModal(false);
    setBulkDiscountInput("");
    setSelectedMeds([]);
    showToast(`Applied ${discountVal}% discount to selected medicines successfully!`);
  };

  const handleSavePriceEdit = (e) => {
    e.preventDefault();
    if (!editPriceModalMed) return;

    const priceVal = parseFloat(editPriceInput);
    const qtyVal = parseInt(editQtyInput, 10);
    if (isNaN(priceVal) || priceVal < 0 || isNaN(qtyVal) || qtyVal < 0) {
      showToast("Please enter valid positive numbers for price and quantity.", "error");
      return;
    }

    const targetKey = getItemKey(editPriceModalMed);

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      if (!store) return prev;
      const updatedInv = (store.inventory || []).map(item => {
        if (getItemKey(item) === targetKey) {
          const discountPct = item.discount || 0;
          const discountedPrice = discountPct > 0 
            ? Math.round(priceVal * (1 - discountPct / 100))
            : priceVal;
          return {
            ...item,
            originalPrice: priceVal,
            price: discountedPrice,
            qty: qtyVal
          };
        }
        return item;
      });
      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInv
        }
      };
    });

    setEditPriceModalMed(null);
    setEditPriceInput("");
    setEditQtyInput("");
    showToast("Medicine price and stock count updated successfully!");
  };

  const filteredTransactions = useMemo(() => {
    if (!currentStore) return [];
    
    const txMap = new Map();

    // 1. Online Orders (from Patient Portal)
    (currentStore.orders || []).forEach(o => {
      txMap.set(o.id, {
        id: o.id,
        date: o.date,
        patient: o.patient || "Online Customer",
        type: "Online/UPI",
        amount: o.total,
        status: o.status === "Delivered" ? "Settled" : "Pending",
        items: o.items || o.cart || [],
        discount: o.discount || 0
      });
    });

    // 2. POS Bills (from Pharmacy Billing)
    (currentStore.sales || []).forEach(s => {
      txMap.set(s.id, {
        id: s.id,
        date: s.date,
        patient: s.customerName || "Walk-in Customer",
        type: "Cash/POS",
        amount: s.total,
        status: "Settled",
        items: s.items || [],
        discount: s.discount || 0
      });
    });

    // 3. Direct Transactions
    (currentStore.transactions || []).forEach(t => {
      if (!txMap.has(t.id)) {
        txMap.set(t.id, t);
      }
    });

    let list = Array.from(txMap.values());

    // 1. Find by amount
    if (txSearchAmount.trim()) {
      const amtQuery = parseFloat(txSearchAmount);
      if (!isNaN(amtQuery)) {
        list = list.filter(t => t.amount === amtQuery || String(t.amount).includes(txSearchAmount.trim()));
      }
    }

    // 2. Filter by date/time
    const today = new Date();
    today.setHours(0,0,0,0);

    list = list.filter(t => {
      const tDate = new Date(t.date);
      if (txDateFilter === "today") {
        const d = new Date(tDate);
        d.setHours(0,0,0,0);
        return d.getTime() === today.getTime();
      } else if (txDateFilter === "week") {
        const diffTime = Math.abs(today - tDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      } else if (txDateFilter === "month") {
        const diffTime = Math.abs(today - tDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 30;
      } else if (txDateFilter === "custom") {
        if (txStartDate && txEndDate) {
          return t.date >= txStartDate && t.date <= txEndDate;
        }
        if (txStartDate) return t.date >= txStartDate;
        if (txEndDate) return t.date <= txEndDate;
      }
      return true;
    });

    // 3. Sort
    list.sort((a, b) => {
      if (txSortBy === "newest") {
        return new Date(b.date) - new Date(a.date);
      } else if (txSortBy === "oldest") {
        return new Date(a.date) - new Date(b.date);
      } else if (txSortBy === "amount_desc") {
        return b.amount - a.amount;
      } else if (txSortBy === "amount_asc") {
        return a.amount - b.amount;
      }
      return 0;
    });

    return list;
  }, [currentStore, txSearchAmount, txDateFilter, txStartDate, txEndDate, txSortBy]);

  const handleUpdateStoreDetails = (e) => {
    e.preventDefault();
    if (!editStoreName.trim() || !editStoreAddress.trim() || !editStorePhone.trim() || !editStoreManager.trim()) {
      showToast("Please fill in all store configuration fields.", "error");
      return;
    }

    setStoresData(prev => ({
      ...prev,
      [selectedStoreId]: {
        ...prev[selectedStoreId],
        name: editStoreName.trim(),
        address: editStoreAddress.trim(),
        phone: editStorePhone.trim(),
        manager: editStoreManager.trim()
      }
    }));
    showToast("Store configurations updated successfully!");
  };

  const handleDownloadSingleReceipt = (tx) => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt_\${tx.id}</title>
          <style>
            body { font-family: 'Inter', sans-serif; color: #334155; padding: 40px; margin: 0; background: #fff; }
            .receipt-card { border: 1px dashed #cbd5e1; border-radius: 12px; padding: 30px; max-width: 500px; margin: 0 auto; }
            .header { text-align: center; border-bottom: 1px dashed #e2e8f0; padding-bottom: 15px; margin-bottom: 15px; }
            .brand { font-size: 20px; font-weight: 800; color: #1e293b; letter-spacing: -0.5px; }
            .brand span { color: #9A6B42; }
            .sub-title { font-size: 11px; color: #575B56; margin-top: 4px; text-transform: uppercase; font-weight: bold; }
            .tx-details { space-y: 8px; }
            .detail-row { display: flex; justify-content: space-between; font-size: 14px; margin: 4px 0; }
            .label { color: #575B56; font-weight: 500; }
            .value { color: #181C1A; font-weight: 700; }
            .total-row { border-top: 1px dashed #DFD9CE; border-bottom: 1px dashed #DFD9CE; padding: 10px 0; margin-top: 15px; margin-bottom: 5px;}
            .total-label { font-size: 14px; font-weight: bold; color: #181C1A; }
            .total-val { font-size: 18px; font-weight: 800; color: #2F5D50; }
            .footer-msg { text-align: center; font-size: 10px; color: #94a3b8; margin-top: 20px; line-height: 1.4; }
          </style>
        </head>
        <body>
          <div class="receipt-card">
            <div class="header">
              <div class="brand">MediVerse <span>Store</span></div>
              <div class="sub-title">Prescription Invoice & Receipt</div>
              <p style="font-size: 10px; color: #94a3b8; margin: 5px 0 0 0;">${currentStore?.name || ''}</p>
            </div>
            <div class="tx-details">
              <div style="margin: 4px 0; font-size: 14px; color: #475569;">
                <div>Date: <span style="font-weight: 700; color: #1e293b; margin-left: 4px;">${new Date(tx.date).toLocaleDateString('en-GB')}</span></div>
                <div style="margin-top: 4px;">Name: <span style="font-weight: 700; color: #1e293b; margin-left: 4px;">${tx.patient}</span></div>
              </div>
              
              <div style="margin: 10px 0 5px 0; border-top: 1px solid #f1f5f9; padding-top: 10px;">
                  <p style="font-size: 11px; font-weight: bold; color: #94a3b8; margin-bottom: 6px; text-transform: uppercase;">Medicines Dispensed</p>
                  ${typeof tx.items === 'string' ? `
                    <div style="margin: 6px 0; font-size: 12px; color: #475569;">
                      <div style="margin-bottom: 2px;">Medicines: <span style="font-weight: 500; color: #1e293b;">${tx.items}</span></div>
                      <div>Discount: <span style="font-weight: 500; color: #1e293b;">${tx.discount > 0 ? tx.discount : 0}%</span></div>
                    </div>
                  ` : (tx.items && tx.items.length > 0 ? tx.items.map(item => `
                    <div style="margin: 6px 0; font-size: 12px; color: #475569;">
                      <div style="margin-bottom: 2px;">Medicine Name: <span style="font-weight: 500; color: #1e293b;">${item.name} <small>x${item.cartQty || item.qty || 1}</small></span></div>
                      <div>Discount: <span style="font-weight: 500; color: #1e293b;">${tx.discount > 0 ? tx.discount : 0}%</span></div>
                    </div>
                  `).join('') : '<div style="margin: 6px 0; font-size: 12px; color: #475569;">Medicines: N/A</div>')}
                </div>

              <div style="margin: 6px 0; font-size: 12px; color: #475569;">
                <div>Payment: <span style="font-weight: 500; color: #1e293b;">${tx.type === 'Cash/POS' ? 'Cash' : tx.type}</span></div>
              </div>
              <div class="detail-row total-row">
                <span class="total-label">Total Amount:</span>
                <span class="total-val" style="font-size: 16px; font-weight: 600; color: #000;">₹${tx.amount}</span>
              </div>
            </div>
            <div class="footer-msg">
              Thank you for trusting MediVerse Pharmacy Services.<br/>
              For billing inquiries, contact store manager at: <strong>${currentStore?.phone || ''}</strong>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownloadReport = () => {
    const printWindow = window.open("", "_blank");
    const title = `Accounting_Settlement_Report_${txStartDate || "start"}_to_${txEndDate || "end"}`;
    const totalRevenue = filteredTransactions.reduce((acc, t) => acc + t.amount, 0);

    const rowsHtml = filteredTransactions.map(tx => `
      <tr>
        <td><strong>${tx.id}</strong></td>
        <td>${tx.date}</td>
        <td>${tx.patient}</td>
        <td>${tx.type}</td>
        <td><strong>₹${tx.amount}</strong></td>
        <td style="color: #16a34a; font-weight: bold;">${tx.status}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: 'Inter', sans-serif; color: #334155; padding: 45px; margin: 0; background: #fff; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .brand { font-size: 22px; font-weight: 800; color: #1e293b; }
            .brand span { color: #9A6B42; }
            .title { font-size: 16px; font-weight: bold; color: #475569; margin-top: 5px; }
            .meta { font-size: 11px; color: #94a3b8; line-height: 1.6; }
            table { width: 100%; border-collapse: collapse; margin-top: 25px; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; text-transform: uppercase; color: #64748b; padding: 12px 10px; text-align: left; border-bottom: 1.5px solid #e2e8f0; }
            td { font-size: 11px; padding: 12px 10px; border-bottom: 1px solid #f1f5f9; color: #475569; }
            .summary-box { display: flex; justify-content: flex-end; margin-top: 30px; gap: 40px; border-top: 2px solid #f1f5f9; padding-top: 20px; }
            .summary-item { text-align: right; }
            .sum-label { font-size: 11px; color: #64748b; font-weight: bold; text-transform: uppercase; }
            .sum-value { font-size: 22px; font-weight: 800; color: #1e293b; margin-top: 4px; }
            .footer { margin-top: 60px; border-top: 1px solid #f1f5f9; padding-top: 15px; text-align: center; font-size: 10px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">MediVerse <span>Store</span></div>
              <div class="title">Transactions Settlement Report</div>
              <div class="meta">Custom Range: ${txStartDate || "Beginning"} to ${txEndDate || "End"}</div>
            </div>
            <div class="meta" style="text-align: right;">
              <strong>Store Location Details:</strong><br/>
              ${currentStore?.name}<br/>
              ${currentStore?.address}
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Tx ID</th>
                <th>Settlement Date</th>
                <th>Patient Name</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          <div class="summary-box">
            <div class="summary-item">
              <div class="sum-label">Settled Records</div>
              <div class="sum-value" style="font-size: 18px;">${filteredTransactions.length}</div>
            </div>
            <div class="summary-item">
              <div class="sum-label">Aggregate Revenue</div>
              <div class="sum-value" style="color: #2F5D50;">₹${totalRevenue}</div>
            </div>
          </div>
          <div class="footer">
            Generated automatically via MediVerse Health Portal. Confidential accounting records.
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Sync back to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem("mediverse_pharmacies_inventories", JSON.stringify(storesData));
  }, [storesData]);

  const handleAddMedicine = (e) => {
    e.preventDefault();
    if (!medName.trim() || !medPrice || !medQty) {
      showToast("Please provide medicine name, price, and stock quantity.", "error");
      return;
    }

    const priceNum = parseFloat(medPrice);
    const qtyNum = parseInt(medQty, 10);
    if (isNaN(priceNum) || isNaN(qtyNum) || priceNum <= 0 || qtyNum <= 0) {
      showToast("Please enter valid price and quantity values.", "error");
      return;
    }

    const trimmedName = medName.trim();
    const cleanMfg = medMfgDate ? medMfgDate.trim() : "";
    const cleanExp = medExpDate ? medExpDate.trim() : "";

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      if (!store) return prev;

      // CRITICAL INVENTORY REQUIREMENT:
      // If medicine name is the same (e.g. "Dolo 650") but expiry dates are DIFFERENT
      // (e.g. 12/9/2027 vs 15/10/2027), DO NOT MERGE! They must show as distinct batches!
      const existIdx = (store.inventory || []).findIndex(item => 
        item.name.toLowerCase() === trimmedName.toLowerCase() && 
        (cleanExp ? item.expDate === cleanExp : !item.expDate)
      );
      
      let updatedInv = [...(store.inventory || [])];
      if (existIdx >= 0) {
        // Same drug AND same expiry date -> merge quantity into existing batch
        updatedInv[existIdx] = {
          ...updatedInv[existIdx],
          price: priceNum,
          qty: updatedInv[existIdx].qty + qtyNum,
          mfgDate: cleanMfg || updatedInv[existIdx].mfgDate || "",
          expDate: cleanExp || updatedInv[existIdx].expDate || ""
        };
      } else {
        // Different expiry date or new medicine -> Create separate batch entry!
        updatedInv.unshift({
          id: "MED-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
          name: trimmedName,
          price: priceNum,
          originalPrice: priceNum,
          qty: qtyNum,
          mfgDate: cleanMfg,
          expDate: cleanExp,
          discount: 0
        });
      }

      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInv
        }
      };
    });

    setMedName("");
    setMedPrice("");
    setMedQty("");
    setMedMfgDate("");
    setMedExpDate("");
    showToast(`Stocked ${trimmedName} (Qty: ${qtyNum}) ${cleanExp ? `· Exp: ${cleanExp}` : ''}`);
  };

  const handleDeleteMedicine = (itemToDelete) => {
    const displayName = typeof itemToDelete === 'string' ? itemToDelete : itemToDelete.name;
    const targetKey = typeof itemToDelete === 'string' ? itemToDelete : getItemKey(itemToDelete);
    const targetExp = typeof itemToDelete === 'object' ? itemToDelete.expDate : null;

    if (!window.confirm(`Are you sure you want to remove ${displayName} ${targetExp ? `(Exp: ${targetExp})` : ''} from stock?`)) return;

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      if (!store) return prev;
      const updatedInv = (store.inventory || []).filter(item => {
        if (typeof itemToDelete === 'object') {
          return getItemKey(item) !== targetKey;
        }
        return item.name !== itemToDelete;
      });
      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInv
        }
      };
    });
    showToast(`Removed ${displayName} from stock.`);
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setStoresData(prev => {
      const store = prev[selectedStoreId];
      const updatedOrders = store.orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          orders: updatedOrders
        }
      };
    });
  };

  const filteredInventory = useMemo(() => {
    if (!currentStore) return [];
    return currentStore.inventory.filter(item => 
      item.name.toLowerCase().includes(inventorySearch.toLowerCase())
    );
  }, [currentStore, inventorySearch]);

  // Aggregate stats
  const totalStockDoses = useMemo(() => {
    if (!currentStore) return 0;
    return currentStore.inventory.reduce((sum, item) => sum + item.qty, 0);
  }, [currentStore]);

  const uniqueMedsCount = useMemo(() => {
    if (!currentStore) return 0;
    return currentStore.inventory.length;
  }, [currentStore]);

  const pendingOrdersCount = useMemo(() => {
    if (!currentStore) return 0;
    return currentStore.orders.filter(o => o.status !== "Delivered").length;
  }, [currentStore]);

  const totalSales = useMemo(() => {
    if (!currentStore || (!currentStore.orders && !currentStore.sales)) return 0;
    const onlineSales = (currentStore.orders || []).reduce((sum, o) => sum + o.total, 0);
    const posSales = (currentStore.sales || []).reduce((sum, s) => sum + s.total, 0);
    return onlineSales + posSales;
  }, [currentStore]);

  const grossProfit = useMemo(() => {
    if (!currentStore) return 0;
    const purchasesCost = (currentStore.purchases || []).reduce((sum, p) => sum + p.total, 0);
    return totalSales - purchasesCost;
  }, [currentStore, totalSales]);

  const totalCustomers = useMemo(() => {
    if (!currentStore || !currentStore.customers) return 0;
    return currentStore.customers.length;
  }, [currentStore]);

  const lowStockCount = useMemo(() => {
    if (!currentStore) return 0;
    return currentStore.inventory.filter(item => item.qty < 100).length;
  }, [currentStore]);

  // Analytics Chart Data
  const monthlyRevenueData = [
    { month: "Jan", revenue: 12000 },
    { month: "Feb", revenue: 15400 },
    { month: "Mar", revenue: 19800 },
    { month: "Apr", revenue: 17200 },
    { month: "May", revenue: 24500 },
    { month: "Jun", revenue: 28900 },
    { month: "Jul", revenue: 31200 },
    { month: "Aug", revenue: totalSales }
  ];

  if (!isMedicalAuthed) {
    return null;
  }

  if (!currentStore) {
    return (
      <div className="mv-root min-h-screen bg-[#F6F3EC] flex items-center justify-center">
        <style>{FONTS}</style>
        <div className="flex flex-col items-center animate-pulse">
          <Activity size={32} className="text-[#2F5D50] mb-4 animate-spin" />
          <p className="text-[#575B56] font-medium text-sm">Initializing Pharmacy Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mv-root min-h-screen bg-[#F6F3EC] text-[#181C1A] mv-bg-canvas flex flex-col lg:flex-row relative overflow-x-clip">
      <style>{FONTS}</style>
      
      {/* Mobile Drawer Overlay Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-[#181C1A]/40 backdrop-blur-xs z-[45] lg:hidden animate-fade-in" 
          onClick={() => setMobileMenuOpen(false)} 
        />
      )}
      
      {/* Sidebar Panel */}
      <aside className={`fixed lg:sticky top-0 left-0 inset-y-0 h-screen min-h-screen h-[100dvh] bg-[#FCFBF8] border-r border-[#DFD9CE] mv-sidebar-matching text-[#181C1A] flex flex-col z-50 shrink-0 transition-transform duration-300 w-72 overflow-hidden
        ${mobileMenuOpen ? "translate-x-0 visible pointer-events-auto" : "-translate-x-full invisible pointer-events-none lg:translate-x-0 lg:visible lg:pointer-events-auto"}`}>
        
        {/* Brand Header */}
        <div className="h-18 flex items-center justify-between px-5 border-b border-[#DFD9CE] shrink-0 bg-[#FCFBF8]">
          <div 
            onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }}
            className="flex items-center gap-3 cursor-pointer hover:opacity-90 active:scale-95 transition-all select-none"
          >
            <div className="h-10 w-10 rounded-xl bg-[#181C1A] flex items-center justify-center text-[#FCFBF8] shrink-0">
              <Activity size={19} />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1 leading-none">
                <span className="mv-serif font-bold text-[#181C1A] text-xl tracking-tight">
                  MediVerse
                </span>
                <span className="mv-serif font-semibold italic text-[#9A6B42] text-xl">
                  Ai
                </span>
              </div>
              <span className="text-[9px] uppercase tracking-wider font-bold text-[#2F5D50] bg-[#EEF4F1] px-2 py-0.5 rounded-full border border-[#C8DDD4] mt-1 w-fit">
                Pharmacy Network
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Store Location Selector */}
        <div className="p-4 border-b border-[#DFD9CE] bg-[#F6F3EC]">
          <label className="block text-[10px] text-[#575B56] font-bold uppercase tracking-widest mb-1.5 flex items-center justify-between">
            <span>Select Active Store</span>
            <span className="text-[#2F5D50] text-[9px] font-bold">Verified</span>
          </label>
          <select 
            value={selectedStoreId} 
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="w-full text-xs font-bold bg-[#FCFBF8] text-[#181C1A] border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none cursor-pointer focus:border-[#2F5D50] transition-all"
          >
            {Object.values(storesData).map(store => (
              <option key={store.id} value={store.id} className="text-[#181C1A]">{store.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowAddStoreModal(true)}
            className="mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2 bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] hover:border-[#2F5D50] rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <Plus size={13} className="text-[#2F5D50]" /> Add New Branch
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 min-h-0 p-3 space-y-1 overflow-y-auto mv-scroll">
          <button 
            onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "dashboard" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <LayoutDashboard size={17} className={activeTab === "dashboard" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Dashboard Summary
          </button>
          
          <div className="pt-3 pb-1 px-3 text-[10px] font-bold text-[#575B56] uppercase tracking-widest">Store Operations</div>
          
          <button 
            onClick={() => { setActiveTab("billing"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "billing" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <Barcode size={17} className={activeTab === "billing" ? "text-[#2F5D50]" : "text-[#575B56]"} /> POS / Billing
          </button>
          <button 
            onClick={() => { setActiveTab("inventory"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "inventory" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <Boxes size={17} className={activeTab === "inventory" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Manage Inventory
          </button>
          <button 
            onClick={() => { setActiveTab("orders"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "orders" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <ShoppingBag size={17} className={activeTab === "orders" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Patient Orders
            {pendingOrdersCount > 0 && (
              <span className="ml-auto bg-[#9A6B42] text-[#FCFBF8] mv-mono font-bold text-[10px] px-2 py-0.5 rounded-full shrink-0">
                {pendingOrdersCount} New
              </span>
            )}
          </button>

          <div className="pt-3 pb-1 px-3 text-[10px] font-bold text-[#575B56] uppercase tracking-widest">Management & CRM</div>
          
          <button 
            onClick={() => { setActiveTab("customers"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "customers" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <Users size={17} className={activeTab === "customers" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Customers
          </button>
          <button 
            onClick={() => { setActiveTab("mail"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "mail" || activeTab === "in-app-chat" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <MessageCircle size={17} className={activeTab === "mail" || activeTab === "in-app-chat" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Mail Blast & In-App Chat
          </button>
          <button 
            onClick={() => { setActiveTab("staff"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "staff" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <ClipboardList size={17} className={activeTab === "staff" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Employee Staff
          </button>

          <div className="pt-3 pb-1 px-3 text-[10px] font-bold text-[#575B56] uppercase tracking-widest">Analytics & Finance</div>

          <button 
            onClick={() => { setActiveTab("reports"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "reports" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <FileBarChart size={17} className={activeTab === "reports" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Sales / Purchase Reports
          </button>
          <button 
            onClick={() => { setActiveTab("financials"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "financials" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <Banknote size={17} className={activeTab === "financials" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Profit & Loss
          </button>
          <button 
            onClick={() => { setActiveTab("transactions"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "transactions" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <Receipt size={17} className={activeTab === "transactions" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Payment History
          </button>
          <button 
            onClick={() => { setActiveTab("settings"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
              activeTab === "settings" ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold" : "text-[#575B56] hover:bg-[#EDE8DF]/55 hover:text-[#181C1A]"
            }`}
          >
            <Settings size={17} className={activeTab === "settings" ? "text-[#2F5D50]" : "text-[#575B56]"} /> Store Settings
          </button>
        </nav>

        {/* Manager User & Sign Out */}
        <div className="p-4 border-t border-[#DFD9CE] shrink-0 space-y-2 bg-[#FCFBF8] mt-auto">
          <div 
            onClick={() => setShowAccountBankModal(true)}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-[#EDE8DF]/70 cursor-pointer transition-colors"
            title="Click to view & edit Bank and Store Details"
          >
            <div className="h-9 w-9 rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center text-xs font-bold mv-mono uppercase shrink-0">
              {currentStore?.manager ? currentStore.manager.split(" ").slice(-1)[0][0] : "PS"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#181C1A] truncate">{currentStore?.manager || "Priyanshu Shah"}</p>
              <p className="text-[10px] text-[#9A6B42] font-bold truncate">Bank & Razorpay Details →</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("mediverse_session");
              window.location.href = "/auth.html?role=medical";
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#575B56] hover:bg-[#FBF2EE] hover:text-[#A95335] text-xs font-semibold cursor-pointer transition-colors"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Body */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[72px] bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#DFD9CE] flex items-center justify-between px-4 sm:px-8 shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-3.5 min-w-0">
            <button 
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-[#575B56] hover:bg-[#EDE8DF] rounded-xl cursor-pointer transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="h-10 w-10 bg-[#181C1A] rounded-xl flex items-center justify-center text-[#FCFBF8] shrink-0">
              <Building2 size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 truncate">
                <h2 className="mv-serif text-xl font-semibold text-[#181C1A] tracking-tight truncate">{currentStore?.name}</h2>
              </div>
              <p className="text-xs font-medium text-[#575B56] mt-0.5 truncate flex items-center gap-1.5">
                <MapPin size={12} className="text-[#9A6B42] shrink-0" />
                <span className="truncate">{currentStore?.address}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 relative">
            {/* Notifications Button */}
            <button 
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className={`h-10 w-10 flex items-center justify-center rounded-xl border transition-colors cursor-pointer relative ${
                showNotifications ? 'bg-[#EDE8DF] text-[#2F5D50] border-[#2F5D50]' : 'bg-[#F6F3EC] hover:bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]'
              }`}
            >
              <Bell size={18} />
            </button>
            
            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute top-14 right-14 w-80 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl overflow-hidden z-50 mv-fade-up">
                <div className="px-4 py-3 border-b border-[#DFD9CE] bg-[#F6F3EC] flex justify-between items-center">
                  <h3 className="font-bold text-[#181C1A] text-sm">Notifications</h3>
                  <Badge tone="slate">{pendingOrdersCount > 0 ? `${pendingOrdersCount} New` : "0 New"}</Badge>
                </div>
                <div className="p-8 text-center">
                  <Bell size={24} className="text-[#575B56]/50 mx-auto mb-2" />
                  <p className="text-xs font-bold text-[#181C1A]">No new notifications</p>
                  <p className="text-[10px] text-[#575B56] mt-0.5">All customer orders and inventory alerts are settled.</p>
                </div>
                <div className="p-2 bg-[#F6F3EC] border-t border-[#DFD9CE] text-center">
                  <button onClick={() => setShowNotifications(false)} className="text-xs font-bold text-[#2F5D50] hover:text-[#181C1A] p-1 cursor-pointer">Close</button>
                </div>
              </div>
            )}

            {/* Account & Bank Details Button */}
            <button
              type="button"
              onClick={() => setShowAccountBankModal(true)}
              title="Click to view & edit Bank and Store Details"
              className="h-10 px-3 bg-[#EDE8DF] hover:bg-[#E2DBD0] border border-[#DFD9CE] rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
            >
              <div className="h-6 w-6 rounded-lg bg-[#2F5D50] text-[#FCFBF8] flex items-center justify-center text-[10px] font-bold mv-mono uppercase">
                {currentStore?.manager ? currentStore.manager.split(" ").slice(-1)[0][0] : "PS"}
              </div>
              <span className="text-xs font-bold text-[#181C1A] hidden sm:block pr-1">
                {currentStore?.manager || "Priyanshu Shah"}
              </span>
              <CreditCard size={13} className="text-[#9A6B42] hidden sm:block ml-0.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto overflow-y-auto">
          {activeTab === "dashboard" && (
            <div className="space-y-6 mv-fade-up">
              
              {/* Personalized Command Banner */}
              <div className="relative overflow-hidden bg-[#181C1A] text-[#FCFBF8] rounded-2xl p-6 sm:p-8 border border-[#DFD9CE]/20">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h1 className="mv-serif text-3xl sm:text-4xl font-semibold text-[#FCFBF8] tracking-tight">
                      {currentStore?.name}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#DFD9CE] mt-1 font-medium">
                      {currentStore?.manager || "Priyanshu Shah"} · Medical Center Dashboard
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <PrimaryButton 
                      onClick={() => setActiveTab("billing")} 
                      icon={Barcode}
                      className="bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] font-bold border-none"
                    >
                      Quick POS Billing
                    </PrimaryButton>
                    <GhostButton 
                      onClick={() => setActiveTab("orders")}
                      icon={ShoppingBag}
                      className="bg-[#FCFBF8]/10 hover:bg-[#FCFBF8]/20 text-[#FCFBF8] border-[#DFD9CE]/25"
                    >
                      View Orders ({pendingOrdersCount})
                    </GhostButton>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Wallet} label="Total Store Revenue" value={`₹${totalSales.toLocaleString()}`} sub="Settled" tone="amber" />
                <StatCard icon={FileBarChart} label="Gross Profit" value={`₹${grossProfit.toLocaleString()}`} sub="Sales minus purchase cost" tone={grossProfit >= 0 ? "emerald" : "rose"} />
                <StatCard icon={Users} label="Total Customers" value={totalCustomers} sub="Registered" tone="emerald" />
                <StatCard icon={AlertTriangle} label="Low Stock Items" value={lowStockCount} sub="Items < 100 units" tone={lowStockCount > 0 ? "amber" : "emerald"} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Revenue Chart */}
                <SectionCard title="Revenue Trends (INR)" icon={FileBarChart} className="lg:col-span-2">
                  <div className="h-64 pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyRevenueData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2F5D50" stopOpacity={0.28}/>
                            <stop offset="95%" stopColor="#2F5D50" stopOpacity={0.02}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D7" vertical={false} />
                        <XAxis dataKey="month" stroke="#575B56" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis 
                          stroke="#575B56" 
                          fontSize={11} 
                          tickLine={false} 
                          axisLine={false} 
                          width={55}
                          tickFormatter={(val) => val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`}
                        />
                        <Tooltip 
                          formatter={(val) => [`₹${Number(val).toLocaleString()}`, "Revenue"]}
                          contentStyle={{ backgroundColor: "#FCFBF8", borderRadius: 12, border: "1px solid #DFD9CE", fontSize: 12, color: "#181C1A" }} 
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#2F5D50" strokeWidth={2.5} fillOpacity={1} fill="url(#revenueGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </SectionCard>

                {/* Stock Warning Box */}
                <SectionCard title="Stock Status & Reorders" icon={AlertTriangle}>
                  <div className="space-y-3">
                    {currentStore?.inventory.filter(item => item.qty < 100).length === 0 ? (
                      <div className="text-center py-8">
                        <CheckCircle2 size={32} className="text-[#2F5D50] mx-auto mb-2" />
                        <p className="text-xs font-bold text-[#181C1A]">All medicines healthy</p>
                        <p className="text-[11px] text-[#575B56] mt-0.5">Sufficient stock in all categories</p>
                      </div>
                    ) : (
                      currentStore.inventory.filter(item => item.qty < 100).map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 border border-[#E8CFC5] bg-[#FBF2EE]/60 rounded-xl">
                          <div>
                            <p className="text-xs font-bold text-[#181C1A]">{item.name}</p>
                            <p className="mv-mono text-[10px] text-[#A95335] font-bold mt-0.5">{item.qty} units left</p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setActiveTab("inventory")}
                            className="px-2.5 py-1 rounded-lg bg-[#A95335] hover:bg-[#8E432A] text-[#FCFBF8] text-[10px] font-bold cursor-pointer"
                          >
                            Reorder
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </SectionCard>
              </div>
            </div>
          )}

          {activeTab === "inventory" && (
            <div className="space-y-6 mv-fade-up">
              <PageHeader title="Pharmacy Inventory Management" />

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Stocking Card */}
                <SectionCard title="Stock New Medicine" icon={Plus} className="self-start">
                  <form onSubmit={handleAddMedicine} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Medicine Name (RxTerms API)</label>
                      <RxTermsAutocompleteInput 
                        value={medName}
                        onChange={setMedName}
                        placeholder="Type medicine name (e.g. Dolo 650, Benadryl)..."
                        onSelectSuggestion={(val) => setMedName(val)}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#575B56] mb-1">Selling Price (₹)</label>
                        <input 
                          required
                          type="number"
                          min="1"
                          placeholder="Price in INR"
                          className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] bg-[#FCFBF8] mv-mono font-semibold transition-all"
                          value={medPrice}
                          onChange={(e) => setMedPrice(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#575B56] mb-1">Stock Quantity</label>
                        <input 
                          required
                          type="number"
                          min="1"
                          placeholder="e.g. 100 doses"
                          className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] bg-[#FCFBF8] mv-mono font-semibold transition-all"
                          value={medQty}
                          onChange={(e) => setMedQty(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#575B56] mb-1">Mfg Date</label>
                        <input 
                          type="text"
                          placeholder="DD/MM/YYYY"
                          className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] bg-[#FCFBF8] mv-mono font-semibold transition-all"
                          value={medMfgDate}
                          onChange={(e) => setMedMfgDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#575B56] mb-1">
                          Expiry Date <span className="text-[#A95335] font-bold">*</span>
                        </label>
                        <input 
                          required
                          type="text"
                          placeholder="DD/MM/YYYY (e.g. 15/10/2027)"
                          className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] bg-[#FCFBF8] mv-mono font-semibold transition-all"
                          value={medExpDate}
                          onChange={(e) => setMedExpDate(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="pt-1">
                      <PrimaryButton type="submit" className="w-full justify-center py-2.5">
                        Add to Store Inventory
                      </PrimaryButton>
                    </div>
                  </form>
                </SectionCard>

                {/* Catalog Card */}
                <SectionCard title="Active Inventory Catalog" icon={Boxes} className="lg:col-span-2">
                  {/* Multi-Selection Action Bar */}
                  {selectedMeds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 bg-[#EDE8DF] border border-[#DFD9CE] text-[#181C1A] rounded-2xl px-4 py-3 mb-4 mv-fade-up">
                      <div className="flex items-center gap-2 mr-auto">
                        <div className="h-6 w-6 rounded-lg bg-[#2F5D50] flex items-center justify-center text-[#FCFBF8] font-bold shrink-0">
                          <CheckCircle2 size={13} />
                        </div>
                        <span className="text-sm font-bold text-[#181C1A]"><span className="mv-mono">{selectedMeds.length}</span> selected</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => { setBulkDiscountInput(""); setShowBulkDiscountModal(true); }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        <Tag size={12} /> Set Discount
                      </button>
                      <button 
                        type="button"
                        onClick={handleBulkDeleteMeds}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#FBF2EE] hover:bg-[#F5E4DD] text-[#A95335] border border-[#E8CFC5] px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                      <button 
                        type="button"
                        onClick={() => setSelectedMeds([])}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#575B56] hover:text-[#181C1A] px-2 cursor-pointer transition-colors"
                      >
                        <X size={12} /> Clear
                      </button>
                    </div>
                  )}

                  <div className="flex items-center relative bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] px-3 py-2 mb-4 focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8] transition-all">
                    <Search size={15} className="text-[#575B56] mr-2" />
                    <input 
                      placeholder="Search active catalog..."
                      className="w-full text-xs text-[#181C1A] bg-transparent outline-none placeholder:text-[#575B56]/70"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                    />
                  </div>

                  {filteredInventory.length === 0 ? (
                    <p className="text-xs text-[#575B56] text-center py-12">No stocked medicines matched your query.</p>
                  ) : (
                    <>
                      {/* Desktop Table View */}
                      <div className="hidden md:block">
                        <Table 
                          columns={[
                            <input 
                              key="select-all"
                              type="checkbox" 
                              checked={filteredInventory.length > 0 && selectedMeds.length === filteredInventory.length}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedMeds(filteredInventory.map(item => getItemKey(item)));
                                } else {
                                  setSelectedMeds([]);
                                }
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="rounded accent-[#2F5D50] h-3.5 w-3.5 cursor-pointer"
                            />,
                            "Medicine Name", "Mfg Date", "Expiry Date", "Unit Price", "Stock Count", "Stock Status", "Actions"
                          ]}
                          rows={filteredInventory}
                          renderRow={(item, idx) => {
                            const itemKey = getItemKey(item);
                            const isHolding = holdingMedName === item.name;
                            const isSelected = selectedMeds.includes(itemKey);
                            return (
                              <tr 
                                key={idx} 
                                onClick={() => handleRowClick(item)}
                                onMouseDown={() => handleRowStartHold(item)}
                                onMouseUp={() => handleRowEndHold(item)}
                                onMouseLeave={() => {
                                  if (window._holdInterval) {
                                    clearInterval(window._holdInterval);
                                    window._holdInterval = null;
                                  }
                                  setHoldingMedName("");
                                  setHoldingPercent(0);
                                }}
                                onTouchStart={() => handleRowStartHold(item)}
                                onTouchEnd={() => handleRowEndHold(item)}
                                className={`relative border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors select-none cursor-pointer ${
                                  isSelected ? "bg-[#EEF4F1]/60 hover:bg-[#EEF4F1]" : ""
                                } ${isHolding ? "bg-[#F7F1E8] font-bold" : ""}`}
                              >
                                <td className="py-3 px-3 w-10 text-center">
                                  <input 
                                    type="checkbox" 
                                    checked={isSelected}
                                    onChange={() => handleToggleSelectMed(item)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="rounded accent-[#2F5D50] h-3.5 w-3.5 cursor-pointer"
                                  />
                                </td>
                                <td className="py-3 px-3 font-semibold text-[#181C1A] relative">
                                  {/* Hold Progress Bar Overlay */}
                                  {isHolding && (
                                    <div 
                                      className="absolute top-0 left-0 h-full bg-[#9A6B42]/15 transition-all duration-75 pointer-events-none"
                                      style={{ width: `${holdingPercent}%` }}
                                    />
                                  )}
                                  <div>{item.name}</div>
                                  {item.discount > 0 && (
                                    <span className="mv-mono inline-flex text-[9px] font-bold text-[#9A6B42] bg-[#F7F1E8] px-1.5 py-0.5 rounded mt-1 border border-[#E3D2BE]">
                                      {item.discount}% OFF
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-xs text-[#575B56] mv-mono font-medium">
                                  {item.mfgDate || "—"}
                                </td>
                                <td className="py-3 px-3 text-xs font-semibold">
                                  {item.expDate ? (
                                    <span className={`mv-mono inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                                      isMedicineExpired(item.expDate)
                                        ? "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]"
                                        : "bg-[#F7F1E8] text-[#9A6B42] border-[#E3D2BE]"
                                    }`}>
                                      {item.expDate}
                                    </span>
                                  ) : (
                                    <span className="text-[#575B56]">—</span>
                                  )}
                                </td>
                                <td className="py-3 px-3">
                                  {item.discount > 0 ? (
                                    <div>
                                      <span className="mv-mono font-bold text-[#181C1A]">₹{item.price}</span>
                                      <span className="mv-mono text-[10px] text-[#575B56] line-through ml-1.5 font-medium">₹{item.originalPrice}</span>
                                    </div>
                                  ) : (
                                    <span className="mv-mono font-bold text-[#181C1A]">₹{item.price}</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-[#575B56] mv-mono font-medium">{item.qty} units</td>
                                <td className="py-3 px-3">
                                  {isMedicineExpired(item.expDate) ? (
                                    <Badge tone="red">Expired</Badge>
                                  ) : item.qty >= 100 ? (
                                    <Badge tone="emerald">Healthy Stock</Badge>
                                  ) : item.qty > 0 ? (
                                    <Badge tone="amber">Low Stock</Badge>
                                  ) : (
                                    <Badge tone="red">Out of Stock</Badge>
                                  )}
                                </td>
                                <td className="py-3 px-3">
                                  <div className="flex gap-1 items-center">
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditPriceModalMed(item);
                                        setEditPriceInput(String(item.originalPrice || item.price));
                                        setEditQtyInput(String(item.qty));
                                      }}
                                      className="p-1.5 text-[#575B56] hover:text-[#2F5D50] rounded-lg hover:bg-[#EEF4F1] transition-colors cursor-pointer"
                                      title="Edit Price & Stock"
                                    >
                                      <Edit2 size={13} />
                                    </button>
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation(); // prevent triggering row hold
                                        handleDeleteMedicine(item);
                                      }}
                                      className="p-1.5 text-[#575B56] hover:text-[#A95335] rounded-lg hover:bg-[#FBF2EE] transition-colors cursor-pointer"
                                      title="Delete Item"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          }}
                        />
                      </div>

                      {/* Mobile Cards View */}
                      <div className="grid grid-cols-1 gap-3 md:hidden">
                        {filteredInventory.map((item, idx) => {
                          const itemKey = getItemKey(item);
                          const isHolding = holdingMedName === item.name;
                          const isSelected = selectedMeds.includes(itemKey);
                          return (
                            <Card 
                              key={idx}
                              onClick={() => handleRowClick(item)}
                              onMouseDown={() => handleRowStartHold(item)}
                              onMouseUp={() => handleRowEndHold(item)}
                              onTouchStart={() => handleRowStartHold(item)}
                              onTouchEnd={() => handleRowEndHold(item)}
                              className={`p-4 border relative select-none cursor-pointer transition-all ${
                                isSelected ? "border-[#2F5D50] bg-[#EEF4F1]/40" : "border-[#DFD9CE] bg-[#FCFBF8]"
                              }`}
                            >
                              {/* Checkbox indicator */}
                              <div className="absolute top-4 left-4">
                                <input 
                                  type="checkbox" 
                                  checked={isSelected}
                                  onChange={() => handleToggleSelectMed(item)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="rounded accent-[#2F5D50] h-4 w-4 cursor-pointer"
                                />
                              </div>
                              
                              <div className="pl-7 space-y-2">
                                <div className="flex justify-between items-start">
                                  <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-[#181C1A] capitalize truncate">{item.name}</h4>
                                    {item.discount > 0 && (
                                      <span className="mv-mono inline-flex text-[9px] font-bold text-[#9A6B42] bg-[#F7F1E8] px-1.5 py-0.5 rounded mt-1 border border-[#E3D2BE]">
                                        {item.discount}% OFF
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    {isMedicineExpired(item.expDate) ? (
                                      <Badge tone="red">Expired</Badge>
                                    ) : item.qty >= 100 ? (
                                      <Badge tone="emerald">Healthy Stock</Badge>
                                    ) : item.qty > 0 ? (
                                      <Badge tone="amber">Low Stock</Badge>
                                    ) : (
                                      <Badge tone="red">Out of Stock</Badge>
                                    )}
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#DFD9CE]/60 text-xs">
                                  <div>
                                    <span className="text-[10px] text-[#575B56] font-medium block">Mfg Date</span>
                                    <span className="mv-mono font-semibold text-[#181C1A]">{item.mfgDate || "—"}</span>
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-[#575B56] font-medium block">Expiry Date</span>
                                    <span className={`mv-mono font-bold ${isMedicineExpired(item.expDate) ? "text-[#A95335]" : "text-[#9A6B42]"}`}>{item.expDate || "—"}</span>
                                  </div>
                                </div>

                                <div className="flex justify-between items-center pt-2.5 border-t border-[#DFD9CE]/60 text-xs">
                                  <div>
                                    <span className="text-[10px] text-[#575B56] font-medium block">Price</span>
                                    {item.discount > 0 ? (
                                      <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="mv-mono font-bold text-[#181C1A]">₹{item.price}</span>
                                        <span className="mv-mono text-[9px] text-[#575B56] line-through">₹{item.originalPrice}</span>
                                      </div>
                                    ) : (
                                      <span className="mv-mono font-bold text-[#181C1A] mt-0.5 block">₹{item.price}</span>
                                    )}
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-[#575B56] font-medium block">Quantity</span>
                                    <span className="mv-mono font-bold text-[#181C1A] mt-0.5 block">{item.qty} units</span>
                                  </div>
                                  <div className="flex gap-1.5">
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditPriceModalMed(item);
                                        setEditPriceInput(String(item.originalPrice || item.price));
                                        setEditQtyInput(String(item.qty));
                                      }}
                                      className="p-2 text-[#2F5D50] hover:bg-[#EEF4F1] rounded-lg transition-colors cursor-pointer border border-[#C8DDD4] bg-[#EEF4F1]/50"
                                      title="Edit Price & Stock"
                                    >
                                      <Edit2 size={12} />
                                    </button>
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteMedicine(item);
                                      }}
                                      className="p-2 text-[#A95335] hover:bg-[#FBF2EE] rounded-lg transition-colors cursor-pointer border border-[#E8CFC5] bg-[#FBF2EE]/50"
                                      title="Delete Item"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    </>
                  )}
                </SectionCard>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-6 mv-fade-up">
              <PageHeader title="Prescription Delivery Orders" />

              <Card className="bg-[#FCFBF8] p-5 space-y-4">
                {currentStore?.orders.length === 0 ? (
                  <p className="text-xs text-[#575B56] text-center py-12">No prescription orders placed yet for this pharmacy location.</p>
                ) : (
                  <>
                    {/* Desktop View */}
                    <div className="hidden md:block">
                      <Table 
                        columns={["Order ID", "Date", "Patient Name", "Ordered Items", "Total Paid", "Status", "Quick Actions"]}
                        rows={currentStore.orders}
                        renderRow={(ord, idx) => (
                          <tr key={idx} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
                            <td className="py-3.5 px-3 mv-mono font-semibold text-[#181C1A] text-xs">{ord.id}</td>
                            <td className="py-3.5 px-3 mv-mono text-[#575B56] font-medium text-xs">{ord.date}</td>
                            <td className="py-3.5 px-3 text-[#181C1A] font-bold">{ord.patient}</td>
                            <td className="py-3.5 px-3 text-[#575B56] font-medium max-w-xs truncate">{ord.items}</td>
                            <td className="py-3.5 px-3 mv-mono font-bold text-[#181C1A]">₹{ord.total}</td>
                            <td className="py-3.5 px-3">
                              <Badge tone={
                                ord.status === "Delivered" ? "emerald" :
                                ord.status === "Out for Delivery" ? "amber" : "amber"
                              }>
                                {ord.status}
                              </Badge>
                            </td>
                            <td className="py-3.5 px-3">
                              <div className="flex gap-1.5">
                                {ord.status === "Pending" && (
                                  <button 
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Out for Delivery")}
                                    className="px-2.5 py-1 bg-[#F7F1E8] text-[#9A6B42] hover:bg-[#EDE3D3] border border-[#E3D2BE] rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                                  >
                                    Dispatch Courier
                                  </button>
                                )}
                                {ord.status === "Out for Delivery" && (
                                  <button 
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                                    className="px-2.5 py-1 bg-[#EEF4F1] text-[#2F5D50] hover:bg-[#DFECE6] border border-[#C8DDD4] rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                                  >
                                    Mark Delivered
                                  </button>
                                )}
                                {ord.status === "Delivered" && (
                                  <span className="text-[10px] text-[#2F5D50] font-bold flex items-center gap-1">
                                    <CheckCircle2 size={11} /> Settled
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      />
                    </div>

                    {/* Mobile Card List View */}
                    <div className="grid grid-cols-1 gap-3 md:hidden">
                      {currentStore.orders.map((ord, idx) => {
                        const statusTone = ord.status === "Delivered" ? "emerald" : ord.status === "Out for Delivery" ? "amber" : "amber";
                        const statusColor = ord.status === "Delivered" ? "bg-[#2F5D50]" : "bg-[#9A6B42]";
                        return (
                          <div key={idx} className="bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] overflow-hidden">
                            {/* Card Header */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-[#DFD9CE] bg-[#F6F3EC]">
                              <div className="flex items-center gap-2">
                                <div className={`h-2 w-2 rounded-full ${statusColor} shrink-0`} />
                                <span className="mv-mono text-xs font-bold text-[#181C1A] tracking-tight">{ord.id}</span>
                              </div>
                              <Badge tone={statusTone}>{ord.status}</Badge>
                            </div>

                            {/* Card Body */}
                            <div className="px-4 py-3 space-y-2.5">
                              <div className="flex justify-between text-xs">
                                <span className="text-[#575B56] font-medium">Patient</span>
                                <span className="text-[#181C1A] font-bold text-right">{ord.patient}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-[#575B56] font-medium">Date</span>
                                <span className="mv-mono text-[#575B56] font-semibold">{ord.date}</span>
                              </div>
                              <div className="text-xs">
                                <span className="text-[#575B56] font-medium block mb-1">Items</span>
                                <p className="text-[#181C1A] font-semibold bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 py-2 leading-relaxed text-[11px]">{ord.items}</p>
                              </div>
                            </div>

                            {/* Card Footer */}
                            <div className="flex items-center justify-between px-4 py-3 border-t border-[#DFD9CE] bg-[#F6F3EC]/50">
                              <div>
                                <span className="text-[10px] text-[#575B56] font-semibold block uppercase tracking-wide">Total</span>
                                <span className="mv-mono text-base font-bold text-[#181C1A]">₹{ord.total}</span>
                              </div>
                              <div>
                                {ord.status === "Pending" && (
                                  <button
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Out for Delivery")}
                                    className="px-3.5 py-2 bg-[#9A6B42] hover:bg-[#825835] text-[#FCFBF8] rounded-xl text-xs font-bold cursor-pointer transition-colors"
                                  >
                                    Dispatch →
                                  </button>
                                )}
                                {ord.status === "Out for Delivery" && (
                                  <button
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                                    className="px-3.5 py-2 bg-[#2F5D50] text-[#FCFBF8] hover:bg-[#23473D] rounded-xl text-xs font-bold cursor-pointer transition-colors"
                                  >
                                    Mark Delivered
                                  </button>
                                )}
                                {ord.status === "Delivered" && (
                                  <span className="inline-flex items-center gap-1.5 text-xs text-[#2F5D50] font-bold bg-[#EEF4F1] border border-[#C8DDD4] px-3 py-2 rounded-xl">
                                    <CheckCircle2 size={13} /> Settled
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </Card>
            </div>
          )}
          {activeTab === "settings" && (
            <div className="space-y-6 mv-fade-up">
              <PageHeader title="Store Settings" />
              <div className="max-w-xl">
                <Card className="p-6 bg-[#FCFBF8] space-y-4">
                  <h3 className="mv-serif font-semibold text-[#181C1A] text-xl pb-2 border-b border-[#DFD9CE] flex items-center gap-2">
                    <Settings size={17} className="text-[#2F5D50]" /> Edit Store Profile Details
                  </h3>
                  <form onSubmit={handleUpdateStoreDetails} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Store Name</label>
                      <input 
                        required
                        type="text"
                        className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold"
                        value={editStoreName}
                        onChange={(e) => setEditStoreName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Store Manager Name</label>
                      <input 
                        required
                        type="text"
                        className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold"
                        value={editStoreManager}
                        onChange={(e) => setEditStoreManager(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Contact Number</label>
                      <input 
                        required
                        type="text"
                        className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold"
                        value={editStorePhone}
                        onChange={(e) => setEditStorePhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Store Location Address</label>
                      <textarea 
                        required
                        rows="3"
                        className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold resize-none"
                        value={editStoreAddress}
                        onChange={(e) => setEditStoreAddress(e.target.value)}
                      />
                    </div>
                    <div className="pt-2">
                      <PrimaryButton type="submit" className="w-full justify-center">
                        Save Configurations
                      </PrimaryButton>
                    </div>
                  </form>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "transactions" && (
            <div className="space-y-6 mv-fade-up">
              <PageHeader title="Payment History" />
              
              <Card className="bg-[#FCFBF8] p-5 space-y-5">
                {/* Search & Filters Row */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                  
                  {/* Amount Search */}
                  <div className="w-full md:w-72 flex items-center relative bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] px-3 py-2.5 focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8]">
                    <Receipt size={15} className="text-[#575B56] mr-2 shrink-0" />
                    <input 
                      type="text"
                      placeholder="Find by amount (INR)..."
                      className="w-full text-xs text-[#181C1A] bg-transparent outline-none placeholder:text-[#575B56]/70 mv-mono font-medium"
                      value={txSearchAmount}
                      onChange={(e) => setTxSearchAmount(e.target.value)}
                    />
                    {txSearchAmount && (
                      <button onClick={() => setTxSearchAmount("")} className="text-xs text-[#575B56] hover:text-[#181C1A] font-bold ml-1.5 cursor-pointer">
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Filter & Sort Controls */}
                  <div className="w-full flex-1 flex flex-wrap items-center gap-3 justify-end">
                    
                    {/* Time Frame selector */}
                    <div className="flex bg-[#EDE8DF] p-1 rounded-xl border border-[#DFD9CE]">
                      {[
                        { key: "all", label: "All Time" },
                        { key: "today", label: "Today" },
                        { key: "week", label: "This Week" },
                        { key: "month", label: "This Month" },
                        { key: "custom", label: "Custom Range" }
                      ].map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => setTxDateFilter(t.key)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            txDateFilter === t.key 
                              ? "bg-[#FCFBF8] text-[#181C1A] border border-[#DFD9CE]" 
                              : "text-[#575B56] hover:text-[#181C1A]"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                  </div>

                </div>

                {/* Custom Date Range Picker */}
                {txDateFilter === "custom" && (
                  <div className="flex flex-wrap items-center gap-4 bg-[#F6F3EC] p-4 rounded-xl border border-[#DFD9CE] mv-fade-up">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#575B56]">From:</span>
                      <input 
                        type="date"
                        className="text-xs border border-[#DFD9CE] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] mv-mono font-semibold"
                        value={txStartDate}
                        onChange={(e) => setTxStartDate(e.target.value)}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#575B56]">To:</span>
                      <input 
                        type="date"
                        className="text-xs border border-[#DFD9CE] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2F5D50] bg-[#FCFBF8] text-[#181C1A] mv-mono font-semibold"
                        value={txEndDate}
                        onChange={(e) => setTxEndDate(e.target.value)}
                      />
                    </div>
                    
                    <div className="flex items-center gap-2 ml-auto">
                      {filteredTransactions.length > 0 && (
                        <button 
                          type="button" 
                          onClick={handleDownloadReport}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCFBF8] bg-[#2F5D50] hover:bg-[#23473D] px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                        >
                          <Download size={13} /> Download PDF Report
                        </button>
                      )}
                      {(txStartDate || txEndDate) && (
                        <button 
                          type="button" 
                          onClick={() => { setTxStartDate(""); setTxEndDate(""); }}
                          className="text-xs font-bold text-[#A95335] hover:bg-[#FBF2EE] bg-[#FCFBF8] border border-[#E8CFC5] px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                        >
                          Reset Range
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Ledger Table */}
                {filteredTransactions.length === 0 ? (
                  <div className="text-center py-12 space-y-2">
                    <Receipt className="mx-auto text-[#575B56]/40 h-10 w-10" />
                    <p className="text-xs text-[#575B56] font-bold">No settlements found matching the criteria.</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table View */}
                    <div className="hidden md:block">
                      <Table 
                        columns={["Settlement Date", "Patient Name", "Payment Method", "Amount Settled", "Status", "Receipt"]}
                        rows={filteredTransactions}
                        renderRow={(tx, idx) => (
                          <tr key={idx} className="border-b border-[#DFD9CE]/60 last:border-0 hover:bg-[#EDE8DF]/40 transition-colors">
                            <td className="py-3.5 px-3 mv-mono text-[#575B56] font-medium text-xs">{new Date(tx.date).toLocaleDateString()}</td>
                            <td className="py-3.5 px-3 text-[#181C1A] font-bold">{tx.patient}</td>
                            <td className="py-3.5 px-3">
                              <Badge tone="slate">{tx.type}</Badge>
                            </td>
                            <td className="py-3.5 px-3 mv-mono font-bold text-[#181C1A]">₹{tx.amount}</td>
                            <td className="py-3.5 px-3">
                              <Badge tone={tx.status === "Success" ? "emerald" : "red"}>
                                {tx.status}
                              </Badge>
                            </td>
                            <td className="py-3.5 px-3">
                              <button 
                                type="button"
                                onClick={() => handleDownloadSingleReceipt(tx)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2F5D50] hover:text-[#FCFBF8] bg-[#EEF4F1] hover:bg-[#2F5D50] px-2.5 py-1.5 rounded-lg transition-all cursor-pointer border border-[#C8DDD4]"
                              >
                                <Download size={11} /> Download PDF
                              </button>
                            </td>
                          </tr>
                        )}
                      />
                    </div>

                    {/* Mobile Transactions Card list view */}
                    <div className="grid grid-cols-1 gap-3 md:hidden">
                      {filteredTransactions.map((tx, idx) => (
                        <Card key={idx} className="p-4 border border-[#DFD9CE] bg-[#FCFBF8] space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <Badge tone={tx.status === "Success" ? "emerald" : "red"}>
                                {tx.status}
                              </Badge>
                            </div>
                          </div>

                          <div className="text-xs space-y-1.5">
                            <div>
                              <span className="text-[#575B56] font-semibold">Settled Date: </span>
                              <span className="mv-mono text-[#181C1A] font-semibold">{new Date(tx.date).toLocaleDateString()}</span>
                            </div>
                            <div>
                              <span className="text-[#575B56] font-semibold">Patient: </span>
                              <span className="text-[#181C1A] font-bold">{tx.patient}</span>
                            </div>
                            <div>
                              <span className="text-[#575B56] font-semibold">Payment Method: </span>
                              <Badge tone="slate" className="scale-90 origin-left mt-0.5">{tx.type}</Badge>
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-3 border-t border-[#DFD9CE]">
                            <div>
                              <span className="text-[10px] text-[#575B56] font-bold block uppercase">Amount Settled</span>
                              <span className="mv-mono text-sm font-bold text-[#181C1A]">₹{tx.amount}</span>
                            </div>
                            <button 
                              type="button"
                              onClick={() => handleDownloadSingleReceipt(tx)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F5D50] hover:text-[#FCFBF8] bg-[#EEF4F1] hover:bg-[#2F5D50] px-3 py-2 rounded-xl transition-all cursor-pointer border border-[#C8DDD4]"
                            >
                              <Download size={13} /> Receipt PDF
                            </button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </>
                )}
              </Card>
            </div>
          )}

          {activeTab === "billing" && (
            <MedicalBilling currentStore={currentStore} setStoresData={setStoresData} selectedStoreId={selectedStoreId} />
          )}
          {activeTab === "reports" && (
            <MedicalReports currentStore={currentStore} />
          )}
          {activeTab === "financials" && (
            <MedicalFinancials currentStore={currentStore} setStoresData={setStoresData} selectedStoreId={selectedStoreId} />
          )}
          {activeTab === "staff" && (
            <MedicalStaff currentStore={currentStore} setStoresData={setStoresData} selectedStoreId={selectedStoreId} />
          )}
          {(activeTab === "customers" || activeTab === "mail" || activeTab === "in-app-chat") && (
            <MedicalCustomers currentStore={currentStore} initialFocus={activeTab} />
          )}
        </main>
      </div>

      {/* Discount Modal Overlay */}
      {discountModalMed && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#181C1A]/60 backdrop-blur-xs p-4 mv-fade-up">
          <Card className="w-full max-w-sm p-6 bg-[#FCFBF8] space-y-4 relative border border-[#DFD9CE]">
            <button 
              type="button"
              onClick={() => setDiscountModalMed(null)}
              className="absolute top-4 right-4 text-[#575B56] hover:text-[#181C1A] cursor-pointer"
            >
              <X size={16} />
            </button>
            
            <div className="text-center pb-2 border-b border-[#DFD9CE]">
              <h3 className="mv-serif font-semibold text-[#181C1A] text-xl">Configure Discount</h3>
              <p className="text-[11px] text-[#9A6B42] mt-1 capitalize font-medium">{discountModalMed.name}</p>
            </div>

            <form onSubmit={handleSaveDiscount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1.5">
                  Base Price: <span className="mv-mono text-[#181C1A] font-bold">₹{discountModalMed.originalPrice || discountModalMed.price}</span>
                </label>
                <div className="relative flex items-center bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] focus-within:border-[#2F5D50] transition-all">
                  <input 
                    required
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Enter discount percentage (e.g. 10)"
                    className="w-full text-xs px-3.5 py-2.5 bg-transparent border-0 outline-none text-[#181C1A] mv-mono font-semibold"
                    value={discountPercentInput}
                    onChange={(e) => setDiscountPercentInput(e.target.value)}
                  />
                  <span className="absolute right-3.5 text-xs font-bold text-[#575B56]">% OFF</span>
                </div>
                {discountPercentInput && !isNaN(parseFloat(discountPercentInput)) && (
                  <p className="text-[10px] text-[#2F5D50] font-bold mt-1.5 mv-mono">
                    New Selling Price: ₹{Math.round((discountModalMed.originalPrice || discountModalMed.price) * (1 - parseFloat(discountPercentInput) / 100))}
                  </p>
                )}
              </div>

              <div className="flex gap-2.5 pt-2">
                <GhostButton 
                  type="button" 
                  className="flex-1 justify-center border-[#E8CFC5] hover:border-[#A95335] text-[#A95335] hover:bg-[#FBF2EE]"
                  onClick={() => {
                    const targetKey = getItemKey(discountModalMed);
                    setStoresData(prev => {
                      const store = prev[selectedStoreId];
                      if (!store) return prev;
                      const updatedInv = store.inventory.map(item => {
                        if (getItemKey(item) === targetKey) {
                          return {
                            ...item,
                            price: item.originalPrice || item.price,
                            discount: 0
                          };
                        }
                        return item;
                      });
                      return { ...prev, [selectedStoreId]: { ...store, inventory: updatedInv } };
                    });
                    setDiscountModalMed(null);
                    showToast(`Discount removed from ${discountModalMed.name}.`);
                  }}
                >
                  Clear Discount
                </GhostButton>
                <PrimaryButton type="submit" className="flex-1 justify-center">
                  Save
                </PrimaryButton>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Price & Stock Edit Modal Overlay */}
      {editPriceModalMed && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#181C1A]/60 backdrop-blur-xs p-4 mv-fade-up">
          <Card className="w-full max-w-sm p-6 bg-[#FCFBF8] space-y-4 relative border border-[#DFD9CE]">
            <button 
              type="button"
              onClick={() => setEditPriceModalMed(null)}
              className="absolute top-4 right-4 text-[#575B56] hover:text-[#181C1A] cursor-pointer border-0 bg-transparent"
            >
              <X size={16} />
            </button>
            
            <div className="text-center pb-2 border-b border-[#DFD9CE]">
              <h3 className="mv-serif font-semibold text-[#181C1A] text-xl">Update Unit Price & Stock</h3>
              <p className="text-[11px] text-[#9A6B42] mt-1 capitalize font-medium">{editPriceModalMed.name}</p>
            </div>

            <form onSubmit={handleSavePriceEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Original Unit Price (₹)</label>
                <input 
                  required
                  type="number"
                  min="1"
                  placeholder="Price in INR"
                  className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3.5 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] bg-[#FCFBF8] mv-mono font-semibold transition-all"
                  value={editPriceInput}
                  onChange={(e) => setEditPriceInput(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Stock Count (Units)</label>
                <input 
                  required
                  type="number"
                  min="0"
                  placeholder="Available quantity"
                  className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3.5 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] bg-[#FCFBF8] mv-mono font-semibold transition-all"
                  value={editQtyInput}
                  onChange={(e) => setEditQtyInput(e.target.value)}
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <GhostButton 
                  type="button" 
                  className="flex-1 justify-center"
                  onClick={() => setEditPriceModalMed(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit" className="flex-1 justify-center">
                  Save Changes
                </PrimaryButton>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Bulk Discount Modal Overlay */}
      {showBulkDiscountModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#181C1A]/60 backdrop-blur-xs p-4 mv-fade-up">
          <Card className="w-full max-w-sm p-6 bg-[#FCFBF8] space-y-4 relative border border-[#DFD9CE]">
            <button 
              type="button"
              onClick={() => setShowBulkDiscountModal(false)}
              className="absolute top-4 right-4 text-[#575B56] hover:text-[#181C1A] cursor-pointer border-0 bg-transparent"
            >
              <X size={16} />
            </button>
            
            <div className="text-center pb-2 border-b border-[#DFD9CE]">
              <h3 className="mv-serif font-semibold text-[#181C1A] text-xl">Apply Bulk Discount</h3>
              <p className="text-[11px] text-[#9A6B42] mt-1 font-medium">Applying discount to <span className="mv-mono">{selectedMeds.length}</span> items</p>
            </div>

            <form onSubmit={handleApplyBulkDiscount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#575B56] mb-1.5">Discount Percentage (% OFF)</label>
                <div className="relative flex items-center bg-[#FCFBF8] rounded-xl border border-[#DFD9CE] focus-within:border-[#2F5D50] transition-all">
                  <input 
                    required
                    type="number"
                    min="0"
                    max="100"
                    placeholder="E.g. 15"
                    className="w-full text-xs px-3.5 py-2.5 bg-transparent border-0 outline-none text-[#181C1A] mv-mono font-semibold"
                    value={bulkDiscountInput}
                    onChange={(e) => setBulkDiscountInput(e.target.value)}
                  />
                  <span className="absolute right-3.5 text-xs font-bold text-[#575B56]">% OFF</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <GhostButton 
                  type="button" 
                  className="flex-1 justify-center"
                  onClick={() => setShowBulkDiscountModal(false)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit" className="flex-1 justify-center">
                  Apply Discount
                </PrimaryButton>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Add New Store Modal */}
      {showAddStoreModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#181C1A]/60 backdrop-blur-xs p-4 mv-fade-up">
          <div className="w-full max-w-md bg-[#FCFBF8] rounded-2xl overflow-hidden border border-[#DFD9CE]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#DFD9CE] bg-[#F6F3EC]">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#2F5D50] text-[#FCFBF8] font-bold flex items-center justify-center">
                  <Building2 size={20} />
                </div>
                <div>
                  <h2 className="mv-serif font-semibold text-[#181C1A] text-xl leading-tight">Register New Store</h2>
                  <p className="text-[11px] text-[#575B56] font-medium mt-0.5">Add a new medical shop to your network</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setShowAddStoreModal(false); setNewStoreName(""); setNewStoreAddress(""); setNewStoreManager(""); setNewStorePhone(""); }}
                className="h-8 w-8 rounded-xl bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#575B56] hover:text-[#181C1A] flex items-center justify-center transition-all cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleAddNewStore} className="p-6 space-y-4">
              {/* Store Name */}
              <div>
                <label className="block text-xs font-bold text-[#575B56] mb-1.5">
                  Store / Shop Name <span className="text-[#A95335]">*</span>
                </label>
                <div className="flex items-center bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8] transition-all">
                  <Building2 size={14} className="text-[#575B56] mr-2 shrink-0" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. Priyanshu Medical Store, Bandra"
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-[#181C1A] font-semibold placeholder:font-normal placeholder:text-[#575B56]/60"
                    value={newStoreName}
                    onChange={(e) => setNewStoreName(e.target.value)}
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-bold text-[#575B56] mb-1.5">
                  Store Address <span className="text-[#A95335]">*</span>
                </label>
                <div className="flex items-start bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8] transition-all">
                  <MapPin size={14} className="text-[#575B56] mr-2 shrink-0 mt-2.5" />
                  <textarea
                    required
                    rows={2}
                    placeholder="Full street address, area, city & pin code"
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-[#181C1A] font-semibold resize-none placeholder:font-normal placeholder:text-[#575B56]/60"
                    value={newStoreAddress}
                    onChange={(e) => setNewStoreAddress(e.target.value)}
                  />
                </div>
              </div>

              {/* Manager Name */}
              <div>
                <label className="block text-xs font-bold text-[#575B56] mb-1.5">
                  Shop Manager Name <span className="text-[#A95335]">*</span>
                </label>
                <div className="flex items-center bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8] transition-all">
                  <User size={14} className="text-[#575B56] mr-2 shrink-0" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. Priyanshu Shah"
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-[#181C1A] font-semibold placeholder:font-normal placeholder:text-[#575B56]/60"
                    value={newStoreManager}
                    onChange={(e) => setNewStoreManager(e.target.value)}
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-bold text-[#575B56] mb-1.5">
                  Contact Number <span className="text-[#A95335]">*</span>
                </label>
                <div className="flex items-center bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl px-3 focus-within:border-[#2F5D50] focus-within:bg-[#FCFBF8] transition-all">
                  <span className="mv-mono text-[#575B56] text-xs mr-1 font-bold shrink-0">+91</span>
                  <input
                    required
                    type="tel"
                    placeholder="98XXXXXXXX"
                    maxLength={10}
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-[#181C1A] mv-mono font-semibold placeholder:font-normal placeholder:text-[#575B56]/60"
                    value={newStorePhone}
                    onChange={(e) => setNewStorePhone(e.target.value.replace(/\D/g, ""))}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddStoreModal(false); setNewStoreName(""); setNewStoreAddress(""); setNewStoreManager(""); setNewStorePhone(""); }}
                  className="flex-1 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:bg-[#EDE8DF] text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus size={13} /> Register Store
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Account & Bank Details Modal */}
      {showAccountBankModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#181C1A]/60 backdrop-blur-xs p-4 mv-fade-up overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#FCFBF8] rounded-2xl overflow-hidden my-8 border border-[#DFD9CE]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 bg-[#181C1A] text-[#FCFBF8]">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#2F5D50] flex items-center justify-center text-[#FCFBF8]">
                  <Landmark size={20} />
                </div>
                <div>
                  <h2 className="mv-serif font-semibold text-[#FCFBF8] text-xl leading-tight">Account & Settlement Details</h2>
                  <p className="text-xs text-[#DFD9CE] font-medium">Store credentials & Razorpay bank payout details · Priyanshu Shah</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAccountBankModal(false)}
                className="h-8 w-8 rounded-xl bg-[#FCFBF8]/10 hover:bg-[#FCFBF8]/20 text-[#FCFBF8] flex items-center justify-center transition-all cursor-pointer border-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveBankDetails} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Section 1: Store & Owner Information */}
              <div>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#DFD9CE]">
                  <Store size={16} className="text-[#2F5D50]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#181C1A]">Pharmacy & License Profile</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Pharmacy / Store Name <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all"
                      value={bankDetails.storeName}
                      onChange={(e) => setBankDetails({ ...bankDetails, storeName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Owner / Manager Name <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all"
                      value={bankDetails.ownerName}
                      onChange={(e) => setBankDetails({ ...bankDetails, ownerName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Official Email <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="email"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all"
                      value={bankDetails.email}
                      onChange={(e) => setBankDetails({ ...bankDetails, email: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Phone Number <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="tel"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                      value={bankDetails.phone}
                      onChange={(e) => setBankDetails({ ...bankDetails, phone: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Store Physical Address <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all"
                      value={bankDetails.address}
                      onChange={(e) => setBankDetails({ ...bankDetails, address: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Drug License Number (DL)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. MH-TZ4-284920"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                      value={bankDetails.licenseNo}
                      onChange={(e) => setBankDetails({ ...bankDetails, licenseNo: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      GSTIN Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 27AABCU9603R1ZX"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                      value={bankDetails.gstNo}
                      onChange={(e) => setBankDetails({ ...bankDetails, gstNo: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Bank Account Details for Payouts */}
              <div>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#DFD9CE]">
                  <CreditCard size={16} className="text-[#9A6B42]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#181C1A]">Bank Account Details (Razorpay Payouts)</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Account Holder Name <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all"
                      value={bankDetails.accountHolderName}
                      onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Bank Name <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. HDFC Bank, ICICI Bank, SBI"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all"
                      value={bankDetails.bankName}
                      onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Account Number <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="password"
                      placeholder="Enter Bank Account Number"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                      value={bankDetails.accountNumber}
                      onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Confirm Account Number <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Re-enter Bank Account Number"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                      value={bankDetails.confirmAccountNumber}
                      onChange={(e) => setBankDetails({ ...bankDetails, confirmAccountNumber: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      IFSC Code <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. HDFC0001234"
                      className="w-full text-xs uppercase border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                      value={bankDetails.ifscCode}
                      onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value.toUpperCase() })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Branch Name <span className="text-[#A95335]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Bandra West, Mumbai"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all"
                      value={bankDetails.branchName}
                      onChange={(e) => setBankDetails({ ...bankDetails, branchName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      Account Type <span className="text-[#A95335]">*</span>
                    </label>
                    <select
                      className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold transition-all bg-[#FCFBF8]"
                      value={bankDetails.accountType}
                      onChange={(e) => setBankDetails({ ...bankDetails, accountType: e.target.value })}
                    >
                      <option value="Current">Current Account (Recommended for Business)</option>
                      <option value="Savings">Savings Account</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#575B56] mb-1">
                      UPI VPA ID (Instant Settlement)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. priyanshu@okhdfcbank"
                      className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                      value={bankDetails.upiId}
                      onChange={(e) => setBankDetails({ ...bankDetails, upiId: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Razorpay Gateway Configuration */}
              <div>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#DFD9CE]">
                  <ShieldCheck size={16} className="text-[#2F5D50]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#181C1A]">Razorpay Payment Gateway Setup</h3>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#575B56] mb-1">
                    Razorpay Key ID / Connected Account ID
                  </label>
                  <input
                    type="text"
                    placeholder="rzp_live_..."
                    className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-semibold transition-all"
                    value={bankDetails.razorpayKeyId}
                    onChange={(e) => setBankDetails({ ...bankDetails, razorpayKeyId: e.target.value })}
                  />
                  <p className="text-[10px] text-[#575B56] mt-1">Direct API key used to process card, UPI, and netbanking payments directly into your registered bank account.</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-3 border-t border-[#DFD9CE]">
                <button
                  type="button"
                  onClick={() => setShowAccountBankModal(false)}
                  className="flex-1 py-3 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:bg-[#EDE8DF] text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={15} /> Save Bank & Store Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification Container */}
      <ToastContainer />
    </div>
  );
}




