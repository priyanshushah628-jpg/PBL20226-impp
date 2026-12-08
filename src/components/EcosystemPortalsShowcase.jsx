import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  MessageSquare,
  Pill,
  ShieldCheck,
} from "lucide-react";

const ROLE_DETAILS = {
  patient: {
    subtitle: "Personal Health Vault & Care Access",
    summary:
      "Manage encrypted EHR records, book specialists, consult doctors via real-time web chat, and order prescribed medicines with itemized GST billing.",
    features: [
      "AES-256 longitudinal EHR vault & PDF reports",
      "Real-time Doctor Web Chat & EHR file sharing",
      "Digital Insurance E-Card & claims ledger",
      "Quick-Cart pharmacy ordering & doorstep tracking",
    ],
    previewHeader: "Patient Care Workspace",
    previewSub: "Priyanshu Shah · Verified Longitudinal Record",
    previewStats: [
      { label: "Health Card", value: "Active · O+" },
      { label: "Next OPD", value: "Today, 4:30 PM" },
      { label: "Active Rx", value: "2 Verified" },
    ],
    previewRows: [
      { title: "Dr. Rohan Mehta · Cardiology", meta: "Web Chat Connected · Sync Active", tag: "Live" },
      { title: "Complete Lipid Panel & ECG", meta: "Diagnostic PDF · Ready to Share", tag: "Vault" },
      { title: "Atorvastatin 10mg Prescription", meta: "Somaiya Medical Center · Ready", tag: "Quick-Cart" },
    ],
  },
  doctor: {
    subtitle: "Clinical Practice & Prescribing Intelligence",
    summary:
      "Run daily outpatient schedules, inspect scoped 5-tab patient clinical files, issue NIH RxTerms digital prescriptions, and message patients directly.",
    features: [
      "Daily consultation calendar & live OPD queue",
      "NIH RxTerms drug autocomplete & interaction alerts",
      "Scoped 5-tab Patient Clinical File access",
      "Direct Patient Web Chat with one-tap Rx sharing",
    ],
    previewHeader: "Doctor Clinical Workspace",
    previewSub: "Dr. Rohan Mehta · Surana Hospital · Cardiology",
    previewStats: [
      { label: "Today OPD", value: "14 Patients" },
      { label: "Rx Engine", value: "NIH RxTerms" },
      { label: "Active Chat", value: "Live Sync" },
    ],
    previewRows: [
      { title: "Token #104 · Priyanshu Shah", meta: "Vitals Logged · Scoped EHR Unlocked", tag: "In Consult" },
      { title: "Digital Rx Workspace", meta: "Dosage, frequency & allergy validation", tag: "Ready" },
      { title: "Attended Consultation Log", meta: "Auto-synced to patient & hospital records", tag: "Synced" },
    ],
  },
  hospital: {
    subtitle: "Acute Network Telemetry & Ward Command",
    summary:
      "Monitor live ICU, ventilator, and general ward capacity across departments, manage doctor rosters, and coordinate emergency ambulance dispatches.",
    features: [
      "Live ICU, ventilator & ward bed occupancy grid",
      "Specialist roster & OPD room provisioning",
      "OT surgical scheduling & trauma coordination",
      "Real-time SOS 108 triage & facility analytics",
    ],
    previewHeader: "Hospital Command Center",
    previewSub: "Surana Hospital · Live Telemetry Feed",
    previewStats: [
      { label: "ICU Beds", value: "1 / 3 Free" },
      { label: "Emergency", value: "1 / 2 Open" },
      { label: "Doctors", value: "On Duty" },
    ],
    previewRows: [
      { title: "Cardiology & Trauma Telemetry", meta: "Real-time bed state synced to emergency desk", tag: "Live Grid" },
      { title: "OT Theatre Schedule · Suite B", meta: "Pre-op clearance & surgical checklist", tag: "Active" },
      { title: "Facility Revenue & Department Load", meta: "6-month utilization & billing reconciliation", tag: "Analytics" },
    ],
  },
  clinic: {
    subtitle: "Outpatient Operations & Walk-In Queues",
    summary:
      "Unify QR walk-in check-ins and scheduled appointments into one calibrated OPD token queue with live wait-time telemetry and practice billing.",
    features: [
      "Unified walk-in QR & online OPD token queue",
      "Automated arrival delay & wait-time estimates",
      "Physician availability slots & grace periods",
      "Integrated outpatient receipt & transaction ledger",
    ],
    previewHeader: "Clinic & Practice Hub",
    previewSub: "Bhavya Clinic · Outpatient Queue Engine",
    previewStats: [
      { label: "Now Serving", value: "Token #04" },
      { label: "Avg Consult", value: "15 Mins" },
      { label: "QR Check-In", value: "Enabled" },
    ],
    previewRows: [
      { title: "Physical QR Walk-In Counter", meta: "Instant mobile token generation for walk-ins", tag: "QR Sync" },
      { title: "Morning Slot Roster (08:30 - 18:00)", meta: "Balanced capacity across physicians", tag: "Active" },
      { title: "Outpatient Collection Summary", meta: "UPI & card settlement reconciled live", tag: "Ledger" },
    ],
  },
  medical: {
    subtitle: "Dispensary Operations & Licensed Fulfillment",
    summary:
      "Receive verified patient and physician prescription orders, generate GST-compliant tax invoices, monitor batch expiry, and dispatch medicine orders.",
    features: [
      "Automated prescription intake & Quick-Cart sync",
      "Itemized GST billing & printable invoice PDFs",
      "Batch inventory alerts & low-stock tracking",
      "Dispensary staff roster & order dispatch status",
    ],
    previewHeader: "Medical Center & Pharmacy",
    previewSub: "Somaiya Medical Center · Licensed Dispensary",
    previewStats: [
      { label: "Pending Rx", value: "4 Orders" },
      { label: "GST Ledger", value: "Compliant" },
      { label: "Dispatch", value: "Express" },
    ],
    previewRows: [
      { title: "Verified Rx Fulfillment Queue", meta: "Matched with licensed batch inventory", tag: "Quick-Cart" },
      { title: "CGST / SGST Invoice Engine", meta: "Instant itemized tax invoice generation", tag: "Billing" },
      { title: "Cold-Chain & Doorstep Tracking", meta: "Live status pushed to Patient Portal", tag: "Dispatched" },
    ],
  },
};

const PERIMETER_DOTS = [
  { offset: 0.35, color: "#C88D58", r: 3.4 },
  { offset: 1.6, color: "#2E5A4F", r: 3.2 },
  { offset: 2.85, color: "#C88D58", r: 3.0 },
  { offset: 4.1, color: "#2E5A4F", r: 3.4 },
  { offset: 5.35, color: "#C88D58", r: 2.8 },
];

export default function EcosystemPortalsShowcase({ portals = [] }) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const angleRef = useRef(0);
  const dotAngleRef = useRef(0);
  const lastTickRef = useRef(0);
  const pausedRef = useRef(false);
  const pointerTypeRef = useRef("mouse");

  const [hoveredId, setHoveredId] = useState(null);
  const [touchPinnedId, setTouchPinnedId] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [dotAngle, setDotAngle] = useState(0);
  const [stageBox, setStageBox] = useState({ width: 680, height: 520 });
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeId = touchPinnedId ?? hoveredId;
  const activePortal = portals.find((p) => p.id === activeId) || null;
  const activeDetail = activePortal ? ROLE_DETAILS[activePortal.id] : null;
  const isExpanded = Boolean(activePortal);

  useEffect(() => {
    pausedRef.current = isExpanded;
  }, [isExpanded]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  // Measure left 70% stage box for responsive 3D circle radii
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageBox({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Pause RAF when section is outside viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setIsVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Smooth front-facing vertical 3D orbit animation loop
  useEffect(() => {
    if (!isVisible || reducedMotion) return;
    let rafId = null;
    lastTickRef.current = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTickRef.current) / 1000, 0.08);
      lastTickRef.current = now;

      if (!pausedRef.current) {
        angleRef.current = (angleRef.current + dt * 0.19) % (Math.PI * 2);
        dotAngleRef.current = (dotAngleRef.current + dt * 0.27) % (Math.PI * 2);
        setOrbitAngle(angleRef.current);
        setDotAngle(dotAngleRef.current);
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isVisible, reducedMotion]);

  // Responsive ellipse geometry so the 5 upright cards never clip or overlap center
  const isCompact = stageBox.width < 520;
  const rx = Math.max(105, Math.min(225, stageBox.width * 0.31));
  const ry = Math.max(115, Math.min(165, stageBox.height * 0.31));
  const ringCx = stageBox.width / 2;
  const ringCy = stageBox.height / 2;

  const activatePortalHover = (id) => {
    if (touchPinnedId && touchPinnedId !== id) {
      setTouchPinnedId(null);
    }
    if (activeId !== id) {
      setPreviewMode(false);
    }
    setHoveredId(id);
  };

  const handleContainerMouseLeave = () => {
    setTouchPinnedId(null);
    setHoveredId(null);
    setPreviewMode(false);
  };

  const handleListItemClick = (id) => {
    const isTouch = pointerTypeRef.current === "touch" || pointerTypeRef.current === "pen";
    if (activeId === id) {
      if (isTouch) setTouchPinnedId(id);
      setPreviewMode((prev) => !prev);
    } else {
      setHoveredId(id);
      setTouchPinnedId(isTouch ? id : null);
      setPreviewMode(false);
    }
  };

  const handleExpandedCardClick = () => {
    if (!activePortal) return;
    if (pointerTypeRef.current === "touch" || pointerTypeRef.current === "pen") {
      setTouchPinnedId(activePortal.id);
    }
    setPreviewMode((prev) => !prev);
  };

  const handleReturnToCircle = (e) => {
    e?.stopPropagation();
    setTouchPinnedId(null);
    setHoveredId(null);
    setPreviewMode(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        pointerTypeRef.current = e.pointerType || "mouse";
      }}
      onPointerEnter={(e) => {
        pointerTypeRef.current = e.pointerType || "mouse";
      }}
      onMouseLeave={handleContainerMouseLeave}
      className="bg-[#F7F4EC] border border-[#E5DFD3] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[7fr_3fr] md:h-[520px]"
    >
      {/* ==================== LEFT 70% STAGE ==================== */}
      <div
        ref={stageRef}
        className="relative bg-[#F7F4EC] min-h-[390px] sm:min-h-[440px] md:min-h-0 md:h-[520px] overflow-hidden border-b md:border-b-0 md:border-r border-[#E5DFD3]"
      >
        {/* LAYER A: Front-View 3D Rotating Portals Circle */}
        <div
          aria-hidden={isExpanded}
          style={{
            transition:
              "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={`absolute inset-0 ${
            isExpanded
              ? "opacity-0 scale-[0.94] pointer-events-none"
              : "opacity-100 scale-100"
          }`}
        >
          {/* Thin #CBC3B4 Perimeter Ring + Gliding Bronze & Sage-Teal Dots (Open Center) */}
          <svg
            aria-hidden="true"
            width={stageBox.width}
            height={stageBox.height}
            viewBox={`0 0 ${stageBox.width} ${stageBox.height}`}
            className="absolute inset-0 pointer-events-none"
            fill="none"
          >
            <ellipse
              cx={ringCx}
              cy={ringCy}
              rx={rx}
              ry={ry}
              stroke="#CBC3B4"
              strokeWidth="1"
            />
            {PERIMETER_DOTS.map((d, i) => {
              const t = dotAngle + d.offset;
              const cx = ringCx + Math.sin(t) * rx;
              const cy = ringCy - Math.cos(t) * ry;
              return <circle key={i} cx={cx} cy={cy} r={d.r} fill={d.color} />;
            })}
          </svg>

          {/* 5 Upright Cards Around Vertical Front-Facing 3D Circle */}
          <div
            className="absolute inset-0"
            style={{ perspective: "960px", transformStyle: "preserve-3d" }}
          >
            {portals.map((p, idx) => {
              const Icon = p.icon;
              const theta = orbitAngle + (idx * Math.PI * 2) / Math.max(portals.length, 1);
              const x = Math.sin(theta) * rx;
              const y = -Math.cos(theta) * ry;
              // Subtle 3D Z-depth (cards closer at lower-front rim, gently scaled 0.89..1.00, strictly upright)
              const depthRatio = (Math.cos(theta - Math.PI * 0.85) + 1) / 2;
              const zPx = Math.round((depthRatio - 0.5) * 48);
              const cardScale = 0.89 + depthRatio * 0.11;
              const zIndex = 10 + Math.round(depthRatio * 10);

              return (
                <div
                  key={p.id}
                  onMouseEnter={() => activatePortalHover(p.id)}
                  onClick={() => {
                    const isTouch = pointerTypeRef.current === "touch" || pointerTypeRef.current === "pen";
                    setHoveredId(p.id);
                    setTouchPinnedId(isTouch ? p.id : null);
                    setPreviewMode(false);
                  }}
                  style={{
                    left: "50%",
                    top: "50%",
                    zIndex,
                    transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(
                      1
                    )}px, ${zPx}px) scale(${cardScale.toFixed(3)})`,
                    boxShadow: `0 ${6 + Math.round(depthRatio * 10)}px ${
                      16 + Math.round(depthRatio * 14)
                    }px -10px rgba(20, 21, 19, ${0.1 + depthRatio * 0.08})`,
                  }}
                  className={`absolute ${
                    isCompact ? "w-[122px] p-2.5" : "w-[186px] p-3.5"
                  } bg-[#FCFBF8] border border-[#E5DFD3] rounded-xl cursor-pointer select-none transition-colors hover:border-[#C88D58] flex flex-col justify-between gap-2`}
                >
                  <div className="flex items-start gap-2">
                    <div className="h-7 w-7 rounded-lg bg-[#EDE8DF] border border-[#E5DFD3] text-[#2E5A4F] flex items-center justify-center shrink-0">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.45} />
                    </div>
                    <h3 className={`mv-serif font-semibold text-[#181C1A] leading-tight ${isCompact ? "text-xs" : "text-sm sm:text-base"}`}>
                      {p.title}
                    </h3>
                  </div>

                  <a
                    href={p.link}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full py-1.5 px-2.5 rounded-full bg-[#141513] hover:bg-[#2E5A4F] text-[#FCFBF8] text-[10px] font-medium flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>{isCompact ? "Open" : "Open Portal"}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.5} />
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* LAYER B: Expanded Role Card OR Interactive Portal UI Preview */}
        <div
          aria-hidden={!isExpanded}
          style={{
            transition:
              "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={`${
            isExpanded
              ? "relative md:absolute md:inset-0 opacity-100 scale-100 pointer-events-auto"
              : "absolute inset-0 opacity-0 scale-[0.96] pointer-events-none"
          } p-4 sm:p-6 flex items-stretch justify-center`}
        >
          {activePortal && activeDetail && (
            <div
              onClick={handleExpandedCardClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleExpandedCardClick();
                }
              }}
              className="w-full h-full bg-[#FCFBF8] border border-[#E5DFD3] rounded-2xl p-5 sm:p-7 flex flex-col justify-between cursor-pointer relative overflow-hidden shadow-[0_14px_38px_-14px_rgba(20,21,19,0.12)]"
            >
              {/* Role Card State (previewMode === false) */}
              <div
                style={{
                  transition:
                    "opacity 360ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={`flex flex-col justify-between h-full ${
                  previewMode
                    ? "opacity-0 scale-[0.97] pointer-events-none absolute inset-0 p-5 sm:p-7"
                    : "opacity-100 scale-100 relative"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] border border-[#E5DFD3] text-[#2E5A4F] flex items-center justify-center shrink-0">
                      <activePortal.icon className="h-5 w-5" strokeWidth={1.35} />
                    </div>
                    <div>
                      <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#C88D58]">
                        {activeDetail.subtitle}
                      </p>
                      <h3 className="mv-serif text-2xl sm:text-3xl font-semibold text-[#181C1A] leading-tight mt-0.5">
                        {activePortal.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReturnToCircle}
                    className={`${
                      touchPinnedId ? "inline-flex" : "inline-flex md:hidden"
                    } items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5DFD3] bg-[#F7F4EC] hover:bg-[#EDE8DF] text-[11px] font-medium text-[#181C1A] shrink-0 cursor-pointer transition-colors`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Circle</span>
                  </button>
                </div>

                <div className="my-auto py-4 space-y-5">
                  <p className="text-sm sm:text-base text-[#575B56] leading-relaxed max-w-2xl">
                    {activeDetail.summary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeDetail.features.map((feat, fIdx) => (
                      <div
                        key={fIdx}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#E5DFD3] text-xs font-medium text-[#181C1A]"
                      >
                        <span className="h-4 w-4 rounded-full bg-[#2E5A4F]/12 text-[#2E5A4F] flex items-center justify-center shrink-0">
                          <Check className="h-2.5 w-2.5" strokeWidth={2.2} />
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#575B56] font-medium">
                    Click anywhere on card to inspect live interface preview
                  </span>
                  <a
                    href={activePortal.link}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141513] hover:bg-[#2E5A4F] text-[#FCFBF8] text-xs font-semibold tracking-wide transition-colors cursor-pointer"
                  >
                    <span>Open Portal</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </a>
                </div>
              </div>

              {/* Portal Visual Preview State (previewMode === true) */}
              <div
                style={{
                  transition:
                    "opacity 360ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={`flex flex-col justify-between h-full ${
                  previewMode
                    ? "opacity-100 scale-100 relative"
                    : "opacity-0 scale-[1.02] pointer-events-none absolute inset-0 p-5 sm:p-7"
                }`}
              >
                {/* Mock Portal Window Chrome */}
                <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#E5DFD3]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-[#141513] text-[#FCFBF8] flex items-center justify-center shrink-0">
                      <activePortal.icon className="h-4 w-4 text-[#C88D58]" strokeWidth={1.45} />
                    </div>
                    <div className="min-w-0">
                      <p className="mv-serif text-base sm:text-lg font-semibold text-[#181C1A] truncate leading-none">
                        {activeDetail.previewHeader}
                      </p>
                      <p className="mv-mono text-[10px] text-[#575B56] truncate mt-1">
                        {activeDetail.previewSub}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReturnToCircle}
                    className={`${
                      touchPinnedId ? "inline-flex" : "inline-flex md:hidden"
                    } items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5DFD3] bg-[#F7F4EC] hover:bg-[#EDE8DF] text-[11px] font-medium text-[#181C1A] shrink-0 cursor-pointer transition-colors`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Circle</span>
                  </button>
                </div>

                {/* Portal Visual Telemetry Tiles */}
                <div className="my-auto py-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {activeDetail.previewStats.map((st, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-[#F7F4EC] border border-[#E5DFD3] p-3"
                      >
                        <p className="mv-mono text-[9px] uppercase tracking-[0.14em] text-[#575B56]">
                          {st.label}
                        </p>
                        <p className="mv-serif text-base sm:text-lg font-semibold text-[#181C1A] mt-0.5 truncate">
                          {st.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[#E5DFD3] bg-[#F7F4EC] divide-y divide-[#E5DFD3] overflow-hidden">
                    {activeDetail.previewRows.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-[#FCFBF8]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#181C1A] truncate">
                            {row.title}
                          </p>
                          <p className="text-[11px] text-[#575B56] truncate">{row.meta}</p>
                        </div>
                        <span className="mv-mono text-[9px] uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-[#2E5A4F]/10 text-[#2E5A4F] border border-[#2E5A4F]/20 shrink-0 font-semibold">
                          {row.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#575B56] font-medium">
                    Click card to switch back to Role Card
                  </span>
                  <a
                    href={activePortal.link}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141513] hover:bg-[#2E5A4F] text-[#FCFBF8] text-xs font-semibold tracking-wide transition-colors cursor-pointer"
                  >
                    <span>Open Portal</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== RIGHT 30% CONNECTED PORTAL LIST & FEATURE PANEL ==================== */}
      <div className="bg-[#FCFBF8] p-4 sm:p-5 flex flex-col justify-between md:h-[520px]">
        <div className="space-y-1.5">
          <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#C88D58] px-1">
            Connected Portals
          </p>
          <div className="space-y-1">
            {portals.map((p) => {
              const Icon = p.icon;
              const isSelected = activeId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onMouseEnter={() => activatePortalHover(p.id)}
                  onClick={() => handleListItemClick(p.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                    isSelected
                      ? "bg-[#2E5A4F]/10 border-[#2E5A4F] text-[#181C1A]"
                      : "bg-[#F7F4EC]/60 border-transparent hover:bg-[#F7F4EC] hover:border-[#E5DFD3] text-[#575B56]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                        isSelected
                          ? "bg-[#141513] border-[#141513] text-[#FCFBF8]"
                          : "bg-[#FCFBF8] border-[#E5DFD3] text-[#2E5A4F]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.4} />
                    </div>
                    <span className="text-xs font-semibold text-[#181C1A] truncate">
                      {p.title}
                    </span>
                  </div>
                  <ArrowRight
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                      isSelected ? "text-[#2E5A4F] translate-x-0.5" : "text-[#8A8D86]"
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Synchronized Role Capabilities Panel */}
        <div className="mt-4 pt-3.5 border-t border-[#E5DFD3] space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#2E5A4F] font-semibold">
              Role Capabilities
            </p>
            {activePortal && touchPinnedId && (
              <button
                type="button"
                onClick={handleReturnToCircle}
                className="text-[11px] font-semibold text-[#C88D58] hover:text-[#181C1A] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" /> Circle
              </button>
            )}
          </div>

          {activeDetail ? (
            <ul className="space-y-1.5 px-1">
              {activeDetail.features.map((feat, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[11px] text-[#575B56] leading-snug"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#C88D58] shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="space-y-1.5 px-1">
              {[
                { icon: ShieldCheck, text: "Encrypted EHR & longitudinal clinical vault" },
                { icon: MessageSquare, text: "Real-time Patient & Physician web chat" },
                { icon: BedDouble, text: "Live ICU, emergency bed & OPD queue sync" },
                { icon: Pill, text: "NIH RxTerms AI & Quick-Cart fulfillment" },
              ].map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[11px] text-[#575B56] leading-snug"
                >
                  <item.icon className="h-3.5 w-3.5 text-[#2E5A4F] shrink-0 mt-0.5" strokeWidth={1.45} />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
