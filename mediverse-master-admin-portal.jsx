import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  Building2,
  Stethoscope,
  CalendarClock,
  Package,
  ShieldAlert,
  Settings,
  Activity,
  Server,
  Database,
  Radio,
  Search,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Ban,
  RefreshCw,
  LogOut,
  Menu,
  X,
  AlertTriangle,
  ShieldCheck,
  UserCheck,
  Layers,
  Clock,
  IndianRupee,
  FileText,
  Sliders,
  Megaphone,
  ChevronRight,
  Lock
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { BACKEND_URL } from "./apiConfig";
import MediVerseFooter from "./mediverse-footer.jsx";

/* ------------------------------------------------------------------ */
/* ATELIER EDITORIAL THEME & CONSTANTS (Zero emojis, SoBo governance) */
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

const ROLE_OPTIONS = [
  "patient",
  "doctor",
  "hospital",
  "clinic",
  "medical",
  "bloodbank",
  "master_admin"
];

const ROLE_LABELS = {
  patient: "Patient",
  doctor: "Doctor",
  hospital: "Hospital Admin",
  clinic: "Clinic",
  medical: "Medical Center",
  bloodbank: "Blood Bank",
  master_admin: "Master Admin"
};

const ROLE_BADGE_CLASSES = {
  patient: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
  doctor: "bg-[#E3ECE8] text-[#2F5D50] border-[#2F5D50]/25",
  hospital: "bg-[#F5ECE4] text-[#9A6B42] border-[#9A6B42]/30",
  clinic: "bg-[#E3ECE8]/75 text-[#2F5D50] border-[#DFD9CE]",
  medical: "bg-[#F5ECE4]/75 text-[#9A6B42] border-[#DFD9CE]",
  bloodbank: "bg-[#FBF1ED] text-[#A95335] border-[#A95335]/30",
  master_admin: "bg-[#121716] text-[#FCFBF8] border-[#121716]"
};

const CHART_COLORS = [
  "#2F5D50",
  "#9A6B42",
  "#A95335",
  "#181C1A",
  "#7A827D",
  "#4F796B",
  "#C08B5C"
];

const APPOINTMENT_STATUSES = [
  "scheduled",
  "confirmed",
  "checked-in",
  "serving",
  "completed",
  "cancelled"
];

const ORDER_STATUSES = [
  "pending",
  "packed",
  "dispatched",
  "delivered",
  "cancelled"
];

const DEFAULT_CONFIG = {
  maintenanceMode: false,
  allowPublicSignup: true,
  enableQrQueue: true,
  enableRealTimeChat: true,
  announcementEnabled: false,
  announcementSeverity: "info",
  announcementBanner: "",
  landingHeroTitle: "It's all in the MediVerse Platform",
  landingHeroSubtitle:
    "High-quality, personalized healthcare - at your fingertips. Schedule appointments, view records, and order prescription medicines.",
  supportEmail: "priyanshu.shah@somaiya.edu",
  supportPhone: "+91 9920950401"
};

const NAV_ITEMS = [
  { id: "overview", label: "Overview & Analytics", icon: LayoutDashboard },
  { id: "users", label: "Users & Roles", icon: Users },
  { id: "network", label: "Facilities & Staff", icon: Building2 },
  { id: "operations", label: "Appointments & Orders", icon: CalendarClock },
  { id: "audit", label: "System & Audit Logs", icon: FileText },
  { id: "config", label: "Config & Health", icon: Sliders }
];

function getAdminSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function getAuthToken() {
  const sess = getAdminSession();
  return (
    sess?.token ||
    localStorage.getItem("mediverse_token") ||
    (sess?.email ? localStorage.getItem(`token_${sess.email}`) : "") ||
    ""
  );
}

function buildAuthHeaders() {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

function formatCurrency(val) {
  const num = Number(val) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(num);
}

function formatUptime(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const days = Math.floor(total / 86400);
  const hrs = Math.floor((total % 86400) / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (days > 0) return `${days}d ${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  return `${mins}m ${secs}s`;
}

function formatDateTime(value) {
  if (!value) return "--";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function normalizeArray(payload, keys = []) {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    for (const k of keys) {
      if (Array.isArray(payload[k])) return payload[k];
    }
    if (Array.isArray(payload.data)) return payload.data;
    if (Array.isArray(payload.items)) return payload.items;
    if (Array.isArray(payload.rows)) return payload.rows;
  }
  return [];
}

function getStatusBadgeClass(status) {
  const s = String(status || "").toLowerCase();
  if (["active", "completed", "delivered", "verified", "ok", "healthy"].includes(s)) {
    return "bg-[#E3ECE8] text-[#2F5D50] border-[#2F5D50]/25";
  }
  if (["scheduled", "confirmed", "packed", "dispatched", "checked-in", "serving"].includes(s)) {
    return "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]";
  }
  if (["pending", "late", "warning"].includes(s)) {
    return "bg-[#F5ECE4] text-[#9A6B42] border-[#9A6B42]/30";
  }
  if (["suspended", "cancelled", "missed", "error", "critical"].includes(s)) {
    return "bg-[#FBF1ED] text-[#A95335] border-[#A95335]/30";
  }
  return "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]";
}

async function apiRequest(path, options = {}) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers: {
      ...buildAuthHeaders(),
      ...(options.headers || {})
    }
  });
  let data = {};
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    const err = new Error(data.message || data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

/* ------------------------------------------------------------------ */
/* REUSABLE UI PRIMITIVES                                             */
/* ------------------------------------------------------------------ */
function SectionHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h2 className="mv-serif text-2xl sm:text-3xl font-semibold text-[#181C1A] tracking-tight leading-tight">{title}</h2>
        {subtitle && <p className="text-xs text-[#575B56] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

function StatCard({ label, value, hint, icon: Icon, tone = "slate" }) {
  const toneMap = {
    slate: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    sky: "bg-[#EDE8DF] text-[#181C1A] border-[#DFD9CE]",
    emerald: "bg-[#E3ECE8] text-[#2F5D50] border-[#2F5D50]/20",
    amber: "bg-[#F5ECE4] text-[#9A6B42] border-[#9A6B42]/25",
    indigo: "bg-[#E3ECE8] text-[#2F5D50] border-[#2F5D50]/20",
    rose: "bg-[#FBF1ED] text-[#A95335] border-[#A95335]/25"
  };
  return (
    <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-5 transition-colors hover:border-[#9A6B42]/50">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#575B56]">{label}</p>
          <p className="mv-mono text-2xl font-medium text-[#181C1A] mt-2 tracking-tight">{value}</p>
          {hint && <p className="text-[11px] text-[#8A8D86] mt-1">{hint}</p>}
        </div>
        <div className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${toneMap[tone] || toneMap.slate}`}>
          <Icon className="h-4.5 w-4.5" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}

function ModalShell({ title, subtitle, onClose, children, maxWidth = "max-w-lg" }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#121716]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl shadow-2xl w-full ${maxWidth} overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#DFD9CE] flex items-center justify-between bg-[#F6F3EC]">
          <div>
            <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">{title}</h3>
            {subtitle && <p className="text-xs text-[#575B56] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#8A8D86] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto mv-scroll">{children}</div>
      </div>
    </div>
  );
}

function ConfirmDialog({ title, message, confirmLabel = "Confirm", tone = "danger", loading, onConfirm, onCancel }) {
  return (
    <ModalShell title={title} onClose={onCancel} maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${tone === "danger" ? "bg-[#FBF1ED] border-[#A95335]/30 text-[#A95335]" : "bg-[#F5ECE4] border-[#9A6B42]/30 text-[#9A6B42]"}`}>
            <AlertTriangle className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <p className="text-sm text-[#575B56] leading-relaxed">{message}</p>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-full border border-[#DFD9CE] text-xs font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-full text-xs font-semibold text-[#FCFBF8] cursor-pointer disabled:opacity-60 ${
              tone === "danger" ? "bg-[#A95335] hover:bg-[#8E432A]" : "bg-[#121716] hover:bg-[#232B29]"
            }`}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[#DFD9CE]/70 last:border-b-0">
      <div>
        <p className="text-sm font-semibold text-[#181C1A]">{label}</p>
        <p className="text-xs text-[#575B56] mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
          checked ? "bg-[#2F5D50]" : "bg-[#DFD9CE]"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#FCFBF8] shadow-xs transition duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MAIN MASTER ADMIN PORTAL                                           */
/* ------------------------------------------------------------------ */
export default function MediVerseMasterAdminPortal() {
  const [session] = useState(() => getAdminSession());
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Global feedback state
  const [toast, setToast] = useState(null);
  const [apiError, setApiError] = useState("");
  const [authError, setAuthError] = useState(false);
  const [loadingMap, setLoadingMap] = useState({});

  // Data stores
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [health, setHealth] = useState(null);

  // Filters & UI sub-states
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userStatusFilter, setUserStatusFilter] = useState("all");

  const [networkSubTab, setNetworkSubTab] = useState("facilities");
  const [deptHospitalFilter, setDeptHospitalFilter] = useState("all");

  const [opsSubTab, setOpsSubTab] = useState("appointments");
  const [opsSearch, setOpsSearch] = useState("");
  const [opsStatusFilter, setOpsStatusFilter] = useState("all");

  const [auditSearch, setAuditSearch] = useState("");
  const [auditActionFilter, setAuditActionFilter] = useState("all");

  const [autoRefreshHealth, setAutoRefreshHealth] = useState(false);
  const [lastHealthRefresh, setLastHealthRefresh] = useState(null);
  const [savingConfig, setSavingConfig] = useState(false);

  // Modals
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [createFacilityOpen, setCreateFacilityOpen] = useState(false);
  const [createDoctorOpen, setCreateDoctorOpen] = useState(false);
  const [createDeptOpen, setCreateDeptOpen] = useState(false);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const setLoadingKey = (key, val) => {
    setLoadingMap((prev) => ({ ...prev, [key]: val }));
  };

  const handleApiFailure = useCallback((err, contextLabel) => {
    if (err.status === 401 || err.status === 403) {
      setAuthError(true);
    }
    setApiError(`${contextLabel}: ${err.message}`);
  }, []);

  const fetchOverview = useCallback(async () => {
    setLoadingKey("overview", true);
    try {
      const data = await apiRequest("/api/master-admin/overview");
      setOverview(data);
      setApiError("");
    } catch (err) {
      handleApiFailure(err, "Overview telemetry");
    } finally {
      setLoadingKey("overview", false);
    }
  }, [handleApiFailure]);

  const fetchUsers = useCallback(async () => {
    setLoadingKey("users", true);
    try {
      const data = await apiRequest("/api/master-admin/users");
      setUsers(normalizeArray(data, ["users"]));
      setApiError("");
    } catch (err) {
      handleApiFailure(err, "Users directory");
    } finally {
      setLoadingKey("users", false);
    }
  }, [handleApiFailure]);

  const fetchNetwork = useCallback(async () => {
    setLoadingKey("network", true);
    try {
      const [facRes, docRes, deptRes] = await Promise.allSettled([
        apiRequest("/api/master-admin/facilities"),
        apiRequest("/api/master-admin/doctors"),
        apiRequest("/api/master-admin/departments")
      ]);
      if (facRes.status === "fulfilled") {
        setFacilities(normalizeArray(facRes.value, ["facilities"]));
      } else {
        handleApiFailure(facRes.reason, "Facilities");
      }
      if (docRes.status === "fulfilled") {
        setDoctors(normalizeArray(docRes.value, ["doctors"]));
      }
      if (deptRes.status === "fulfilled") {
        setDepartments(normalizeArray(deptRes.value, ["departments"]));
      }
    } finally {
      setLoadingKey("network", false);
    }
  }, [handleApiFailure]);

  const fetchOperations = useCallback(async () => {
    setLoadingKey("operations", true);
    try {
      const [aptRes, ordRes] = await Promise.allSettled([
        apiRequest("/api/master-admin/appointments"),
        apiRequest("/api/master-admin/orders")
      ]);
      if (aptRes.status === "fulfilled") {
        setAppointments(normalizeArray(aptRes.value, ["appointments"]));
      } else {
        handleApiFailure(aptRes.reason, "Appointments");
      }
      if (ordRes.status === "fulfilled") {
        setOrders(normalizeArray(ordRes.value, ["orders"]));
      }
    } finally {
      setLoadingKey("operations", false);
    }
  }, [handleApiFailure]);

  const fetchAuditLogs = useCallback(async () => {
    setLoadingKey("audit", true);
    try {
      const data = await apiRequest("/api/master-admin/audit-logs");
      setAuditLogs(normalizeArray(data, ["logs", "auditLogs"]));
      setApiError("");
    } catch (err) {
      handleApiFailure(err, "Audit logs");
    } finally {
      setLoadingKey("audit", false);
    }
  }, [handleApiFailure]);

  const fetchConfigAndHealth = useCallback(async () => {
    setLoadingKey("config", true);
    try {
      const t0 = performance.now();
      const [cfgRes, healthRes] = await Promise.allSettled([
        apiRequest("/api/master-admin/config"),
        apiRequest("/api/master-admin/health")
      ]);
      const rttMs = Math.max(1, Math.round(performance.now() - t0));
      if (cfgRes.status === "fulfilled") {
        const rawCfg = cfgRes.value?.config || cfgRes.value || {};
        setConfig((prev) => ({ ...prev, ...rawCfg }));
      }
      if (healthRes.status === "fulfilled") {
        setHealth({ measuredLatencyMs: rttMs, ...healthRes.value });
        setLastHealthRefresh(new Date());
      } else {
        handleApiFailure(healthRes.reason, "System health");
      }
    } finally {
      setLoadingKey("config", false);
    }
  }, [handleApiFailure]);

  const fetchHealthOnly = useCallback(async () => {
    setLoadingKey("health", true);
    try {
      const t0 = performance.now();
      const data = await apiRequest("/api/master-admin/health");
      const rttMs = Math.max(1, Math.round(performance.now() - t0));
      setHealth({ measuredLatencyMs: rttMs, ...data });
      setLastHealthRefresh(new Date());
    } catch (err) {
      handleApiFailure(err, "System health");
    } finally {
      setLoadingKey("health", false);
    }
  }, [handleApiFailure]);

  const refreshActiveTab = useCallback(() => {
    if (activeTab === "overview") {
      fetchOverview();
      fetchUsers();
      fetchAuditLogs();
    } else if (activeTab === "users") {
      fetchUsers();
    } else if (activeTab === "network") {
      fetchNetwork();
    } else if (activeTab === "operations") {
      fetchOperations();
    } else if (activeTab === "audit") {
      fetchAuditLogs();
    } else if (activeTab === "config") {
      fetchConfigAndHealth();
    }
  }, [activeTab, fetchOverview, fetchUsers, fetchAuditLogs, fetchNetwork, fetchOperations, fetchConfigAndHealth]);

  useEffect(() => {
    refreshActiveTab();
  }, [refreshActiveTab]);

  useEffect(() => {
    if (!autoRefreshHealth || activeTab !== "config") return;
    const timer = setInterval(() => {
      fetchHealthOnly();
    }, 10000);
    return () => clearInterval(timer);
  }, [autoRefreshHealth, activeTab, fetchHealthOnly]);

  const handleLogout = () => {
    localStorage.removeItem("mediverse_session");
    localStorage.removeItem("mediverse_token");
    window.location.replace("/auth.html?role=master_admin");
  };

  /* -------------------- USER ACTIONS -------------------- */
  const handleVerifyUser = async (user) => {
    try {
      await apiRequest(`/api/master-admin/users/${user.id}`, {
        method: "PUT",
        body: JSON.stringify({ isVerified: true })
      });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isVerified: true } : u)));
      notify(`Verified account for ${user.name}.`);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleToggleSuspendUser = async (user) => {
    const nextStatus = user.accountStatus === "suspended" ? "active" : "suspended";
    try {
      await apiRequest(`/api/master-admin/users/${user.id}`, {
        method: "PUT",
        body: JSON.stringify({ accountStatus: nextStatus })
      });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, accountStatus: nextStatus } : u)));
      notify(`User ${user.name} is now ${nextStatus}.`);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleDeleteUser = async (user) => {
    setConfirmState({
      title: "Delete User Account",
      message: `Permanently delete ${user.name} (${user.email})? This action removes database access and cannot be undone.`,
      confirmLabel: "Delete User",
      tone: "danger",
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        try {
          await apiRequest(`/api/master-admin/users/${user.id}`, { method: "DELETE" });
          setUsers((prev) => prev.filter((u) => u.id !== user.id));
          setConfirmState(null);
          notify(`Deleted user ${user.name}.`);
        } catch (err) {
          setConfirmState(null);
          notify(err.message, "error");
        }
      }
    });
  };

  /* -------------------- NETWORK ACTIONS -------------------- */
  const handleVerifyDoctor = async (doc) => {
    try {
      await apiRequest(`/api/master-admin/doctors/${doc.id}/verify`, {
        method: "PUT",
        body: JSON.stringify({ isVerified: true })
      });
      setDoctors((prev) => prev.map((d) => (d.id === doc.id ? { ...d, isVerified: true } : d)));
      notify(`Doctor ${doc.name} verified.`);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleVerifyFacility = async (fac) => {
    try {
      await apiRequest(`/api/master-admin/facilities/${fac.id}/verify`, {
        method: "PUT",
        body: JSON.stringify({ isVerified: true, accountStatus: "active" })
      });
      setFacilities((prev) => prev.map((f) => (f.id === fac.id ? { ...f, isVerified: true, accountStatus: "active" } : f)));
      notify(`Facility ${fac.facilityName || fac.name} verified.`);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleDeleteDepartment = (dept) => {
    setConfirmState({
      title: "Remove Hospital Department",
      message: `Delete department "${dept.name}" (Head: ${dept.headDoctor || "Unassigned"})?`,
      confirmLabel: "Delete Department",
      tone: "danger",
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        try {
          await apiRequest(`/api/master-admin/departments/${dept.id}`, { method: "DELETE" });
          setDepartments((prev) => prev.filter((d) => d.id !== dept.id));
          setConfirmState(null);
          notify(`Removed department ${dept.name}.`);
        } catch (err) {
          setConfirmState(null);
          notify(err.message, "error");
        }
      }
    });
  };

  /* -------------------- OPERATIONS ACTIONS -------------------- */
  const handleUpdateAppointmentStatus = async (apt, status) => {
    try {
      await apiRequest(`/api/master-admin/appointments/${apt.id}`, {
        method: "PUT",
        body: JSON.stringify({ status })
      });
      setAppointments((prev) => prev.map((a) => (a.id === apt.id ? { ...a, status } : a)));
      notify(`Appointment #${apt.id} updated to ${status}.`);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleUpdateOrderStatus = async (order, status) => {
    try {
      await apiRequest(`/api/master-admin/orders/${order.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status })
      });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      notify(`Order ${order.orderNumber || order.id} updated to ${status}.`);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  /* -------------------- CONFIG ACTIONS -------------------- */
  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await apiRequest("/api/master-admin/config", {
        method: "PUT",
        body: JSON.stringify(config)
      });
      const updated = res?.config || config;
      setConfig((prev) => ({ ...prev, ...updated }));
      notify("Platform configuration saved.");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSavingConfig(false);
    }
  };

  /* -------------------- DERIVED DATA -------------------- */
  const kpis = useMemo(() => {
    const raw = overview?.kpis || overview?.stats || overview || {};
    const facilityCount =
      raw.hospitalsAndClinics ??
      raw.totalFacilities ??
      (Number(raw.hospitals || 0) + Number(raw.clinics || 0) ||
        users.filter((u) => ["hospital", "clinic", "medical"].includes(u.role)).length);
    const verifiedDocs =
      raw.verifiedDoctors ??
      users.filter((u) => u.role === "doctor" && u.isVerified).length;
    const totalAppointments =
      typeof raw.appointments === "object" && raw.appointments !== null
        ? Number(raw.appointments.total ?? 0)
        : Number(raw.totalAppointments ?? raw.appointments ?? appointments.length);
    const totalOrders =
      typeof raw.medicineOrders === "object" && raw.medicineOrders !== null
        ? Number(raw.medicineOrders.total ?? 0)
        : Number(raw.totalMedicineOrders ?? raw.medicineOrders ?? raw.orders ?? orders.length);
    const platformRevenue =
      typeof raw.revenue === "object" && raw.revenue !== null
        ? Number(raw.revenue.totalRevenue ?? 0)
        : Number(raw.platformRevenue ?? raw.totalRevenue ?? raw.revenue ?? 0);
    return {
      totalUsers: Number(raw.totalUsers ?? users.length),
      hospitalsAndClinics: facilityCount,
      verifiedDoctors: verifiedDocs,
      totalAppointments,
      totalOrders,
      platformRevenue
    };
  }, [overview, users, appointments.length, orders.length]);

  const trendData = useMemo(() => {
    const rawTrends =
      overview?.trends ||
      overview?.activityTrends ||
      overview?.revenueTrends ||
      overview?.monthlyTrends ||
      [];
    if (Array.isArray(rawTrends) && rawTrends.length > 0) {
      return rawTrends.map((item, idx) => ({
        label: item.label || item.date || item.month || item.day || `P${idx + 1}`,
        revenue: Number(item.revenue ?? item.amount ?? 0),
        appointments: Number(item.appointments ?? item.bookings ?? item.count ?? 0),
        orders: Number(item.orders ?? item.medicineOrders ?? 0)
      }));
    }
    return [{ label: "Current", revenue: Number(kpis.platformRevenue) || 0, appointments: Number(kpis.totalAppointments) || 0, orders: Number(kpis.totalOrders) || 0 }];
  }, [overview, kpis]);

  const roleDistribution = useMemo(() => {
    const rawDist =
      overview?.kpis?.byRole ||
      overview?.roleDistribution ||
      overview?.rolesBreakdown ||
      overview?.usersByRole;
    if (Array.isArray(rawDist) && rawDist.length > 0) {
      return rawDist
        .map((r) => ({
          name: ROLE_LABELS[r.role || r.name] || r.name || r.role,
          value: Number(r.count ?? r.value ?? 0)
        }))
        .filter((r) => r.value > 0);
    }
    if (rawDist && typeof rawDist === "object" && !Array.isArray(rawDist)) {
      return Object.entries(rawDist)
        .map(([k, v]) => ({ name: ROLE_LABELS[k] || k, value: Number(v) || 0 }))
        .filter((r) => r.value > 0);
    }
    const counts = {};
    users.forEach((u) => {
      const key = u.role || "unknown";
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([k, v]) => ({ name: ROLE_LABELS[k] || k, value: v }))
      .filter((r) => r.value > 0);
  }, [overview, users]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== "all" && u.role !== userRoleFilter) return false;
      if (userStatusFilter === "active" && u.accountStatus !== "active") return false;
      if (userStatusFilter === "suspended" && u.accountStatus !== "suspended") return false;
      if (userStatusFilter === "unverified" && u.isVerified) return false;
      if (!q) return true;
      const hay = [u.name, u.email, u.phone, u.hospitalId, u.clinicId, u.medicalCenterId, u.doctorId]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [users, userSearch, userRoleFilter, userStatusFilter]);

  const doctorList = useMemo(() => {
    if (doctors.length > 0) return doctors;
    return users.filter((u) => u.role === "doctor");
  }, [doctors, users]);

  const hospitalOptions = useMemo(() => {
    const fromFacilities = facilities.filter((f) => f.role === "hospital" || f.hospitalId || f.type?.toLowerCase().includes("hospital"));
    const fromUsers = users.filter((u) => u.role === "hospital");
    const combined = [...fromFacilities, ...fromUsers];
    const seen = new Set();
    return combined.filter((h) => {
      const hid = h.hospitalId || String(h.userId || h.id || "");
      if (!hid || seen.has(hid)) return false;
      seen.add(hid);
      return true;
    });
  }, [facilities, users]);

  const filteredDepartments = useMemo(() => {
    if (deptHospitalFilter === "all") return departments;
    return departments.filter((d) => String(d.hospitalId || "") === deptHospitalFilter);
  }, [departments, deptHospitalFilter]);

  const filteredAppointments = useMemo(() => {
    const q = opsSearch.trim().toLowerCase();
    return appointments.filter((a) => {
      if (opsStatusFilter !== "all" && String(a.status || "").toLowerCase() !== opsStatusFilter) return false;
      if (!q) return true;
      const hay = [a.id, a.patientName, a.patientEmail, a.patientPhone, a.doctorName, a.doctorId, a.hospitalId, a.clinicId]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [appointments, opsSearch, opsStatusFilter]);

  const filteredOrders = useMemo(() => {
    const q = opsSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (opsStatusFilter !== "all" && String(o.status || "").toLowerCase() !== opsStatusFilter) return false;
      if (!q) return true;
      const hay = [o.orderNumber, o.id, o.patientName, o.patientEmail, o.medicalName, o.medicalCenterId, o.deliveryAddress]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, opsSearch, opsStatusFilter]);

  const auditActions = useMemo(() => {
    const base = ["LOGIN", "APPOINTMENT_BOOKED", "ROLE_UPDATE", "CONSULTATION"];
    const dynamic = auditLogs.map((l) => l.action).filter(Boolean);
    return Array.from(new Set([...base, ...dynamic]));
  }, [auditLogs]);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (auditActionFilter !== "all" && l.action !== auditActionFilter) return false;
      if (!q) return true;
      const hay = [l.action, l.userId, l.hospitalId, l.entityType, l.entityId]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [auditLogs, auditSearch, auditActionFilter]);

  /* ------------------------------------------------------------------ */
  /* SIDEBAR COMPONENT                                                  */
  /* ------------------------------------------------------------------ */
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#FCFBF8] text-[#181C1A]">
      <div className="px-5 h-16 border-b border-[#DFD9CE] flex items-center justify-between shrink-0">
        <a href="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[#121716] text-[#FCFBF8] flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4.5 w-4.5" strokeWidth={1.5} />
          </div>
          <div>
            <div className="mv-serif text-lg font-semibold tracking-tight text-[#181C1A] leading-none">MediVerse Ai</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A6B42] mt-1">
              Executive Governance
            </div>
          </div>
        </a>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="px-3 py-5 flex-1 space-y-1 overflow-y-auto mv-scroll">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A8D86]">
          Governance Modules
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileDrawerOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-r-xl text-xs font-semibold transition-all cursor-pointer border-l-[3px] ${
                active
                  ? "border-l-[#2F5D50] bg-[#EDE8DF] text-[#181C1A]"
                  : "border-l-transparent text-[#575B56] hover:bg-[#F6F3EC] hover:text-[#181C1A]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#2F5D50]" : "text-[#8A8D86]"}`} strokeWidth={1.5} />
                <span>{item.label}</span>
              </span>
              {active && <ChevronRight className="h-3.5 w-3.5 text-[#2F5D50]" strokeWidth={1.5} />}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#DFD9CE] space-y-3 shrink-0">
        <div className="bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl p-3.5">
          <div className="text-xs font-semibold text-[#181C1A] truncate">
            {session?.name || "Platform Owner"}
          </div>
          <div className="text-[11px] text-[#575B56] truncate mt-0.5">
            {session?.email || "master@mediverse.ai"}
          </div>
          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E3ECE8] text-[#2F5D50] border border-[#2F5D50]/20 text-[10px] font-semibold uppercase tracking-wider">
            <Lock className="h-3 w-3" strokeWidth={1.5} /> Root Authority
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#575B56] hover:text-[#A95335] hover:border-[#A95335]/40 hover:bg-[#FBF1ED] transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.5} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  /* ------------------------------------------------------------------ */
  /* RENDER                                                             */
  /* ------------------------------------------------------------------ */
  return (
    <div className="mv-root min-h-screen bg-[#F6F3EC] text-[#181C1A] flex">
      <style>{FONTS}</style>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen border-r border-[#DFD9CE] bg-[#FCFBF8]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#121716]/55 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl border-r border-[#DFD9CE]">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Governance Bar */}
        <header className="sticky top-0 z-30 bg-[#FCFBF8]/90 backdrop-blur-md border-b border-[#DFD9CE] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <div className="min-w-0">
              <h1 className="mv-serif text-lg sm:text-xl font-semibold text-[#181C1A] truncate leading-tight">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Master Admin Console"}
              </h1>
              <p className="text-[11px] text-[#575B56] hidden sm:block">
                MediVerse Clinical &amp; Infrastructure Governance Plane
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {config.maintenanceMode && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5ECE4] text-[#9A6B42] border border-[#9A6B42]/30 text-[11px] font-semibold">
                <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} /> Maintenance Active
              </span>
            )}
            <button
              type="button"
              onClick={refreshActiveTab}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-xs font-semibold text-[#181C1A] cursor-pointer transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#2F5D50]" strokeWidth={1.5} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        {/* Alerts & Toast */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {authError && (
            <div className="bg-[#FBF1ED] border border-[#A95335]/35 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-2.5 text-[#A95335] text-xs font-semibold">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#A95335]" strokeWidth={1.5} />
                <span>
                  Master Admin API authorization required or expired. Please sign in with a valid Master Admin token.
                </span>
              </div>
              <a
                href="/auth.html?role=master_admin"
                className="px-4 py-2 rounded-full bg-[#A95335] hover:bg-[#8E432A] text-[#FCFBF8] text-xs font-semibold text-center shrink-0"
              >
                Re-authenticate
              </a>
            </div>
          )}

          {apiError && !authError && (
            <div className="bg-[#F5ECE4] border border-[#9A6B42]/35 rounded-xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-[#181C1A]">
                <AlertTriangle className="h-4 w-4 text-[#9A6B42] shrink-0" strokeWidth={1.5} />
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                onClick={() => setApiError("")}
                className="text-[#9A6B42] hover:text-[#181C1A] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

          {toast && (
            <div
              className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 mv-fade-up ${
                toast.type === "error"
                  ? "bg-[#3A1E15] text-[#FCFBF8] border-[#A95335]"
                  : "bg-[#121716] text-[#FCFBF8] border-[#2F5D50]"
              }`}
            >
              {toast.type === "error" ? (
                <AlertTriangle className="h-4 w-4 text-[#E5987E]" strokeWidth={1.5} />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[#8FC0AF]" strokeWidth={1.5} />
              )}
              <span>{toast.message}</span>
            </div>
          )}

          {/* ==================== 1. OVERVIEW ==================== */}
          {activeTab === "overview" && (
            <div className="space-y-6 mv-fade-up">
              {/* EXECUTIVE GOVERNANCE ATELIER HERO BANNER */}
              <div className="bg-[#121716] text-[#FCFBF8] border border-[#262D2B] rounded-2xl p-6 sm:p-7">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A6B42]">
                      Executive Governance Atelier &middot; Root Plane
                    </p>
                    <h2 className="mv-serif text-3xl sm:text-4xl font-medium text-[#FCFBF8] mt-2 leading-tight">
                      Ecosystem Overview &amp; <span className="italic text-[#E5D1B8]">Telemetry</span>
                    </h2>
                    <p className="text-xs text-[#A3ABA7] mt-1.5">
                      Cross-platform governance across patients, hospitals, clinics, credentialed physicians, and pharmacy fulfillment.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("users")}
                      className="px-4 py-2 rounded-full border border-[#2F3735] bg-[#1A211F] hover:bg-[#242D2A] text-[#FCFBF8] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      User Directory
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("config")}
                      className="px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#3A7162] text-[#FCFBF8] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Platform Health
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#262D2B] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#262D2B]">
                  <div className="py-2 sm:py-0 sm:pr-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Registered Accounts</span>
                    <span className="mv-mono text-2xl font-medium text-[#FCFBF8] mt-1 block">{kpis.totalUsers}</span>
                  </div>
                  <div className="py-2 sm:py-0 sm:px-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Facilities &amp; Centers</span>
                    <span className="mv-mono text-2xl font-medium text-[#FCFBF8] mt-1 block">{kpis.hospitalsAndClinics}</span>
                  </div>
                  <div className="py-2 sm:py-0 sm:px-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Verified Physicians</span>
                    <span className="mv-mono text-2xl font-medium text-[#8FC0AF] mt-1 block">{kpis.verifiedDoctors}</span>
                  </div>
                  <div className="py-2 sm:py-0 sm:pl-5">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A8D86] block">Platform Revenue</span>
                    <span className="mv-mono text-2xl font-medium text-[#E5D1B8] mt-1 block">{formatCurrency(kpis.platformRevenue)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard
                  label="Total Users"
                  value={kpis.totalUsers}
                  hint="All registered ecosystem accounts"
                  icon={Users}
                  tone="slate"
                />
                <StatCard
                  label="Hospitals & Clinics"
                  value={kpis.hospitalsAndClinics}
                  hint="Active healthcare facilities & centers"
                  icon={Building2}
                  tone="amber"
                />
                <StatCard
                  label="Verified Doctors"
                  value={kpis.verifiedDoctors}
                  hint="Credentialed clinical practitioners"
                  icon={Stethoscope}
                  tone="indigo"
                />
                <StatCard
                  label="Appointments"
                  value={kpis.totalAppointments}
                  hint="Scheduled & completed consultations"
                  icon={CalendarClock}
                  tone="sky"
                />
                <StatCard
                  label="Medicine Orders"
                  value={kpis.totalOrders}
                  hint="Dispensary & prescription dispatches"
                  icon={Package}
                  tone="emerald"
                />
                <StatCard
                  label="Platform Revenue"
                  value={formatCurrency(kpis.platformRevenue)}
                  hint="Cumulative medicine & clinic billing"
                  icon={IndianRupee}
                  tone="rose"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">
                        Revenue &amp; Appointment Activity Trends
                      </h3>
                      <p className="text-xs text-[#575B56]">
                        Periodic platform billing and appointment throughput
                      </p>
                    </div>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData} margin={{ top: 12, right: 20, left: 8, bottom: 8 }}>
                        <defs>
                          <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2F5D50" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#2F5D50" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="adminAptGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#9A6B42" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#9A6B42" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFD9CE" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} width={54} />
                        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} width={38} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #DFD9CE", backgroundColor: "#FCFBF8", color: "#181C1A", fontSize: 12 }} />
                        <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 11 }} />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="revenue"
                          name="Revenue (INR)"
                          stroke="#2F5D50"
                          strokeWidth={2}
                          fill="url(#adminRevGrad)"
                        />
                        <Area
                          yAxisId="right"
                          type="monotone"
                          dataKey="appointments"
                          name="Appointments"
                          stroke="#9A6B42"
                          strokeWidth={2}
                          fill="url(#adminAptGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-5">
                  <div className="mb-4">
                    <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">User Role Distribution</h3>
                    <p className="text-xs text-[#575B56]">Breakdown by platform role</p>
                  </div>
                  <div className="h-72 w-full">
                    {roleDistribution.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-[#8A8D86]">
                        No role distribution data available
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={roleDistribution}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="44%"
                            innerRadius={48}
                            outerRadius={80}
                            paddingAngle={2}
                            stroke="none"
                          >
                            {roleDistribution.map((entry, idx) => (
                              <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #DFD9CE", backgroundColor: "#FCFBF8", color: "#181C1A", fontSize: 12 }} />
                          <Legend verticalAlign="bottom" height={48} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Activity Comparison</h3>
                    <span className="text-[11px] font-semibold text-[#575B56]">Appointments vs Orders</span>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trendData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DFD9CE" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#575B56" }} axisLine={false} tickLine={false} width={36} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #DFD9CE", backgroundColor: "#FCFBF8", color: "#181C1A", fontSize: 12 }} />
                        <Legend verticalAlign="top" height={30} wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="appointments" name="Appointments" fill="#9A6B42" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="orders" name="Medicine Orders" fill="#2F5D50" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Recent Audit Events</h3>
                      <p className="text-xs text-[#575B56]">Latest governance &amp; operational activity</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("audit")}
                      className="text-xs font-semibold text-[#2F5D50] hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {auditLogs.slice(0, 5).map((log, i) => (
                      <div
                        key={log.id || i}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]"
                      >
                        <div className="min-w-0">
                          <div className="mv-mono text-xs font-medium text-[#181C1A] truncate">{log.action}</div>
                          <div className="mv-mono text-[11px] text-[#575B56] truncate">
                            {log.entityType ? `${log.entityType} #${log.entityId || "--"}` : "System Event"}
                            {log.userId ? ` • User #${log.userId}` : ""}
                          </div>
                        </div>
                        <span className="mv-mono text-[11px] text-[#8A8D86] shrink-0">
                          {formatDateTime(log.timestamp || log.createdAt)}
                        </span>
                      </div>
                    ))}
                    {auditLogs.length === 0 && (
                      <p className="text-xs text-[#8A8D86] py-8 text-center">No recent audit logs recorded.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. USER & ROLE MANAGEMENT ==================== */}
          {activeTab === "users" && (
            <div className="space-y-5 mv-fade-up">
              <SectionHeader
                title="User & Role Governance"
                subtitle="Approve, suspend, edit facility mappings, or provision platform accounts across every role"
                actions={
                  <button
                    type="button"
                    onClick={() => setCreateUserOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.5} /> Create New User
                  </button>
                }
              />

              <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-4 flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#8A8D86] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search by name, email, phone, or facility ID..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] placeholder:text-[#8A8D86] text-xs focus:outline-none focus:border-[#2F5D50]"
                  />
                </div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-[#DFD9CE] text-xs font-semibold text-[#181C1A] bg-[#FCFBF8] focus:outline-none focus:border-[#2F5D50]"
                >
                  <option value="all">All Roles</option>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-[#DFD9CE] text-xs font-semibold text-[#181C1A] bg-[#FCFBF8] focus:outline-none focus:border-[#2F5D50]"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="unverified">Pending Verification</option>
                </select>
              </div>

              <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl overflow-hidden">
                <div className="overflow-x-auto mv-scroll">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575B56]">
                        <th className="py-3.5 px-4">User</th>
                        <th className="py-3.5 px-4">Role</th>
                        <th className="py-3.5 px-4">Facility / ID</th>
                        <th className="py-3.5 px-4">Verification</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD9CE]/70 text-xs">
                      {filteredUsers.map((u) => {
                        const facilityRef =
                          u.hospitalId || u.clinicId || u.medicalCenterId || u.doctorId || "--";
                        return (
                          <tr key={u.id} className="hover:bg-[#EDE8DF]/35 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#181C1A]">{u.name}</div>
                              <div className="text-[11px] text-[#575B56]">{u.email}</div>
                              <div className="mv-mono text-[11px] text-[#8A8D86]">{u.phone}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                                  ROLE_BADGE_CLASSES[u.role] || "bg-[#EDE8DF] text-[#575B56] border-[#DFD9CE]"
                                }`}
                              >
                                {ROLE_LABELS[u.role] || u.role}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 mv-mono text-[11px] text-[#181C1A]">
                              <div>{facilityRef}</div>
                              {(u.hospitalName || u.medicalName) && (
                                <div className="font-sans text-[#575B56]">{u.hospitalName || u.medicalName}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {u.isVerified ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E3ECE8] text-[#2F5D50] border border-[#2F5D50]/25 text-[11px] font-semibold">
                                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.5} /> Verified
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5ECE4] text-[#9A6B42] border border-[#9A6B42]/30 text-[11px] font-semibold">
                                  Pending
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                                  u.accountStatus || "active"
                                )}`}
                              >
                                {u.accountStatus || "active"}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                {!u.isVerified && (
                                  <button
                                    type="button"
                                    onClick={() => handleVerifyUser(u)}
                                    title="Approve / Verify"
                                    className="px-3 py-1 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-[11px] font-semibold cursor-pointer"
                                  >
                                    Verify
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleToggleSuspendUser(u)}
                                  className={`px-3 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
                                    u.accountStatus === "suspended"
                                      ? "border-[#2F5D50]/30 bg-[#E3ECE8] text-[#2F5D50] hover:bg-[#D5E3DD]"
                                      : "border-[#9A6B42]/30 bg-[#F5ECE4] text-[#9A6B42] hover:bg-[#EDE8DF]"
                                  }`}
                                >
                                  {u.accountStatus === "suspended" ? "Activate" : "Suspend"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingUser(u)}
                                  title="Edit Role / Facility ID"
                                  className="p-1.5 rounded-lg border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A] cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u)}
                                  title="Delete User"
                                  className="p-1.5 rounded-lg border border-[#A95335]/30 text-[#A95335] hover:bg-[#FBF1ED] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-[#8A8D86]">
                            {loadingMap.users ? "Loading users directory..." : "No matching users found."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 3. FACILITIES, DOCTORS & DEPARTMENTS ==================== */}
          {activeTab === "network" && (
            <div className="space-y-5 mv-fade-up">
              <SectionHeader
                title="Hospitals, Doctors & Departments"
                subtitle="Onboard healthcare facilities, credential doctors, and administer hospital departments"
                actions={
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCreateFacilityOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} /> Onboard Facility
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateDoctorOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} /> Onboard Doctor
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateDeptOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} /> Add Department
                    </button>
                  </div>
                }
              />

              <div className="flex flex-wrap gap-2 border-b border-[#DFD9CE] pb-3">
                {[
                  { id: "facilities", label: `Facilities (${facilities.length})`, icon: Building2 },
                  { id: "doctors", label: `Doctors (${doctorList.length})`, icon: Stethoscope },
                  { id: "departments", label: `Departments (${departments.length})`, icon: Layers }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = networkSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setNetworkSubTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? "bg-[#121716] text-[#FCFBF8]"
                          : "bg-[#FCFBF8] border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF] hover:text-[#181C1A]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {networkSubTab === "facilities" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {facilities.map((fac, idx) => (
                    <div
                      key={fac.id || fac.userId || idx}
                      className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#EDE8DF] text-[#575B56] border border-[#DFD9CE] text-[10px] font-semibold uppercase tracking-wider">
                            {fac.type || ROLE_LABELS[fac.role] || "Facility"}
                          </span>
                          <h3 className="mv-serif text-lg font-semibold text-[#181C1A] mt-2">
                            {fac.hospitalName || fac.medicalName || fac.name}
                          </h3>
                        </div>
                        <span className="mv-mono text-[11px] text-[#8A8D86]">
                          {fac.hospitalId || fac.clinicId || fac.medicalCenterId || `#${fac.userId || fac.id}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#575B56]">{fac.address || "Address not specified"}</p>
                      <div className="pt-2.5 border-t border-[#DFD9CE]/70 flex items-center justify-between text-[11px] text-[#575B56]">
                        <span className="mv-mono">{fac.phone || "--"}</span>
                        {fac.isVerified === false ? (
                          <button
                            type="button"
                            onClick={() => handleVerifyFacility(fac)}
                            className="px-3 py-1 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer"
                          >
                            Verify Facility
                          </button>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E3ECE8] text-[#2F5D50] font-semibold">
                            {fac.doctorCount !== undefined
                              ? `${fac.doctorCount} Doctors`
                              : Array.isArray(fac.doctors)
                              ? `${fac.doctors.length} Doctors`
                              : "Verified"}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {facilities.length === 0 && (
                    <div className="col-span-full bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-10 text-center text-xs text-[#8A8D86]">
                      {loadingMap.network ? "Loading facilities..." : "No facilities onboarded yet."}
                    </div>
                  )}
                </div>
              )}

              {networkSubTab === "doctors" && (
                <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl overflow-hidden">
                  <div className="overflow-x-auto mv-scroll">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575B56]">
                          <th className="py-3.5 px-4">Doctor</th>
                          <th className="py-3.5 px-4">Doctor ID</th>
                          <th className="py-3.5 px-4">Specialty</th>
                          <th className="py-3.5 px-4">Assigned Facility</th>
                          <th className="py-3.5 px-4">Verification</th>
                          <th className="py-3.5 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFD9CE]/70 text-xs">
                        {doctorList.map((doc) => (
                          <tr key={doc.id} className="hover:bg-[#EDE8DF]/35 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#181C1A]">{doc.name}</div>
                              <div className="text-[11px] text-[#575B56]">{doc.email}</div>
                            </td>
                            <td className="py-3.5 px-4 mv-mono text-[11px] text-[#181C1A]">
                              {doc.doctorId || `DOC-${doc.id}`}
                            </td>
                            <td className="py-3.5 px-4 text-[#181C1A]">{doc.specialty || "General Medicine"}</td>
                            <td className="py-3.5 px-4 text-[#575B56]">
                              {doc.hospitalName || doc.hospitalId || doc.clinicId || "Unassigned"}
                            </td>
                            <td className="py-3.5 px-4">
                              {doc.isVerified ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E3ECE8] text-[#2F5D50] border border-[#2F5D50]/25 text-[11px] font-semibold">
                                  <UserCheck className="h-3 w-3" strokeWidth={1.5} /> Verified
                                </span>
                              ) : (
                                <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#F5ECE4] text-[#9A6B42] border border-[#9A6B42]/30 text-[11px] font-semibold">
                                  Unverified
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              {doc.isVerified ? (
                                <span className="text-[11px] font-semibold text-[#8A8D86]">Credentialed</span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleVerifyDoctor(doc)}
                                  className="px-3 py-1 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-[11px] font-semibold cursor-pointer"
                                >
                                  Verify Doctor
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                        {doctorList.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-[#8A8D86]">
                              No doctors registered yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {networkSubTab === "departments" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-4">
                    <span className="text-xs font-semibold text-[#181C1A]">Filter by Hospital</span>
                    <select
                      value={deptHospitalFilter}
                      onChange={(e) => setDeptHospitalFilter(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border border-[#DFD9CE] text-xs font-semibold text-[#181C1A] bg-[#FCFBF8] focus:outline-none focus:border-[#2F5D50]"
                    >
                      <option value="all">All Hospitals</option>
                      {hospitalOptions.map((h) => {
                        const hid = h.hospitalId || String(h.userId || h.id);
                        return (
                          <option key={hid} value={hid}>
                            {h.hospitalName || h.name} ({hid})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl overflow-hidden">
                    <div className="overflow-x-auto mv-scroll">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575B56]">
                            <th className="py-3.5 px-4">Department</th>
                            <th className="py-3.5 px-4">Head Doctor</th>
                            <th className="py-3.5 px-4">Bed / Unit Capacity</th>
                            <th className="py-3.5 px-4">Hospital ID</th>
                            <th className="py-3.5 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DFD9CE]/70 text-xs">
                          {filteredDepartments.map((dept) => (
                            <tr key={dept.id} className="hover:bg-[#EDE8DF]/35 transition-colors">
                              <td className="py-3.5 px-4 font-semibold text-[#181C1A]">{dept.name}</td>
                              <td className="py-3.5 px-4 text-[#575B56]">{dept.headDoctor}</td>
                              <td className="py-3.5 px-4 mv-mono font-medium text-[#181C1A]">{dept.capacity}</td>
                              <td className="py-3.5 px-4 mv-mono text-[11px] text-[#575B56]">
                                {dept.hospitalId || "--"}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDepartment(dept)}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#A95335]/30 text-[#A95335] hover:bg-[#FBF1ED] text-[11px] font-semibold cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" strokeWidth={1.5} /> Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                          {filteredDepartments.length === 0 && (
                            <tr>
                              <td colSpan={5} className="py-10 text-center text-[#8A8D86]">
                                No departments found for the selected filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== 4. APPOINTMENTS & MEDICINE ORDERS ==================== */}
          {activeTab === "operations" && (
            <div className="space-y-5 mv-fade-up">
              <SectionHeader
                title="Appointments & Medicine Orders Monitor"
                subtitle="Cross-platform inspection and status overrides for clinical bookings and pharmacy dispatches"
              />

              <div className="flex flex-wrap gap-2 border-b border-[#DFD9CE] pb-3">
                <button
                  type="button"
                  onClick={() => {
                    setOpsSubTab("appointments");
                    setOpsStatusFilter("all");
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                    opsSubTab === "appointments"
                      ? "bg-[#121716] text-[#FCFBF8]"
                      : "bg-[#FCFBF8] border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF]"
                  }`}
                >
                  <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} /> Appointments (<span className="mv-mono">{appointments.length}</span>)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpsSubTab("orders");
                    setOpsStatusFilter("all");
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                    opsSubTab === "orders"
                      ? "bg-[#121716] text-[#FCFBF8]"
                      : "bg-[#FCFBF8] border border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF]"
                  }`}
                >
                  <Package className="h-3.5 w-3.5" strokeWidth={1.5} /> Medicine Orders (<span className="mv-mono">{orders.length}</span>)
                </button>
              </div>

              <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#8A8D86] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                  <input
                    type="text"
                    value={opsSearch}
                    onChange={(e) => setOpsSearch(e.target.value)}
                    placeholder={
                      opsSubTab === "appointments"
                        ? "Search patient, doctor, or facility ID..."
                        : "Search order number, patient, or pharmacy..."
                    }
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] placeholder:text-[#8A8D86] text-xs focus:outline-none focus:border-[#2F5D50]"
                  />
                </div>
                <select
                  value={opsStatusFilter}
                  onChange={(e) => setOpsStatusFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-[#DFD9CE] text-xs font-semibold text-[#181C1A] bg-[#FCFBF8] focus:outline-none focus:border-[#2F5D50]"
                >
                  <option value="all">All Statuses</option>
                  {(opsSubTab === "appointments" ? APPOINTMENT_STATUSES : ORDER_STATUSES).map((st) => (
                    <option key={st} value={st}>
                      {st.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              {opsSubTab === "appointments" ? (
                <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl overflow-hidden">
                  <div className="overflow-x-auto mv-scroll">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575B56]">
                          <th className="py-3.5 px-4">ID</th>
                          <th className="py-3.5 px-4">Patient</th>
                          <th className="py-3.5 px-4">Doctor &amp; Facility</th>
                          <th className="py-3.5 px-4">Schedule</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Override</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFD9CE]/70 text-xs">
                        {filteredAppointments.map((apt) => (
                          <tr key={apt.id} className="hover:bg-[#EDE8DF]/35 transition-colors">
                            <td className="py-3.5 px-4 mv-mono text-[11px] text-[#575B56]">#{apt.id}</td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#181C1A]">{apt.patientName || "Patient"}</div>
                              <div className="text-[11px] text-[#575B56]">
                                {apt.patientEmail || apt.patientPhone || "--"}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#181C1A]">{apt.doctorName || apt.doctorId}</div>
                              <div className="mv-mono text-[11px] text-[#8A8D86]">
                                {apt.hospitalId || apt.clinicId || "General"}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="mv-mono font-medium text-[#181C1A]">{apt.date}</div>
                              <div className="mv-mono text-[11px] text-[#575B56]">
                                {apt.startTime} - {apt.endTime}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                                  apt.status
                                )}`}
                              >
                                {apt.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <select
                                value={String(apt.status || "scheduled").toLowerCase()}
                                onChange={(e) => handleUpdateAppointmentStatus(apt, e.target.value)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#DFD9CE] text-[11px] font-semibold text-[#181C1A] bg-[#FCFBF8] cursor-pointer focus:outline-none focus:border-[#2F5D50]"
                              >
                                {APPOINTMENT_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                        {filteredAppointments.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-[#8A8D86]">
                              No appointments match the current filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl overflow-hidden">
                  <div className="overflow-x-auto mv-scroll">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575B56]">
                          <th className="py-3.5 px-4">Order #</th>
                          <th className="py-3.5 px-4">Patient</th>
                          <th className="py-3.5 px-4">Pharmacy</th>
                          <th className="py-3.5 px-4">Amount</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Fulfillment Override</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFD9CE]/70 text-xs">
                        {filteredOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-[#EDE8DF]/35 transition-colors">
                            <td className="py-3.5 px-4 mv-mono text-[11px] font-medium text-[#181C1A]">
                              {ord.orderNumber || `ORD-${ord.id}`}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#181C1A]">{ord.patientName}</div>
                              <div className="text-[11px] text-[#575B56] truncate max-w-[200px]">
                                {ord.deliveryAddress || ord.patientEmail || "--"}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#181C1A]">
                                {ord.medicalName || ord.medicalCenterId || "Partner Pharmacy"}
                              </div>
                              <div className="text-[11px] text-[#575B56]">
                                {Array.isArray(ord.items) ? `${ord.items.length} item(s)` : "Prescription"} • {ord.paymentMethod || "UPI"}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 mv-mono font-medium text-[#181C1A]">
                              {formatCurrency(ord.totalAmount)}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                                  ord.status
                                )}`}
                              >
                                {ord.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <select
                                value={String(ord.status || "pending").toLowerCase()}
                                onChange={(e) => handleUpdateOrderStatus(ord, e.target.value)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#DFD9CE] text-[11px] font-semibold text-[#181C1A] bg-[#FCFBF8] cursor-pointer focus:outline-none focus:border-[#2F5D50]"
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                        {filteredOrders.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-[#8A8D86]">
                              No medicine orders match the current filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== 5. SYSTEM & AUDIT LOGS ==================== */}
          {activeTab === "audit" && (
            <div className="space-y-5 mv-fade-up">
              <SectionHeader
                title="System & Audit Logs"
                subtitle="Immutable security and clinical event ledger across authentication, appointments, and governance actions"
              />

              <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#8A8D86] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Filter by action, user ID, hospital ID, or entity..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] placeholder:text-[#8A8D86] text-xs focus:outline-none focus:border-[#2F5D50]"
                  />
                </div>
                <select
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-[#DFD9CE] text-xs font-semibold text-[#181C1A] bg-[#FCFBF8] focus:outline-none focus:border-[#2F5D50]"
                >
                  <option value="all">All Actions</option>
                  {auditActions.map((act) => (
                    <option key={act} value={act}>
                      {act}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl overflow-hidden">
                <div className="overflow-x-auto mv-scroll">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F6F3EC] border-b border-[#DFD9CE] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575B56]">
                        <th className="py-3.5 px-4">Timestamp</th>
                        <th className="py-3.5 px-4">Action</th>
                        <th className="py-3.5 px-4">User ID</th>
                        <th className="py-3.5 px-4">Facility Scope</th>
                        <th className="py-3.5 px-4">Target Entity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD9CE]/70 text-xs">
                      {filteredAuditLogs.map((log, i) => (
                        <tr key={log.id || i} className="hover:bg-[#EDE8DF]/35 transition-colors">
                          <td className="py-3.5 px-4 mv-mono text-[11px] text-[#575B56] whitespace-nowrap">
                            {formatDateTime(log.timestamp || log.createdAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE] mv-mono text-[11px] font-medium">
                              {log.action}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 mv-mono text-[11px] text-[#181C1A]">
                            {log.userId ? `#${log.userId}` : "--"}
                          </td>
                          <td className="py-3.5 px-4 mv-mono text-[11px] text-[#575B56]">
                            {log.hospitalId || "--"}
                          </td>
                          <td className="py-3.5 px-4 mv-mono text-[11px] text-[#181C1A]">
                            {log.entityType || "--"} {log.entityId ? `#${log.entityId}` : ""}
                          </td>
                        </tr>
                      ))}
                      {filteredAuditLogs.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-[#8A8D86]">
                            {loadingMap.audit ? "Loading audit logs..." : "No audit events match the filter."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 6. PLATFORM CONFIG & REAL-TIME HEALTH ==================== */}
          {activeTab === "config" && (
            <div className="space-y-6 mv-fade-up">
              <SectionHeader
                title="Platform Configuration & System Health"
                subtitle="Global feature switches, ecosystem announcements, and real-time backend telemetry"
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Platform Config & Content Form */}
                <form
                  onSubmit={handleSaveConfig}
                  className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-6 space-y-6"
                >
                  <div>
                    <h3 className="mv-serif text-lg font-semibold text-[#181C1A] flex items-center gap-2">
                      <Settings className="h-4 w-4 text-[#2F5D50]" strokeWidth={1.5} /> Global Feature Switches
                    </h3>
                    <div className="mt-3">
                      <ToggleRow
                        label="Maintenance Mode"
                        description="Display maintenance notice and pause non-admin write operations"
                        checked={config.maintenanceMode}
                        onChange={(v) => setConfig((c) => ({ ...c, maintenanceMode: v }))}
                      />
                      <ToggleRow
                        label="Allow Public Signup"
                        description="Permit new patients, clinics, hospitals, and pharmacies to self-register"
                        checked={config.allowPublicSignup}
                        onChange={(v) => setConfig((c) => ({ ...c, allowPublicSignup: v }))}
                      />
                      <ToggleRow
                        label="Enable QR Queue"
                        description="Allow physical walk-in QR token generation at clinics and hospitals"
                        checked={config.enableQrQueue}
                        onChange={(v) => setConfig((c) => ({ ...c, enableQrQueue: v }))}
                      />
                      <ToggleRow
                        label="Enable Real-Time Chat"
                        description="Enable live patient-doctor consultation messaging drawers"
                        checked={config.enableRealTimeChat}
                        onChange={(v) => setConfig((c) => ({ ...c, enableRealTimeChat: v }))}
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#DFD9CE] space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="mv-serif text-lg font-semibold text-[#181C1A] flex items-center gap-2">
                        <Megaphone className="h-4 w-4 text-[#9A6B42]" strokeWidth={1.5} /> Announcement &amp; Landing Copy
                      </h3>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#181C1A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(config.announcementEnabled)}
                          onChange={(e) =>
                            setConfig((c) => ({ ...c, announcementEnabled: e.target.checked }))
                          }
                          className="rounded border-[#DFD9CE] accent-[#2F5D50]"
                        />
                        Show Banner
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-semibold text-[#575B56] uppercase tracking-wider mb-1">
                          Announcement Banner Text
                        </label>
                        <input
                          type="text"
                          value={config.announcementBanner || ""}
                          onChange={(e) =>
                            setConfig((c) => ({ ...c, announcementBanner: e.target.value }))
                          }
                          placeholder="e.g. Scheduled system upgrade on Sunday 02:00 IST"
                          className="w-full px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] text-xs focus:outline-none focus:border-[#2F5D50]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#575B56] uppercase tracking-wider mb-1">
                          Severity
                        </label>
                        <select
                          value={config.announcementSeverity || "info"}
                          onChange={(e) =>
                            setConfig((c) => ({ ...c, announcementSeverity: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] text-xs font-semibold bg-[#FCFBF8] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
                        >
                          <option value="info">Info</option>
                          <option value="warning">Warning</option>
                          <option value="critical">Critical</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-[#575B56] uppercase tracking-wider mb-1">
                        Landing Hero Headline
                      </label>
                      <input
                        type="text"
                        value={config.landingHeroTitle || ""}
                        onChange={(e) =>
                          setConfig((c) => ({ ...c, landingHeroTitle: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] text-xs focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-[#575B56] uppercase tracking-wider mb-1">
                        Landing Hero Subheadline
                      </label>
                      <textarea
                        rows={2}
                        value={config.landingHeroSubtitle || ""}
                        onChange={(e) =>
                          setConfig((c) => ({ ...c, landingHeroSubtitle: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] text-xs resize-none focus:outline-none focus:border-[#2F5D50]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#575B56] uppercase tracking-wider mb-1">
                          Support Email
                        </label>
                        <input
                          type="email"
                          value={config.supportEmail || ""}
                          onChange={(e) =>
                            setConfig((c) => ({ ...c, supportEmail: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] text-xs focus:outline-none focus:border-[#2F5D50]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#575B56] uppercase tracking-wider mb-1">
                          Helpline Phone
                        </label>
                        <input
                          type="text"
                          value={config.supportPhone || ""}
                          onChange={(e) =>
                            setConfig((c) => ({ ...c, supportPhone: e.target.value }))
                          }
                          className="mv-mono w-full px-3.5 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] text-xs focus:outline-none focus:border-[#2F5D50]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingConfig}
                      className="px-5 py-2.5 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
                    >
                      {savingConfig ? "Saving..." : "Save Platform Configuration"}
                    </button>
                  </div>
                </form>

                {/* Live Server / DB / Socket Health Telemetry */}
                <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="mv-serif text-lg font-semibold text-[#181C1A] flex items-center gap-2">
                        <Activity className="h-4 w-4 text-[#2F5D50]" strokeWidth={1.5} /> Real-Time Telemetry
                      </h3>
                      <p className="mv-mono text-[11px] text-[#575B56] mt-0.5">
                        {lastHealthRefresh
                          ? `Last sampled: ${lastHealthRefresh.toLocaleTimeString()}`
                          : "Live Node.js, SQLite, and Socket.IO diagnostics"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAutoRefreshHealth((v) => !v)}
                        className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold cursor-pointer ${
                          autoRefreshHealth
                            ? "bg-[#E3ECE8] border-[#2F5D50]/30 text-[#2F5D50]"
                            : "bg-[#FCFBF8] border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF]"
                        }`}
                      >
                        {autoRefreshHealth ? "Auto-Refresh: ON (10s)" : "Auto-Refresh: OFF"}
                      </button>
                      <button
                        type="button"
                        onClick={fetchHealthOnly}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#121716] hover:bg-[#232B29] text-[#FCFBF8] text-[11px] font-semibold cursor-pointer"
                      >
                        <RefreshCw className={`h-3 w-3 ${loadingMap.health ? "animate-spin" : ""}`} strokeWidth={1.5} />
                        Sample Now
                      </button>
                    </div>
                  </div>

                  {health ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#575B56] uppercase tracking-wider">
                            <Server className="h-3.5 w-3.5 text-[#181C1A]" strokeWidth={1.5} /> Uptime
                          </div>
                          <div className="mv-mono text-lg font-medium text-[#181C1A] mt-1">
                            {formatUptime(health.uptimeSeconds ?? health.uptime)}
                          </div>
                          <div className="text-[11px] text-[#2F5D50] font-semibold mt-0.5">
                            Status: {health.status || "OK"}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#575B56] uppercase tracking-wider">
                            <Database className="h-3.5 w-3.5 text-[#2F5D50]" strokeWidth={1.5} /> SQLite Latency
                          </div>
                          <div className="mv-mono text-lg font-medium text-[#181C1A] mt-1">
                            {health.dbLatencyMs ??
                              health.sqliteLatencyMs ??
                              health.database?.latencyMs ??
                              health.measuredLatencyMs ??
                              "--"}{" "}
                            ms
                          </div>
                          <div className="text-[11px] text-[#575B56] mt-0.5">
                            {health.database?.connected === false ? "Disconnected" : "Connected (SQLite)"}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#575B56] uppercase tracking-wider">
                            <Clock className="h-3.5 w-3.5 text-[#9A6B42]" strokeWidth={1.5} /> Memory Usage
                          </div>
                          <div className="mv-mono text-lg font-medium text-[#181C1A] mt-1">
                            {health.memory?.rssMb ??
                              health.memoryMb?.rss ??
                              health.memoryRssMb ??
                              "--"}{" "}
                            MB
                          </div>
                          <div className="mv-mono text-[11px] text-[#575B56] mt-0.5">
                            Heap:{" "}
                            {health.memory?.heapUsedMb ??
                              health.memoryMb?.heapUsed ??
                              health.heapUsedMb ??
                              "--"}{" "}
                            /{" "}
                            {health.memory?.heapTotalMb ??
                              health.memoryMb?.heapTotal ??
                              health.heapTotalMb ??
                              "--"}{" "}
                            MB
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE]">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#575B56] uppercase tracking-wider">
                            <Radio className="h-3.5 w-3.5 text-[#2F5D50]" strokeWidth={1.5} /> Socket.IO Telemetry
                          </div>
                          <div className="mv-mono text-lg font-medium text-[#181C1A] mt-1">
                            {health.sockets?.activeConnections ??
                              health.socket?.connectedClients ??
                              health.socketClients ??
                              0}{" "}
                            Clients
                          </div>
                          <div className="mv-mono text-[11px] text-[#575B56] mt-0.5">
                            Active Rooms:{" "}
                            {health.sockets?.totalRooms ??
                              health.socket?.activeRooms ??
                              health.socketRooms ??
                              0}
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-[#DFD9CE] pt-4">
                        <h4 className="text-[11px] font-semibold text-[#575B56] uppercase tracking-[0.14em] mb-3">
                          Database Row Counts
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {Object.entries(
                            health.database?.tables || health.counts || health.rowCounts || {}
                          ).map(([table, count]) => (
                            <div
                              key={table}
                              className="px-3 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DFD9CE] flex items-center justify-between"
                            >
                              <span className="text-[11px] font-semibold text-[#575B56] capitalize">
                                {table}
                              </span>
                              <span className="mv-mono text-xs font-medium text-[#181C1A]">
                                {count}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs text-[#8A8D86]">
                      {loadingMap.config || loadingMap.health
                        ? "Sampling backend telemetry..."
                        : "Telemetry unavailable. Click Sample Now once the backend is running."}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>

        <MediVerseFooter />
      </div>

      {/* ==================== MODALS ==================== */}
      {createUserOpen && (
        <CreateUserModal
          onClose={() => setCreateUserOpen(false)}
          onCreated={(newUser) => {
            if (newUser) setUsers((prev) => [newUser, ...prev]);
            else fetchUsers();
            setCreateUserOpen(false);
            notify("New user account provisioned.");
          }}
        />
      )}

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSaved={(updatedUser) => {
            setUsers((prev) =>
              prev.map((u) => (u.id === editingUser.id ? { ...u, ...updatedUser } : u))
            );
            setEditingUser(null);
            notify(`Updated role & facility assignment for ${editingUser.name}.`);
          }}
        />
      )}

      {createFacilityOpen && (
        <CreateFacilityModal
          onClose={() => setCreateFacilityOpen(false)}
          onCreated={() => {
            setCreateFacilityOpen(false);
            fetchNetwork();
            notify("Healthcare facility onboarded.");
          }}
        />
      )}

      {createDoctorOpen && (
        <CreateDoctorModal
          hospitals={hospitalOptions}
          onClose={() => setCreateDoctorOpen(false)}
          onCreated={() => {
            setCreateDoctorOpen(false);
            fetchNetwork();
            notify("Doctor onboarded and credentialed.");
          }}
        />
      )}

      {createDeptOpen && (
        <CreateDepartmentModal
          hospitals={hospitalOptions}
          onClose={() => setCreateDeptOpen(false)}
          onCreated={(newDept) => {
            if (newDept) setDepartments((prev) => [newDept, ...prev]);
            else fetchNetwork();
            setCreateDeptOpen(false);
            notify("Hospital department created.");
          }}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          title={confirmState.title}
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          tone={confirmState.tone}
          loading={confirmState.loading}
          onConfirm={confirmState.onConfirm}
          onCancel={() => setConfirmState(null)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MODAL FORMS                                                        */
/* ------------------------------------------------------------------ */
function CreateUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "patient",
    hospitalId: "",
    hospitalName: "",
    clinicId: "",
    medicalCenterId: "",
    doctorId: "",
    specialty: "",
    isVerified: true,
    accountStatus: "active"
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/api/master-admin/users", {
        method: "POST",
        body: JSON.stringify(form)
      });
      onCreated(res.user || res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Create New User" subtitle="Provision an account for any platform role" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Role *</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] font-semibold focus:outline-none focus:border-[#2F5D50]"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Phone *</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Initial Password *</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimum 6 characters"
            className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Hospital ID</label>
            <input
              type="text"
              value={form.hospitalId}
              onChange={(e) => setForm({ ...form, hospitalId: e.target.value })}
              placeholder="e.g. HOSP-3"
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Clinic ID</label>
            <input
              type="text"
              value={form.clinicId}
              onChange={(e) => setForm({ ...form, clinicId: e.target.value })}
              placeholder="e.g. CLINIC-15"
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Medical ID</label>
            <input
              type="text"
              value={form.medicalCenterId}
              onChange={(e) => setForm({ ...form, medicalCenterId: e.target.value })}
              placeholder="e.g. MED-1"
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        {error && <p className="text-[#A95335] font-semibold">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-[#DFD9CE] font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create User"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function EditUserModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user.name || "",
    role: user.role || "patient",
    hospitalId: user.hospitalId || "",
    hospitalName: user.hospitalName || "",
    clinicId: user.clinicId || "",
    medicalCenterId: user.medicalCenterId || "",
    doctorId: user.doctorId || "",
    specialty: user.specialty || "",
    accountStatus: user.accountStatus || "active",
    isVerified: Boolean(user.isVerified)
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/master-admin/users/${user.id}`, {
        method: "PUT",
        body: JSON.stringify(form)
      });
      onSaved(res.user || form);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Edit Role & Facility Mapping" subtitle={user.email} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Display Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Assigned Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] font-semibold focus:outline-none focus:border-[#2F5D50]"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Hospital ID</label>
            <input
              type="text"
              value={form.hospitalId}
              onChange={(e) => setForm({ ...form, hospitalId: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Hospital Name</label>
            <input
              type="text"
              value={form.hospitalName}
              onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Clinic ID</label>
            <input
              type="text"
              value={form.clinicId}
              onChange={(e) => setForm({ ...form, clinicId: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Medical Center ID</label>
            <input
              type="text"
              value={form.medicalCenterId}
              onChange={(e) => setForm({ ...form, medicalCenterId: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Doctor ID</label>
            <input
              type="text"
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Account Status</label>
            <select
              value={form.accountStatus}
              onChange={(e) => setForm({ ...form, accountStatus: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] font-semibold focus:outline-none focus:border-[#2F5D50]"
            >
              <option value="active">active</option>
              <option value="suspended">suspended</option>
            </select>
          </div>
          <label className="flex items-center gap-2 pt-5 font-semibold text-[#181C1A] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVerified}
              onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
              className="accent-[#2F5D50]"
            />
            Account Verified
          </label>
        </div>
        {error && <p className="text-[#A95335] font-semibold">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-[#DFD9CE] font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function CreateFacilityModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    role: "hospital",
    name: "",
    email: "",
    phone: "",
    password: "",
    address: "",
    facilityId: ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const payload = {
      role: form.role,
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
      address: form.address,
      ...(form.role === "hospital"
        ? { hospitalName: form.name, hospitalId: form.facilityId || undefined }
        : form.role === "clinic"
        ? { clinicId: form.facilityId || undefined }
        : { medicalName: form.name, medicalCenterId: form.facilityId || undefined })
    };
    try {
      await apiRequest("/api/master-admin/facilities", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Onboard Healthcare Facility" subtitle="Register a Hospital, Clinic, or Medical Store" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Facility Type *</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] font-semibold focus:outline-none focus:border-[#2F5D50]"
            >
              <option value="hospital">Hospital</option>
              <option value="clinic">Clinic</option>
              <option value="medical">Medical Store / Pharmacy</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Facility Code (optional)</label>
            <input
              type="text"
              value={form.facilityId}
              onChange={(e) => setForm({ ...form, facilityId: e.target.value })}
              placeholder="e.g. HOSP-12 / CLINIC-20"
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Facility Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Admin Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Contact Phone *</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Address *</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
          />
        </div>
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Initial Password *</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
          />
        </div>
        {error && <p className="text-[#A95335] font-semibold">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-[#DFD9CE] font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Onboarding..." : "Onboard Facility"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function CreateDoctorModal({ hospitals, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    specialty: "General Medicine",
    hospitalId: "",
    hospitalName: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSelectHospital = (hid) => {
    const match = hospitals.find((h) => (h.hospitalId || String(h.userId || h.id)) === hid);
    setForm((f) => ({
      ...f,
      hospitalId: hid,
      hospitalName: match ? match.hospitalName || match.name : ""
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/api/master-admin/doctors", {
        method: "POST",
        body: JSON.stringify(form)
      });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Onboard Doctor" subtitle="Provision a verified specialist profile" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Doctor Full Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Ananya Rao"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Specialty *</label>
            <input
              type="text"
              required
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Phone *</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Assign Hospital</label>
          <select
            value={form.hospitalId}
            onChange={(e) => handleSelectHospital(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] font-semibold focus:outline-none focus:border-[#2F5D50]"
          >
            <option value="">Select Hospital (optional)</option>
            {hospitals.map((h) => {
              const hid = h.hospitalId || String(h.userId || h.id);
              return (
                <option key={hid} value={hid}>
                  {h.hospitalName || h.name} ({hid})
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Initial Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Defaults to Admin@1234 if left blank"
            className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
          />
        </div>
        {error && <p className="text-[#A95335] font-semibold">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-[#DFD9CE] font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Onboarding..." : "Onboard Doctor"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function CreateDepartmentModal({ hospitals, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    headDoctor: "",
    capacity: 20,
    hospitalId: hospitals[0]?.hospitalId || ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/api/master-admin/departments", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          capacity: Number(form.capacity) || 10
        })
      });
      onCreated(res.department || res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Add Hospital Department" subtitle="Configure department capacity and head physician" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Department Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. Cardiology & CCU"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Head Doctor *</label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Rohan Mehta"
              value={form.headDoctor}
              onChange={(e) => setForm({ ...form, headDoctor: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#181C1A] mb-1">Capacity *</label>
            <input
              type="number"
              min={1}
              required
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold text-[#181C1A] mb-1">Hospital ID *</label>
          {hospitals.length > 0 ? (
            <select
              required
              value={form.hospitalId}
              onChange={(e) => setForm({ ...form, hospitalId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] font-semibold focus:outline-none focus:border-[#2F5D50]"
            >
              <option value="">Select Hospital</option>
              {hospitals.map((h) => {
                const hid = h.hospitalId || String(h.userId || h.id);
                return (
                  <option key={hid} value={hid}>
                    {h.hospitalName || h.name} ({hid})
                  </option>
                );
              })}
            </select>
          ) : (
            <input
              type="text"
              required
              placeholder="e.g. HOSP-3"
              value={form.hospitalId}
              onChange={(e) => setForm({ ...form, hospitalId: e.target.value })}
              className="mv-mono w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#F6F3EC] text-[#181C1A] focus:outline-none focus:border-[#2F5D50]"
            />
          )}
        </div>
        {error && <p className="text-[#A95335] font-semibold">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-[#DFD9CE] font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-full bg-[#2F5D50] hover:bg-[#24493F] text-[#FCFBF8] font-semibold cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Adding..." : "Add Department"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
