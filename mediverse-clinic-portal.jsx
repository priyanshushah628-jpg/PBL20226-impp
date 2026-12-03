import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard, Stethoscope, CalendarDays, Clock, QrCode, CreditCard,
  Receipt, Send, Settings, Search, CheckCircle2, AlertCircle,
  Download, Printer, Plus, X, RefreshCw, ChevronRight, LogOut,
  Check, Building2, Copy, Calendar, HeartPulse, UserPlus, Info,
  IndianRupee, Activity, ShieldAlert, ArrowRight, Menu
} from "lucide-react";
import QRCode from "qrcode";
import emailjs from "@emailjs/browser";
import { io } from "socket.io-client";
import {
  AreaChart, Area, BarChart, Bar, ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip
} from "recharts";

import { BACKEND_URL } from "./apiConfig";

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
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #CFC8BA; border-radius: 8px; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
`;

const API_BASE = `${BACKEND_URL}/api/clinic`;
const ROLE_PORTAL_MAP = {
  patient: "/patient.html",
  medical: "/medical.html",
  clinic: "/clinic.html",
  hospital: "/hospital.html",
  doctor: "/doctor.html",
  bloodbank: "/bloodbank.html",
};

async function fetchApi(endpoint, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json", ...options.headers },
      signal: controller.signal,
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || err.message || `HTTP error ${res.status}`);
    }
    return await res.json();
  } catch (e) {
    console.warn(`API call error for ${endpoint}:`, e.message);
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function getRawClinicSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && typeof s === "object" ? s : null;
  } catch (e) {
    return null;
  }
}

// Session resolution
function getClinicSession() {
  const s = getRawClinicSession();
  if (!s || s.role !== "clinic") return null;
  const emailLower = (s.email || "").toLowerCase().trim();
  if (emailLower === "purvishah855@gmail.com") {
    const fixed = {
      ...s,
      clinicName: s.clinicName && s.clinicName !== "CarePlus Clinic" ? s.clinicName : "Bhavya Clinic",
      name: s.clinicName && s.clinicName !== "CarePlus Clinic" ? s.clinicName : (s.name || "Bhavya Clinic"),
      clinicId: s.clinicId || "CLINIC-15",
      role: "clinic"
    };
    try { localStorage.setItem("mediverse_session", JSON.stringify(fixed)); } catch (e) {}
    return fixed;
  }
  return {
    ...s,
    clinicName: s.clinicName || s.name || "Clinic OPD",
    name: s.clinicName || s.name || "Clinic OPD",
    clinicId: s.clinicId || "CLINIC-1",
    role: "clinic"
  };
}

export default function MediverseClinicPortal() {
  const rawSession = getRawClinicSession();
  const isClinicAuthed = Boolean(rawSession && rawSession.role === "clinic");
  const session = getClinicSession() || { clinicId: "CLINIC-1", clinicName: "Clinic OPD", name: "Clinic OPD", email: "" };
  const activeClinicId = session.clinicId || "CLINIC-1";
  const initialClinicName = session.clinicName || session.name || "CarePlus Clinic";

  useEffect(() => {
    const s = getRawClinicSession();
    if (!s || !s.role) {
      window.location.replace("/auth.html?role=clinic");
      return;
    }
    if (s.role !== "clinic") {
      window.location.replace(ROLE_PORTAL_MAP[s.role] || "/auth.html?role=clinic");
    }
  }, []);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Core Data States
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("All");
  const [queueData, setQueueData] = useState({ currentlyServing: null, nextPatient: null, totalWaiting: 0, queue: [] });
  const [appointments, setAppointments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [clinicSettings, setClinicSettings] = useState({
    clinicId: activeClinicId,
    clinicName: initialClinicName,
    upiId: "clinic@upi",
    consultationFee: 500,
    gracePeriodMinutes: 15,
    avgConsultationMinutes: 15,
    emailJsServiceId: "",
    emailJsTemplateId: "",
    emailJsPublicKey: ""
  });
  const [queueQrData, setQueueQrData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [addDoctorModalOpen, setAddDoctorModalOpen] = useState(false);
  const [recordTxnModalOpen, setRecordTxnModalOpen] = useState(false);

  // Toast Notification helper
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Initial Data Load & Polling
  const loadAllData = async () => {
    if (!isClinicAuthed) return;
    const cidQuery = `clinicId=${encodeURIComponent(activeClinicId)}`;
    try {
      const [docsRes, qRes, apptsRes, txRes, ptsRes, settingsRes] = await Promise.all([
        fetchApi(`/doctors?${cidQuery}`).catch(() => [
          { doctorId: "DOC-201", name: "Dr. Anjali Deshmukh", specialty: "General Medicine", phone: "+91 98210 11223", email: "anjali.deshmukh@careplus.in", status: "On duty", startTime: "09:00", endTime: "18:00", lunchStart: "13:00", lunchEnd: "14:00", workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
          { doctorId: "DOC-202", name: "Dr. Sneha Patil", specialty: "Pediatrics", phone: "+91 98210 22334", email: "sneha.patil@careplus.in", status: "On duty", startTime: "10:00", endTime: "19:00", lunchStart: "13:30", lunchEnd: "14:30", workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
          { doctorId: "DOC-203", name: "Dr. Vikram Kulkarni", specialty: "Dermatology", phone: "+91 98210 33445", email: "vikram.kulkarni@careplus.in", status: "On duty", startTime: "09:30", endTime: "17:30", lunchStart: "13:00", lunchEnd: "14:00", workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] }
        ]),
        fetchApi(`/queue?${cidQuery}${selectedDoctorId !== "All" ? `&doctorId=${encodeURIComponent(selectedDoctorId)}` : ""}`).catch(() => ({
          currentlyServing: null, nextPatient: null, totalWaiting: 0, queue: []
        })),
        fetchApi(`/appointments?${cidQuery}`).catch(() => []),
        fetchApi(`/transactions?${cidQuery}`).catch(() => ({ totalRevenue: 0, transactions: [] })),
        fetchApi(`/patients?${cidQuery}`).catch(() => [
          { name: "Priyanshu Shah", email: "priyanshu.shah@somaiya.edu" },
          { name: "Sunil Kothari", email: "sunil.k@gmail.com" },
          { name: "Preeti Desai", email: "preeti.desai@yahoo.com" },
          { name: "Rajendra Shah", email: "raj.shah@somaiya.edu" }
        ]),
        fetchApi(`/settings?${cidQuery}`).catch(() => ({
          clinicId: activeClinicId,
          clinicName: initialClinicName,
          upiId: "clinic@upi",
          consultationFee: 500,
          gracePeriodMinutes: 15,
          avgConsultationMinutes: 15
        }))
      ]);

      setDoctors(Array.isArray(docsRes) ? docsRes : []);
      setQueueData(qRes || { currentlyServing: null, nextPatient: null, totalWaiting: 0, queue: [] });
      setAppointments(Array.isArray(apptsRes) ? apptsRes : []);
      setTransactions(txRes?.transactions || []);
      setRecipients(Array.isArray(ptsRes) ? ptsRes : []);

      const resolvedClinicName = (session?.clinicName && (!settingsRes?.clinicName || settingsRes.clinicName === "CarePlus Clinic"))
        ? session.clinicName
        : (settingsRes?.clinicName || initialClinicName);
      const mergedSettings = {
        ...settingsRes,
        clinicId: activeClinicId,
        clinicName: resolvedClinicName
      };
      setClinicSettings(mergedSettings);

      // Queue QR with clean /patient URL
      const currentOrigin = typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";
      const liveQueueUrl = `${currentOrigin}/patient?action=qr-join&clinicId=${encodeURIComponent(activeClinicId)}`;
      const qrImg = await QRCode.toDataURL(liveQueueUrl, { width: 320, margin: 2 }).catch(() => "");
      setQueueQrData({
        clinicName: resolvedClinicName,
        queueUrl: liveQueueUrl,
        qrDataUrl: qrImg,
        queueQrToken: "CLINIC-TOKEN-001"
      });

    } catch (err) {
      console.error("loadAllData failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Real-time Socket.IO Connection
  useEffect(() => {
    if (!isClinicAuthed) return;
    let socket;
    try {
      socket = io(BACKEND_URL, {
        transports: ["websocket", "polling"],
        reconnectionAttempts: 3,
        reconnectionDelay: 3000,
        timeout: 3000
      });
      socket.on("queue-updated", () => {
        loadAllData();
      });
      socket.on("patient-turn-called", (payload) => {
        showToast(`Now Calling: Ticket #${payload.queueNumber} - ${payload.patientName}`, "info");
        loadAllData();
      });
    } catch (e) {
      console.warn("Socket.IO initialization error:", e);
    }
    return () => {
      if (socket) socket.disconnect();
    };
  }, [isClinicAuthed]);

  // Polling with exponential backoff when offline so unreachable backend never hangs
  useEffect(() => {
    if (!isClinicAuthed) return;
    let cancelled = false;
    let timerId = null;
    let delay = 5000;

    loadAllData();

    const schedulePoll = () => {
      timerId = setTimeout(async () => {
        if (cancelled) return;
        const cidQuery = `clinicId=${encodeURIComponent(activeClinicId)}`;
        try {
          const data = await fetchApi(`/queue?${cidQuery}${selectedDoctorId !== "All" ? `&doctorId=${encodeURIComponent(selectedDoctorId)}` : ""}`, {}, 3000);
          if (!cancelled && data) {
            setQueueData(data);
            delay = 5000;
          }
        } catch (e) {
          delay = Math.min(30000, delay * 2);
        }
        if (!cancelled) schedulePoll();
      }, delay);
    };
    schedulePoll();

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [selectedDoctorId, isClinicAuthed, activeClinicId]);

  if (!isClinicAuthed) {
    return null;
  }

  // Unified Queue Actions Dispatcher (Fair FIFO Engine)
  const handleQueueAction = async (action, queueId, extraDocId = null) => {
    const docId = extraDocId || (selectedDoctorId !== "All" ? selectedDoctorId : (doctors[0]?.doctorId || "DOC-201"));
    try {
      const res = await fetchApi("/queue/action", {
        method: "POST",
        body: JSON.stringify({
          action,
          queueId,
          doctorId: docId,
          clinicId: clinicSettings.clinicId || "CLINIC-1"
        })
      });
      showToast(res.message || `Action ${action} completed!`);
      loadAllData();
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleCallNext = async (doctorIdToCall = null) => {
    await handleQueueAction("CALL_NEXT", null, doctorIdToCall);
  };

  const handleCompleteConsultation = async (queueId) => {
    await handleQueueAction("COMPLETE", queueId);
  };

  const handleCheckInOnline = async (appointmentId) => {
    try {
      const res = await fetchApi("/queue/checkin", {
        method: "POST",
        body: JSON.stringify({ appointmentId })
      });
      showToast(res.message || "Patient successfully checked in!");
      loadAllData();
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  // Nav definitions (Patient Directory removed, Transaction History updated)
  const NAV_ITEMS = [
    { group: "OPD & Clinical Queue", items: [
      { id: "dashboard", label: "Overview", icon: LayoutDashboard },
      { id: "queue", label: "Live Queue", icon: Clock, badge: queueData.totalWaiting || null },
      { id: "queue-qr", label: "Queue QR Generator", icon: QrCode }
    ]},
    { group: "Doctors & Schedules", items: [
      { id: "doctors", label: "Doctors Directory", icon: Stethoscope },
      { id: "schedules", label: "Doctor Schedules & Breaks", icon: Calendar }
    ]},
    { group: "Administration & Finance", items: [
      { id: "transactions", label: "Transaction History", icon: Receipt },
      { id: "payment-qr", label: "Payment QR & UPI", icon: CreditCard },
      { id: "broadcast", label: "Email Broadcast", icon: Send },
      { id: "settings", label: "Clinic Settings", icon: Settings }
    ]}
  ];

  return (
    <div className="mv-root min-h-screen bg-[#F6F3EC] text-[#181C1A] mv-bg-canvas flex flex-col antialiased selection:bg-[#2F5D50] selection:text-[#FCFBF8] relative">
      <style>{FONTS}</style>
      
      {/* TOAST ALERT */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 mv-fade-up transition-all">
          <div className={`px-4 py-3 rounded-2xl border flex items-center gap-3 backdrop-blur-md ${
            toast.type === "error"
              ? "bg-[#FBF2EE]/95 border-[#E8CFC5] text-[#A95335]"
              : toast.type === "info"
              ? "bg-[#F7F1E8]/95 border-[#E3D2BE] text-[#9A6B42]"
              : "bg-[#EEF4F1]/95 border-[#C8DDD4] text-[#2F5D50]"
          }`}>
            {toast.type === "error" ? <AlertCircle size={18} className="text-[#A95335] shrink-0" /> : <CheckCircle2 size={18} className="text-[#2F5D50] shrink-0" />}
            <span className="text-xs font-semibold">{toast.message}</span>
            <button onClick={() => setToast(null)} className="text-[#575B56] hover:text-[#181C1A] cursor-pointer"><X size={14} /></button>
          </div>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="sticky top-0 z-40 bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#DFD9CE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Portal Identity */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button 
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <a href="/" className="flex items-center gap-3 group min-w-0">
              <div className="h-10 w-10 rounded-xl bg-[#181C1A] flex items-center justify-center text-[#FCFBF8] group-hover:bg-[#2F5D50] transition-colors duration-300 shrink-0">
                <Activity className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="mv-serif text-2xl font-bold tracking-tight text-[#181C1A]">
                  MediVerse
                </span>
                <span className="mv-serif text-2xl font-semibold italic text-[#9A6B42]">
                  Ai
                </span>
                <span className="hidden sm:inline-block ml-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EDE8DF] text-[#2F5D50] border border-[#DFD9CE] truncate max-w-[180px]">
                  {clinicSettings.clinicName || session.clinicName}
                </span>
              </div>
            </a>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("mediverse_session");
                window.location.href = "/auth.html?role=clinic";
              }}
              title="Sign Out & Exit Portal"
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#575B56] hover:text-[#A95335] hover:bg-[#FBF2EE] border border-[#DFD9CE] bg-[#FCFBF8] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut size={14} className="text-[#A95335]" /> Exit Portal
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className={`w-full lg:w-64 shrink-0 space-y-6 ${mobileMenuOpen ? "block" : "hidden lg:block"}`}>
          <nav className="space-y-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-3">
            {NAV_ITEMS.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <p className="text-[10px] font-bold text-[#575B56] uppercase tracking-widest px-3 mb-1.5">
                  {group.group}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#EDE8DF] text-[#181C1A] border-l-[3px] border-[#2F5D50] font-bold"
                          : "text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF]/55"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon size={16} className={isActive ? "text-[#2F5D50]" : "text-[#575B56]"} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge ? (
                        <span className={`mv-mono px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive ? "bg-[#2F5D50] text-[#FCFBF8]" : "bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE]"
                        }`}>
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* CONTENT AREA */}
        <main className="flex-1 min-w-0">
          
          {/* TAB 1: CLINIC DASHBOARD (Removed Pic 2 cards: Today's Appointments & Recent Revenue Entries) */}
          {activeTab === "dashboard" && (
            <DashboardView
              clinicName={clinicSettings.clinicName || session.clinicName}
              queueData={queueData}
              doctors={doctors}
              transactions={transactions}
              onCallNext={handleCallNext}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {/* TAB 2: LIVE OPD QUEUE MANAGEMENT */}
          {activeTab === "queue" && (
            <LiveQueueView
              queueData={queueData}
              doctors={doctors}
              selectedDoctorId={selectedDoctorId}
              onSelectDoctor={setSelectedDoctorId}
              onQueueAction={handleQueueAction}
              onCheckInOnline={handleCheckInOnline}
              showToast={showToast}
            />
          )}

          {/* TAB 3: DEDICATED QUEUE QR GENERATOR */}
          {activeTab === "queue-qr" && (
            <QueueQRView
              doctors={doctors}
              clinicSettings={clinicSettings}
              selectedDoctorId={selectedDoctorId}
              onSelectDoctor={setSelectedDoctorId}
              showToast={showToast}
            />
          )}

          {/* TAB 5: DOCTORS DIRECTORY */}
          {activeTab === "doctors" && (
            <DoctorsView
              doctors={doctors}
              onAddDoctor={() => setAddDoctorModalOpen(true)}
              onManageSchedule={() => setActiveTab("schedules")}
              onManageQueue={(docId) => {
                setSelectedDoctorId(docId);
                setActiveTab("queue");
              }}
            />
          )}

          {/* TAB 6: DOCTOR SCHEDULES & BREAKS */}
          {activeTab === "schedules" && (
            <DoctorSchedulesView
              doctors={doctors}
              clinicId={activeClinicId}
              onScheduleSaved={() => {
                loadAllData();
                showToast("Schedule updated successfully!");
              }}
              showToast={showToast}
            />
          )}

          {/* TAB 7: TRANSACTION HISTORY (RENAMED AS REQUESTED) */}
          {activeTab === "transactions" && (
            <TransactionsView
              transactions={transactions}
              onRecordTxn={() => setRecordTxnModalOpen(true)}
              showToast={showToast}
            />
          )}

          {/* TAB 8: PAYMENT QR & UPI CONFIGURATION (CLEAN TITLE & PREVIEW, NO UNNECESSARY DESCRIPTIONS) */}
          {activeTab === "payment-qr" && (
            <PaymentQRView
              settings={clinicSettings}
              onSaveSettings={async (updated) => {
                try {
                  const res = await fetchApi("/settings", {
                    method: "POST",
                    body: JSON.stringify({ ...updated, clinicId: activeClinicId })
                  });
                  setClinicSettings(res.setting || { ...clinicSettings, ...updated });
                  showToast("Payment QR and UPI ID updated!");
                } catch (e) {
                  showToast(e.message, "error");
                }
              }}
              showToast={showToast}
            />
          )}

          {/* TAB 9: EMAIL BROADCAST */}
          {activeTab === "broadcast" && (
            <BroadcastView
              recipients={recipients}
              clinicSettings={clinicSettings}
              clinicId={activeClinicId}
              showToast={showToast}
            />
          )}

          {/* TAB 10: CLINIC SETTINGS */}
          {activeTab === "settings" && (
            <SettingsView
              settings={clinicSettings}
              onSaveSettings={async (updated) => {
                try {
                  const res = await fetchApi("/settings", {
                    method: "POST",
                    body: JSON.stringify({ ...updated, clinicId: activeClinicId })
                  });
                  setClinicSettings(res.setting || { ...clinicSettings, ...updated });
                  showToast("Settings updated successfully!");
                } catch (e) {
                  showToast(e.message, "error");
                }
              }}
            />
          )}

        </main>
      </div>

      {/* FOOTER COMPLETELY REMOVED AS REQUESTED IN ITEM 5 */}

      {/* MODAL: ADD DOCTOR */}
      {addDoctorModalOpen && (
        <AddDoctorModal
          clinicId={activeClinicId}
          onClose={() => setAddDoctorModalOpen(false)}
          onSuccess={() => {
            setAddDoctorModalOpen(false);
            showToast("Doctor created successfully!");
            loadAllData();
          }}
          showToast={showToast}
        />
      )}



      {/* MODAL 4: RECORD OFFLINE PAYMENT */}
      {recordTxnModalOpen && (
        <RecordTxnModal
          doctors={doctors}
          clinicId={activeClinicId}
          onClose={() => setRecordTxnModalOpen(false)}
          onSuccess={() => {
            setRecordTxnModalOpen(false);
            showToast("Payment record saved!");
            loadAllData();
          }}
          showToast={showToast}
        />
      )}

    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VIEW 1: DASHBOARD OVERVIEW (Pic 2 cards removed, descriptions cleaned)
// ─────────────────────────────────────────────────────────────
function DashboardView({ clinicName, queueData, doctors, transactions, onCallNext, onNavigate }) {
  const todayStr = new Date().toISOString().split("T")[0];
  const todayTxns = transactions.filter(t => t.date === todayStr);
  const todayRevenue = todayTxns.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const activeWaitingCount = queueData.totalWaiting || 0;

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="p-6 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F5D50] bg-[#EEF4F1] border border-[#C8DDD4] px-2.5 py-1 rounded-full">
            OPD Operations
          </span>
          <h2 className="mv-serif text-3xl font-semibold text-[#181C1A] mt-2.5 tracking-tight">{clinicName || "Clinic"} — OPD Operations Console</h2>
        </div>
        <button
          onClick={() => onNavigate("queue-qr")}
          className="px-4 py-2.5 bg-[#181C1A] text-[#FCFBF8] hover:bg-[#2F5D50] text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
        >
          <QrCode size={15} /> Open Queue QR
        </button>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
          <div className="flex items-center justify-between text-[#575B56]">
            <span className="text-xs font-semibold uppercase tracking-wider">In-Clinic Waiting</span>
            <div className="p-2 rounded-xl bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE]"><Clock size={16} /></div>
          </div>
          <p className="mv-mono text-2xl font-bold text-[#181C1A] mt-2.5">{activeWaitingCount}</p>
        </div>

        <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
          <div className="flex items-center justify-between text-[#575B56]">
            <span className="text-xs font-semibold uppercase tracking-wider">Specialists On Duty</span>
            <div className="p-2 rounded-xl bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE]"><Stethoscope size={16} /></div>
          </div>
          <p className="mv-mono text-2xl font-bold text-[#181C1A] mt-2.5">{doctors.length}</p>
        </div>

        <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
          <div className="flex items-center justify-between text-[#575B56]">
            <span className="text-xs font-semibold uppercase tracking-wider">Today's Collections</span>
            <div className="p-2 rounded-xl bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]"><IndianRupee size={16} /></div>
          </div>
          <p className="mv-mono text-2xl font-bold text-[#2F5D50] mt-2.5">₹{todayRevenue.toLocaleString("en-IN")}</p>
        </div>

        <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
          <div className="flex items-center justify-between text-[#575B56]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Collections</span>
            <div className="p-2 rounded-xl bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]"><Activity size={16} /></div>
          </div>
          <p className="mv-mono text-2xl font-bold text-[#181C1A] mt-2.5">₹{totalRevenue.toLocaleString("en-IN")}</p>
        </div>
      </div>

      {/* DOCTOR DESKS LIVE QUEUE CARDS */}
      <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Specialist Desks</h3>
          <button
            onClick={() => onNavigate("queue")}
            className="text-xs font-bold text-[#2F5D50] hover:text-[#181C1A] flex items-center gap-1 cursor-pointer"
          >
            Live Queue Console <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {doctors.map((doc) => {
            const isDocServing = queueData.currentlyServing && queueData.currentlyServing.doctorId === doc.doctorId;
            return (
              <div key={doc.doctorId} className="p-4 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-[#181C1A]">{doc.name}</h4>
                    <span className="text-[10px] font-semibold text-[#9A6B42] bg-[#F7F1E8] px-2 py-0.5 rounded-md border border-[#E3D2BE] inline-block mt-1">
                      {doc.specialty}
                    </span>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-[#2F5D50]"></span>
                </div>

                <div className="p-3 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#575B56] text-[11px]">Currently Serving:</span>
                    <span className="font-bold text-[#2F5D50] mv-mono text-[11px]">
                      {isDocServing ? `${queueData.currentlyServing.queueNumber} - ${queueData.currentlyServing.patientName}` : "Idle"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#575B56] text-[11px]">Hours:</span>
                    <span className="mv-mono font-semibold text-[#181C1A] text-[11px]">{doc.startTime || "09:00"} - {doc.endTime || "18:00"}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#575B56] text-[11px]">Lunch:</span>
                    <span className="mv-mono font-semibold text-[#9A6B42] text-[11px]">{doc.lunchStart || "13:00"} - {doc.lunchEnd || "14:00"}</span>
                  </div>
                </div>

                <button
                  onClick={() => onCallNext(doc.doctorId)}
                  className="w-full py-2.5 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ArrowRight size={13} /> Call Next Patient
                </button>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VIEW 2: LIVE OPD QUEUE MANAGEMENT (Unified Engine & Fair FIFO)
// ─────────────────────────────────────────────────────────────
function LiveQueueView({
  queueData, doctors, selectedDoctorId, onSelectDoctor, onQueueAction,
  onCheckInOnline, showToast
}) {
  const serving = queueData.currentlyServing;
  const rawQueue = queueData.queue || [];
  const waitingList = rawQueue.filter(q => ["waiting", "checked-in", "booked", "called", "in_consultation", "WAITING", "CHECKED_IN", "BOOKED", "CALLED", "IN_CONSULTATION"].includes(q.status));
  const fullRoster = rawQueue;

  const getSourceBadge = (item) => {
    const isOnline = item.source === "ONLINE_APPOINTMENT" || item.type === "online";
    if (isOnline) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]">
          <CalendarDays size={10} /> Online Appt {item.appointmentSlot ? `(${item.appointmentSlot})` : ""}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE]">
        <QrCode size={10} /> Physical QR
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const s = String(status || "").toUpperCase();
    switch (s) {
      case "IN_CONSULTATION":
      case "SERVING":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4] animate-pulse">In Consultation</span>;
      case "CALLED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE]">Turn Called</span>;
      case "CHECKED_IN":
      case "CHECKED-IN":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]">Checked In</span>;
      case "WAITING":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE]">Waiting</span>;
      case "BOOKED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#EDE8DF] text-[#575B56] border border-[#DFD9CE]">Booked (Pending Arrival)</span>;
      case "SKIPPED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE]">Skipped</span>;
      case "NO_SHOW":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FBF2EE] text-[#A95335] border border-[#E8CFC5]">No Show</span>;
      case "COMPLETED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#EEF4F1] text-[#2F5D50]">Completed</span>;
      case "CANCELLED":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#EDE8DF] text-[#575B56] line-through">Cancelled</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#EDE8DF] text-[#575B56]">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Doctor Isolation Bar with Real-time Status */}
      <div className="p-4 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-[#575B56] uppercase tracking-wider shrink-0 mr-1">
            Doctor OPD:
          </span>
          <button
            onClick={() => onSelectDoctor("All")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              selectedDoctorId === "All"
                ? "bg-[#181C1A] text-[#FCFBF8]"
                : "bg-[#EDE8DF] text-[#575B56] hover:text-[#181C1A]"
            }`}
          >
            All Specialists
          </button>
          {doctors.map(doc => (
            <button
              key={doc.doctorId}
              onClick={() => onSelectDoctor(doc.doctorId)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                selectedDoctorId === doc.doctorId
                  ? "bg-[#2F5D50] text-[#FCFBF8]"
                  : "bg-[#EDE8DF] text-[#575B56] hover:text-[#181C1A]"
              }`}
            >
              {doc.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#2F5D50] bg-[#EEF4F1] px-3 py-1.5 rounded-xl border border-[#C8DDD4] shrink-0">
          <span className="h-2 w-2 rounded-full bg-[#2F5D50] animate-ping"></span>
          <span>Live Queue Engine Active (Fair FIFO)</span>
        </div>
      </div>

      {/* TOP CARDS: CURRENTLY SERVING & NEXT UP */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Currently Serving Banner Card */}
        <div className="p-6 bg-[#2F5D50] rounded-2xl text-[#FCFBF8] relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FCFBF8]/15 border border-[#FCFBF8]/25">
                <span className="h-2 w-2 rounded-full bg-[#FCFBF8] animate-ping"></span>
                {serving?.status === "called" || serving?.status === "CALLED" ? "TURN CALLED · WAITING FOR PATIENT" : "NOW SERVING · IN CONSULTATION"}
              </span>
              {serving && getSourceBadge(serving)}
            </div>

            {serving ? (
              <div className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="mv-mono text-5xl font-bold tracking-tight">{serving.queueNumber}</span>
                  <div className="truncate">
                    <span className="text-xl font-bold text-[#FCFBF8] block truncate">{serving.patientName}</span>
                    <span className="mv-mono text-xs text-[#DFD9CE]">{serving.patientMobile || serving.patientPhone}</span>
                  </div>
                </div>
                <p className="text-xs text-[#DFD9CE] flex items-center gap-2">
                  <span>Specialist: <strong className="text-[#FCFBF8]">{serving.doctorName}</strong></span>
                  {serving.appointmentSlot && (
                    <>
                      <span>·</span>
                      <span>Slot: <strong className="mv-mono text-[#FCFBF8]">{serving.appointmentSlot}</strong></span>
                    </>
                  )}
                </p>

                <div className="pt-2 flex flex-wrap gap-2">
                  {serving.status === "called" || serving.status === "CALLED" ? (
                    <button
                      onClick={() => onQueueAction("START_CONSULTATION", serving.id, serving.doctorId)}
                      className="px-4 py-2 bg-[#FCFBF8] text-[#2F5D50] hover:bg-[#EDE8DF] text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={15} /> Start Consultation
                    </button>
                  ) : (
                    <button
                      onClick={() => onQueueAction("COMPLETE", serving.id, serving.doctorId)}
                      className="px-4 py-2 bg-[#FCFBF8] text-[#2F5D50] hover:bg-[#EDE8DF] text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={15} /> Complete Consultation
                    </button>
                  )}
                  <button
                    onClick={() => onQueueAction("SKIP", serving.id, serving.doctorId)}
                    className="px-3.5 py-2 bg-[#9A6B42] hover:bg-[#825835] text-[#FCFBF8] text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Skip
                  </button>
                  <button
                    onClick={() => onQueueAction("NO_SHOW", serving.id, serving.doctorId)}
                    className="px-3.5 py-2 bg-[#A95335] hover:bg-[#8E432A] text-[#FCFBF8] text-xs font-bold rounded-xl cursor-pointer"
                  >
                    No Show
                  </button>
                  <button
                    onClick={() => onQueueAction("CALL_NEXT", null, serving.doctorId)}
                    className="px-3.5 py-2 bg-[#181C1A] hover:bg-[#181C1A]/80 text-[#FCFBF8] text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowRight size={14} /> Call Next
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <p className="text-base font-semibold text-[#DFD9CE]">Desk Available / No Patient In Room</p>
                <button
                  onClick={() => onQueueAction("CALL_NEXT")}
                  className="px-5 py-2.5 bg-[#FCFBF8] text-[#2F5D50] hover:bg-[#EDE8DF] text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-2 active:scale-95 transition-all"
                >
                  <ArrowRight size={15} /> Call Next Patient
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Next Patient Card */}
        <div className="p-6 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#575B56]">
                Next In Line
              </span>
              {queueData.nextPatient && getSourceBadge(queueData.nextPatient)}
            </div>

            {queueData.nextPatient ? (
              <div className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="mv-mono text-4xl font-bold text-[#9A6B42]">{queueData.nextPatient.queueNumber}</span>
                  <div className="truncate">
                    <span className="text-lg font-bold text-[#181C1A] block truncate">{queueData.nextPatient.patientName}</span>
                    <span className="mv-mono text-xs text-[#575B56]">{queueData.nextPatient.patientMobile || queueData.nextPatient.patientPhone}</span>
                  </div>
                </div>
                <div className="p-3.5 bg-[#F7F1E8] border border-[#E3D2BE] rounded-2xl text-xs space-y-1.5">
                  <p className="text-[#9A6B42] font-semibold flex items-center gap-1.5">
                    <Clock size={13} /> Wait: <strong className="mv-mono">{queueData.nextPatient.estimatedWait || "Immediate / Up Next"}</strong>
                  </p>
                  <p className="text-[11px] text-[#575B56]">
                    Assigned: <strong className="text-[#181C1A]">{queueData.nextPatient.doctorName}</strong>
                    {queueData.nextPatient.appointmentSlot && <span className="mv-mono"> · Slot {queueData.nextPatient.appointmentSlot}</span>}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-[#575B56] text-xs">
                No waiting patients in queue
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[#DFD9CE] flex items-center justify-between text-xs text-[#575B56]">
            <span>Total Waiting in OPD: <strong className="mv-mono text-[#181C1A]">{queueData.totalWaiting || 0}</strong></span>
            <button
              onClick={() => onQueueAction("CALL_NEXT")}
              className="text-[#2F5D50] hover:text-[#181C1A] font-bold flex items-center gap-1 hover:underline cursor-pointer"
            >
              Call Next Patient →
            </button>
          </div>
        </div>

      </div>

      {/* UNIFIED QUEUE ROSTER TABLE */}
      <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Unified Queue Roster</h3>
            <p className="text-xs text-[#575B56]">Online appointments and physical QR tokens ordered strictly by fair FIFO sequence.</p>
          </div>
          <span className="mv-mono text-xs font-semibold text-[#181C1A] bg-[#EDE8DF] px-3 py-1.5 rounded-xl border border-[#DFD9CE]">
            {fullRoster.length} Entries Today
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#DFD9CE] text-[#575B56] text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3 px-3">Ticket</th>
                <th className="py-3 px-3">Source & Window</th>
                <th className="py-3 px-3">Patient</th>
                <th className="py-3 px-3">Specialist</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Queue Position</th>
                <th className="py-3 px-3">Wait Range</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFD9CE]/60 text-[#181C1A]">
              {fullRoster.map((item) => {
                const s = String(item.status || "").toLowerCase();
                const isServingNow = s === "in_consultation" || s === "serving";
                const isCalled = s === "called";
                const isSkipped = s === "skipped";
                const isWaiting = s === "waiting" || s === "checked-in" || s === "checked_in";
                const isBooked = s === "booked";

                return (
                  <tr key={item.id} className={`hover:bg-[#EDE8DF]/40 transition-colors ${isServingNow ? "bg-[#EEF4F1]/50" : isCalled ? "bg-[#F7F1E8]/50" : ""}`}>
                    <td className="py-3 px-3">
                      <span className="mv-mono px-3 py-1 rounded-xl font-bold text-xs bg-[#EDE8DF] text-[#181C1A] border border-[#DFD9CE]">
                        {item.queueNumber}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      {getSourceBadge(item)}
                    </td>

                    <td className="py-3 px-3">
                      <p className="font-bold text-[#181C1A]">{item.patientName}</p>
                      <p className="mv-mono text-[11px] text-[#575B56]">{item.patientMobile || item.patientPhone || "—"}</p>
                    </td>

                    <td className="py-3 px-3 text-[#575B56] font-medium">
                      {item.doctorName}
                    </td>

                    <td className="py-3 px-3">
                      {getStatusBadge(item.status)}
                    </td>

                    <td className="py-3 px-3 font-semibold text-[#575B56]">
                      {isServingNow ? "Now Serving" : isCalled ? "Turn Called" : item.patientsAhead === 0 ? "Next Up" : `${item.patientsAhead} ahead`}
                    </td>

                    <td className="py-3 px-3">
                      <span className="mv-mono font-bold text-[#9A6B42] bg-[#F7F1E8] px-2 py-0.5 rounded-md border border-[#E3D2BE] text-[11px]">
                        {item.estimatedWait || "15 mins"}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {isBooked && (
                          <button
                            onClick={() => onCheckInOnline(item.appointmentId)}
                            className="px-2.5 py-1 bg-[#EEF4F1] text-[#2F5D50] hover:bg-[#DFECE6] rounded-lg text-[10px] font-bold border border-[#C8DDD4] cursor-pointer"
                          >
                            Check-in
                          </button>
                        )}

                        {isWaiting && (
                          <>
                            <button
                              onClick={() => onQueueAction("CALL_NEXT", item.id, item.doctorId)}
                              className="px-2.5 py-1 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Call
                            </button>
                            <button
                              onClick={() => onQueueAction("SKIP", item.id, item.doctorId)}
                              className="px-2 py-1 text-[#575B56] hover:text-[#9A6B42] hover:bg-[#F7F1E8] rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              Skip
                            </button>
                            <button
                              onClick={() => onQueueAction("NO_SHOW", item.id, item.doctorId)}
                              className="px-2 py-1 text-[#575B56] hover:text-[#A95335] hover:bg-[#FBF2EE] rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              No Show
                            </button>
                          </>
                        )}

                        {isCalled && (
                          <>
                            <button
                              onClick={() => onQueueAction("START_CONSULTATION", item.id, item.doctorId)}
                              className="px-2.5 py-1 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Start
                            </button>
                            <button
                              onClick={() => onQueueAction("SKIP", item.id, item.doctorId)}
                              className="px-2 py-1 text-[#9A6B42] hover:bg-[#F7F1E8] rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              Skip
                            </button>
                            <button
                              onClick={() => onQueueAction("NO_SHOW", item.id, item.doctorId)}
                              className="px-2 py-1 text-[#A95335] hover:bg-[#FBF2EE] rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              No Show
                            </button>
                          </>
                        )}

                        {isServingNow && (
                          <button
                            onClick={() => onQueueAction("COMPLETE", item.id, item.doctorId)}
                            className="px-2.5 py-1 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1"
                          >
                            <CheckCircle2 size={12} /> Complete
                          </button>
                        )}

                        {isSkipped && (
                          <button
                            onClick={() => onQueueAction("RECALL", item.id, item.doctorId)}
                            className="px-2.5 py-1 bg-[#EDE8DF] text-[#181C1A] hover:bg-[#DFD9CE] rounded-lg text-[10px] font-bold border border-[#DFD9CE] cursor-pointer"
                          >
                            Recall
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {fullRoster.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#575B56]">
                    Unified queue is currently clear for today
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

// ─────────────────────────────────────────────────────────────
// VIEW 3: DEDICATED QUEUE QR GENERATOR
// ─────────────────────────────────────────────────────────────
function QueueQRView({ doctors, clinicSettings, selectedDoctorId, onSelectDoctor, showToast }) {
  const [targetDoctorId, setTargetDoctorId] = useState(selectedDoctorId !== "All" ? selectedDoctorId : (doctors[0]?.doctorId || "DOC-201"));
  const [qrDetails, setQrDetails] = useState(null);
  const [isLoadingQr, setIsLoadingQr] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const fetchDoctorQr = async (docId) => {
    setIsLoadingQr(true);
    const clinicId = clinicSettings?.clinicId || "CLINIC-1";
    const resolvedClinicName = clinicSettings?.clinicName || "Clinic OPD";
    try {
      const data = await fetchApi(`/qr/doctor-queue/${encodeURIComponent(docId)}?clinicId=${encodeURIComponent(clinicId)}`);
      const qrPayload = data.qr || data;
      const rawUrl = qrPayload.queueUrl || "";
      const cleanQueueUrl = rawUrl.replace("/patient.html", "/patient");
      const qrImg = qrPayload.qrDataUrl || qrPayload.qr || (cleanQueueUrl ? await QRCode.toDataURL(cleanQueueUrl, { width: 320, margin: 2 }).catch(() => "") : "");
      setQrDetails({
        ...qrPayload,
        clinicName: (clinicSettings?.clinicName && qrPayload.clinicName === "CarePlus Clinic") ? clinicSettings.clinicName : (qrPayload.clinicName || resolvedClinicName),
        queueUrl: cleanQueueUrl,
        qrDataUrl: qrImg,
        isActive: qrPayload.isActive !== undefined ? qrPayload.isActive : (qrPayload.active !== undefined ? qrPayload.active : true)
      });
    } catch (e) {
      console.warn("Error fetching doctor QR:", e);
      // Fallback local QR generation with clean /patient URL
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";
      const queueUrl = `${origin}/patient?action=qr-join&doctorId=${encodeURIComponent(docId)}&clinicId=${encodeURIComponent(clinicId)}`;
      const dataUrl = await QRCode.toDataURL(queueUrl, { width: 320, margin: 2 }).catch(() => "");
      const selectedDoc = doctors.find(d => d.doctorId === docId);
      setQrDetails({
        doctorId: docId,
        doctorName: selectedDoc?.name || "OPD Specialist",
        clinicName: resolvedClinicName,
        queueUrl,
        qrDataUrl: dataUrl,
        isActive: true,
        instructions: "Scan to take a live token & enter the OPD queue"
      });
    } finally {
      setIsLoadingQr(false);
    }
  };

  useEffect(() => {
    if (targetDoctorId) {
      fetchDoctorQr(targetDoctorId);
    }
  }, [targetDoctorId]);

  const handleToggleActive = async () => {
    if (!qrDetails) return;
    setIsToggling(true);
    const nextState = !qrDetails.isActive;
    try {
      const data = await fetchApi("/qr/doctor-queue/toggle", {
        method: "POST",
        body: JSON.stringify({
          doctorId: targetDoctorId,
          clinicId: clinicSettings?.clinicId || "CLINIC-1",
          active: nextState,
          isActive: nextState
        })
      });
      const resolvedActive = data.active !== undefined ? data.active : (data.isActive !== undefined ? data.isActive : nextState);
      setQrDetails(prev => ({ ...prev, isActive: Boolean(resolvedActive) }));
      showToast(data.message || "Queue QR status updated!");
    } catch (e) {
      showToast("Updated QR status locally");
      setQrDetails(prev => ({ ...prev, isActive: nextState }));
    } finally {
      setIsToggling(false);
    }
  };

  const handleDownloadQR = () => {
    if (!qrDetails?.qrDataUrl) {
      showToast("QR code not ready yet", "error");
      return;
    }
    const docName = qrDetails.doctorName ? qrDetails.doctorName.replace(/\s+/g, "_") : "Doctor";
    const link = document.createElement("a");
    link.href = qrDetails.qrDataUrl;
    link.download = `${docName}_OPD_Queue_QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("QR code downloaded!");
  };

  const handlePrintQR = () => {
    if (!qrDetails?.qrDataUrl) return;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>${qrDetails.doctorName} - OPD Queue Check-In Poster</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; text-align: center; padding: 40px; margin: 0; background: #F6F3EC; }
            .card { max-width: 500px; margin: 0 auto; border: 3px solid #2F5D50; border-radius: 24px; padding: 36px; background: #FCFBF8; }
            h1 { color: #181C1A; margin: 8px 0 2px 0; font-size: 26px; font-weight: 800; }
            h2 { color: #9A6B42; margin: 0 0 14px 0; font-size: 18px; font-weight: 700; }
            p { color: #575B56; font-size: 14px; margin: 6px 0; line-height: 1.5; }
            img { width: 280px; height: 280px; margin: 20px 0; border: 2px solid #DFD9CE; border-radius: 20px; padding: 10px; background: #FCFBF8; }
            .badge { display: inline-block; background: #EEF4F1; color: #2F5D50; padding: 6px 18px; border-radius: 999px; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; border: 1px solid #C8DDD4; }
            .footer { margin-top: 20px; border-top: 1px dashed #DFD9CE; padding-top: 14px; font-size: 12px; color: #575B56; }
          </style>
        </head>
        <body>
          <div class="card">
            <span class="badge">CLINIC OPD QUEUE CHECK-IN</span>
            <h1>${qrDetails.doctorName}</h1>
            <h2>${qrDetails.clinicName}</h2>
            <p>Scan this QR code with your mobile camera to take your OPD queue token. Monitor your live turn in real-time from anywhere.</p>
            <img src="${qrDetails.qrDataUrl}" alt="OPD Queue QR Code" />
            <p style="font-weight: 700; color: #181C1A;">No need to stand in physical line · Real-time SMS & screen notifications</p>
            <div class="footer">MediVerse AI Healthcare System · Clinic OPD Engine</div>
          </div>
          <script>window.onload = function() { window.print(); }<\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Selector & Status Bar */}
      <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <label className="block text-xs font-bold text-[#575B56] uppercase tracking-wider mb-1">
            Generate QR for Doctor:
          </label>
          <select
            value={targetDoctorId}
            onChange={(e) => setTargetDoctorId(e.target.value)}
            className="px-4 py-2 rounded-xl border border-[#DFD9CE] font-bold text-sm text-[#181C1A] bg-[#F6F3EC] focus:bg-[#FCFBF8] outline-none focus:border-[#2F5D50] cursor-pointer"
          >
            {doctors.map(d => (
              <option key={d.doctorId} value={d.doctorId}>
                {d.name} ({d.specialty})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
            qrDetails?.isActive
              ? "bg-[#EEF4F1] text-[#2F5D50] border-[#C8DDD4]"
              : "bg-[#FBF2EE] text-[#A95335] border-[#E8CFC5]"
          }`}>
            {qrDetails?.isActive ? "● QR Active & Accepting" : "○ QR Paused"}
          </span>
          <button
            onClick={handleToggleActive}
            disabled={isToggling}
            className="px-3.5 py-1.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#181C1A] hover:bg-[#EDE8DF] cursor-pointer"
          >
            {qrDetails?.isActive ? "Pause QR" : "Activate QR"}
          </button>
        </div>
      </div>

      {/* Main Poster Preview Card */}
      <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-8 text-center space-y-6">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F7F1E8] text-[#9A6B42] border border-[#E3D2BE]">
            DEDICATED PHYSICAL OPD POSTER
          </span>
          <h2 className="mv-serif text-3xl font-semibold text-[#181C1A] mt-2.5">{qrDetails?.doctorName || "OPD Specialist"}</h2>
          <p className="text-xs text-[#575B56] mt-0.5">{qrDetails?.clinicName || "CarePlus Clinic"}</p>
        </div>

        <div className="p-8 bg-[#F6F3EC] border-2 border-dashed border-[#9A6B42]/50 rounded-2xl inline-block">
          {isLoadingQr ? (
            <div className="h-64 w-64 mx-auto bg-[#EDE8DF] rounded-2xl flex items-center justify-center text-xs text-[#575B56]">
              Generating Poster QR...
            </div>
          ) : qrDetails?.qrDataUrl ? (
            <img
              src={qrDetails.qrDataUrl}
              alt="Doctor OPD Queue QR"
              className="h-64 w-64 mx-auto rounded-2xl border border-[#DFD9CE] bg-[#FCFBF8] p-2"
            />
          ) : (
            <div className="h-64 w-64 mx-auto bg-[#EDE8DF] rounded-2xl flex items-center justify-center text-xs text-[#575B56]">
              No QR Available
            </div>
          )}
          <p className="text-xs font-bold text-[#181C1A] mt-4 tracking-wide uppercase">
            SCAN TO JOIN TODAY'S QUEUE
          </p>
          <p className="text-[11px] text-[#575B56] max-w-xs mx-auto mt-1">
            Directly enters the same unified queue engine as online appointments.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={handleDownloadQR}
            className="px-5 py-2.5 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2"
          >
            <Download size={15} /> Download Poster QR (PNG)
          </button>
          <button
            onClick={handlePrintQR}
            className="px-5 py-2.5 bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2"
          >
            <Printer size={15} /> Print Clinic Poster
          </button>
          <a
            href={qrDetails?.queueUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#181C1A] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
          >
            Test Scan Join Link →
          </a>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VIEW 5: DOCTORS DIRECTORY (Cleaned descriptions)
// ─────────────────────────────────────────────────────────────
function DoctorsView({ doctors, onAddDoctor, onManageSchedule, onManageQueue }) {
  return (
    <div className="space-y-6">
      <div className="p-4 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl flex justify-between items-center">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A]">Doctors Directory</h2>
        <button
          onClick={onAddDoctor}
          className="px-4 py-2 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <UserPlus size={14} /> Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doc) => {
          const days = doc.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          return (
            <div key={doc.doctorId} className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-[#181C1A] text-[#FCFBF8] flex items-center justify-center font-bold text-base mv-serif">
                      {doc.name.replace("Dr. ", "").charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#181C1A]">{doc.name}</h3>
                      <span className="text-[11px] font-semibold text-[#9A6B42] bg-[#F7F1E8] px-2 py-0.5 rounded-md border border-[#E3D2BE] inline-block mt-0.5">
                        {doc.specialty}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]">
                    {doc.status || "On duty"}
                  </span>
                </div>

                <div className="p-3 bg-[#F6F3EC] border border-[#DFD9CE] rounded-xl space-y-1.5 text-xs text-[#575B56]">
                  <div className="flex justify-between">
                    <span className="text-[11px]">Phone:</span>
                    <span className="mv-mono font-semibold text-[#181C1A]">{doc.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[11px]">Hours:</span>
                    <span className="mv-mono font-semibold text-[#181C1A]">{doc.startTime || "09:00"} - {doc.endTime || "18:00"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[11px]">Lunch Break:</span>
                    <span className="mv-mono font-semibold text-[#9A6B42]">{doc.lunchStart || "13:00"} - {doc.lunchEnd || "14:00"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[11px]">Fee:</span>
                    <span className="mv-mono font-bold text-[#2F5D50]">₹{doc.fee || 500}</span>
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                      <span
                        key={day}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          days.some(d => d.toLowerCase().startsWith(day.toLowerCase()))
                            ? "bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]"
                            : "bg-[#EDE8DF] text-[#575B56]/60"
                        }`}
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#DFD9CE] flex gap-2">
                <button
                  onClick={() => onManageQueue(doc.doctorId)}
                  className="flex-1 py-2 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl cursor-pointer transition-colors"
                >
                  View Queue
                </button>
                <button
                  onClick={onManageSchedule}
                  className="px-3 py-2 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#181C1A] text-xs font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Schedule
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VIEW 6: DOCTOR SCHEDULES & BREAKS
// ─────────────────────────────────────────────────────────────
function DoctorSchedulesView({ doctors, clinicId, onScheduleSaved, showToast }) {
  const [selectedDocId, setSelectedDocId] = useState(doctors[0]?.doctorId || "DOC-201");
  const doc = doctors.find(d => d.doctorId === selectedDocId) || doctors[0] || {};

  const [startTime, setStartTime] = useState(doc.startTime || "09:00");
  const [endTime, setEndTime] = useState(doc.endTime || "18:00");
  const [lunchStart, setLunchStart] = useState(doc.lunchStart || "13:00");
  const [lunchEnd, setLunchEnd] = useState(doc.lunchEnd || "14:00");
  const [slotDuration, setSlotDuration] = useState(doc.slotDuration || 15);
  const [selectedDays, setSelectedDays] = useState(doc.workingDays || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);

  useEffect(() => {
    if (doc) {
      setStartTime(doc.startTime || "09:00");
      setEndTime(doc.endTime || "18:00");
      setLunchStart(doc.lunchStart || "13:00");
      setLunchEnd(doc.lunchEnd || "14:00");
      setSelectedDays(doc.workingDays || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
    }
  }, [selectedDocId]);

  const handleToggleDay = (day) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await fetchApi("/schedule", {
        method: "POST",
        body: JSON.stringify({
          doctorId: selectedDocId,
          clinicId: clinicId || "CLINIC-1",
          workingDays: selectedDays,
          startTime,
          endTime,
          lunchStart,
          lunchEnd,
          slotDuration: Number(slotDuration),
          breaks: [
            { label: "Lunch Break", start: lunchStart, end: lunchEnd }
          ]
        })
      });
      onScheduleSaved();
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const allWeekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <div className="space-y-6">
      <div className="p-4 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl flex justify-between items-center">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A]">Doctor Schedules & Availability</h2>
        <select
          value={selectedDocId}
          onChange={(e) => setSelectedDocId(e.target.value)}
          className="text-xs font-bold border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] bg-[#F6F3EC]"
        >
          {doctors.map(d => (
            <option key={d.doctorId} value={d.doctorId}>{d.name} ({d.specialty})</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#181C1A]">{doc.name} · Timeline</h3>
            <span className="mv-mono text-xs font-bold text-[#9A6B42] bg-[#F7F1E8] px-2.5 py-1 rounded-xl border border-[#E3D2BE]">
              {slotDuration} mins / slot
            </span>
          </div>

          <div className="p-5 bg-[#F6F3EC] rounded-2xl border border-[#DFD9CE] space-y-4">
            <div className="flex justify-between text-xs font-bold text-[#181C1A] mv-mono">
              <span>{startTime} (Starts)</span>
              <span className="text-[#9A6B42]">Lunch: {lunchStart} - {lunchEnd}</span>
              <span>{endTime} (Ends)</span>
            </div>

            <div className="h-6 w-full bg-[#EDE8DF] rounded-xl overflow-hidden flex">
              <div className="bg-[#2F5D50] h-full flex-1 flex items-center justify-center text-[10px] text-[#FCFBF8] font-bold">
                Morning OPD
              </div>
              <div className="bg-[#9A6B42] h-full w-24 flex items-center justify-center text-[10px] text-[#FCFBF8] font-bold">
                Lunch
              </div>
              <div className="bg-[#2F5D50] h-full flex-1 flex items-center justify-center text-[10px] text-[#FCFBF8] font-bold">
                Afternoon OPD
              </div>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-[#181C1A] block mb-2">Working Days:</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {allWeekDays.map(day => {
                const isActive = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleToggleDay(day)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-left flex justify-between items-center cursor-pointer ${
                      isActive
                        ? "bg-[#EEF4F1] border-[#C8DDD4] text-[#2F5D50]"
                        : "bg-[#FCFBF8] border-[#DFD9CE] text-[#575B56] hover:bg-[#EDE8DF]/50"
                    }`}
                  >
                    <span>{day}</span>
                    {isActive ? <Check size={14} className="text-[#2F5D50]" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6">
          <h3 className="mv-serif text-lg font-semibold text-[#181C1A] mb-4">Edit Timings</h3>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-[#575B56] mb-1">Start Time</label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#575B56] mb-1">End Time</label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono"
                />
              </div>
            </div>

            <div className="p-3 bg-[#F7F1E8] border border-[#E3D2BE] rounded-2xl space-y-2">
              <span className="text-[11px] font-bold text-[#9A6B42]">Lunch Break</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <input
                    type="time"
                    required
                    value={lunchStart}
                    onChange={(e) => setLunchStart(e.target.value)}
                    className="w-full text-xs border border-[#E3D2BE] bg-[#FCFBF8] rounded-xl px-2 py-1.5 outline-none text-[#181C1A] mv-mono"
                  />
                </div>
                <div>
                  <input
                    type="time"
                    required
                    value={lunchEnd}
                    onChange={(e) => setLunchEnd(e.target.value)}
                    className="w-full text-xs border border-[#E3D2BE] bg-[#FCFBF8] rounded-xl px-2 py-1.5 outline-none text-[#181C1A] mv-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#575B56] mb-1">Slot Duration</label>
              <select
                value={slotDuration}
                onChange={(e) => setSlotDuration(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A] bg-[#FCFBF8]"
              >
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={20}>20 minutes</option>
                <option value={30}>30 minutes</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl transition-colors cursor-pointer mt-2"
            >
              Save Schedule
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VIEW 7: TRANSACTION HISTORY (RENAMED FROM COLLECTIONS & LEDGER)
// ─────────────────────────────────────────────────────────────
function TransactionsView({ transactions, onRecordTxn, showToast }) {
  const [filterMonth, setFilterMonth] = useState("All");
  const [filterYear, setFilterYear] = useState("2026");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterMethod, setFilterMethod] = useState("All");

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      let matchDate = true;
      if (startDate && endDate) {
        matchDate = t.date >= startDate && t.date <= endDate;
      } else if (filterMonth !== "All" && filterYear !== "All") {
        const padMonth = String(filterMonth).padStart(2, "0");
        matchDate = t.date && t.date.startsWith(`${filterYear}-${padMonth}`);
      } else if (filterYear !== "All") {
        matchDate = t.date && t.date.startsWith(filterYear);
      }

      const matchMethod = filterMethod === "All" || t.paymentMethod === filterMethod;
      return matchDate && matchMethod;
    });
  }, [transactions, filterMonth, filterYear, startDate, endDate, filterMethod]);

  const totalFilteredRevenue = filtered.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const upiRevenue = filtered.filter(t => t.paymentMethod === "UPI").reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      showToast("No records to export", "info");
      return;
    }
    const headers = ["Transaction ID,Patient Name,Doctor,Service,Amount (INR),Payment Method,Date,Time,Status"];
    const rows = filtered.map(t => 
      `"${t.transactionId}","${t.patientName}","${t.doctorName}","${t.service}",${t.amount},"${t.paymentMethod}","${t.date}","${t.time}","${t.status}"`
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `transaction_history_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("CSV exported!");
  };

  const MONTHS = [
    { num: "01", name: "January" }, { num: "02", name: "February" }, { num: "03", name: "March" },
    { num: "04", name: "April" }, { num: "05", name: "May" }, { num: "06", name: "June" },
    { num: "07", name: "July" }, { num: "08", name: "August" }, { num: "09", name: "September" },
    { num: "10", name: "October" }, { num: "11", name: "November" }, { num: "12", name: "December" }
  ];

  return (
    <div className="space-y-6">
      
      {/* FILTER BAR */}
      <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl space-y-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <h2 className="mv-serif text-xl font-semibold text-[#181C1A]">Transaction History</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#181C1A] text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              onClick={onRecordTxn}
              className="px-3.5 py-2 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Plus size={14} /> Record Payment
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-[#DFD9CE]">
          <div>
            <label className="block text-[10px] font-bold text-[#575B56] uppercase tracking-wider mb-1">Month</label>
            <select
              value={filterMonth}
              onChange={(e) => {
                setFilterMonth(e.target.value);
                setStartDate("");
                setEndDate("");
              }}
              className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A] bg-[#FCFBF8]"
            >
              <option value="All">All Months</option>
              {MONTHS.map(m => (
                <option key={m.num} value={m.num}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#575B56] uppercase tracking-wider mb-1">Year</label>
            <select
              value={filterYear}
              onChange={(e) => {
                setFilterYear(e.target.value);
                setStartDate("");
                setEndDate("");
              }}
              className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A] bg-[#FCFBF8] mv-mono"
            >
              <option value="All">All Years</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#575B56] uppercase tracking-wider mb-1">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-1.5 outline-none text-[#181C1A] bg-[#FCFBF8] mv-mono"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#575B56] uppercase tracking-wider mb-1">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-1.5 outline-none text-[#181C1A] bg-[#FCFBF8] mv-mono"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#575B56] uppercase tracking-wider mb-1">Method</label>
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A] bg-[#FCFBF8]"
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
            </select>
          </div>
        </div>
      </div>

      {/* METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
          <span className="text-xs font-semibold text-[#575B56] uppercase tracking-wider block">Total Revenue</span>
          <p className="mv-mono text-2xl font-bold text-[#181C1A] mt-2">₹{totalFilteredRevenue.toLocaleString("en-IN")}</p>
        </div>

        <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
          <span className="text-xs font-semibold text-[#575B56] uppercase tracking-wider block">UPI Revenue</span>
          <p className="mv-mono text-2xl font-bold text-[#9A6B42] mt-2">₹{upiRevenue.toLocaleString("en-IN")}</p>
        </div>

        <div className="p-5 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
          <span className="text-xs font-semibold text-[#575B56] uppercase tracking-wider block">Transactions</span>
          <p className="mv-mono text-2xl font-bold text-[#2F5D50] mt-2">{filtered.length}</p>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#DFD9CE] text-[#575B56] text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3 px-3">Transaction ID</th>
                <th className="py-3 px-3">Patient</th>
                <th className="py-3 px-3">Doctor</th>
                <th className="py-3 px-3">Service</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFD9CE]/60 text-[#181C1A]">
              {filtered.map((t) => (
                <tr key={t.id || t.transactionId} className="hover:bg-[#EDE8DF]/40 transition-colors">
                  <td className="py-3 px-3 mv-mono font-semibold text-[#575B56]">{t.transactionId}</td>
                  <td className="py-3 px-3 font-bold text-[#181C1A]">{t.patientName}</td>
                  <td className="py-3 px-3 font-medium text-[#181C1A]">{t.doctorName}</td>
                  <td className="py-3 px-3 text-[#575B56]">{t.service}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-[#181C1A] bg-[#EDE8DF] px-2 py-0.5 rounded-md border border-[#DFD9CE]">
                      {t.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3 px-3 mv-mono font-bold text-[#2F5D50]">₹{t.amount}</td>
                  <td className="py-3 px-3 mv-mono text-[#575B56]">{t.date}</td>
                  <td className="py-3 px-3 text-right">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]">
                      {t.status || "Paid"}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#575B56]">
                    No transactions found.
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

// ─────────────────────────────────────────────────────────────
// VIEW 8: PAYMENT QR & UPI (Clean title & form, no descriptions as requested)
// ─────────────────────────────────────────────────────────────
function PaymentQRView({ settings, onSaveSettings, showToast }) {
  const [upiId, setUpiId] = useState(settings.upiId || "clinic@upi");
  const [fee, setFee] = useState(settings.consultationFee || 500);
  const [paymentQrPreview, setPaymentQrPreview] = useState("");
  const displayName = settings.clinicName || "Clinic OPD";

  useEffect(() => {
    if (settings.upiId) setUpiId(settings.upiId);
    if (settings.consultationFee !== undefined) setFee(settings.consultationFee);
  }, [settings.upiId, settings.consultationFee]);

  useEffect(() => {
    const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(displayName)}&am=${fee}&cu=INR`;
    QRCode.toDataURL(upiString, { width: 280, margin: 2 })
      .then(url => setPaymentQrPreview(url))
      .catch(() => {});
  }, [upiId, fee, displayName]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings({ upiId, consultationFee: Number(fee) });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div className="p-4 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A]">Clinic Payment QR & UPI Settings</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Form */}
        <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Clinic UPI ID *</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. careplus@upi"
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl pl-3 pr-10 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(upiId);
                    showToast("UPI ID copied!");
                  }}
                  className="absolute right-3 top-2.5 text-[#575B56] hover:text-[#181C1A] cursor-pointer"
                  title="Copy UPI ID"
                >
                  <Copy size={15} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Consultation Fee (₹) *</label>
              <input
                type="number"
                required
                min={0}
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono font-bold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl transition-colors cursor-pointer mt-2"
            >
              Save Settings
            </button>
          </form>
        </div>

        {/* Live Preview */}
        <div className="bg-[#EDE8DF]/70 border border-[#DFD9CE] rounded-2xl p-6 text-center space-y-4">
          <div className="p-6 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl max-w-xs mx-auto space-y-3">
            <p className="text-xs font-bold text-[#181C1A]">Scan to Pay</p>
            {paymentQrPreview ? (
              <img src={paymentQrPreview} alt="UPI Payment QR" className="h-44 w-44 mx-auto rounded-xl border border-[#DFD9CE] p-1 bg-[#FCFBF8]" />
            ) : (
              <div className="h-44 w-44 mx-auto bg-[#EDE8DF] rounded-xl flex items-center justify-center text-xs text-[#575B56]">Loading QR</div>
            )}
            <div className="p-2.5 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] flex items-center justify-between text-xs">
              <span className="mv-mono font-bold text-[#181C1A]">{upiId}</span>
              <span className="mv-mono font-bold text-[#2F5D50]">₹{fee}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VIEW 9: EMAIL BROADCAST
// ─────────────────────────────────────────────────────────────
function BroadcastView({ recipients, clinicSettings, clinicId, showToast }) {
  const [selectedEmails, setSelectedEmails] = useState(() => recipients.map(p => p.email).filter(Boolean));
  const [hasEditedSelection, setHasEditedSelection] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const displayName = clinicSettings?.clinicName || "Clinic OPD";

  useEffect(() => {
    if (!hasEditedSelection) {
      setSelectedEmails(recipients.map(p => p.email).filter(Boolean));
    }
  }, [recipients, hasEditedSelection]);

  const TEMPLATES = [
    {
      title: "Doctor Schedule Update",
      subject: "Updated OPD Timings & Specialist Availability",
      body: `Dear Patient,\n\nPlease note our updated clinic OPD schedules: specialists are available from 09:00 AM to 06:00 PM.\n\nWarm regards,\n${displayName}`
    },
    {
      title: "Clinic Holiday Notice",
      subject: "Notice of Public Holiday Closure",
      body: `Dear Patient,\n\nOur outpatient clinic desks will remain closed this upcoming national holiday.\n\nStay safe,\n${displayName} Management`
    },
    {
      title: "Seasonal Flu Advisory",
      subject: "Health Advisory: Seasonal Flu & Fever Prevention Tips",
      body: `Dear Patient,\n\nWith changing weather, our pediatric and general medicine desks are offering quick fever triage and preventative seasonal flu vaccinations.\n\nBest health,\n${displayName}`
    }
  ];

  const handleSelectAll = (e) => {
    setHasEditedSelection(true);
    if (e.target.checked) {
      setSelectedEmails(recipients.map(p => p.email).filter(Boolean));
    } else {
      setSelectedEmails([]);
    }
  };

  const handleToggleEmail = (email) => {
    setHasEditedSelection(true);
    if (selectedEmails.includes(email)) {
      setSelectedEmails(selectedEmails.filter(e => e !== email));
    } else {
      setSelectedEmails([...selectedEmails, email]);
    }
  };

  const handleApplyTemplate = (tpl) => {
    setSubject(tpl.subject);
    setMessage(tpl.body);
    showToast(`Template applied!`);
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (selectedEmails.length === 0) {
      showToast("Please select at least one recipient", "error");
      return;
    }
    if (!subject || !message) {
      showToast("Please enter a subject and message", "error");
      return;
    }

    setIsSending(true);
    try {
      if (clinicSettings.emailJsPublicKey && clinicSettings.emailJsServiceId && clinicSettings.emailJsTemplateId) {
        try {
          emailjs.init(clinicSettings.emailJsPublicKey);
          for (const email of selectedEmails) {
            await emailjs.send(clinicSettings.emailJsServiceId, clinicSettings.emailJsTemplateId, {
              to_email: email,
              subject,
              message,
              clinic_name: clinicSettings.clinicName || "CarePlus Clinic"
            });
          }
        } catch (eJsErr) {
          console.warn("EmailJS fallback to backend:", eJsErr);
        }
      }

      const res = await fetchApi("/email/broadcast", {
        method: "POST",
        body: JSON.stringify({
          clinicId: clinicId || "CLINIC-1",
          recipients: selectedEmails,
          subject,
          message
        })
      });

      showToast(res.message || `Dispatched to ${selectedEmails.length} recipients!`);
      setSubject("");
      setMessage("");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsSending(false);
    }
  };

  const isAllSelected = selectedEmails.length > 0 && selectedEmails.length === recipients.filter(p => p.email).length;

  return (
    <div className="space-y-6">
      <div className="p-4 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A]">Email Broadcast</h2>
      </div>

      <div className="p-4 bg-[#F7F1E8] border border-[#E3D2BE] rounded-2xl space-y-2">
        <span className="text-xs font-bold text-[#9A6B42] block">Quick Templates:</span>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tpl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyTemplate(tpl)}
              className="px-3 py-1.5 bg-[#FCFBF8] border border-[#E3D2BE] hover:border-[#9A6B42] text-[#181C1A] rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              {tpl.title}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#181C1A]">Recipients</h3>
            <span className="mv-mono text-xs font-bold text-[#2F5D50] bg-[#EEF4F1] border border-[#C8DDD4] px-2 py-0.5 rounded-md">
              {selectedEmails.length} selected
            </span>
          </div>

          <div className="flex items-center gap-2 p-2 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE]">
            <input
              type="checkbox"
              id="select-all"
              checked={isAllSelected}
              onChange={handleSelectAll}
              className="h-4 w-4 rounded accent-[#2F5D50] cursor-pointer"
            />
            <label htmlFor="select-all" className="text-xs font-bold text-[#181C1A] cursor-pointer">
              Select All ({recipients.length})
            </label>
          </div>

          <div className="divide-y divide-[#DFD9CE]/60 max-h-96 overflow-y-auto pr-1">
            {recipients.map((p, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedEmails.includes(p.email)}
                    onChange={() => handleToggleEmail(p.email)}
                    className="h-4 w-4 rounded accent-[#2F5D50] cursor-pointer"
                  />
                  <div>
                    <p className="font-bold text-[#181C1A]">{p.name}</p>
                    <p className="text-[10px] text-[#575B56]">{p.email}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-4">
          <h3 className="mv-serif text-lg font-semibold text-[#181C1A]">Compose</h3>

          <form onSubmit={handleSendBroadcast} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject Line"
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2F5D50] text-[#181C1A] font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Message *</label>
              <textarea
                required
                rows={8}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl p-3 outline-none focus:border-[#2F5D50] text-[#181C1A] leading-relaxed"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSending}
                className="px-6 py-2.5 bg-[#2F5D50] hover:bg-[#23473D] disabled:opacity-50 text-[#FCFBF8] text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-2"
              >
                <Send size={15} />
                {isSending ? "Sending..." : "Send Broadcast"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VIEW 10: CLINIC SETTINGS
// ─────────────────────────────────────────────────────────────
function SettingsView({ settings, onSaveSettings }) {
  const [clinicName, setClinicName] = useState(settings.clinicName || "CarePlus Clinic");
  const [gracePeriodMinutes, setGracePeriodMinutes] = useState(settings.gracePeriodMinutes || 15);
  const [avgConsultationMinutes, setAvgConsultationMinutes] = useState(settings.avgConsultationMinutes || 15);
  const [emailJsServiceId, setEmailJsServiceId] = useState(settings.emailJsServiceId || "");
  const [emailJsTemplateId, setEmailJsTemplateId] = useState(settings.emailJsTemplateId || "");
  const [emailJsPublicKey, setEmailJsPublicKey] = useState(settings.emailJsPublicKey || "");

  useEffect(() => {
    if (settings.clinicName) setClinicName(settings.clinicName);
    if (settings.gracePeriodMinutes !== undefined) setGracePeriodMinutes(settings.gracePeriodMinutes);
    if (settings.avgConsultationMinutes !== undefined) setAvgConsultationMinutes(settings.avgConsultationMinutes);
    if (settings.emailJsServiceId !== undefined) setEmailJsServiceId(settings.emailJsServiceId || "");
    if (settings.emailJsTemplateId !== undefined) setEmailJsTemplateId(settings.emailJsTemplateId || "");
    if (settings.emailJsPublicKey !== undefined) setEmailJsPublicKey(settings.emailJsPublicKey || "");
  }, [settings]);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings({
      clinicName,
      gracePeriodMinutes: Number(gracePeriodMinutes),
      avgConsultationMinutes: Number(avgConsultationMinutes),
      emailJsServiceId,
      emailJsTemplateId,
      emailJsPublicKey
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 space-y-6">
        <h2 className="mv-serif text-xl font-semibold text-[#181C1A]">Clinic Settings</h2>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Clinic Name</label>
              <input
                type="text"
                required
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Grace Period (Mins)</label>
              <input
                type="number"
                min={5}
                max={60}
                required
                value={gracePeriodMinutes}
                onChange={(e) => setGracePeriodMinutes(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Average Consultation (Mins)</label>
              <input
                type="number"
                min={5}
                max={60}
                required
                value={avgConsultationMinutes}
                onChange={(e) => setAvgConsultationMinutes(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none focus:border-[#2F5D50] text-[#181C1A] mv-mono"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#DFD9CE] space-y-3">
            <h4 className="text-xs font-bold text-[#181C1A]">EmailJS Integration (Optional)</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] text-[#575B56] mb-0.5">Service ID</label>
                <input
                  type="text"
                  value={emailJsServiceId}
                  onChange={(e) => setEmailJsServiceId(e.target.value)}
                  placeholder="service_xxx"
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-1.5 outline-none text-[#181C1A] mv-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#575B56] mb-0.5">Template ID</label>
                <input
                  type="text"
                  value={emailJsTemplateId}
                  onChange={(e) => setEmailJsTemplateId(e.target.value)}
                  placeholder="template_xxx"
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-1.5 outline-none text-[#181C1A] mv-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#575B56] mb-0.5">Public Key</label>
                <input
                  type="text"
                  value={emailJsPublicKey}
                  onChange={(e) => setEmailJsPublicKey(e.target.value)}
                  placeholder="public_xxx"
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-1.5 outline-none text-[#181C1A] mv-mono"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold rounded-xl transition-colors cursor-pointer mt-4"
          >
            Save Configuration
          </button>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MODAL: ADD DOCTOR
// ─────────────────────────────────────────────────────────────
function AddDoctorModal({ clinicId, onClose, onSuccess, showToast }) {
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("General Medicine");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [lunchStart, setLunchStart] = useState("13:00");
  const [lunchEnd, setLunchEnd] = useState("14:00");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone) return;

    setIsSubmitting(true);
    try {
      await fetchApi("/doctors", {
        method: "POST",
        body: JSON.stringify({
          clinicId: clinicId || "CLINIC-1",
          name: name.startsWith("Dr.") ? name : `Dr. ${name}`,
          specialty,
          phone,
          email,
          startTime,
          endTime,
          lunchStart,
          lunchEnd,
          workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        })
      });
      onSuccess();
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#181C1A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FCFBF8] rounded-2xl max-w-lg w-full p-6 border border-[#DFD9CE] mv-fade-up">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center font-bold">
              <Stethoscope size={20} />
            </div>
            <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Add Doctor</h3>
          </div>
          <button onClick={onClose} className="text-[#575B56] hover:text-[#181C1A] cursor-pointer"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Doctor Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Rajesh Patel"
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none text-[#181C1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Specialization *</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A] bg-[#FCFBF8]"
              >
                <option value="General Medicine">General Medicine</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Dermatology">Dermatology</option>
                <option value="Dentistry">Dentistry</option>
                <option value="Cardiology">Cardiology</option>
                <option value="ENT Specialist">ENT Specialist</option>
                <option value="Orthopedics">Orthopedics</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98210 00000"
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none text-[#181C1A] mv-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@careplus.in"
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none text-[#181C1A]"
              />
            </div>
          </div>

          <div className="p-3 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl space-y-3">
            <span className="text-xs font-bold text-[#181C1A]">Hours & Lunch</span>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#575B56] mb-0.5">Shift Starts</label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-2 py-1.5 outline-none text-[#181C1A] mv-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#575B56] mb-0.5">Shift Ends</label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-2 py-1.5 outline-none text-[#181C1A] mv-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#9A6B42] font-semibold mb-0.5">Lunch Start</label>
                <input
                  type="time"
                  required
                  value={lunchStart}
                  onChange={(e) => setLunchStart(e.target.value)}
                  className="w-full text-xs border border-[#E3D2BE] bg-[#FCFBF8] rounded-xl px-2 py-1.5 outline-none text-[#181C1A] mv-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9A6B42] font-semibold mb-0.5">Lunch End</label>
                <input
                  type="time"
                  required
                  value={lunchEnd}
                  onChange={(e) => setLunchEnd(e.target.value)}
                  className="w-full text-xs border border-[#E3D2BE] bg-[#FCFBF8] rounded-xl px-2 py-1.5 outline-none text-[#181C1A] mv-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Add Doctor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MODAL: RECORD OFFLINE PAYMENT
// ─────────────────────────────────────────────────────────────
function RecordTxnModal({ doctors, clinicId, onClose, onSuccess, showToast }) {
  const [patientName, setPatientName] = useState("");
  const [amount, setAmount] = useState(500);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [doctorId, setDoctorId] = useState(doctors[0]?.doctorId || "DOC-201");
  const [service, setService] = useState("General OPD Consultation");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientName) return;

    setIsSubmitting(true);
    try {
      const doc = doctors.find(d => d.doctorId === doctorId) || {};
      await fetchApi("/transactions", {
        method: "POST",
        body: JSON.stringify({
          clinicId: clinicId || "CLINIC-1",
          patientName,
          amount: Number(amount),
          paymentMethod,
          doctorId,
          doctorName: doc.name || "Dr. Specialist",
          service
        })
      });
      onSuccess();
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#181C1A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FCFBF8] rounded-2xl max-w-md w-full p-6 border border-[#DFD9CE] mv-fade-up">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#EEF4F1] border border-[#C8DDD4] text-[#2F5D50] flex items-center justify-center font-bold">
              <Receipt size={20} />
            </div>
            <h3 className="mv-serif text-xl font-semibold text-[#181C1A]">Record Payment</h3>
          </div>
          <button onClick={onClose} className="text-[#575B56] hover:text-[#181C1A] cursor-pointer"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          <div>
            <label className="block text-xs font-semibold text-[#575B56] mb-1">Patient Full Name *</label>
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g. Anand Verma"
              className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none text-[#181C1A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Amount (₹) *</label>
              <input
                type="number"
                required
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none text-[#181C1A] mv-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#575B56] mb-1">Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A] bg-[#FCFBF8]"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#575B56] mb-1">Specialist</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full text-xs border border-[#DFD9CE] rounded-xl px-3 py-2 outline-none text-[#181C1A] bg-[#FCFBF8]"
            >
              {doctors.map(d => (
                <option key={d.doctorId} value={d.doctorId}>{d.name} ({d.specialty})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#575B56] mb-1">Service</label>
            <input
              type="text"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. General OPD Consultation"
              className="w-full text-xs border border-[#DFD9CE] bg-[#FCFBF8] rounded-xl px-3 py-2 outline-none text-[#181C1A]"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-xs font-semibold text-[#575B56] hover:bg-[#EDE8DF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-[#2F5D50] hover:bg-[#23473D] text-[#FCFBF8] text-xs font-bold cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Record Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
