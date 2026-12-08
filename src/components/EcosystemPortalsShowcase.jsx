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
import { DesktopPortalDemo, MobilePortalDemo } from "./PortalDemoInterfaces.jsx";

const ROLE_DETAILS = {
  patient: {
    subtitle: "Personal Health Vault & Care Access",
    summary:
      "Manage encrypted EHR records, consult specialists via real-time web chat, track prescriptions, and order medicines with itemized GST billing.",
    features: [
      {
        title: "Encrypted Health Vault",
        detail: "Store AES-256 longitudinal EHR files, vaccination records, allergies, and downloadable PDF lab reports.",
      },
      {
        title: "Real-Time Doctor Web Chat",
        detail: "Message attending hospital and clinic physicians directly and share diagnostic documents in one tap.",
      },
      {
        title: "Digital Insurance E-Card",
        detail: "Instant cashless coverage card, policy PDF upload, and synchronized insurance claims ledger.",
      },
      {
        title: "Quick-Cart Pharmacy Fulfillment",
        detail: "Order prescribed medicines with verified stock lookup, UPI/card settlement, and live delivery status.",
      },
    ],
  },
  doctor: {
    subtitle: "Clinical Practice & Prescribing Intelligence",
    summary:
      "Manage outpatient consultation queues, inspect scoped 5-tab patient records, prescribe via NIH RxTerms intelligence, and message patients directly.",
    features: [
      {
        title: "Daily Schedule & OPD Queue",
        detail: "Real-time token progression, arrival delay notices, and configurable consultation time-slot calendars.",
      },
      {
        title: "NIH RxTerms Prescribing Engine",
        detail: "Drug autocomplete with dosage validation, indication lookups, and drug-allergy cross checks.",
      },
      {
        title: "Scoped 5-Tab Clinical Record",
        detail: "Consent-scoped access to connected patient vitals, EHR uploads, lab certificates, and history.",
      },
      {
        title: "Direct Patient Messaging",
        detail: "Bi-directional clinical web chat with one-tap digital prescription sharing and attended log sync.",
      },
    ],
  },
  hospital: {
    subtitle: "Acute Network Telemetry & Ward Command",
    summary:
      "Monitor live ICU, ventilator, and general ward capacity across departments, manage medical rosters, and coordinate emergency ambulance dispatches.",
    features: [
      {
        title: "Live Bed & ICU Telemetry",
        detail: "Real-time ICU, emergency, ventilator, private, and general ward capacity synced citywide.",
      },
      {
        title: "Specialist & Nurse Provisioning",
        detail: "Onboard doctors, assign chamber rooms, and balance departmental clinical shift schedules.",
      },
      {
        title: "OT Surgical Theatre Grid",
        detail: "Coordinate operating theatre slots, pre-op checklists, and multi-specialty surgical rosters.",
      },
      {
        title: "Emergency Ops & Revenue Analytics",
        detail: "Live SOS 108 ambulance triage coordination paired with 6-month facility utilization telemetry.",
      },
    ],
  },
  clinic: {
    subtitle: "Outpatient Operations & Walk-In Queues",
    summary:
      "Unify walk-in QR check-ins and scheduled bookings into a single calibrated OPD token queue with live wait estimates and collection ledgers.",
    features: [
      {
        title: "Unified Walk-In QR & Online Queue",
        detail: "Merge counter walk-ins and online appointments automatically into ordered consultation tokens.",
      },
      {
        title: "Live Wait-Time Telemetry",
        detail: "Real-time 'Now Serving' display and automated delay propagation across waiting patients.",
      },
      {
        title: "Multi-Doctor Desk Control",
        detail: "Configure lunch breaks, slot capacity caps, and grace windows per attending specialist.",
      },
      {
        title: "Outpatient Billing & Broadcasts",
        detail: "Track daily UPI/card collections and dispatch clinic schedule updates seamlessly.",
      },
    ],
  },
  medical: {
    subtitle: "Dispensary Operations & Licensed Fulfillment",
    summary:
      "Process patient and specialist prescription orders, generate compliant itemized GST invoices, monitor batch stock, and coordinate doorstep delivery.",
    features: [
      {
        title: "Automated Prescription Intake",
        detail: "Receive verified Quick-Cart prescriptions and check batch availability across store locations.",
      },
      {
        title: "Itemized GST Invoice Engine",
        detail: "Compute CGST/SGST tax breakdowns and generate printable pharmacy customer receipts.",
      },
      {
        title: "Batch Stock & Expiry Alerts",
        detail: "Track low-inventory thresholds and expiring medicine strips before stockouts occur.",
      },
      {
        title: "Dispensary CRM & Order Dispatch",
        detail: "Manage store staff, customer ledgers, and live doorstep fulfillment status updates.",
      },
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
  const velFactorRef = useRef(1);
  const leaveTimerRef = useRef(null);
  const pointerTypeRef = useRef("mouse");

  const [hoveredId, setHoveredId] = useState(null);
  const [touchPinnedId, setTouchPinnedId] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [dotAngle, setDotAngle] = useState(0);
  const [stageBox, setStageBox] = useState({ width: 880, height: 520 });
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeId = touchPinnedId ?? hoveredId;
  const activePortal = portals.find((p) => p.id === activeId) || null;
  const activeDetail = activePortal ? ROLE_DETAILS[activePortal.id] : null;
  const isExpanded = Boolean(activePortal);
  const showDemoInterfaces = Boolean(isExpanded && previewMode);

  useEffect(() => {
    pausedRef.current = isExpanded;
  }, [isExpanded]);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  // Measure left 70% stage box for crisp integer-pixel positioning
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

  // Silky velocity-damped orbit loop (pauses cleanly when card is active)
  useEffect(() => {
    if (!isVisible || reducedMotion) return;
    let rafId = null;
    lastTickRef.current = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTickRef.current) / 1000, 0.08);
      lastTickRef.current = now;

      const targetVel = pausedRef.current ? 0 : 1;
      velFactorRef.current += (targetVel - velFactorRef.current) * Math.min(1, dt * 6.5);

      if (velFactorRef.current > 0.002) {
        angleRef.current = (angleRef.current + dt * 0.19 * velFactorRef.current) % (Math.PI * 2);
        dotAngleRef.current = (dotAngleRef.current + dt * 0.27 * velFactorRef.current) % (Math.PI * 2);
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

  const isCompact = stageBox.width < 520;
  const cardW = isCompact ? 124 : 190;
  const cardH = isCompact ? 82 : 104;
  const rx = Math.max(96, Math.min(280, stageBox.width * 0.295));
  const ry = Math.max(115, Math.min(165, stageBox.height * 0.315));
  const ringCx = stageBox.width / 2;
  const ringCy = stageBox.height / 2;

  const clearLeaveGrace = () => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  };

  const activatePortalHover = (id) => {
    clearLeaveGrace();
    if (touchPinnedId && touchPinnedId !== id) {
      setTouchPinnedId(null);
    }
    if (activeId !== id) {
      setPreviewMode(false);
    }
    setHoveredId(id);
  };

  const handleContainerMouseLeave = () => {
    clearLeaveGrace();
    leaveTimerRef.current = setTimeout(() => {
      setTouchPinnedId(null);
      setHoveredId(null);
      setPreviewMode(false);
    }, 70);
  };

  const handleToggleDemoSwitch = () => {
    if (!activePortal) return;
    if (pointerTypeRef.current === "touch" || pointerTypeRef.current === "pen") {
      setTouchPinnedId(activePortal.id);
    }
    setPreviewMode((prev) => !prev);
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
        clearLeaveGrace();
        pointerTypeRef.current = e.pointerType || "mouse";
      }}
      onMouseEnter={clearLeaveGrace}
      onMouseLeave={handleContainerMouseLeave}
      className="bg-[#F7F4EC] border border-[#E5DFD3] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[7fr_3fr] md:h-[520px]"
    >
      {/* ==================== LEFT 70% STAGE ==================== */}
      <div
        ref={stageRef}
        className="relative bg-[#F7F4EC] min-h-[390px] sm:min-h-[440px] md:min-h-0 md:h-[520px] overflow-hidden border-b md:border-b-0 md:border-r border-[#E5DFD3]"
      >
        {/* LAYER A: Razor-Sharp Front-View 3D Rotating Portals Circle (No scale blur / integer pixels) */}
        <div
          aria-hidden={isExpanded}
          style={{
            transition:
              "opacity 560ms cubic-bezier(0.16, 1, 0.3, 1), transform 580ms cubic-bezier(0.16, 1, 0.3, 1)",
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

          {/* 5 Crisp Upright Cards (Integer-pixel translate3d + native 1:1 text sharpness) */}
          <div className="absolute inset-0">
            {portals.map((p, idx) => {
              const Icon = p.icon;
              const theta = orbitAngle + (idx * Math.PI * 2) / Math.max(portals.length, 1);
              const px = Math.round(ringCx + Math.sin(theta) * rx - cardW / 2);
              const py = Math.round(ringCy - Math.cos(theta) * ry - cardH / 2);
              // Express subtle front-vs-back Z depth purely via clean shadow, opacity & z-index (0 font scaling blur!)
              const depthRatio = (Math.cos(theta - Math.PI * 0.85) + 1) / 2;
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
                    width: `${cardW}px`,
                    minHeight: `${cardH}px`,
                    zIndex,
                    opacity: Number((0.91 + depthRatio * 0.09).toFixed(2)),
                    transform: `translate3d(${px}px, ${py}px, 0)`,
                    boxShadow: `0 ${6 + Math.round(depthRatio * 12)}px ${
                      18 + Math.round(depthRatio * 14)
                    }px -10px rgba(20, 21, 19, ${0.1 + depthRatio * 0.1})`,
                  }}
                  className={`absolute top-0 left-0 ${
                    isCompact ? "p-2.5" : "p-3.5"
                  } bg-[#FCFBF8] border ${
                    depthRatio > 0.65 ? "border-[#D6CFC2]" : "border-[#E5DFD3]"
                  } rounded-xl cursor-pointer select-none transition-colors hover:border-[#C88D58] flex flex-col justify-between gap-2 antialiased`}
                >
                  <div className="flex items-start gap-2">
                    <div className="h-7 w-7 rounded-lg bg-[#EDE8DF] border border-[#E5DFD3] text-[#2E5A4F] flex items-center justify-center shrink-0">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.45} />
                    </div>
                    <h3
                      className={`mv-serif font-semibold text-[#181C1A] leading-tight ${
                        isCompact ? "text-xs" : "text-sm sm:text-base"
                      }`}
                    >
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

        {/* LAYER B: Expanded Role Card OR Desktop Portal Demo Interface (Click anywhere to toggle) */}
        <div
          aria-hidden={!isExpanded}
          style={{
            transition:
              "opacity 560ms cubic-bezier(0.16, 1, 0.3, 1), transform 600ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`${
            isExpanded
              ? "relative md:absolute md:inset-0 opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "absolute inset-0 opacity-0 scale-[0.95] translate-y-3 pointer-events-none"
          } p-4 sm:p-6 flex items-stretch justify-center`}
        >
          {activePortal && activeDetail && (
            <div
              onClick={handleToggleDemoSwitch}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleToggleDemoSwitch();
                }
              }}
              className="w-full h-full bg-[#FCFBF8] border border-[#E5DFD3] rounded-2xl p-5 sm:p-6 flex flex-col justify-between cursor-pointer relative overflow-hidden shadow-[0_14px_38px_-14px_rgba(20,21,19,0.12)]"
            >
              {/* State 1: Expanded Role Card (No toggle buttons — click anywhere to open Portal Demo) */}
              <div
                style={{
                  transition:
                    "opacity 460ms cubic-bezier(0.16, 1, 0.3, 1), transform 480ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className={`flex flex-col justify-between h-full ${
                  showDemoInterfaces
                    ? "opacity-0 scale-[0.97] pointer-events-none absolute inset-0 p-5 sm:p-6"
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

                  {touchPinnedId && (
                    <button
                      type="button"
                      onClick={handleReturnToCircle}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5DFD3] bg-[#F7F4EC] hover:bg-[#EDE8DF] text-[11px] font-medium text-[#181C1A] shrink-0 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Circle</span>
                    </button>
                  )}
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
                        <span className="leading-snug">{feat.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5DFD3] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#575B56] font-medium">
                    Click anywhere on card to view live Desktop &amp; Mobile demo interface
                  </span>
                  <a
                    href={activePortal.link}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E5A4F] hover:text-[#141513] transition-colors shrink-0"
                  >
                    <span>Open Portal</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </a>
                </div>
              </div>

              {/* State 2: Anonymized Desktop Demo Interface (Right 30% simultaneously renders Mobile Display) */}
              <div
                style={{
                  transition:
                    "opacity 480ms cubic-bezier(0.16, 1, 0.3, 1), transform 500ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className={`flex flex-col justify-between h-full gap-3 ${
                  showDemoInterfaces
                    ? "opacity-100 scale-100 relative"
                    : "opacity-0 scale-[1.02] pointer-events-none absolute inset-0 p-5 sm:p-6"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 rounded-full bg-[#2E5A4F]" />
                    <p className="mv-serif text-base sm:text-lg font-semibold text-[#181C1A] truncate">
                      {activePortal.title} · Desktop Demo
                    </p>
                  </div>

                  {touchPinnedId && (
                    <button
                      type="button"
                      onClick={handleReturnToCircle}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5DFD3] bg-[#F7F4EC] hover:bg-[#EDE8DF] text-[11px] font-medium text-[#181C1A] shrink-0 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Circle</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 min-h-[250px] md:min-h-0">
                  <DesktopPortalDemo portalId={activePortal.id} />
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-[#575B56] font-medium">
                    Click anywhere to switch back to Role Card
                  </span>
                  <a
                    href={activePortal.link}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E5A4F] hover:text-[#141513] transition-colors shrink-0"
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

      {/* ==================== RIGHT 30% SYNCHRONIZED PANEL ==================== */}
      <div className="bg-[#FCFBF8] relative overflow-hidden md:h-[520px] min-h-[380px]">
        {/* RIGHT VIEW 1: Default 5 Connected Portals Overview */}
        <div
          style={{
            transition:
              "opacity 480ms cubic-bezier(0.16, 1, 0.3, 1), transform 500ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`p-4 sm:p-5 flex flex-col justify-between h-full ${
            isExpanded
              ? "opacity-0 scale-[0.96] pointer-events-none absolute inset-0"
              : "opacity-100 scale-100 relative"
          }`}
        >
          <div className="space-y-1.5">
            <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#C88D58] px-1">
              Connected Portals
            </p>
            <div className="space-y-1">
              {portals.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onMouseEnter={() => activatePortalHover(p.id)}
                    onClick={() => handleListItemClick(p.id)}
                    className="w-full text-left px-3 py-2 rounded-xl border border-transparent bg-[#F7F4EC]/70 hover:bg-[#F7F4EC] hover:border-[#E5DFD3] transition-all flex items-center justify-between gap-2.5 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-7 w-7 rounded-lg bg-[#FCFBF8] border border-[#E5DFD3] text-[#2E5A4F] flex items-center justify-center shrink-0">
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.4} />
                      </div>
                      <span className="text-xs font-semibold text-[#181C1A] truncate">
                        {p.title}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#8A8D86] shrink-0" strokeWidth={1.5} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#E5DFD3] space-y-2.5">
            <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#2E5A4F] font-semibold px-1">
              Role Capabilities
            </p>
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
          </div>
        </div>

        {/* RIGHT VIEW 2: Active Role's Respective Feature List in List Form (when 70% shows Role Card) */}
        <div
          style={{
            transition:
              "opacity 480ms cubic-bezier(0.16, 1, 0.3, 1), transform 500ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`p-4 sm:p-5 flex flex-col justify-between h-full ${
            isExpanded && !showDemoInterfaces
              ? "opacity-100 scale-100 relative pointer-events-auto"
              : "opacity-0 scale-[0.97] pointer-events-none absolute inset-0"
          }`}
        >
          {activePortal && activeDetail && (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5DFD3]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-[#141513] text-[#FCFBF8] flex items-center justify-center shrink-0">
                      <activePortal.icon className="h-4 w-4 text-[#C88D58]" strokeWidth={1.45} />
                    </div>
                    <div className="min-w-0">
                      <p className="mv-mono text-[9px] uppercase tracking-[0.16em] text-[#C88D58]">
                        Portal Features
                      </p>
                      <p className="mv-serif text-base font-semibold text-[#181C1A] truncate leading-tight">
                        {activePortal.title}
                      </p>
                    </div>
                  </div>
                </div>

                <ol className="space-y-2.5">
                  {activeDetail.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-[#F7F4EC] border border-[#E5DFD3] p-2.5 flex items-start gap-2.5"
                    >
                      <span className="mv-mono text-[10px] font-semibold text-[#2E5A4F] bg-[#FCFBF8] border border-[#E5DFD3] rounded-md px-1.5 py-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#181C1A] leading-tight">
                          {feat.title}
                        </p>
                        <p className="text-[11px] text-[#575B56] leading-snug mt-0.5">
                          {feat.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Compact Bottom Switchers Across All 5 Portals */}
              <div className="pt-2.5 border-t border-[#E5DFD3] flex items-center justify-between gap-1.5">
                <span className="mv-mono text-[9px] uppercase tracking-wider text-[#8A8D86]">
                  Switch:
                </span>
                <div className="flex items-center gap-1">
                  {portals.map((p) => {
                    const Icon = p.icon;
                    const selected = p.id === activePortal.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-label={p.title}
                        onMouseEnter={() => activatePortalHover(p.id)}
                        onClick={() => handleListItemClick(p.id)}
                        className={`h-7 w-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#141513] border-[#141513] text-[#FCFBF8]"
                            : "bg-[#F7F4EC] border-[#E5DFD3] text-[#575B56] hover:border-[#C88D58]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.45} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT VIEW 3: Mobile Display Interface Preview (synchronized when 70% shows Desktop Portal Demo) */}
        <div
          onClick={handleToggleDemoSwitch}
          role="button"
          tabIndex={showDemoInterfaces ? 0 : -1}
          style={{
            transition:
              "opacity 500ms cubic-bezier(0.16, 1, 0.3, 1), transform 520ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`p-3 sm:p-4 flex flex-col justify-between h-full cursor-pointer ${
            showDemoInterfaces
              ? "opacity-100 scale-100 relative pointer-events-auto"
              : "opacity-0 scale-[1.03] pointer-events-none absolute inset-0"
          }`}
        >
          {activePortal && (
            <>
              <div className="flex items-center justify-between px-1 pb-1">
                <p className="mv-mono text-[9px] uppercase tracking-[0.16em] text-[#2E5A4F] font-semibold">
                  Mobile Display View
                </p>
                <span className="text-[10px] text-[#8A8D86]">Tap to return</span>
              </div>

              <div className="flex-1 min-h-0 flex items-center justify-center">
                <MobilePortalDemo portalId={activePortal.id} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
