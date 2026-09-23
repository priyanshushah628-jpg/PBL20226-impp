import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, Building2, Pill, Boxes, FileBarChart, Settings,
  Search, Bell, ChevronDown, ChevronRight, ChevronLeft, Menu, X, Plus,
  Download, AlertTriangle, User, LogOut, Home, Filter, Trash2, Edit2,
  CheckCircle2, ShoppingBag, Truck, MapPin, Receipt, Wallet, CreditCard, Tag, Activity,
  Barcode, Users, MessageCircle, Banknote, ClipboardList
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
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-display { font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; }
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
  border-color: #3b82f6;
  background-color: #f8fafc;
}
.mv-select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px #dbeafe;
}
`;

// Helper component matching patient portal style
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

function Badge({ children, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    red: "bg-red-50 text-red-700 border-red-100",
    cyan: "bg-cyan-50 text-cyan-700 border-cyan-100",
    slate: "bg-slate-50 text-slate-700 border-slate-100",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border transition-colors ${tones[tone]}`}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm shadow-slate-100/40 p-5 ${className}`}>
      {children}
    </div>
  );
}

function SectionCard({ title, icon: Icon, children, action, className = "" }) {
  return (
    <Card className={`p-6 border-slate-200/60 shadow-sm hover:shadow-md transition-shadow ${className}`}>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          {Icon && <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Icon size={18} /></div>}
          <h3 className="font-bold text-slate-800 text-lg">{title}</h3>
        </div>
        {action && <div>{action}</div>}
      </div>
      <div>{children}</div>
    </Card>
  );
}

function PageHeader({ title, action, subtitle }) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/60 mb-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm font-medium text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {action && <div className="w-full sm:w-auto shrink-0">{action}</div>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, tone = "blue" }) {
  const tones = {
    blue: { bg: "bg-blue-500", light: "bg-blue-50", text: "text-blue-600", shadow: "shadow-blue-500/20" },
    emerald: { bg: "bg-emerald-500", light: "bg-emerald-50", text: "text-emerald-600", shadow: "shadow-emerald-500/20" },
    amber: { bg: "bg-amber-500", light: "bg-amber-50", text: "text-amber-600", shadow: "shadow-amber-500/20" },
    red: { bg: "bg-rose-500", light: "bg-rose-50", text: "text-rose-600", shadow: "shadow-rose-500/20" },
  };
  const activeTone = tones[tone] || tones.blue;
  return (
    <Card className="relative overflow-hidden bg-white hover:shadow-lg transition-shadow group border-slate-100 p-5">
      <div className={`absolute top-0 right-0 w-32 h-32 ${activeTone.light} rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`} />
      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-4">
          <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${activeTone.bg} ${activeTone.shadow} text-white group-hover:scale-110 transition-transform`}>
            <Icon size={20} />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
        </div>
        <div className="min-w-0">
          <h4 className="text-3xl font-extrabold text-slate-800 tracking-tight truncate">{value}</h4>
          {sub && <p className="text-xs font-medium text-slate-400 mt-1 truncate">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

function PrimaryButton({ children, icon: Icon, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow shadow-blue-200/50 cursor-pointer ${className}`}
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
      className={`inline-flex items-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all cursor-pointer ${className}`}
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
          <tr className="border-b border-slate-100">
            {columns.map((c) => (
              <th key={c} className="pb-3 pt-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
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
      <div className="relative flex items-center bg-white rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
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
            <svg className="animate-spin h-3.5 w-3.5 text-blue-500" fill="none" viewBox="0 0 24 24">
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
                className="w-full text-left px-3.5 py-2 text-xs text-slate-600 hover:bg-blue-50/60 transition-colors font-medium cursor-pointer"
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

export default function MedicalCenterPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [storesData, setStoresData] = useState(() => {
    const saved = localStorage.getItem("mediverse_pharmacies_inventories");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("mediverse_pharmacies_inventories", JSON.stringify(storesData));
  }, [storesData]);

  // Sync cross-tab changes (e.g., Patient Portal placing an order)
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "mediverse_pharmacies_inventories") {
        try {
          if (e.newValue) setStoresData(JSON.parse(e.newValue));
        } catch (err) {}
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Auth guard + auto-create store from session
  useEffect(() => {
    let session = null;
    try { session = JSON.parse(localStorage.getItem("mediverse_session")); } catch {}
    if (!session || session.role !== "medical") {
      session = {
        id: "demo-medical",
        role: "medical",
        name: "Apollo Pharmacy Bandra",
        medicalName: "Apollo Pharmacy Bandra",
        ownerName: "Rahil Shah",
        manager: "Rahil Shah",
        email: "medical@mediverse.com",
        phone: "+91 98000 00002",
        address: "Hill Road, Bandra West, Mumbai"
      };
      try { localStorage.setItem("mediverse_session", JSON.stringify(session)); } catch {}
    }
    // Auto-create this user's store if not already in the DB
    const storeKey = "store_" + (session.id || "demo-medical");
    const defaultMeds = [
      { id: 1, name: "Paracetamol 500mg", qty: 250, price: 30, category: "Analgesic" },
      { id: 2, name: "Amoxicillin 250mg", qty: 120, price: 85, category: "Antibiotic" },
      { id: 3, name: "Cetirizine 10mg", qty: 45, price: 25, category: "Antihistamine" },
      { id: 4, name: "Dolo 650", qty: 320, price: 40, category: "Fever & Pain" },
      { id: 5, name: "Azithromycin 500mg", qty: 35, price: 140, category: "Antibiotic" },
      { id: 6, name: "Pantoprazole 40mg", qty: 180, price: 75, category: "Antacid" }
    ];

    setStoresData(prev => {
      if (prev[storeKey]) {
        // Ensure existing stores have the new modules and inventory
        const existing = prev[storeKey];
        if (!existing.sales) existing.sales = [];
        if (!existing.purchases) existing.purchases = [];
        if (!existing.expenses) existing.expenses = [];
        if (!existing.employees) existing.employees = [];
        if (!existing.customers) existing.customers = [];
        if (!existing.communications) existing.communications = [];
        if (!existing.inventory || existing.inventory.length === 0) existing.inventory = defaultMeds;
        setSelectedStoreId(storeKey);
        return { ...prev, [storeKey]: existing };
      }
      const storeName = session.medicalName || (session.ownerName ? session.ownerName + "'s Pharmacy" : (session.name || "Apollo Pharmacy Bandra"));
      const newStore = {
        id: storeKey,
        name: storeName,
        address: session.address || "Hill Road, Bandra West, Mumbai",
        manager: session.ownerName || session.manager || (session.name ? session.name.split(" ")[0] : "Rahil Shah"),
        phone: session.phone || "+91 98000 00002",
        inventory: defaultMeds,
        orders: [],
        transactions: [
          { id: "TXN-M101", date: new Date(Date.now() - 86400000).toISOString(), amount: 450, patient: "Ananya Sharma", items: "Paracetamol 500mg, Cetirizine 10mg", status: "Success" }
        ],
        sales: [
          { id: "SALE-1", date: new Date().toISOString(), total: 450, customer: "Ananya Sharma" }
        ],
        purchases: [],
        expenses: [],
        employees: [
          { id: "EMP-1", name: "Rahil Shah", role: "Chief Pharmacist", phone: "+91 98000 00002" }
        ],
        customers: [
          { id: "CUST-1", name: "Ananya Sharma", phone: "+91 98000 00001", visits: 3 }
        ],
        communications: []
      };
      const updated = { ...prev, [storeKey]: newStore };
      localStorage.setItem("mediverse_pharmacies_inventories", JSON.stringify(updated));
      setSelectedStoreId(storeKey);
      return updated;
    });
  }, []);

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
  const [inventorySearch, setInventorySearch] = useState("");

  // Settings edit bindings
  const [editStoreName, setEditStoreName] = useState("");
  const [editStoreAddress, setEditStoreAddress] = useState("");
  const [editStorePhone, setEditStorePhone] = useState("");
  const [editStoreManager, setEditStoreManager] = useState("");

  const currentStore = useMemo(() => {
    return storesData[selectedStoreId];
  }, [storesData, selectedStoreId]);

  // Sync state values on location change
  useEffect(() => {
    if (currentStore) {
      setEditStoreName(currentStore.name || "");
      setEditStoreAddress(currentStore.address || "");
      setEditStorePhone(currentStore.phone || "");
      setEditStoreManager(currentStore.manager || "");
    }
  }, [selectedStoreId, currentStore]);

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
      transactions: []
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

  const handleRowClick = (item) => {
    if (window._isLongPressActive) {
      window._isLongPressActive = false;
      return;
    }
    handleToggleSelectMed(item.name);
  };

  const handleSaveDiscount = (e) => {
    e.preventDefault();
    if (!discountModalMed) return;

    const discountVal = parseFloat(discountPercentInput);
    if (isNaN(discountVal) || discountVal < 0 || discountVal > 100) {
      showToast("Please enter a valid discount percentage between 0 and 100.", "error");
      return;
    }

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      const updatedInv = store.inventory.map(item => {
        if (item.name === discountModalMed.name) {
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

  // WhatsApp-like selection and edit states
  const [selectedMeds, setSelectedMeds] = useState([]);
  const [editPriceModalMed, setEditPriceModalMed] = useState(null);
  const [editPriceInput, setEditPriceInput] = useState("");
  const [editQtyInput, setEditQtyInput] = useState("");
  const [showBulkDiscountModal, setShowBulkDiscountModal] = useState(false);
  const [bulkDiscountInput, setBulkDiscountInput] = useState("");

  const handleToggleSelectMed = (medName) => {
    setSelectedMeds(prev => {
      if (prev.includes(medName)) {
        return prev.filter(name => name !== medName);
      } else {
        return [...prev, medName];
      }
    });
  };

  const handleBulkDeleteMeds = () => {
    if (selectedMeds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete the ${selectedMeds.length} selected medicine(s)?`)) return;

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      const updatedInv = store.inventory.filter(item => !selectedMeds.includes(item.name));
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
      const updatedInv = store.inventory.map(item => {
        if (selectedMeds.includes(item.name)) {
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

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      const updatedInv = store.inventory.map(item => {
        if (item.name === editPriceModalMed.name) {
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
            .brand span { color: #eab308; }
            .sub-title { font-size: 11px; color: #64748b; margin-top: 4px; text-transform: uppercase; font-weight: bold; }
            .tx-details { space-y: 8px; }
            .detail-row { display: flex; justify-content: space-between; font-size: 14px; margin: 4px 0; }
            .label { color: #64748b; font-weight: 500; }
            .value { color: #1e293b; font-weight: 700; }
            .total-row { border-top: 1px dashed #e2e8f0; border-bottom: 1px dashed #e2e8f0; padding: 10px 0; margin-top: 15px; margin-bottom: 5px;}
            .total-label { font-size: 14px; font-weight: bold; color: #0f172a; }
            .total-val { font-size: 18px; font-weight: 800; color: #3b82f6; }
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
            .brand span { color: #eab308; }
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
              <div class="sum-value" style="color: #2563eb;">₹${totalRevenue}</div>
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
    if (!medName.trim() || !medPrice || !medQty) return;

    const priceNum = parseFloat(medPrice);
    const qtyNum = parseInt(medQty);
    if (isNaN(priceNum) || isNaN(qtyNum)) return;

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      const existIdx = store.inventory.findIndex(item => item.name.toLowerCase() === medName.toLowerCase());
      
      let updatedInv = [...store.inventory];
      if (existIdx >= 0) {
        // Update price and add quantity to existing stock
        updatedInv[existIdx] = {
          ...updatedInv[existIdx],
          price: priceNum,
          qty: updatedInv[existIdx].qty + qtyNum
        };
      } else {
        // Add new drug
        updatedInv.unshift({
          name: medName.trim(),
          price: priceNum,
          qty: qtyNum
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
    showToast(`Successfully stocked ${medName} (Qty: ${qtyNum}) at ₹${priceNum}`);
  };

  const handleDeleteMedicine = (medName) => {
    if (!window.confirm(`Are you sure you want to remove ${medName} from stock?`)) return;

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      const updatedInv = store.inventory.filter(item => item.name !== medName);
      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInv
        }
      };
    });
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

  if (!currentStore) {
    return (
      <div className="mv-root min-h-screen bg-slate-50 flex items-center justify-center font-['Inter']">
        <style>{FONTS}</style>
        <div className="flex flex-col items-center animate-pulse">
          <Activity size={32} className="text-blue-600 mb-4" />
          <p className="text-slate-500 font-medium text-sm">Initializing Pharmacy Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mv-root min-h-screen mv-bg-canvas flex flex-col lg:flex-row relative overflow-x-hidden">
      {/* Decorative ambient glowing orbs */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-amber-400/10 via-blue-500/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-64 w-[450px] h-[450px] bg-gradient-to-tr from-cyan-400/8 via-teal-500/8 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <style>{FONTS}</style>
      
      {/* Mobile Drawer Overlay Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[45] lg:hidden animate-fade-in" 
          onClick={() => setMobileMenuOpen(false)} 
        />
      )}
      
      {/* Sidebar Panel */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen mv-sidebar-matching text-slate-800 flex flex-col z-50 shrink-0 transition-transform duration-300 w-72 shadow-sm
        ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200/80 shrink-0">
          <div 
            onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 active:scale-95 transition-all select-none"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/20">
              <Pill size={18} />
            </div>
            <span className="mv-display font-extrabold text-slate-900 text-[15px] tracking-tight">
              MediVerse <span className="text-amber-600">Store</span>
            </span>
          </div>
          <span className="bg-amber-50 text-amber-700 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full border border-amber-200 uppercase tracking-wider">
            Pharmacy
          </span>
        </div>

        {/* Store Location Selector */}
        <div className="p-4 border-b border-slate-200/80 bg-slate-50/60">
          <label className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wide mb-1.5 flex items-center justify-between">
            <span>Select Active Store</span>
            <span className="text-amber-600 text-[9px] font-bold">Verified</span>
          </label>
          <select 
            value={selectedStoreId} 
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="w-full text-xs font-bold bg-white text-slate-800 border border-slate-200 rounded-xl px-3 py-2.5 outline-none cursor-pointer shadow-xs focus:border-amber-400 transition-all"
          >
            {Object.values(storesData).map(store => (
              <option key={store.id} value={store.id} className="text-slate-800">{store.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowAddStoreModal(true)}
            className="mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-amber-400 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            <Plus size={13} className="text-amber-600" /> Add New Branch
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto mv-scroll">
          <button 
            onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "dashboard" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <LayoutDashboard size={17} className={activeTab === "dashboard" ? "text-white" : "text-slate-400"} /> Dashboard Summary
          </button>
          
          <div className="pt-3 pb-1 px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Store Operations</div>
          
          <button 
            onClick={() => { setActiveTab("billing"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "billing" ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-extrabold shadow-md shadow-blue-500/25" : "text-slate-600 hover:bg-blue-50/70 hover:text-blue-600"
            }`}
          >
            <Barcode size={17} className={activeTab === "billing" ? "text-white" : "text-slate-400"} /> POS / Billing
          </button>
          <button 
            onClick={() => { setActiveTab("inventory"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "inventory" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <Boxes size={17} className={activeTab === "inventory" ? "text-white" : "text-slate-400"} /> Manage Inventory
          </button>
          <button 
            onClick={() => { setActiveTab("orders"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "orders" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <ShoppingBag size={17} className={activeTab === "orders" ? "text-white" : "text-slate-400"} /> Patient Orders
            {pendingOrdersCount > 0 && (
              <span className="ml-auto bg-amber-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full shrink-0">
                {pendingOrdersCount} New
              </span>
            )}
          </button>

          <div className="pt-3 pb-1 px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Management & CRM</div>
          
          <button 
            onClick={() => { setActiveTab("customers"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "customers" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <Users size={17} className={activeTab === "customers" ? "text-white" : "text-slate-400"} /> Customers
          </button>
          <button 
            onClick={() => { setActiveTab("whatsapp"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "whatsapp" ? "bg-[#25D366] text-white font-extrabold shadow-md shadow-green-500/25" : "text-slate-600 hover:bg-green-50/70 hover:text-[#25D366]"
            }`}
          >
            <MessageCircle size={17} className={activeTab === "whatsapp" ? "text-white" : "text-slate-400"} /> WhatsApp Blast
          </button>
          <button 
            onClick={() => { setActiveTab("staff"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "staff" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <ClipboardList size={17} className={activeTab === "staff" ? "text-white" : "text-slate-400"} /> Employee Staff
          </button>

          <div className="pt-3 pb-1 px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Analytics & Finance</div>

          <button 
            onClick={() => { setActiveTab("reports"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "reports" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <FileBarChart size={17} className={activeTab === "reports" ? "text-white" : "text-slate-400"} /> Sales / Purchase Reports
          </button>
          <button 
            onClick={() => { setActiveTab("financials"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "financials" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <Banknote size={17} className={activeTab === "financials" ? "text-white" : "text-slate-400"} /> Profit & Loss
          </button>
          <button 
            onClick={() => { setActiveTab("transactions"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "transactions" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <Receipt size={17} className={activeTab === "transactions" ? "text-white" : "text-slate-400"} /> Payment History
          </button>
          <button 
            onClick={() => { setActiveTab("settings"); setMobileMenuOpen(false); }} 
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === "settings" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold shadow-md shadow-amber-500/25" : "text-slate-600 hover:bg-amber-50/70 hover:text-amber-700"
            }`}
          >
            <Settings size={17} className={activeTab === "settings" ? "text-white" : "text-slate-400"} /> Store Settings
          </button>
        </nav>

        {/* Manager User & Sign Out */}
        <div className="p-4 border-t border-slate-200/80 shrink-0 space-y-2 bg-slate-50/80">
          <div className="flex items-center gap-2.5 px-1 py-1">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center text-xs font-black uppercase shadow-xs">
              {currentStore?.manager ? currentStore.manager.split(" ").slice(-1)[0][0] : "PM"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black text-slate-800 truncate">{currentStore?.manager || "Store Manager"}</p>
              <p className="text-[10px] text-slate-400 truncate">{currentStore?.phone}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("mediverse_session");
              window.location.href = "/auth.html";
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold cursor-pointer transition-colors"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Body */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[72px] bg-white/85 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-8 shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-3.5 min-w-0">
            <button 
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="h-10 w-10 bg-gradient-to-tr from-amber-500 to-yellow-400 rounded-xl flex items-center justify-center text-slate-950 shadow-xs shrink-0">
              <Building2 size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 truncate">
                <h2 className="text-base font-black text-slate-900 tracking-tight truncate">{currentStore?.name}</h2>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> Verified Pharmacy
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate flex items-center gap-1.5">
                <MapPin size={12} className="text-slate-400 shrink-0" />
                <span className="truncate">{currentStore?.address}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 relative">
            {/* Quick Emergency launcher */}
            <a 
              href="/emergency.html" 
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold transition-all"
            >
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></span>
              SOS 108
            </a>

            {/* Notifications Button */}
            <button 
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className={`h-10 w-10 flex items-center justify-center rounded-xl border transition-colors cursor-pointer relative ${
                showNotifications ? 'bg-amber-50 text-amber-600 border-amber-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/90'
              }`}
            >
              <Bell size={18} />
              <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-amber-500 animate-pulse border-2 border-white"></span>
            </button>
            
            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute top-14 right-14 w-80 bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden z-50 animate-fade-in">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                  <Badge tone="amber">1 New</Badge>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  <div className="p-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <ShoppingBag size={14} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">New Online Order</p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">Received order for Paracetamol 500mg from Patient Portal.</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-1">Just now</p>
                    </div>
                  </div>
                </div>
                <div className="p-2 bg-slate-50 border-t border-slate-100 text-center">
                  <button onClick={() => setShowNotifications(false)} className="text-xs font-bold text-blue-600 hover:text-blue-700 p-1 cursor-pointer">Mark all as read</button>
                </div>
              </div>
            )}

            {/* Manager Avatar Pill */}
            <div className="h-10 px-3 bg-slate-50 border border-slate-200/90 rounded-xl flex items-center gap-2 cursor-pointer hover:bg-slate-100 transition-colors">
              <div className="h-6 w-6 rounded-lg bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center text-[10px] font-black uppercase">
                {currentStore?.manager ? currentStore.manager.split(" ").slice(-1)[0][0] : "PM"}
              </div>
              <span className="text-xs font-bold text-slate-700 hidden sm:block pr-1">{currentStore?.manager || "Manager"}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto overflow-y-auto">
          {activeTab === "dashboard" && (
            <div className="space-y-6 mv-fade-up">
              
              {/* Personalized Command Banner */}
              <div className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-500/20 via-yellow-500/10 to-transparent rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/4" />
                
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold mb-3">
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping"></span>
                      NABH Licensed Pharmacy · Lic #MH-PH-89412
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {currentStore?.name}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl font-medium">
                      Managed by <span className="text-slate-200 font-bold">{currentStore?.manager}</span> · Real-time stock automation, customer prescription dispatch, and digital ledgers.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <PrimaryButton 
                      onClick={() => setActiveTab("billing")} 
                      icon={Barcode}
                      className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black shadow-md shadow-amber-500/20 border-none"
                    >
                      Quick POS Billing
                    </PrimaryButton>
                    <GhostButton 
                      onClick={() => setActiveTab("orders")}
                      icon={ShoppingBag}
                      className="bg-white/10 hover:bg-white/20 text-white border-white/20"
                    >
                      View Orders ({pendingOrdersCount})
                    </GhostButton>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Wallet} label="Total Store Revenue" value={`₹${totalSales.toLocaleString()}`} sub="From all bills & orders" tone="blue" />
                <StatCard icon={FileBarChart} label="Gross Profit" value={`₹${grossProfit.toLocaleString()}`} sub="Revenue minus purchase costs" tone={grossProfit >= 0 ? "emerald" : "rose"} />
                <StatCard icon={Users} label="Total Customers" value={totalCustomers} sub="Registered in CRM" tone="emerald" />
                <StatCard icon={AlertTriangle} label="Low Stock Items" value={lowStockCount} sub="Medicines < 100 units" tone={lowStockCount > 0 ? "amber" : "emerald"} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Revenue Chart */}
                <SectionCard title="Revenue Trends (INR)" icon={FileBarChart} className="lg:col-span-2">
                  <div className="h-64 pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.01}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} width={45} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: 12 }} />
                        <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#revenueGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </SectionCard>

                {/* Stock Warning Box */}
                <SectionCard title="Stock Status & Reorders" icon={AlertTriangle}>
                  <div className="space-y-3">
                    {currentStore?.inventory.filter(item => item.qty < 100).length === 0 ? (
                      <div className="text-center py-8">
                        <CheckCircle2 size={32} className="text-emerald-500 mx-auto mb-2" />
                        <p className="text-xs font-bold text-slate-700">All medicines healthy</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Sufficient stock in all categories</p>
                      </div>
                    ) : (
                      currentStore.inventory.filter(item => item.qty < 100).map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 border border-red-100 bg-red-50/20 rounded-xl">
                          <div>
                            <p className="text-xs font-bold text-slate-800">{item.name}</p>
                            <p className="text-[10px] text-rose-600 font-bold mt-0.5">{item.qty} units left</p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setActiveTab("inventory")}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-extrabold cursor-pointer"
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

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Stocking Card */}
                <SectionCard title="Stock New Medicine" icon={Plus}>
                  <form onSubmit={handleAddMedicine} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Search Medicine Name (RxTerms API)</label>
                      <RxTermsAutocompleteInput 
                        value={medName}
                        onChange={setMedName}
                        placeholder="Type medicine name (e.g. Dolo 650, Benadryl)..."
                        onSelectSuggestion={(val) => setMedName(val)}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Unit Selling Price (₹)</label>
                        <input 
                          required
                          type="number"
                          min="1"
                          placeholder="Price in INR"
                          className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 bg-white font-semibold"
                          value={medPrice}
                          onChange={(e) => setMedPrice(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Stock Quantity</label>
                        <input 
                          required
                          type="number"
                          min="1"
                          placeholder="E.g. 100 doses"
                          className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 bg-white font-semibold"
                          value={medQty}
                          onChange={(e) => setMedQty(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <PrimaryButton type="submit" className="w-full justify-center">
                        Add to Store Inventory
                      </PrimaryButton>
                    </div>
                  </form>
                </SectionCard>

                {/* Catalog Card */}
                <SectionCard title="Active Inventory Catalog" icon={Boxes} className="lg:col-span-2">
                  {/* Multi-Selection Action Bar */}
                  {selectedMeds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 text-slate-900 rounded-2xl px-4 py-3 mb-4 animate-fade-in shadow-sm">
                      <div className="flex items-center gap-2 mr-auto">
                        <div className="h-6 w-6 rounded-lg bg-blue-500 flex items-center justify-center text-white shrink-0">
                          <CheckCircle2 size={13} />
                        </div>
                        <span className="text-sm font-black text-slate-900">{selectedMeds.length} selected</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => { setBulkDiscountInput(""); setShowBulkDiscountModal(true); }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        <Tag size={12} /> Set Discount
                      </button>
                      <button 
                        type="button"
                        onClick={handleBulkDeleteMeds}
                        className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                      <button 
                        type="button"
                        onClick={() => setSelectedMeds([])}
                        className="text-xs font-bold text-slate-400 hover:text-slate-700 px-2 cursor-pointer transition-colors"
                      >
                        ✕ Clear
                      </button>
                    </div>
                  )}

                  <div className="flex items-center relative bg-white rounded-xl border border-slate-200 px-3 py-2 shadow-sm mb-4">
                    <Search size={15} className="text-slate-400 mr-2" />
                    <input 
                      placeholder="Search active catalog..."
                      className="w-full text-xs text-slate-700 bg-transparent outline-none placeholder:text-slate-400"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                    />
                  </div>

                  <div className="text-[10px] text-slate-400 font-bold mb-3 flex items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-ping shrink-0" />
                    Tip: Click rows to select (check/uncheck). Press & hold for 2s to configure custom discount!
                  </div>

                  {filteredInventory.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-12">No stocked medicines matched your query.</p>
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
                                  setSelectedMeds(filteredInventory.map(item => item.name));
                                } else {
                                  setSelectedMeds([]);
                                }
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"
                            />,
                            "Medicine Name", "Unit Price", "Stock Count", "Stock Status", "Actions"
                          ]}
                          rows={filteredInventory}
                          renderRow={(item, idx) => {
                            const isHolding = holdingMedName === item.name;
                            const isSelected = selectedMeds.includes(item.name);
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
                                className={`relative border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors select-none cursor-pointer ${
                                  isSelected ? "bg-blue-50/30 hover:bg-blue-50/50" : ""
                                } ${isHolding ? "bg-blue-50/20 font-bold" : ""}`}
                              >
                                <td className="py-3 px-3 w-10 text-center">
                                  <input 
                                    type="checkbox" 
                                    checked={isSelected}
                                    onChange={() => handleToggleSelectMed(item.name)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"
                                  />
                                </td>
                                <td className="py-3 px-3 font-semibold text-slate-700 relative">
                                  {/* Hold Progress Bar Overlay */}
                                  {isHolding && (
                                    <div 
                                      className="absolute top-0 left-0 h-full bg-blue-500/10 transition-all duration-75 pointer-events-none"
                                      style={{ width: `${holdingPercent}%` }}
                                    />
                                  )}
                                  <div>{item.name}</div>
                                  {item.discount > 0 && (
                                    <span className="inline-flex text-[9px] font-extrabold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded mt-1 animate-pulse border border-blue-100">
                                      {item.discount}% OFF
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-3">
                                  {item.discount > 0 ? (
                                    <div>
                                      <span className="font-bold text-slate-800">₹{item.price}</span>
                                      <span className="text-[10px] text-slate-400 line-through ml-1.5 font-medium font-bold">₹{item.originalPrice}</span>
                                    </div>
                                  ) : (
                                    <span className="font-bold text-slate-800">₹{item.price}</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-slate-500 font-medium">{item.qty} units</td>
                                <td className="py-3 px-3">
                                  {item.qty >= 100 ? (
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
                                      className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                                      title="Edit Price & Stock"
                                    >
                                      <Edit2 size={13} />
                                    </button>
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation(); // prevent triggering row hold
                                        handleDeleteMedicine(item.name);
                                      }}
                                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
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
                          const isHolding = holdingMedName === item.name;
                          const isSelected = selectedMeds.includes(item.name);
                          return (
                            <Card 
                              key={idx}
                              onClick={() => handleRowClick(item)}
                              onMouseDown={() => handleRowStartHold(item)}
                              onMouseUp={() => handleRowEndHold(item)}
                              onTouchStart={() => handleRowStartHold(item)}
                              onTouchEnd={() => handleRowEndHold(item)}
                              className={`p-4 border relative select-none cursor-pointer transition-all ${
                                isSelected ? "border-blue-500/40 bg-blue-50/10 shadow-sm" : "border-slate-100 bg-white"
                              }`}
                            >
                              {/* Checkbox indicator */}
                              <div className="absolute top-4 left-4">
                                <input 
                                  type="checkbox" 
                                  checked={isSelected}
                                  onChange={() => handleToggleSelectMed(item.name)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                                />
                              </div>
                              
                              <div className="pl-7 space-y-2">
                                <div className="flex justify-between items-start">
                                  <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-slate-800 capitalize truncate">{item.name}</h4>
                                    {item.discount > 0 && (
                                      <span className="inline-flex text-[9px] font-extrabold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded mt-1 border border-blue-100">
                                        {item.discount}% OFF
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    {item.qty >= 100 ? (
                                      <Badge tone="emerald">Healthy Stock</Badge>
                                    ) : item.qty > 0 ? (
                                      <Badge tone="amber">Low Stock</Badge>
                                    ) : (
                                      <Badge tone="red">Out of Stock</Badge>
                                    )}
                                  </div>
                                </div>

                                <div className="flex justify-between items-center pt-2.5 border-t border-slate-50 text-xs">
                                  <div>
                                    <span className="text-[10px] text-slate-400 font-medium block">Price</span>
                                    {item.discount > 0 ? (
                                      <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="font-extrabold text-slate-800">₹{item.price}</span>
                                        <span className="text-[9px] text-slate-400 line-through font-bold">₹{item.originalPrice}</span>
                                      </div>
                                    ) : (
                                      <span className="font-extrabold text-slate-800 mt-0.5 block">₹{item.price}</span>
                                    )}
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-slate-400 font-medium block">Quantity</span>
                                    <span className="font-bold text-slate-700 mt-0.5 block">{item.qty} units</span>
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
                                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer border border-slate-100 bg-slate-50/50"
                                      title="Edit Price & Stock"
                                    >
                                      <Edit2 size={12} />
                                    </button>
                                    <button 
                                      type="button" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteMedicine(item.name);
                                      }}
                                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer border border-slate-100 bg-slate-50/50"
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

              <Card className="bg-white p-5 space-y-4">
                {currentStore?.orders.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-12">No prescription orders placed yet for this pharmacy location.</p>
                ) : (
                  <>
                    {/* Desktop View */}
                    <div className="hidden md:block">
                      <Table 
                        columns={["Order ID", "Date", "Patient Name", "Ordered Items", "Total Paid", "Status", "Quick Actions"]}
                        rows={currentStore.orders}
                        renderRow={(ord, idx) => (
                          <tr key={idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                            <td className="py-3.5 px-3 font-semibold text-slate-600">{ord.id}</td>
                            <td className="py-3.5 px-3 text-slate-500 font-medium">{ord.date}</td>
                            <td className="py-3.5 px-3 text-slate-700 font-bold">{ord.patient}</td>
                            <td className="py-3.5 px-3 text-slate-500 font-medium max-w-xs truncate">{ord.items}</td>
                            <td className="py-3.5 px-3 font-extrabold text-slate-800">₹{ord.total}</td>
                            <td className="py-3.5 px-3">
                              <Badge tone={
                                ord.status === "Delivered" ? "emerald" :
                                ord.status === "Out for Delivery" ? "blue" : "amber"
                              }>
                                {ord.status}
                              </Badge>
                            </td>
                            <td className="py-3.5 px-3">
                              <div className="flex gap-1.5">
                                {ord.status === "Pending" && (
                                  <button 
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Out for Delivery")}
                                    className="px-2 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                                  >
                                    Dispatch Courier
                                  </button>
                                )}
                                {ord.status === "Out for Delivery" && (
                                  <button 
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                                    className="px-2 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                                  >
                                    Mark Delivered
                                  </button>
                                )}
                                {ord.status === "Delivered" && (
                                  <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1">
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
                        const statusTone = ord.status === "Delivered" ? "emerald" : ord.status === "Out for Delivery" ? "blue" : "amber";
                        const statusColor = ord.status === "Delivered" ? "bg-emerald-500" : ord.status === "Out for Delivery" ? "bg-blue-500" : "bg-amber-500";
                        return (
                          <div key={idx} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            {/* Card Header */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50 bg-slate-50/50">
                              <div className="flex items-center gap-2">
                                <div className={`h-2 w-2 rounded-full ${statusColor} shrink-0`} />
                                <span className="text-xs font-extrabold text-slate-700 tracking-tight">{ord.id}</span>
                              </div>
                              <Badge tone={statusTone}>{ord.status}</Badge>
                            </div>

                            {/* Card Body */}
                            <div className="px-4 py-3 space-y-2.5">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-400 font-medium">Patient</span>
                                <span className="text-slate-800 font-extrabold text-right">{ord.patient}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-400 font-medium">Date</span>
                                <span className="text-slate-600 font-semibold">{ord.date}</span>
                              </div>
                              <div className="text-xs">
                                <span className="text-slate-400 font-medium block mb-1">Items</span>
                                <p className="text-slate-700 font-semibold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 leading-relaxed text-[11px]">{ord.items}</p>
                              </div>
                            </div>

                            {/* Card Footer */}
                            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-50 bg-slate-50/30">
                              <div>
                                <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wide">Total</span>
                                <span className="text-base font-extrabold text-slate-900">₹{ord.total}</span>
                              </div>
                              <div>
                                {ord.status === "Pending" && (
                                  <button
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Out for Delivery")}
                                    className="px-3.5 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm shadow-blue-200"
                                  >
                                    Dispatch →
                                  </button>
                                )}
                                {ord.status === "Out for Delivery" && (
                                  <button
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                                    className="px-3.5 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm shadow-emerald-200"
                                  >
                                    Mark Delivered
                                  </button>
                                )}
                                {ord.status === "Delivered" && (
                                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-extrabold bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-xl">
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
                <Card className="p-6 bg-white space-y-4">
                  <h3 className="mv-display font-extrabold text-slate-800 text-sm pb-2 border-b border-slate-50 flex items-center gap-1.5">
                    <Settings size={16} className="text-blue-500" /> Edit Store Profile Details
                  </h3>
                  <form onSubmit={handleUpdateStoreDetails} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Store Name</label>
                      <input 
                        required
                        type="text"
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 font-semibold"
                        value={editStoreName}
                        onChange={(e) => setEditStoreName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Store Manager Name</label>
                      <input 
                        required
                        type="text"
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 font-semibold"
                        value={editStoreManager}
                        onChange={(e) => setEditStoreManager(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Contact Number</label>
                      <input 
                        required
                        type="text"
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 font-semibold"
                        value={editStorePhone}
                        onChange={(e) => setEditStorePhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Store Location Address</label>
                      <textarea 
                        required
                        rows="3"
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 font-semibold resize-none"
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
              
              <Card className="bg-white p-5 space-y-5">
                {/* Search & Filters Row */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                  
                  {/* Amount Search */}
                  <div className="w-full md:w-72 flex items-center relative bg-white rounded-xl border border-slate-200 px-3 py-2.5 shadow-sm">
                    <Receipt size={15} className="text-slate-400 mr-2 shrink-0" />
                    <input 
                      type="text"
                      placeholder="Find by amount (INR)..."
                      className="w-full text-xs text-slate-700 bg-transparent outline-none placeholder:text-slate-400 font-medium"
                      value={txSearchAmount}
                      onChange={(e) => setTxSearchAmount(e.target.value)}
                    />
                    {txSearchAmount && (
                      <button onClick={() => setTxSearchAmount("")} className="text-xs text-slate-400 hover:text-slate-600 font-bold ml-1.5">
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Filter & Sort Controls */}
                  <div className="w-full flex-1 flex flex-wrap items-center gap-3 justify-end">
                    
                    {/* Time Frame selector */}
                    <div className="flex bg-slate-100 p-1 rounded-xl">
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
                              ? "bg-white text-slate-800 shadow-sm" 
                              : "text-slate-500 hover:text-slate-700"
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
                  <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100/60 mv-fade-up">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">From:</span>
                      <input 
                        type="date"
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-blue-100 bg-white text-slate-700 font-semibold"
                        value={txStartDate}
                        onChange={(e) => setTxStartDate(e.target.value)}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">To:</span>
                      <input 
                        type="date"
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-blue-100 bg-white text-slate-700 font-semibold"
                        value={txEndDate}
                        onChange={(e) => setTxEndDate(e.target.value)}
                      />
                    </div>
                    
                    <div className="flex items-center gap-2 ml-auto">
                      {filteredTransactions.length > 0 && (
                        <button 
                          type="button" 
                          onClick={handleDownloadReport}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-all shadow-sm hover:shadow cursor-pointer"
                        >
                          <Download size={13} /> Download PDF Report
                        </button>
                      )}
                      {(txStartDate || txEndDate) && (
                        <button 
                          type="button" 
                          onClick={() => { setTxStartDate(""); setTxEndDate(""); }}
                          className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded-lg transition-all"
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
                    <Receipt className="mx-auto text-slate-300 h-10 w-10 animate-bounce" />
                    <p className="text-xs text-slate-400 font-bold">No settlements found matching the criteria.</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table View */}
                    <div className="hidden md:block">
                      <Table 
                        columns={["Settlement Date", "Patient Name", "Payment Method", "Amount Settled", "Status", "Receipt"]}
                        rows={filteredTransactions}
                        renderRow={(tx, idx) => (
                          <tr key={idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                            <td className="py-3.5 px-3 text-slate-500 font-medium">{new Date(tx.date).toLocaleDateString()}</td>
                            <td className="py-3.5 px-3 text-slate-700 font-bold">{tx.patient}</td>
                            <td className="py-3.5 px-3">
                              <Badge tone="slate">{tx.type}</Badge>
                            </td>
                            <td className="py-3.5 px-3 font-extrabold text-slate-800">₹{tx.amount}</td>
                            <td className="py-3.5 px-3">
                              <Badge tone={tx.status === "Success" ? "emerald" : "red"}>
                                {tx.status}
                              </Badge>
                            </td>
                            <td className="py-3.5 px-3">
                              <button 
                                type="button"
                                onClick={() => handleDownloadSingleReceipt(tx)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 px-2 py-1.5 rounded-lg transition-all cursor-pointer"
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
                        <Card key={idx} className="p-4 border border-slate-100 bg-white space-y-3 shadow-sm">
                          <div className="flex justify-between items-start">
                            <div>
                              <Badge tone={tx.status === "Success" ? "emerald" : "red"}>
                                {tx.status}
                              </Badge>
                            </div>
                          </div>

                          <div className="text-xs space-y-1.5">
                            <div>
                              <span className="text-slate-400 font-semibold">Settled Date: </span>
                              <span className="text-slate-500 font-semibold">{new Date(tx.date).toLocaleDateString()}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-semibold">Patient: </span>
                              <span className="text-slate-700 font-extrabold">{tx.patient}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-semibold">Payment Method: </span>
                              <Badge tone="slate" className="scale-90 origin-left mt-0.5">{tx.type}</Badge>
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                            <div>
                              <span className="text-[10px] text-slate-400 font-bold block uppercase">Amount Settled</span>
                              <span className="text-sm font-extrabold text-slate-800">₹{tx.amount}</span>
                            </div>
                            <button 
                              type="button"
                              onClick={() => handleDownloadSingleReceipt(tx)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 px-3 py-2 rounded-xl transition-all cursor-pointer border border-blue-100"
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
          {activeTab === "customers" && (
            <MedicalCustomers currentStore={currentStore} />
          )}
          {activeTab === "whatsapp" && (
            <MedicalCustomers currentStore={currentStore} />
          )}
        </main>
      </div>

      {/* Discount Modal Overlay */}
      {discountModalMed && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <Card className="w-full max-w-sm p-6 bg-white space-y-4 shadow-2xl relative">
            <button 
              type="button"
              onClick={() => setDiscountModalMed(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            
            <div className="text-center pb-2 border-b border-slate-50">
              <h3 className="mv-display font-extrabold text-slate-800 text-base">Configure Discount</h3>
              <p className="text-[11px] text-slate-400 mt-1 capitalize font-medium">{discountModalMed.name}</p>
            </div>

            <form onSubmit={handleSaveDiscount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 animate-pulse">
                  Base Price: <span className="text-slate-800 font-bold">₹{discountModalMed.originalPrice || discountModalMed.price}</span>
                </label>
                <div className="relative flex items-center bg-white rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
                  <input 
                    required
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Enter discount percentage (e.g. 10)"
                    className="w-full text-xs px-3.5 py-2.5 bg-transparent border-0 outline-none text-slate-700 font-semibold"
                    value={discountPercentInput}
                    onChange={(e) => setDiscountPercentInput(e.target.value)}
                  />
                  <span className="absolute right-3.5 text-xs font-bold text-slate-400">% OFF</span>
                </div>
                {discountPercentInput && !isNaN(parseFloat(discountPercentInput)) && (
                  <p className="text-[10px] text-blue-600 font-bold mt-1.5">
                    New Selling Price: ₹{Math.round((discountModalMed.originalPrice || discountModalMed.price) * (1 - parseFloat(discountPercentInput) / 100))}
                  </p>
                )}
              </div>

              <div className="flex gap-2.5 pt-2">
                <GhostButton 
                  type="button" 
                  className="flex-1 justify-center border-red-100 hover:border-red-200 text-red-600 hover:bg-red-50/50"
                  onClick={() => {
                    setStoresData(prev => {
                      const store = prev[selectedStoreId];
                      const updatedInv = store.inventory.map(item => {
                        if (item.name === discountModalMed.name) {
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
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <Card className="w-full max-w-sm p-6 bg-white space-y-4 shadow-2xl relative">
            <button 
              type="button"
              onClick={() => setEditPriceModalMed(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer border-0 bg-transparent"
            >
              <X size={16} />
            </button>
            
            <div className="text-center pb-2 border-b border-slate-50">
              <h3 className="mv-display font-extrabold text-slate-800 text-base">Update Unit Price & Stock</h3>
              <p className="text-[11px] text-slate-400 mt-1 capitalize font-medium">{editPriceModalMed.name}</p>
            </div>

            <form onSubmit={handleSavePriceEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Original Unit Price (₹)</label>
                <input 
                  required
                  type="number"
                  min="1"
                  placeholder="Price in INR"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 bg-white font-semibold"
                  value={editPriceInput}
                  onChange={(e) => setEditPriceInput(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Stock Count (Units)</label>
                <input 
                  required
                  type="number"
                  min="0"
                  placeholder="Available quantity"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-blue-200 text-slate-700 bg-white font-semibold"
                  value={editQtyInput}
                  onChange={(e) => setEditQtyInput(e.target.value)}
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <GhostButton 
                  type="button" 
                  className="flex-1 justify-center border-slate-200 text-slate-500 hover:bg-slate-50"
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
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <Card className="w-full max-w-sm p-6 bg-white space-y-4 shadow-2xl relative">
            <button 
              type="button"
              onClick={() => setShowBulkDiscountModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer border-0 bg-transparent"
            >
              <X size={16} />
            </button>
            
            <div className="text-center pb-2 border-b border-slate-50">
              <h3 className="mv-display font-extrabold text-slate-800 text-base">Apply Bulk Discount</h3>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">Applying discount to {selectedMeds.length} items</p>
            </div>

            <form onSubmit={handleApplyBulkDiscount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Discount Percentage (% OFF)</label>
                <div className="relative flex items-center bg-white rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
                  <input 
                    required
                    type="number"
                    min="0"
                    max="100"
                    placeholder="E.g. 15"
                    className="w-full text-xs px-3.5 py-2.5 bg-transparent border-0 outline-none text-slate-700 font-semibold"
                    value={bulkDiscountInput}
                    onChange={(e) => setBulkDiscountInput(e.target.value)}
                  />
                  <span className="absolute right-3.5 text-xs font-bold text-slate-400">% OFF</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <GhostButton 
                  type="button" 
                  className="flex-1 justify-center border-slate-200 text-slate-500 hover:bg-slate-50"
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
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Building2 size={20} />
                </div>
                <div>
                  <h2 className="mv-display font-extrabold text-slate-900 text-base leading-tight">Register New Store</h2>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">Add a new medical shop to your network</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setShowAddStoreModal(false); setNewStoreName(""); setNewStoreAddress(""); setNewStoreManager(""); setNewStorePhone(""); }}
                className="h-8 w-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition-all cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleAddNewStore} className="p-6 space-y-4">
              {/* Store Name */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Store / Shop Name <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
                  <Building2 size={14} className="text-slate-400 mr-2 shrink-0" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. Apollo Pharmacy, Koramangala"
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-slate-700 font-semibold placeholder:font-normal placeholder:text-slate-400"
                    value={newStoreName}
                    onChange={(e) => setNewStoreName(e.target.value)}
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Store Address <span className="text-red-500">*</span>
                </label>
                <div className="flex items-start bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
                  <MapPin size={14} className="text-slate-400 mr-2 shrink-0 mt-2.5" />
                  <textarea
                    required
                    rows={2}
                    placeholder="Full street address, area, city & pin code"
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-slate-700 font-semibold resize-none placeholder:font-normal placeholder:text-slate-400"
                    value={newStoreAddress}
                    onChange={(e) => setNewStoreAddress(e.target.value)}
                  />
                </div>
              </div>

              {/* Manager Name */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Shop Manager Name <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
                  <User size={14} className="text-slate-400 mr-2 shrink-0" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-slate-700 font-semibold placeholder:font-normal placeholder:text-slate-400"
                    value={newStoreManager}
                    onChange={(e) => setNewStoreManager(e.target.value)}
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
                  <span className="text-slate-400 text-xs mr-1 font-bold shrink-0">+91</span>
                  <input
                    required
                    type="tel"
                    placeholder="98XXXXXXXX"
                    maxLength={10}
                    className="w-full text-xs py-2.5 bg-transparent border-0 outline-none text-slate-700 font-semibold placeholder:font-normal placeholder:text-slate-400"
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
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-200 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus size={13} /> Register Store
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




