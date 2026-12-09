import React, { useState, useEffect } from "react";
import {
  Send,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { BACKEND_URL } from "./apiConfig";

const DIGITAL_SERVICES = [
  {
    id: "scheduling",
    label: "Doctor Scheduling",
    role: "patient",
    summary:
      "Book real-time specialist consultations across partner hospitals and private clinics with instant slot confirmation.",
    highlights: [
      "Instant time-slot reservation",
      "In-clinic & hospital OPD visits",
      "Automated confirmation & reminders",
    ],
  },
  {
    id: "pharmacy",
    label: "Prescription Delivery",
    role: "medical",
    summary:
      "Order prescribed medications from verified local dispensaries with live order status and doorstep delivery.",
    highlights: [
      "Verified partner medical stores",
      "Itemized checkout & GST billing",
      "Express dispatch tracking",
    ],
  },
  {
    id: "ehr",
    label: "EHR Medical Vault",
    role: "patient",
    summary:
      "Centralized encrypted vault for longitudinal medical records, vitals, allergies, and specialist consultation notes.",
    highlights: [
      "AES-256 encrypted health records",
      "ABDM-aligned data isolation",
      "Instant doctor visit history",
    ],
  },
  {
    id: "rxterms",
    label: "NIH RxTerms AI",
    role: "doctor",
    summary:
      "Clinical prescribing assistant backed by National Library of Medicine terminology and OpenFDA safety checks.",
    highlights: [
      "Standardized drug autocomplete",
      "Dosage & strength lookup",
      "Allergy & interaction awareness",
    ],
  },
  {
    id: "telemetry",
    label: "Live Bed Telemetry",
    role: "hospital",
    summary:
      "Real-time hospital capacity dashboard tracking ICU, ventilator, emergency, and general ward occupancy.",
    highlights: [
      "Live bed availability feeds",
      "Department-level capacity tracking",
      "Emergency routing readiness",
    ],
  },
  {
    id: "reports",
    label: "Diagnostic PDF Reports",
    role: "patient",
    summary:
      "Generate and download structured PDF diagnostic certificates, lab summaries, and official payment receipts.",
    highlights: [
      "One-click PDF downloads",
      "Verified transaction references",
      "Permanent patient archive",
    ],
  },
  {
    id: "queue",
    label: "Clinic OPD Queue Engine",
    role: "clinic",
    summary:
      "Unified online and walk-in QR queue management with live token numbering and wait-time estimates.",
    highlights: [
      "Real-time Socket.IO queue updates",
      "QR walk-in & online check-in",
      "Dynamic estimated wait times",
    ],
  },
];

const LEGAL_MODALS = {
  privacy: {
    title: "MediVerse AI Privacy Notice",
    subtitle: "Healthcare Data Protection & ABDM Compliance",
    paragraphs: [
      "MediVerse AI encrypts personal health records, prescriptions, and clinical communications in transit using TLS and stores sensitive account credentials using strong salted hashing.",
      "Patient medical histories, allergy records, and consultation logs are strictly scoped to authorized care providers and are never sold or shared with third-party advertisers.",
      "You may review, export, or request deletion of your portal account data at any time by contacting our care coordination team at priyanshu.shah@somaiya.edu.",
    ],
  },
  terms: {
    title: "MediVerse AI Terms of Service",
    subtitle: "Platform Usage, Clinical Disclaimer & Billing Terms",
    paragraphs: [
      "MediVerse AI provides digital coordination tools for appointment scheduling, OPD queue management, hospital telemetry, and licensed pharmacy order routing.",
      "Clinical diagnoses, prescriptions, and emergency medical interventions remain the sole responsibility of licensed physicians, clinics, and hospitals operating on the platform.",
      "By using MediVerse portals or checkout services, you agree to provide accurate contact and clinical details and abide by applicable healthcare regulations.",
    ],
  },
};

function getPortalHref(role) {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (raw) {
      const sess = JSON.parse(raw);
      if (sess && sess.role === role) {
        return role === "master_admin" ? "/admin.html" : `/${role}`;
      }
    }
  } catch (e) {}
  return `/auth?role=${role}`;
}

export default function MediVerseFooter() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: null,
  });
  const [activeInfoModal, setActiveInfoModal] = useState(null);

  useEffect(() => {
    if (!activeInfoModal) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setActiveInfoModal(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeInfoModal]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (status.error) setStatus((s) => ({ ...s, error: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: null });

    let sent = false;
    let serverErrorMsg = "";

    // 1. Primary: Submit directly to MediVerse backend /api/contact
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
      const serverRes = await fetch(`${BACKEND_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const resBody = await serverRes.json().catch(() => ({}));
      if (serverRes.ok && resBody.delivered !== false) {
        sent = true;
      } else {
        serverErrorMsg = resBody.error || resBody.message || "";
      }
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn("Server contact route notice:", err);
    }

    // 2. Fallback: EmailJS REST API if backend is unavailable
    if (!sent) {
      try {
        const emailJsRes = await fetch(
          "https://api.emailjs.com/api/v1.0/email/send",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              service_id: "service_5cxvztb",
              template_id: "template_ontlsyf",
              user_id: "uumRbHcjQ09jImB7q",
              template_params: {
                from_name: formData.name,
                name: formData.name,
                from_email: formData.email,
                email: formData.email,
                subject: formData.subject,
                message: formData.message,
                to_email: "priyanshu.shah@somaiya.edu",
                reply_to: formData.email,
              },
            }),
          }
        );
        if (emailJsRes.ok) {
          sent = true;
        }
      } catch (err) {
        console.warn("EmailJS fallback notice:", err);
      }
    }

    if (sent) {
      setStatus({ loading: false, success: true, error: null });
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setStatus((s) => ({ ...s, success: false })), 6000);
    } else {
      setStatus({
        loading: false,
        success: false,
        error:
          serverErrorMsg ||
          "Unable to reach our support server right now. Please email priyanshu.shah@somaiya.edu or call +91 9920950401.",
      });
    }
  };

  return (
    <footer className="bg-[#121716] pt-20 pb-10 border-t border-[#262B29] text-[#C7C4BC] relative overflow-hidden">
      {/* Subtle Mineral Warm Glows */}
      <div
        className="absolute top-0 right-0 w-[560px] h-[560px] rounded-full blur-[150px] -translate-y-1/2 translate-x-1/3 pointer-events-none opacity-25"
        style={{
          background:
            "radial-gradient(circle, rgba(154, 107, 66, 0.35) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-[440px] h-[440px] rounded-full blur-[140px] pointer-events-none opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(47, 93, 80, 0.45) 0%, transparent 72%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 relative z-10">
        {/* Brand Column */}
        <div className="space-y-6 lg:col-span-4 lg:pr-6">
          <a href="/" className="inline-flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-full border border-[#C89B6E]/40 bg-[#1A201E] flex items-center justify-center text-[#FCFBF8] transition-colors group-hover:border-[#C89B6E]">
              <span className="mv-serif text-sm font-semibold tracking-tight">MV</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1.5">
                <span className="mv-serif text-2xl font-semibold text-[#FCFBF8] tracking-tight">
                  MediVerse
                </span>
                <span className="mv-serif italic text-xl font-medium text-[#C89B6E]">
                  Ai
                </span>
              </div>
              <span className="mv-mono text-[10px] tracking-[0.18em] text-[#8A8D86] uppercase">
                Unified Healthcare Platform
              </span>
            </div>
          </a>

          <p className="text-xs text-[#9C9A93] leading-relaxed max-w-xs">
            Architectural healthcare coordination uniting patients, clinicians, hospital telemetry, and licensed pharmacies.
          </p>

          <div className="pt-1 space-y-3">
            <a
              href="tel:+919920950401"
              className="flex items-center gap-3 text-xs text-[#C7C4BC] hover:text-[#C89B6E] transition-colors"
            >
              <Phone size={14} strokeWidth={1.5} className="text-[#C89B6E] shrink-0" />
              <span className="mv-mono font-medium">+91 9920950401 (24/7 Helpline)</span>
            </a>
            <a
              href="mailto:priyanshu.shah@somaiya.edu"
              className="flex items-center gap-3 text-xs text-[#C7C4BC] hover:text-[#C89B6E] transition-colors"
            >
              <Mail size={14} strokeWidth={1.5} className="text-[#C89B6E] shrink-0" />
              <span>priyanshu.shah@somaiya.edu</span>
            </a>
            <div className="flex items-center gap-3 text-xs text-[#9C9A93]">
              <MapPin size={14} strokeWidth={1.5} className="text-[#5D9685] shrink-0" />
              <span>K.J Somaiya Institute Of Technology</span>
            </div>
          </div>
        </div>

        {/* Quick Portals Navigation */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="mv-mono text-[#FCFBF8] font-medium text-[11px] tracking-[0.18em] uppercase">
            Platform Portals
          </h4>
          <ul className="space-y-2.5">
            {[
              { label: "Patient Portal", role: "patient" },
              { label: "Doctor Portal", role: "doctor" },
              { label: "Hospital Admin", role: "hospital" },
              { label: "Clinic Practice Hub", role: "clinic" },
              { label: "Pharmacy & Medical", role: "medical" },
            ].map((portal) => (
              <li key={portal.role}>
                <a
                  href={getPortalHref(portal.role)}
                  className="text-[#9C9A93] hover:text-[#C89B6E] text-xs font-medium flex items-center gap-1.5 transition-colors group"
                >
                  <ChevronRight
                    size={13}
                    strokeWidth={1.5}
                    className="text-[#575B56] group-hover:text-[#C89B6E] shrink-0 transition-colors"
                  />
                  <span>{portal.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Clinical Services */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="mv-mono text-[#FCFBF8] font-medium text-[11px] tracking-[0.18em] uppercase">
            Digital Services
          </h4>
          <ul className="space-y-2.5">
            {DIGITAL_SERVICES.map((service) => (
              <li key={service.id}>
                <button
                  type="button"
                  onClick={() =>
                    setActiveInfoModal({ kind: "service", data: service })
                  }
                  className="text-[#9C9A93] hover:text-[#C89B6E] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-left group"
                >
                  <ChevronRight
                    size={13}
                    strokeWidth={1.5}
                    className="text-[#575B56] group-hover:text-[#C89B6E] shrink-0 transition-colors"
                  />
                  <span>{service.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Query & Support Card */}
        <div className="lg:col-span-4 bg-[#1A201E] p-6 rounded-2xl border border-[#2B322F]">
          <div className="mb-4">
            <h4 className="mv-mono text-[#FCFBF8] font-medium text-[11px] tracking-[0.18em] uppercase flex items-center gap-2">
              <Mail size={14} strokeWidth={1.5} className="text-[#C89B6E]" />
              Need Support
            </h4>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                name="name"
                required
                placeholder="Your Name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-[#121716] border border-[#2B322F] rounded-xl px-3 py-2 text-xs text-[#FCFBF8] placeholder:text-[#6D716B] focus:outline-none focus:border-[#C89B6E] focus:ring-1 focus:ring-[#C89B6E]/40 transition-all"
              />
              <input
                type="email"
                name="email"
                required
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-[#121716] border border-[#2B322F] rounded-xl px-3 py-2 text-xs text-[#FCFBF8] placeholder:text-[#6D716B] focus:outline-none focus:border-[#C89B6E] focus:ring-1 focus:ring-[#C89B6E]/40 transition-all"
              />
            </div>
            <input
              type="text"
              name="subject"
              required
              placeholder="Subject (e.g. Appointment assistance)"
              value={formData.subject}
              onChange={handleChange}
              className="w-full bg-[#121716] border border-[#2B322F] rounded-xl px-3 py-2 text-xs text-[#FCFBF8] placeholder:text-[#6D716B] focus:outline-none focus:border-[#C89B6E] focus:ring-1 focus:ring-[#C89B6E]/40 transition-all"
            />
            <textarea
              name="message"
              required
              placeholder="How can we assist you today?"
              rows="2"
              value={formData.message}
              onChange={handleChange}
              className="w-full bg-[#121716] border border-[#2B322F] rounded-xl px-3 py-2 text-xs text-[#FCFBF8] placeholder:text-[#6D716B] focus:outline-none focus:border-[#C89B6E] focus:ring-1 focus:ring-[#C89B6E]/40 transition-all resize-none"
            />

            {status.error && (
              <div className="text-[#E29A83] text-xs font-medium bg-[#2C1A15] p-2.5 rounded-xl border border-[#A95335]/50 flex items-start gap-1.5">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{status.error}</span>
              </div>
            )}
            {status.success && (
              <div className="text-[#8BC3B1] text-xs font-medium bg-[#172823] p-2.5 rounded-xl border border-[#2F5D50]/60 flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Message dispatched! Our care coordinator will respond shortly.
              </div>
            )}

            <button
              type="submit"
              disabled={status.loading}
              className={`w-full py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
                status.loading
                  ? "bg-[#9A6B42]/50 text-[#FCFBF8] cursor-not-allowed"
                  : "bg-[#C89B6E] hover:bg-[#9A6B42] text-[#121716] hover:text-[#FCFBF8]"
              }`}
            >
              {status.loading ? (
                "Transmitting..."
              ) : (
                <>
                  Send Request <Send size={13} strokeWidth={1.5} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Legal & Compliance Line */}
      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-[#262B29] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8A8D86]">
        <p>© 2026 MediVerse AI Inc. Unified Healthcare Platform.</p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() =>
              setActiveInfoModal({ kind: "legal", data: LEGAL_MODALS.privacy })
            }
            className="text-[#9C9A93] hover:text-[#C89B6E] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Privacy Notice
          </button>
          <span aria-hidden="true" className="text-[#575B56]">
            /
          </span>
          <button
            type="button"
            onClick={() =>
              setActiveInfoModal({ kind: "legal", data: LEGAL_MODALS.terms })
            }
            className="text-[#9C9A93] hover:text-[#C89B6E] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Terms of Service
          </button>
        </div>
      </div>

      {/* Informational Modal for Digital Services, Privacy Notice & Terms of Service */}
      {activeInfoModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-info-modal-title"
          className="fixed inset-0 z-50 bg-[#121716]/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveInfoModal(null)}
        >
          <div
            className="bg-[#1A201E] border border-[#2B322F] rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 text-left text-[#C7C4BC]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#2B322F]">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#262B29] border border-[#C89B6E]/30 text-[#C89B6E] flex items-center justify-center">
                  <ShieldCheck size={17} strokeWidth={1.5} />
                </div>
                <div>
                  <h3
                    id="footer-info-modal-title"
                    className="mv-serif text-xl font-semibold text-[#FCFBF8]"
                  >
                    {activeInfoModal.kind === "service"
                      ? activeInfoModal.data.label
                      : activeInfoModal.data.title}
                  </h3>
                  <p className="mv-mono text-[10px] uppercase tracking-[0.14em] text-[#8A8D86]">
                    {activeInfoModal.kind === "service"
                      ? "MediVerse Digital Healthcare Module"
                      : activeInfoModal.data.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveInfoModal(null)}
                aria-label="Close modal"
                className="p-2 rounded-full text-[#8A8D86] hover:text-[#FCFBF8] hover:bg-[#262B29] transition-colors cursor-pointer"
              >
                <X size={17} strokeWidth={1.5} />
              </button>
            </div>

            {activeInfoModal.kind === "service" ? (
              <div className="space-y-3 text-xs text-[#C7C4BC] leading-relaxed">
                <p>{activeInfoModal.data.summary}</p>
                <ul className="space-y-2 pt-1">
                  {activeInfoModal.data.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-[#FCFBF8]"
                    >
                      <CheckCircle2
                        size={14}
                        strokeWidth={1.5}
                        className="text-[#5D9685] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-[#C7C4BC] leading-relaxed">
                {activeInfoModal.data.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#2B322F] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setActiveInfoModal(null)}
                className="px-4 py-2 rounded-full border border-[#2B322F] text-[#C7C4BC] hover:bg-[#262B29] text-xs font-medium transition-colors cursor-pointer"
              >
                Close
              </button>
              {activeInfoModal.kind === "service" && (
                <a
                  href={getPortalHref(activeInfoModal.data.role)}
                  className="px-5 py-2 rounded-full bg-[#C89B6E] hover:bg-[#9A6B42] text-[#121716] hover:text-[#FCFBF8] text-xs font-semibold inline-flex items-center gap-1.5 transition-all"
                >
                  Open Module <ArrowRight size={13} strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
