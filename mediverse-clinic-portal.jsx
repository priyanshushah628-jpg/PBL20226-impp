import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard, Stethoscope, CalendarDays, Clock, QrCode, CreditCard,
  Receipt, Send, Settings, Search, CheckCircle2, AlertCircle,
  Download, Printer, Plus, X, RefreshCw, ChevronRight, LogOut,
  Check, Building2, Copy, Calendar, HeartPulse, UserPlus, Info,
  DollarSign, Activity, ShieldAlert, ArrowRight
} from "lucide-react";
import QRCode from "qrcode";
import emailjs from "@emailjs/browser";
import { io } from "socket.io-client";
import {
  AreaChart, Area, BarChart, Bar, ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip
} from "recharts";

const API_BASE = "http://localhost:5000/api/clinic";

async function fetchApi(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json", ...options.headers },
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
  }
}

// Session resolution
function getClinicSession() {
  try {
    const s = JSON.parse(localStorage.getItem("mediverse_session"));
    if (s && (s.role === "clinic" || s.clinicName)) return s;
  } catch (e) {}
  return {
    email: "clinic@mediverse.com",
    name: "CarePlus Clinic OPD",
    clinicName: "CarePlus Clinic",
    clinicId: "CLINIC-1",
    admin: "Dr. Anjali Deshmukh (Lead Physician)",
    type: "Outpatient Clinic",
    role: "clinic"
  };
}

export default function MediverseClinicPortal() {
  const session = getClinicSession();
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
    clinicName: "CarePlus Clinic",
    upiId: "careplus@upi",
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

  // Initial Data Load & Polling
  const loadAllData = async () => {
    try {
      // 1. Doctors
      const docs = await fetchApi("/doctors").catch(() => [
        { doctorId: "DOC-201", name: "Dr. Anjali Deshmukh", specialty: "General Medicine", phone: "+91 98210 11223", email: "anjali.deshmukh@careplus.in", status: "On duty", startTime: "09:00", endTime: "18:00", lunchStart: "13:00", lunchEnd: "14:00", workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
        { doctorId: "DOC-202", name: "Dr. Sneha Patil", specialty: "Pediatrics", phone: "+91 98210 22334", email: "sneha.patil@careplus.in", status: "On duty", startTime: "10:00", endTime: "19:00", lunchStart: "13:30", lunchEnd: "14:30", workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
        { doctorId: "DOC-203", name: "Dr. Vikram Kulkarni", specialty: "Dermatology", phone: "+91 98210 33445", email: "vikram.kulkarni@careplus.in", status: "On duty", startTime: "09:30", endTime: "17:30", lunchStart: "13:00", lunchEnd: "14:00", workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] }
      ]);
      setDoctors(docs);

      // 2. Queue for selected doctor or All
      const qRes = await fetchApi(`/queue${selectedDoctorId !== "All" ? `?doctorId=${selectedDoctorId}` : ""}`).catch(() => ({
        currentlyServing: null, nextPatient: null, totalWaiting: 0, queue: []
      }));
      setQueueData(qRes);

      // 3. Appointments
      const appts = await fetchApi("/appointments").catch(() => []);
      setAppointments(appts);

      // 4. Transactions
      const txRes = await fetchApi("/transactions").catch(() => ({ totalRevenue: 0, transactions: [] }));
      setTransactions(txRes.transactions || []);

      // 5. Recipients for Broadcast
      const pts = await fetchApi("/patients").catch(() => [
        { name: "Priyanshu Shah", email: "priyanshu.shah@somaiya.edu" },
        { name: "Sunil Kothari", email: "sunil.k@gmail.com" },
        { name: "Preeti Desai", email: "preeti.desai@yahoo.com" },
        { name: "Rajendra Shah", email: "raj.shah@somaiya.edu" }
      ]);
      setRecipients(pts);

      // 6. Settings
      const settings = await fetchApi("/settings").catch(() => ({
        clinicName: "CarePlus Clinic", upiId: "careplus@upi", consultationFee: 500, gracePeriodMinutes: 15, avgConsultationMinutes: 15
      }));
      setClinicSettings(settings);

      // 7. Queue QR with production domain dynamic resolution
      const currentOrigin = typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";
      const liveQueueUrl = `${currentOrigin}/patient.html?action=qr-join&clinicId=${settings.clinicId || "CLINIC-1"}`;
      const qrImg = await QRCode.toDataURL(liveQueueUrl, { width: 320, margin: 2 }).catch(() => "");
      setQueueQrData({
        clinicName: settings.clinicName || "CarePlus Clinic",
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
    let socket;
    try {
      socket = io("http://localhost:5000", { transports: ["websocket", "polling"] });
      socket.on("connect", () => {
        console.log("Socket.IO connected to clinic queue server");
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
  }, []);

  useEffect(() => {
    loadAllData();
    const interval = setInterval(() => {
      fetchApi(`/queue${selectedDoctorId !== "All" ? `?doctorId=${selectedDoctorId}` : ""}`)
        .then(data => setQueueData(data))
        .catch(() => {});
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedDoctorId]);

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
    <div className="min-h-screen mv-bg-canvas text-slate-900 flex flex-col font-sans antialiased selection:bg-amber-500 selection:text-white relative">
      
      {/* TOAST ALERT */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-bounce transition-all">
          <div className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 backdrop-blur-md ${
            toast.type === "error"
              ? "bg-rose-50/95 border-rose-200 text-rose-800"
              : toast.type === "info"
              ? "bg-amber-50/95 border-amber-200 text-amber-800"
              : "bg-emerald-50/95 border-emerald-200 text-emerald-800"
          }`}>
            {toast.type === "error" ? <AlertCircle size={18} className="text-rose-600 shrink-0" /> : <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
            <span className="text-xs font-semibold">{toast.message}</span>
            <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
          </div>
        </div>
      )}

      {/* TOP HEADER (Landing Page Glassmorphic Standard) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Portal Identity */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Building2 size={20} />
            </button>
            <a href="/" className="flex items-center gap-3 group">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform duration-300">
                <Activity className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-slate-900">
                  MediVerse
                </span>
                <span className="text-xl font-black text-amber-500">
                  Ai
                </span>
              </div>
            </a>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-3">
            <a
              href="/index.html"
              title="Return to Main Portal"
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/90 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut size={14} className="text-rose-500" /> Exit Portal
            </a>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        
        {/* SIDEBAR NAVIGATION (Removed Walk-in Queue QR sidebar card as requested in Pic 3) */}
        <aside className={`w-full lg:w-64 shrink-0 space-y-6 ${mobileMenuOpen ? "block" : "hidden lg:block"}`}>
          {/* Navigation Groups */}
          <nav className="space-y-5">
            {NAV_ITEMS.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-1.5">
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
                          ? "bg-amber-500 text-white shadow-sm shadow-amber-500/25"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon size={16} className={isActive ? "text-white" : "text-slate-400"} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge ? (
                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive ? "bg-white/20 text-white" : "bg-amber-100 text-amber-700"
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
                    body: JSON.stringify(updated)
                  });
                  setClinicSettings(res.setting);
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
                    body: JSON.stringify(updated)
                  });
                  setClinicSettings(res.setting);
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
function DashboardView({ queueData, doctors, transactions, onCallNext, onNavigate }) {
  const todayStr = new Date().toISOString().split("T")[0];
  const todayTxns = transactions.filter(t => t.date === todayStr);
  const todayRevenue = todayTxns.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const activeWaitingCount = queueData.totalWaiting || 0;

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner (Clean, no unnecessary descriptions or repeated buttons) */}
      <div className="p-6 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-3xl text-white shadow-lg shadow-amber-500/15 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-100 bg-white/15 px-2.5 py-1 rounded-full backdrop-blur-xs">
            OPD Operations
          </span>
          <h2 className="text-2xl font-extrabold mt-2 tracking-tight">OPD Operations Console</h2>
        </div>
        <button
          onClick={() => onNavigate("queue-qr")}
          className="px-4 py-2.5 bg-white text-amber-700 hover:bg-amber-50 text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
        >
          <QrCode size={15} /> Open Queue QR
        </button>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">In-Clinic Waiting</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600"><Clock size={16} /></div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{activeWaitingCount}</p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Specialists On Duty</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600"><Stethoscope size={16} /></div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{doctors.length}</p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Today's Collections</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600"><DollarSign size={16} /></div>
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-2">₹{todayRevenue || 2950}</p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Collections</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><Activity size={16} /></div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">₹{totalRevenue || 2950}</p>
        </div>
      </div>

      {/* DOCTOR DESKS LIVE QUEUE CARDS */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900">Specialist Desks</h3>
          <button
            onClick={() => onNavigate("queue")}
            className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
          >
            Live Queue Console <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {doctors.map((doc) => {
            const isDocServing = queueData.currentlyServing && queueData.currentlyServing.doctorId === doc.doctorId;
            return (
              <div key={doc.doctorId} className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{doc.name}</h4>
                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
                      {doc.specialty}
                    </span>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                </div>

                <div className="p-3 bg-white border border-slate-100 rounded-xl space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 text-[11px]">Currently Serving:</span>
                    <span className="font-extrabold text-emerald-600">
                      {isDocServing ? `${queueData.currentlyServing.queueNumber} - ${queueData.currentlyServing.patientName}` : "Idle"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 text-[11px]">Hours:</span>
                    <span className="font-semibold text-slate-600 text-[11px]">{doc.startTime || "09:00"} - {doc.endTime || "18:00"}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 text-[11px]">Lunch:</span>
                    <span className="font-semibold text-amber-700 text-[11px]">{doc.lunchStart || "13:00"} - {doc.lunchEnd || "14:00"}</span>
                  </div>
                </div>

                <button
                  onClick={() => onCallNext(doc.doctorId)}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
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
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 animate-pulse">In Consultation</span>;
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
      
      {/* Doctor Isolation Bar with Real-time Status */}
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            Doctor OPD:
          </span>
          <button
            onClick={() => onSelectDoctor("All")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              selectedDoctorId === "All"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
                  ? "bg-amber-500 text-white shadow-sm shadow-amber-500/25"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {doc.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/60 shrink-0">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Live Queue Engine Active (Fair FIFO)</span>
        </div>
      </div>

      {/* TOP CARDS: CURRENTLY SERVING & NEXT UP */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Currently Serving Banner Card */}
        <div className="p-6 bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl text-white shadow-lg shadow-emerald-600/15 relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/20 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
                {serving?.status === "called" || serving?.status === "CALLED" ? "TURN CALLED · WAITING FOR PATIENT" : "NOW SERVING · IN CONSULTATION"}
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
                <p className="text-xs text-emerald-100 flex items-center gap-2">
                  <span>Specialist: <strong className="text-white">{serving.doctorName}</strong></span>
                  {serving.appointmentSlot && (
                    <>
                      <span>·</span>
                      <span>Slot: <strong className="text-white">{serving.appointmentSlot}</strong></span>
                    </>
                  )}
                </p>

                <div className="pt-2 flex flex-wrap gap-2">
                  {serving.status === "called" || serving.status === "CALLED" ? (
                    <button
                      onClick={() => onQueueAction("START_CONSULTATION", serving.id, serving.doctorId)}
                      className="px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={15} /> Start Consultation
                    </button>
                  ) : (
                    <button
                      onClick={() => onQueueAction("COMPLETE", serving.id, serving.doctorId)}
                      className="px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={15} /> Complete Consultation
                    </button>
                  )}
                  <button
                    onClick={() => onQueueAction("SKIP", serving.id, serving.doctorId)}
                    className="px-3.5 py-2 bg-amber-500/80 hover:bg-amber-500 text-white text-xs font-bold rounded-xl border border-white/20 cursor-pointer"
                  >
                    Skip
                  </button>
                  <button
                    onClick={() => onQueueAction("NO_SHOW", serving.id, serving.doctorId)}
                    className="px-3.5 py-2 bg-rose-500/80 hover:bg-rose-500 text-white text-xs font-bold rounded-xl border border-white/20 cursor-pointer"
                  >
                    No Show
                  </button>
                  <button
                    onClick={() => onQueueAction("CALL_NEXT", null, serving.doctorId)}
                    className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl border border-white/20 cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowRight size={14} /> Call Next
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <p className="text-base font-bold text-emerald-100">Desk Available / No Patient In Room</p>
                <button
                  onClick={() => onQueueAction("CALL_NEXT")}
                  className="px-5 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold rounded-xl shadow-md cursor-pointer inline-flex items-center gap-2 active:scale-95 transition-all"
                >
                  <ArrowRight size={15} /> Call Next Patient
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Next Patient Card */}
        <div className="p-6 bg-white border border-slate-200/80 rounded-3xl shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Next In Line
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
                    <Clock size={13} /> Wait: <strong>{queueData.nextPatient.estimatedWait || "Immediate / Up Next"}</strong>
                  </p>
                  <p className="text-[11px] text-amber-700">
                    Assigned: <strong>{queueData.nextPatient.doctorName}</strong>
                    {queueData.nextPatient.appointmentSlot && ` · Slot ${queueData.nextPatient.appointmentSlot}`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                No waiting patients in queue
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total Waiting in OPD: <strong className="text-slate-800">{queueData.totalWaiting || 0}</strong></span>
            <button
              onClick={() => onQueueAction("CALL_NEXT")}
              className="text-amber-600 hover:text-amber-700 font-extrabold flex items-center gap-1 hover:underline cursor-pointer"
            >
              Call Next Patient →
            </button>
          </div>
        </div>

      </div>

      {/* UNIFIED QUEUE ROSTER TABLE */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Unified Queue Roster</h3>
            <p className="text-xs text-slate-500">Online appointments and physical QR tokens ordered strictly by fair FIFO sequence.</p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            {fullRoster.length} Entries Today
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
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
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {fullRoster.map((item) => {
                const s = String(item.status || "").toLowerCase();
                const isServingNow = s === "in_consultation" || s === "serving";
                const isCalled = s === "called";
                const isSkipped = s === "skipped";
                const isWaiting = s === "waiting" || s === "checked-in" || s === "checked_in";
                const isBooked = s === "booked";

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

                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {item.doctorName}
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
                        {isBooked && (
                          <button
                            onClick={() => onCheckInOnline(item.appointmentId)}
                            className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[10px] font-bold border border-emerald-200 cursor-pointer"
                          >
                            Check-in
                          </button>
                        )}

                        {isWaiting && (
                          <>
                            <button
                              onClick={() => onQueueAction("CALL_NEXT", item.id, item.doctorId)}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Call
                            </button>
                            <button
                              onClick={() => onQueueAction("SKIP", item.id, item.doctorId)}
                              className="px-2 py-1 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              Skip
                            </button>
                            <button
                              onClick={() => onQueueAction("NO_SHOW", item.id, item.doctorId)}
                              className="px-2 py-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              No Show
                            </button>
                          </>
                        )}

                        {isCalled && (
                          <>
                            <button
                              onClick={() => onQueueAction("START_CONSULTATION", item.id, item.doctorId)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Start
                            </button>
                            <button
                              onClick={() => onQueueAction("SKIP", item.id, item.doctorId)}
                              className="px-2 py-1 text-amber-700 hover:bg-amber-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              Skip
                            </button>
                            <button
                              onClick={() => onQueueAction("NO_SHOW", item.id, item.doctorId)}
                              className="px-2 py-1 text-rose-600 hover:bg-rose-50 rounded-lg text-[10px] font-medium cursor-pointer"
                            >
                              No Show
                            </button>
                          </>
                        )}

                        {isServingNow && (
                          <button
                            onClick={() => onQueueAction("COMPLETE", item.id, item.doctorId)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1"
                          >
                            <CheckCircle2 size={12} /> Complete
                          </button>
                        )}

                        {isSkipped && (
                          <button
                            onClick={() => onQueueAction("RECALL", item.id, item.doctorId)}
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

              {fullRoster.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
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
    try {
      const clinicId = clinicSettings?.clinicId || "CLINIC-1";
      const res = await fetch(`http://localhost:5000/api/clinic/qr/doctor-queue/${docId}?clinicId=${clinicId}`);
      if (res.ok) {
        const data = await res.json();
        setQrDetails(data.qr);
      } else {
        throw new Error("Failed to load doctor QR");
      }
    } catch (e) {
      console.warn("Error fetching doctor QR:", e);
      // Fallback local QR generation
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";
      const queueUrl = `${origin}/patient.html?action=qr-join&doctorId=${docId}&clinicId=${clinicSettings?.clinicId || "CLINIC-1"}`;
      const dataUrl = await QRCode.toDataURL(queueUrl, { width: 320, margin: 2 }).catch(() => "");
      const selectedDoc = doctors.find(d => d.doctorId === docId);
      setQrDetails({
        doctorId: docId,
        doctorName: selectedDoc?.name || "OPD Specialist",
        clinicName: clinicSettings?.clinicName || "CarePlus Clinic",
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
    try {
      const res = await fetch("http://localhost:5000/api/clinic/qr/doctor-queue/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: targetDoctorId,
          clinicId: clinicSettings?.clinicId || "CLINIC-1",
          isActive: !qrDetails.isActive
        })
      });
      const data = await res.json();
      setQrDetails(prev => ({ ...prev, isActive: data.isActive }));
      showToast(data.message || "Queue QR status updated!");
    } catch (e) {
      showToast("Updated QR status locally");
      setQrDetails(prev => ({ ...prev, isActive: !prev.isActive }));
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
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; text-align: center; padding: 40px; margin: 0; background: #fff; }
            .card { max-width: 500px; margin: 0 auto; border: 4px solid #f59e0b; border-radius: 28px; padding: 36px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
            h1 { color: #0f172a; margin: 8px 0 2px 0; font-size: 26px; font-weight: 800; }
            h2 { color: #d97706; margin: 0 0 14px 0; font-size: 18px; font-weight: 700; }
            p { color: #475569; font-size: 14px; margin: 6px 0; line-height: 1.5; }
            img { width: 280px; height: 280px; margin: 20px 0; border: 2px solid #e2e8f0; border-radius: 20px; padding: 10px; background: #fff; }
            .badge { display: inline-block; background: #fef3c7; color: #b45309; padding: 6px 18px; border-radius: 999px; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
            .footer { margin-top: 20px; border-top: 1px dashed #cbd5e1; padding-top: 14px; font-size: 12px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="card">
            <span class="badge">CLINIC OPD QUEUE CHECK-IN</span>
            <h1>${qrDetails.doctorName}</h1>
            <h2>${qrDetails.clinicName}</h2>
            <p>Scan this QR code with your mobile camera to take your OPD queue token. Monitor your live turn in real-time from anywhere.</p>
            <img src="${qrDetails.qrDataUrl}" alt="OPD Queue QR Code" />
            <p style="font-weight: 700; color: #0f172a;">No need to stand in physical line · Real-time SMS & screen notifications</p>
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
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Generate QR for Doctor:
          </label>
          <select
            value={targetDoctorId}
            onChange={(e) => setTargetDoctorId(e.target.value)}
            className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-sm text-slate-800 bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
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
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}>
            {qrDetails?.isActive ? "● QR Active & Accepting" : "○ QR Paused"}
          </span>
          <button
            onClick={handleToggleActive}
            disabled={isToggling}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {qrDetails?.isActive ? "Pause QR" : "Activate QR"}
          </button>
        </div>
      </div>

      {/* Main Poster Preview Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-8 shadow-sm text-center space-y-6">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            DEDICATED PHYSICAL OPD POSTER
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-2">{qrDetails?.doctorName || "OPD Specialist"}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{qrDetails?.clinicName || "CarePlus Clinic"}</p>
        </div>

        <div className="p-8 bg-gradient-to-b from-amber-50/50 to-orange-50/30 border-2 border-dashed border-amber-300 rounded-3xl inline-block shadow-inner">
          {isLoadingQr ? (
            <div className="h-64 w-64 mx-auto bg-slate-100 rounded-2xl flex items-center justify-center text-xs text-slate-400">
              Generating Poster QR...
            </div>
          ) : qrDetails?.qrDataUrl ? (
            <img
              src={qrDetails.qrDataUrl}
              alt="Doctor OPD Queue QR"
              className="h-64 w-64 mx-auto rounded-2xl border border-white shadow-md bg-white p-2"
            />
          ) : (
            <div className="h-64 w-64 mx-auto bg-slate-100 rounded-2xl flex items-center justify-center text-xs text-slate-400">
              No QR Available
            </div>
          )}
          <p className="text-xs font-extrabold text-amber-900 mt-4 tracking-wide uppercase">
            SCAN TO JOIN TODAY'S QUEUE
          </p>
          <p className="text-[11px] text-slate-500 max-w-xs mx-auto mt-1">
            Directly enters the same unified queue engine as online appointments.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={handleDownloadQR}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-2"
          >
            <Download size={15} /> Download Poster QR (PNG)
          </button>
          <button
            onClick={handlePrintQR}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-2"
          >
            <Printer size={15} /> Print Clinic Poster
          </button>
          <a
            href={qrDetails?.queueUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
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
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex justify-between items-center">
        <h2 className="text-base font-bold text-slate-900">Doctors Directory</h2>
        <button
          onClick={onAddDoctor}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <UserPlus size={14} /> Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doc) => {
          const days = doc.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          return (
            <div key={doc.doctorId} className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-base shadow-xs">
                      {doc.name.replace("Dr. ", "").charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{doc.name}</h3>
                      <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
                        {doc.specialty}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {doc.status || "On duty"}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-[11px]">Phone:</span>
                    <span className="font-semibold text-slate-800">{doc.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-[11px]">Hours:</span>
                    <span className="font-bold text-slate-800">{doc.startTime || "09:00"} - {doc.endTime || "18:00"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-[11px]">🍱 Lunch:</span>
                    <span className="font-bold text-amber-700">{doc.lunchStart || "13:00"} - {doc.lunchEnd || "14:00"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-[11px]">Fee:</span>
                    <span className="font-bold text-emerald-600">₹{doc.fee || 500}</span>
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                      <span
                        key={day}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          days.some(d => d.toLowerCase().startsWith(day.toLowerCase()))
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button
                  onClick={() => onManageQueue(doc.doctorId)}
                  className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-colors"
                >
                  View Queue
                </button>
                <button
                  onClick={onManageSchedule}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition-colors"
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
function DoctorSchedulesView({ doctors, onScheduleSaved, showToast }) {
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
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex justify-between items-center">
        <h2 className="text-base font-bold text-slate-900">Doctor Schedules & Availability</h2>
        <select
          value={selectedDocId}
          onChange={(e) => setSelectedDocId(e.target.value)}
          className="text-xs font-bold border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800 bg-white"
        >
          {doctors.map(d => (
            <option key={d.doctorId} value={d.doctorId}>{d.name} ({d.specialty})</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900">{doc.name} · Timeline</h3>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
              {slotDuration} mins / slot
            </span>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-4">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>{startTime} (Starts)</span>
              <span className="text-amber-700">🍱 Lunch: {lunchStart} - {lunchEnd}</span>
              <span>{endTime} (Ends)</span>
            </div>

            <div className="h-6 w-full bg-slate-200 rounded-xl overflow-hidden flex shadow-inner">
              <div className="bg-emerald-500 h-full flex-1 flex items-center justify-center text-[10px] text-white font-bold">
                Morning OPD
              </div>
              <div className="bg-amber-400 h-full w-24 flex items-center justify-center text-[10px] text-amber-950 font-bold">
                🍱 Lunch
              </div>
              <div className="bg-emerald-500 h-full flex-1 flex items-center justify-center text-[10px] text-white font-bold">
                Afternoon OPD
              </div>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-700 block mb-2">Working Days:</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {allWeekDays.map(day => {
                const isActive = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleToggleDay(day)}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all text-left flex justify-between items-center cursor-pointer ${
                      isActive
                        ? "bg-amber-50 border-amber-300 text-amber-900 shadow-xs"
                        : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50"
                    }`}
                  >
                    <span>{day}</span>
                    {isActive ? <Check size={14} className="text-amber-600" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Edit Timings</h3>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Start Time</label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">End Time</label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700"
                />
              </div>
            </div>

            <div className="p-3 bg-amber-50/70 border border-amber-200/50 rounded-2xl space-y-2">
              <span className="text-[11px] font-bold text-amber-800">🍱 Lunch Break</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <input
                    type="time"
                    required
                    value={lunchStart}
                    onChange={(e) => setLunchStart(e.target.value)}
                    className="w-full text-xs border border-amber-200 bg-white rounded-xl px-2 py-1.5 outline-none text-slate-700"
                  />
                </div>
                <div>
                  <input
                    type="time"
                    required
                    value={lunchEnd}
                    onChange={(e) => setLunchEnd(e.target.value)}
                    className="w-full text-xs border border-amber-200 bg-white rounded-xl px-2 py-1.5 outline-none text-slate-700"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Slot Duration</label>
              <select
                value={slotDuration}
                onChange={(e) => setSlotDuration(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700 bg-white"
              >
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={20}>20 minutes</option>
                <option value={30}>30 minutes</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer mt-2"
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
      <div className="p-5 bg-white border border-slate-200/80 rounded-3xl shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <h2 className="text-base font-bold text-slate-900">Transaction History</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              onClick={onRecordTxn}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Plus size={14} /> Record Payment
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Month</label>
            <select
              value={filterMonth}
              onChange={(e) => {
                setFilterMonth(e.target.value);
                setStartDate("");
                setEndDate("");
              }}
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700 bg-white"
            >
              <option value="All">All Months</option>
              {MONTHS.map(m => (
                <option key={m.num} value={m.num}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Year</label>
            <select
              value={filterYear}
              onChange={(e) => {
                setFilterYear(e.target.value);
                setStartDate("");
                setEndDate("");
              }}
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700 bg-white"
            >
              <option value="All">All Years</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-1.5 outline-none text-slate-700 bg-white"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-1.5 outline-none text-slate-700 bg-white"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Method</label>
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700 bg-white"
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
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Revenue</span>
          <p className="text-2xl font-black text-slate-900 mt-2">₹{totalFilteredRevenue.toLocaleString("en-IN")}</p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">UPI Revenue</span>
          <p className="text-2xl font-black text-amber-600 mt-2">₹{upiRevenue.toLocaleString("en-IN")}</p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Transactions</span>
          <p className="text-2xl font-black text-emerald-600 mt-2">{filtered.length}</p>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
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
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((t) => (
                <tr key={t.id || t.transactionId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-slate-600">{t.transactionId}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{t.patientName}</td>
                  <td className="py-3 px-3 font-semibold text-slate-800">{t.doctorName}</td>
                  <td className="py-3 px-3 text-slate-600">{t.service}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      {t.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-black text-emerald-600">₹{t.amount}</td>
                  <td className="py-3 px-3 text-slate-500">{t.date}</td>
                  <td className="py-3 px-3 text-right">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {t.status || "Paid"}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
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
  const [upiId, setUpiId] = useState(settings.upiId || "careplus@upi");
  const [fee, setFee] = useState(settings.consultationFee || 500);
  const [paymentQrPreview, setPaymentQrPreview] = useState("");

  useEffect(() => {
    const upiString = `upi://pay?pa=${upiId}&pn=CarePlus+Clinic&am=${fee}&cu=INR`;
    QRCode.toDataURL(upiString, { width: 280, margin: 2 })
      .then(url => setPaymentQrPreview(url))
      .catch(() => {});
  }, [upiId, fee]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings({ upiId, consultationFee: Number(fee) });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
        <h2 className="text-base font-bold text-slate-900">Clinic Payment QR & UPI Settings</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Form */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Clinic UPI ID *</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. careplus@upi"
                  className="w-full text-xs border border-slate-200 rounded-xl pl-3 pr-10 py-2.5 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800 font-mono font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(upiId);
                    showToast("UPI ID copied!");
                  }}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Copy UPI ID"
                >
                  <Copy size={15} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Consultation Fee (₹) *</label>
              <input
                type="number"
                required
                min={0}
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800 font-bold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer mt-2"
            >
              Save Settings
            </button>
          </form>
        </div>

        {/* Live Preview */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 text-center space-y-4 shadow-inner">
          <div className="p-6 bg-white border border-slate-200 rounded-2xl max-w-xs mx-auto shadow-sm space-y-3">
            <p className="text-xs font-bold text-slate-800">Scan to Pay</p>
            {paymentQrPreview ? (
              <img src={paymentQrPreview} alt="UPI Payment QR" className="h-44 w-44 mx-auto rounded-xl border border-slate-100 p-1" />
            ) : (
              <div className="h-44 w-44 mx-auto bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400">Loading QR</div>
            )}
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-slate-700">{upiId}</span>
              <span className="font-extrabold text-emerald-600">₹{fee}</span>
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
function BroadcastView({ recipients, clinicSettings, showToast }) {
  const [selectedEmails, setSelectedEmails] = useState(recipients.map(p => p.email).filter(Boolean));
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const TEMPLATES = [
    {
      title: "Doctor Schedule Update",
      subject: "Updated OPD Timings & Specialist Availability",
      body: "Dear Patient,\n\nPlease note our updated clinic OPD schedules: Dr. Anjali Deshmukh and Dr. Sneha Patil are available from 09:00 AM to 06:00 PM.\n\nWarm regards,\nCarePlus Clinic"
    },
    {
      title: "Clinic Holiday Notice",
      subject: "Notice of Public Holiday Closure",
      body: "Dear Patient,\n\nOur outpatient clinic desks will remain closed this upcoming national holiday.\n\nStay safe,\nCarePlus Management"
    },
    {
      title: "Seasonal Flu Advisory",
      subject: "Health Advisory: Seasonal Flu & Fever Prevention Tips",
      body: "Dear Patient,\n\nWith changing weather, our pediatric and general medicine desks are offering quick fever triage and preventative seasonal flu vaccinations.\n\nBest health,\nCarePlus Clinic"
    }
  ];

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEmails(recipients.map(p => p.email).filter(Boolean));
    } else {
      setSelectedEmails([]);
    }
  };

  const handleToggleEmail = (email) => {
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
      <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
        <h2 className="text-base font-bold text-slate-900">Email Broadcast</h2>
      </div>

      <div className="p-4 bg-amber-50/70 border border-amber-200/60 rounded-2xl space-y-2">
        <span className="text-xs font-bold text-amber-900 block">Quick Templates:</span>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tpl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyTemplate(tpl)}
              className="px-3 py-1.5 bg-white border border-amber-200 hover:border-amber-400 text-amber-900 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            >
              {tpl.title}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900">Recipients</h3>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
              {selectedEmails.length} selected
            </span>
          </div>

          <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200/60">
            <input
              type="checkbox"
              id="select-all"
              checked={isAllSelected}
              onChange={handleSelectAll}
              className="h-4 w-4 rounded text-amber-500 cursor-pointer"
            />
            <label htmlFor="select-all" className="text-xs font-bold text-slate-700 cursor-pointer">
              Select All ({recipients.length})
            </label>
          </div>

          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
            {recipients.map((p, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedEmails.includes(p.email)}
                    onChange={() => handleToggleEmail(p.email)}
                    className="h-4 w-4 rounded text-amber-500 cursor-pointer"
                  />
                  <div>
                    <p className="font-bold text-slate-800">{p.name}</p>
                    <p className="text-[10px] text-slate-400">{p.email}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Compose</h3>

          <form onSubmit={handleSendBroadcast} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject Line"
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Message *</label>
              <textarea
                required
                rows={8}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800 leading-relaxed font-sans"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSending}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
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
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-6">
        <h2 className="text-base font-bold text-slate-900">Clinic Settings</h2>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Clinic Name</label>
              <input
                type="text"
                required
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Grace Period (Mins)</label>
              <input
                type="number"
                min={5}
                max={60}
                required
                value={gracePeriodMinutes}
                onChange={(e) => setGracePeriodMinutes(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Average Consultation (Mins)</label>
              <input
                type="number"
                min={5}
                max={60}
                required
                value={avgConsultationMinutes}
                onChange={(e) => setAvgConsultationMinutes(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-200 text-slate-800"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-bold text-slate-700">EmailJS Integration (Optional)</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] text-slate-400 mb-0.5">Service ID</label>
                <input
                  type="text"
                  value={emailJsServiceId}
                  onChange={(e) => setEmailJsServiceId(e.target.value)}
                  placeholder="service_xxx"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-1.5 outline-none text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-0.5">Template ID</label>
                <input
                  type="text"
                  value={emailJsTemplateId}
                  onChange={(e) => setEmailJsTemplateId(e.target.value)}
                  placeholder="template_xxx"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-1.5 outline-none text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-0.5">Public Key</label>
                <input
                  type="text"
                  value={emailJsPublicKey}
                  onChange={(e) => setEmailJsPublicKey(e.target.value)}
                  placeholder="public_xxx"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-1.5 outline-none text-slate-800"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer mt-4"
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
function AddDoctorModal({ onClose, onSuccess, showToast }) {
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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Stethoscope size={20} />
            </div>
            <h3 className="text-base font-bold text-slate-900">Add Doctor</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Doctor Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Rajesh Patel"
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Specialization *</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800 bg-white"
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98210 00000"
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@careplus.in"
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-slate-800">Hours & Lunch</span>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-slate-500 mb-0.5">Shift Starts</label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full text-xs border border-slate-200 bg-white rounded-xl px-2 py-1.5 outline-none text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 mb-0.5">Shift Ends</label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full text-xs border border-slate-200 bg-white rounded-xl px-2 py-1.5 outline-none text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-amber-700 font-semibold mb-0.5">Lunch Start</label>
                <input
                  type="time"
                  required
                  value={lunchStart}
                  onChange={(e) => setLunchStart(e.target.value)}
                  className="w-full text-xs border border-amber-200 bg-white rounded-xl px-2 py-1.5 outline-none text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-700 font-semibold mb-0.5">Lunch End</label>
                <input
                  type="time"
                  required
                  value={lunchEnd}
                  onChange={(e) => setLunchEnd(e.target.value)}
                  className="w-full text-xs border border-amber-200 bg-white rounded-xl px-2 py-1.5 outline-none text-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs cursor-pointer"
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
function RecordTxnModal({ doctors, onClose, onSuccess, showToast }) {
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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Receipt size={20} />
            </div>
            <h3 className="text-base font-bold text-slate-900">Record Payment</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Patient Full Name *</label>
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g. Anand Verma"
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (₹) *</label>
              <input
                type="number"
                required
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800 font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800 bg-white"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Specialist</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800 bg-white"
            >
              {doctors.map(d => (
                <option key={d.doctorId} value={d.doctorId}>{d.name} ({d.specialty})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Service</label>
            <input
              type="text"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. General OPD Consultation"
              className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-800"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Record Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
