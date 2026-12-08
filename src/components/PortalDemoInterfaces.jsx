import React from "react";
import {
  Activity,
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  HeartPulse,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  Pill,
  QrCode,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";

const DEMO_CONFIG = {
  patient: {
    brandSub: "PATIENT CARE",
    topSection: "OVERVIEW",
    pageTitle: "Dashboard",
    greetingTitle: "Good day, Aarav",
    greetingSub: "Blood Group B+ · Age 29 yrs · Verified Encrypted Vault · Sync: Live",
    primaryCta: "Book Visit",
    secondaryCta: "Medicine AI",
    sidebar: [
      { label: "Dashboard", icon: LayoutDashboard, active: true },
      { label: "Insurance Card", icon: ShieldCheck },
      { label: "Health Records (EHR)", icon: FileText },
      { label: "Appointments & Pharmacy", icon: Calendar },
      { label: "Doctor Chat", icon: MessageSquare },
    ],
    stats: [
      { label: "APPOINTMENTS", value: "2", sub: "Upcoming Consultations", badge: "LIVE" },
      { label: "MEDICINE SCHEDULE", value: "2 / 3", sub: "Daily Doses Taken", badge: "67% TAKEN" },
      { label: "ENCRYPTED VAULT", value: "Verified", sub: "PDF Reports & Lab EHR", badge: "AES-256" },
    ],
    rows: [
      { title: "Dr. Ananya Nair · Cardiology", meta: "Apex Care Hospital · Tomorrow, 10:30 AM", status: "Confirmed" },
      { title: "Lipid Profile & HbA1c Lab PDF", meta: "Diagnostic Report Ready · Share via Web Chat", status: "Ready" },
    ],
    mobileBannerLabel: "PATIENT HEALTH SUITE",
    mobileUser: "Aarav Sharma · B+",
  },
  doctor: {
    brandSub: "PHYSICIAN ATELIER",
    topSection: "CLINICAL QUEUE",
    pageTitle: "Physician Console",
    greetingTitle: "Welcome, Dr. Ananya Nair",
    greetingSub: "Cardiology Chamber · Apex Care Hospital · 09:00 AM - 06:00 PM",
    primaryCta: "Inspect OPD Queue",
    secondaryCta: "Digital Rx",
    sidebar: [
      { label: "Dashboard & Analytics", icon: LayoutDashboard, active: true },
      { label: "OPD Queue", icon: Clock },
      { label: "Connected Patients", icon: Users },
      { label: "Consultation Workspace", icon: Stethoscope },
      { label: "Patient Chat", icon: MessageSquare },
    ],
    stats: [
      { label: "TODAY QUEUE", value: "12", sub: "Active OPD Tokens", badge: "LIVE" },
      { label: "CONNECTED", value: "24", sub: "Scoped EHR Enabled", badge: "SYNCED" },
      { label: "RX ENGINE", value: "Active", sub: "NIH RxTerms Verification", badge: "AI CHECK" },
    ],
    rows: [
      { title: "Token #04 · Aarav Sharma", meta: "BP 118/76 · Follow-up Consultation", status: "In Consult" },
      { title: "Token #05 · Meera Kulkarni", meta: "ECG Uploaded · Waiting Room", status: "Next" },
    ],
    mobileBannerLabel: "PHYSICIAN WORKSPACE",
    mobileUser: "Dr. Ananya Nair · Cardiology",
  },
  hospital: {
    brandSub: "HOSPITAL COMMAND",
    topSection: "ACUTE TELEMETRY",
    pageTitle: "Hospital Overview",
    greetingTitle: "Apex Care Hospital",
    greetingSub: "Live ICU, ventilator & emergency capacity synchronized across wards",
    primaryCta: "Manage Beds",
    secondaryCta: "SOS Dispatch",
    sidebar: [
      { label: "Hospital Overview", icon: LayoutDashboard, active: true },
      { label: "Doctors & Roster", icon: Stethoscope },
      { label: "Bed & ICU Telemetry", icon: BedDouble },
      { label: "OT Schedule", icon: Activity },
      { label: "Emergency Ops", icon: Siren },
    ],
    stats: [
      { label: "BED OCCUPANCY", value: "38%", sub: "18 / 48 Beds Occupied", badge: "LIVE" },
      { label: "ICU AVAILABLE", value: "4 / 8", sub: "Ventilator Ready Bays", badge: "ACTIVE" },
      { label: "REVENUE (MTD)", value: "1.24L", sub: "Department Reconciliation", badge: "VERIFIED" },
    ],
    rows: [
      { title: "Critical Care & ICU Wing", meta: "4 Ventilator Beds Open · Real-Time Nurse Desk", status: "Nominal" },
      { title: "OT Theatre Suite B · 11:30 AM", meta: "Pre-Op Clearance Verified · Team Ready", status: "Scheduled" },
    ],
    mobileBannerLabel: "HOSPITAL TELEMETRY",
    mobileUser: "Apex Care · Live Grid",
  },
  clinic: {
    brandSub: "CLINIC PRACTICE",
    topSection: "OPD OPERATIONS",
    pageTitle: "Queue Console",
    greetingTitle: "CareFirst Polyclinic",
    greetingSub: "Unified walk-in QR check-ins & scheduled outpatient slot queue",
    primaryCta: "Open Queue QR",
    secondaryCta: "Call Next Token",
    sidebar: [
      { label: "Overview", icon: LayoutDashboard, active: true },
      { label: "Live OPD Queue", icon: Clock },
      { label: "Queue QR Generator", icon: QrCode },
      { label: "Doctors Directory", icon: Users },
      { label: "Fee Ledger", icon: IndianRupee },
    ],
    stats: [
      { label: "WAITING", value: "4", sub: "In-Clinic OPD Queue", badge: "NOW #07" },
      { label: "SPECIALISTS", value: "3", sub: "Consultants On Duty", badge: "ACTIVE" },
      { label: "COLLECTIONS", value: "18,500", sub: "Daily UPI & Card Sync", badge: "SETTLED" },
    ],
    rows: [
      { title: "Desk 01 · Dr. Ananya Nair", meta: "Now Serving Token #07 · Est. Wait 10m", status: "Active" },
      { title: "Desk 02 · Dr. Vikram Rao", meta: "Now Serving Token #04 · Walk-in QR Synced", status: "Active" },
    ],
    mobileBannerLabel: "CLINIC OPD HUB",
    mobileUser: "CareFirst · Serving #07",
  },
  medical: {
    brandSub: "PHARMACY NETWORK",
    topSection: "DISPENSARY",
    pageTitle: "Store Summary",
    greetingTitle: "VitalCare Dispensary",
    greetingSub: "Automated prescription intake, itemized GST billing & doorstep dispatch",
    primaryCta: "Quick POS Billing",
    secondaryCta: "View Orders",
    sidebar: [
      { label: "Dashboard Summary", icon: LayoutDashboard, active: true },
      { label: "POS & GST Billing", icon: ClipboardList },
      { label: "Batch Inventory", icon: Pill },
      { label: "Patient Rx Orders", icon: CheckCircle2 },
      { label: "Dispatch Status", icon: Sparkles },
    ],
    stats: [
      { label: "STORE REVENUE", value: "24,600", sub: "Settled GST Invoices", badge: "TODAY" },
      { label: "PENDING RX", value: "14", sub: "Verified Quick-Cart Orders", badge: "QUEUE" },
      { label: "STOCK ALERTS", value: "3", sub: "Low-Batch Replenish", badge: "REVIEW" },
    ],
    rows: [
      { title: "Rx Order #VC-809 · Aarav Sharma", meta: "3 Prescribed Items · GST Invoice Ready", status: "Ready" },
      { title: "Metformin 500mg Batch #B14", meta: "Reorder Threshold Reached · 40 Strips Left", status: "Restock" },
    ],
    mobileBannerLabel: "LICENSED DISPENSARY",
    mobileUser: "VitalCare · 14 Rx Orders",
  },
};

export function DesktopPortalDemo({ portalId }) {
  const cfg = DEMO_CONFIG[portalId] || DEMO_CONFIG.patient;

  return (
    <div className="w-full h-full bg-[#F6F3EC] rounded-xl border border-[#E5DFD3] overflow-hidden flex text-[#181C1A] select-none">
      {/* Mini Desktop Left Sidebar */}
      <div className="hidden sm:flex w-[164px] shrink-0 bg-[#FCFBF8] border-r border-[#E5DFD3] flex-col justify-between p-3">
        <div>
          <div className="flex items-center gap-2 px-1 pb-3 border-b border-[#E5DFD3]">
            <div className="h-6 w-6 rounded-full bg-[#141513] text-[#FCFBF8] flex items-center justify-center shrink-0">
              <HeartPulse className="h-3.5 w-3.5 text-[#C88D58]" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <p className="mv-serif text-xs font-semibold text-[#181C1A] leading-none truncate">
                MediVerse Ai
              </p>
              <p className="mv-mono text-[8px] tracking-wider uppercase text-[#2E5A4F] mt-0.5 truncate">
                {cfg.brandSub}
              </p>
            </div>
          </div>

          <div className="mt-2.5 space-y-1">
            {cfg.sidebar.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[10px] ${
                    item.active
                      ? "bg-[#EDE8DF] text-[#181C1A] font-semibold"
                      : "text-[#575B56] font-medium"
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0 text-[#2E5A4F]" strokeWidth={1.5} />
                  <span className="truncate">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-2 border-t border-[#E5DFD3] px-1">
          <p className="mv-mono text-[8px] uppercase tracking-wider text-[#8A8D86]">Demo Environment</p>
          <p className="text-[10px] font-semibold text-[#181C1A] truncate">{cfg.mobileUser}</p>
        </div>
      </div>

      {/* Main Desktop Portal Body */}
      <div className="flex-1 min-w-0 flex flex-col p-3.5 sm:p-4 gap-3 overflow-hidden">
        {/* Topbar */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5DFD3]">
          <div>
            <p className="mv-mono text-[8px] uppercase tracking-[0.16em] text-[#C88D58]">
              MEDIVERSE · {cfg.topSection}
            </p>
            <p className="mv-serif text-base font-semibold text-[#181C1A] leading-tight">
              {cfg.pageTitle}
            </p>
          </div>
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCFBF8] border border-[#E5DFD3] text-[10px] text-[#8A8D86]">
            <Search className="h-3 w-3" />
            <span>Search records, staff, schedules...</span>
          </div>
        </div>

        {/* Hero Greeting Card */}
        <div className="bg-[#FCFBF8] border border-[#E5DFD3] rounded-xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="mv-serif text-lg sm:text-xl font-semibold text-[#181C1A] leading-tight truncate">
              {cfg.greetingTitle}
            </p>
            <p className="text-[10px] text-[#575B56] mt-0.5 truncate">{cfg.greetingSub}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-1 rounded-full bg-[#141513] text-[#FCFBF8] text-[9px] font-semibold">
              {cfg.primaryCta}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#F7F4EC] border border-[#E5DFD3] text-[#181C1A] text-[9px] font-medium">
              {cfg.secondaryCta}
            </span>
          </div>
        </div>

        {/* 3 KPI Stat Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          {cfg.stats.map((st, idx) => (
            <div key={idx} className="bg-[#FCFBF8] border border-[#E5DFD3] rounded-xl p-2.5">
              <div className="flex items-center justify-between gap-1">
                <span className="mv-mono text-[8px] uppercase tracking-wider text-[#8A8D86] truncate">
                  {st.label}
                </span>
                <span className="mv-mono text-[8px] px-1.5 py-0.5 rounded-full bg-[#2E5A4F]/10 text-[#2E5A4F] font-semibold shrink-0">
                  {st.badge}
                </span>
              </div>
              <p className="mv-serif text-lg font-semibold text-[#181C1A] mt-1 leading-none">
                {st.value}
              </p>
              <p className="text-[9px] text-[#575B56] mt-1 truncate">{st.sub}</p>
            </div>
          ))}
        </div>

        {/* Activity Ledger Rows */}
        <div className="bg-[#FCFBF8] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3] overflow-hidden mt-auto">
          {cfg.rows.map((row, idx) => (
            <div key={idx} className="px-3 py-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#181C1A] truncate">{row.title}</p>
                <p className="text-[9px] text-[#575B56] truncate">{row.meta}</p>
              </div>
              <span className="mv-mono text-[8px] uppercase px-2 py-0.5 rounded-full bg-[#F7F4EC] border border-[#E5DFD3] text-[#2E5A4F] font-semibold shrink-0">
                {row.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MobilePortalDemo({ portalId }) {
  const cfg = DEMO_CONFIG[portalId] || DEMO_CONFIG.patient;

  return (
    <div className="flex flex-col items-center justify-center h-full w-full py-1 select-none">
      {/* Sleek Mobile Phone Shell */}
      <div className="w-full max-w-[244px] h-full max-h-[438px] rounded-[28px] border-[5px] border-[#141513] bg-[#F6F3EC] shadow-[0_18px_40px_-14px_rgba(20,21,19,0.28)] flex flex-col overflow-hidden relative">
        {/* Top Phone Speaker / Notch Strip */}
        <div className="bg-[#FCFBF8] pt-2 pb-1.5 px-3 border-b border-[#E5DFD3] flex flex-col items-center gap-1.5 shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-[#141513]/85" />
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="h-5 w-5 rounded-full bg-[#141513] text-[#FCFBF8] flex items-center justify-center shrink-0">
                <HeartPulse className="h-2.5 w-2.5 text-[#C88D58]" />
              </div>
              <span className="mv-serif text-xs font-semibold text-[#181C1A] truncate">
                MediVerse Ai
              </span>
            </div>
            <span className="mv-mono text-[8px] px-1.5 py-0.5 rounded-full bg-[#2E5A4F]/12 text-[#2E5A4F] font-semibold">
              MOBILE
            </span>
          </div>
        </div>

        {/* Mobile App Scrollable Viewport */}
        <div className="flex-1 p-2.5 space-y-2 overflow-hidden flex flex-col justify-between">
          {/* Mobile Hero Header */}
          <div className="bg-[#141513] text-[#FCFBF8] rounded-xl p-2.5">
            <p className="mv-mono text-[8px] uppercase tracking-[0.14em] text-[#C88D58]">
              {cfg.mobileBannerLabel}
            </p>
            <p className="mv-serif text-sm font-semibold leading-tight mt-0.5 truncate">
              {cfg.greetingTitle}
            </p>
            <p className="text-[9px] text-[#C7C4BC] truncate mt-0.5">{cfg.mobileUser}</p>
          </div>

          {/* Mobile 2-Column KPI Stack */}
          <div className="grid grid-cols-2 gap-1.5">
            {cfg.stats.slice(0, 2).map((st, idx) => (
              <div key={idx} className="bg-[#FCFBF8] border border-[#E5DFD3] rounded-lg p-2">
                <p className="mv-mono text-[7px] uppercase text-[#8A8D86] truncate">{st.label}</p>
                <p className="mv-serif text-sm font-semibold text-[#181C1A] leading-tight mt-0.5">
                  {st.value}
                </p>
                <p className="text-[8px] text-[#2E5A4F] truncate">{st.badge}</p>
              </div>
            ))}
          </div>

          {/* Mobile Live Feed Cards */}
          <div className="space-y-1.5">
            {cfg.rows.map((row, idx) => (
              <div
                key={idx}
                className="bg-[#FCFBF8] border border-[#E5DFD3] rounded-lg p-2 flex items-center justify-between gap-1.5"
              >
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold text-[#181C1A] truncate">{row.title}</p>
                  <p className="text-[8px] text-[#575B56] truncate">{row.meta}</p>
                </div>
                <span className="h-2 w-2 rounded-full bg-[#2E5A4F] shrink-0" />
              </div>
            ))}
          </div>

          {/* Mobile Primary Pill CTA */}
          <div className="pt-1">
            <div className="w-full py-1.5 rounded-full bg-[#141513] text-[#FCFBF8] text-[9px] font-semibold text-center">
              {cfg.primaryCta}
            </div>
          </div>
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="py-1.5 bg-[#FCFBF8] border-t border-[#E5DFD3] flex justify-center shrink-0">
          <div className="w-16 h-1 rounded-full bg-[#141513]/25" />
        </div>
      </div>
    </div>
  );
}
