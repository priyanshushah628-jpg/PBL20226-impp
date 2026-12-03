import React, { useState, useEffect } from "react";
import MediVerseFooter from "./mediverse-footer.jsx";
import {
  Activity,
  Users,
  Building2,
  Stethoscope,
  Pill,
  ArrowRight,
  Menu,
  X,
  LogOut,
  FileText,
  Truck,
  ChevronDown,
  Sparkles,
  Clock,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";

export default function MediVerseLandingPage() {
  const [session, setSession] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mediverse_session");
      if (saved) {
        let s = JSON.parse(saved);
        const emailLower = (s?.email || "").toLowerCase().trim();
        const primaryMap = {
          "priyanshu.shah@somaiya.edu": { role: "patient", name: "Priyanshu Shah" },
          "priyanshushah628@gmail.com": { role: "medical", name: "Somaiya Medical Center", medicalName: "Somaiya Medical Center" },
          "chittorgarhjts@gmail.com": { role: "hospital", name: "Surana Hospital", hospitalName: "Surana Hospital", hospitalId: "HOSP-3" },
          "purvishah855@gmail.com": { role: "clinic", name: "Bhavya Clinic", clinicName: "Bhavya Clinic", clinicId: "CLINIC-15" },
          "doctor.rohan@hospital.com": { role: "doctor", name: "Dr. Rohan Mehta", doctorId: "DR-MV-1042", hospitalName: "Surana Hospital", hospitalId: "HOSP-3" },
          "master@mediverse.ai": { role: "master_admin", name: "Platform Owner (Master Admin)" },
        };
        if (s && primaryMap[emailLower]) {
          const primary = primaryMap[emailLower];
          if (s.role !== primary.role || (primary.hospitalName && s.hospitalName !== primary.hospitalName)) {
            s = { ...s, ...primary };
            localStorage.setItem("mediverse_session", JSON.stringify(s));
          }
        }
        setSession(s);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("mediverse_session");
    setSession(null);
  };

  const getDashboardUrl = (role) => {
    if (role === "medical") return "/medical";
    if (role === "hospital") return "/hospital";
    if (role === "clinic") return "/clinic";
    if (role === "doctor") return "/doctor";
    if (role === "master_admin") return "/admin.html";
    return "/patient";
  };

  const getPortalLink = (portalId) => {
    if (session) {
      if (session.role === portalId) {
        return portalId === "master_admin" ? "/admin.html" : `/${portalId}`;
      }
      if ((session.email || "").toLowerCase().trim() === "chittorgarhjts@gmail.com" && portalId === "hospital") {
        return "/hospital";
      }
      return `/auth?role=${portalId}`;
    }
    return `/auth?role=${portalId}`;
  };

  const portals = [
    {
      id: "patient",
      code: "01",
      roleLabel: "Patient Care",
      title: "Patient Care Portal",
      description: "Encrypted health records, specialist bookings, lab PDFs, and express pharmacy fulfillment.",
      icon: Stethoscope,
      link: getPortalLink("patient"),
      cta: "Launch Patient Portal",
    },
    {
      id: "doctor",
      code: "02",
      roleLabel: "Clinical Practice",
      title: "Doctor Clinical Workspace",
      description: "Live outpatient schedules, NIH RxTerms prescribing intelligence, and direct patient messaging.",
      icon: Activity,
      link: getPortalLink("doctor"),
      cta: "Open Doctor Portal",
    },
    {
      id: "hospital",
      code: "03",
      roleLabel: "Acute Network",
      title: "Hospital Command Center",
      description: "Real-time ICU, ventilator, and ward bed telemetry synced across city emergency desks.",
      icon: Building2,
      link: getPortalLink("hospital"),
      cta: "Access Hospital Command",
    },
    {
      id: "clinic",
      code: "04",
      roleLabel: "Outpatient Operations",
      title: "Clinic & Practice Hub",
      description: "Unified walk-in QR and digital OPD token queues with automated physician roster sync.",
      icon: Users,
      link: getPortalLink("clinic"),
      cta: "Manage Clinic Portal",
    },
    {
      id: "medical",
      code: "05",
      roleLabel: "Dispensary & Rx",
      title: "Medical Center & Pharmacy",
      description: "Automated prescription routing, GST billing ledgers, and verified doorstep dispatch.",
      icon: Pill,
      link: getPortalLink("medical"),
      cta: "Open Pharmacy Portal",
    },
  ];

  const capabilities = [
    {
      index: "01",
      tag: "Clinical Intelligence",
      title: "NIH RxTerms & OpenFDA AI",
      desc: "Real-time autocomplete queries against the US National Library of Medicine clinical API with instant dosage recommendations, indications, and allergy warnings.",
      icon: Sparkles,
      tone: "text-[#9A6B42]",
    },
    {
      index: "02",
      tag: "Fulfillment Engine",
      title: "Quick-Cart Pharmacy Ordering",
      desc: "Precision medicine checkout: add prescribed items with dynamic multipliers, view itemized GST totals, choose card or UPI settlement, and dispatch to your door.",
      icon: Truck,
      tone: "text-[#2F5D50]",
    },
    {
      index: "03",
      tag: "Capacity Grid",
      title: "Live Hospital Bed Telemetry",
      desc: "Instant visibility into ICU, ventilator, and general ward occupancy across city hospitals so patients and EMT squads never encounter an unverified emergency bay.",
      icon: Building2,
      tone: "text-[#9A6B42]",
    },
    {
      index: "04",
      tag: "Direct Coordination",
      title: "Live Doctor Chat & Late Alerts",
      desc: "Communicate directly with your scheduled specialist via a calm interactive consultation drawer, and send one-tap arrival delay notices when running late.",
      icon: MessageSquare,
      tone: "text-[#2F5D50]",
    },
    {
      index: "05",
      tag: "Archival Vault",
      title: "PDF Receipts & Lab Records",
      desc: "Download structured lab reports, diagnostic test certificates, and itemized transaction receipts as compiled PDF documents at a single tap.",
      icon: FileText,
      tone: "text-[#9A6B42]",
    },
    {
      index: "06",
      tag: "Flow Control",
      title: "Clinic & Live OPD Queue",
      desc: "Streamlined physician appointment schedules, real-time patient queue token distribution, and accurate estimated consultation wait times.",
      icon: Clock,
      tone: "text-[#2F5D50]",
    },
  ];

  const faqs = [
    {
      q: "How does prescription medicine ordering and delivery work?",
      a: "Once you register as a patient, you can search for medicines using the NIH RxTerms database. Our system automatically routes your cart to the closest verified partner pharmacy (such as Apollo Pharmacy or Wellness Forever), who packages and dispatches the medications with real-time ETA tracking.",
    },
    {
      q: "Is my medical data encrypted and ABDM compliant?",
      a: "Yes. All personal health records, lab reports, doctor notes, and prescriptions are protected with bank-grade AES-256 encryption. We strictly comply with national ABDM guidelines and international healthcare privacy standards.",
    },
    {
      q: "Can pharmacies and clinics join the MediVerse ecosystem?",
      a: "Absolutely. Healthcare providers can sign up directly via the Auth Portal by choosing 'Medical Center', 'Hospital', or 'Clinic'. Once registered, an enterprise workspace with inventory management, billing ledgers, and doctor rosters is instantly provisioned.",
    },
    {
      q: "How does the real-time Bed & ICU availability tracker work?",
      a: "Participating hospitals update their active ward, ICU, and ventilator metrics through their Hospital Command Portal. Patients and emergency responders can view live bed vacancies in real-time before booking or during emergency transit.",
    },
    {
      q: "Can I consult doctors through both in-person visits and online chat?",
      a: "Yes. Patients can filter specialists by consultation mode, schedule in-clinic visits, view map routes, and initiate direct live messaging with their consulting doctor through our interactive chat drawer.",
    },
  ];

  return (
    <div className="min-h-screen mv-bg-canvas text-[#181C1A] font-sans selection:bg-[#2F5D50] selection:text-[#FCFBF8] antialiased relative">
      {/* Floating Frosted Limestone Navbar */}
      <nav className="sticky top-0 z-50 bg-[#F6F3EC]/85 backdrop-blur-md border-b border-[#DFD9CE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Minimalist Architectural Brand Crest */}
          <a href="/" className="flex items-center gap-3 group">
            <div className="h-9 w-9 rounded-full border border-[#181C1A]/20 bg-[#FCFBF8] flex items-center justify-center text-[#181C1A] transition-colors duration-300 group-hover:border-[#9A6B42]">
              <span className="mv-serif text-sm font-semibold tracking-tight">MV</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="mv-serif text-2xl font-semibold tracking-tight text-[#181C1A]">
                MediVerse
              </span>
              <span className="mv-serif italic text-xl font-medium text-[#9A6B42]">
                Ai
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-9 text-[13px] font-medium tracking-wide text-[#575B56]">
            <a href="#services" className="hover:text-[#181C1A] transition-colors">
              Portals & Modules
            </a>
            <a href="#features" className="hover:text-[#181C1A] transition-colors">
              Capabilities
            </a>
            <a href="#faqs" className="hover:text-[#181C1A] transition-colors">
              FAQ
            </a>
          </div>

          {/* User Session / Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <div className="flex items-center gap-2">
                <a
                  href={getDashboardUrl(session.role)}
                  className="px-4 py-2 rounded-full bg-[#FCFBF8] hover:bg-[#EDE8DF] border border-[#DFD9CE] text-[#181C1A] font-medium text-xs flex items-center gap-2.5 transition-all"
                >
                  <span className="h-2 w-2 rounded-full bg-[#2F5D50]" />
                  <span className="max-w-[140px] truncate font-semibold">{session.name || "My Portal"}</span>
                  <span className="mv-mono text-[10px] bg-[#E3ECE8] text-[#2F5D50] px-2 py-0.5 rounded-full uppercase tracking-wider font-medium">
                    {session.role}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#9A6B42]" strokeWidth={1.5} />
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 text-[#8A8D86] hover:text-[#A95335] hover:bg-[#EDE8DF] rounded-full transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <>
                <a
                  href="/auth?mode=signup"
                  className="px-4 py-2 rounded-full border border-[#DFD9CE] bg-[#FCFBF8]/80 hover:border-[#181C1A]/40 text-[#181C1A] font-medium text-xs tracking-wide transition-colors"
                >
                  Sign Up
                </a>
                <a
                  href="/auth?mode=login"
                  className="px-5 py-2.5 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] font-medium text-xs tracking-wide transition-all flex items-center gap-2 group cursor-pointer"
                >
                  Login
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" strokeWidth={1.5} />
                </a>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:bg-[#EDE8DF] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FCFBF8] border-b border-[#DFD9CE] px-6 py-6 space-y-4 animate-fade-up">
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-medium text-sm text-[#181C1A] py-1.5"
            >
              Portals & Modules
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-medium text-sm text-[#181C1A] py-1.5"
            >
              Capabilities
            </a>
            <a
              href="#faqs"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-medium text-sm text-[#181C1A] py-1.5"
            >
              FAQ
            </a>
            <div className="pt-4 border-t border-[#DFD9CE] flex flex-col gap-2.5">
              {session ? (
                <>
                  <a
                    href={getDashboardUrl(session.role)}
                    className="w-full py-3 rounded-full bg-[#E3ECE8] border border-[#2F5D50]/25 text-center font-semibold text-[#181C1A] text-xs flex items-center justify-center gap-2"
                  >
                    <span>Open {session.role.toUpperCase()} Dashboard</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#2F5D50]" strokeWidth={1.5} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 rounded-full text-center font-medium text-[#A95335] hover:bg-[#EDE8DF] border border-[#DFD9CE] text-xs cursor-pointer"
                  >
                    Sign Out ({session.name || session.email})
                  </button>
                </>
              ) : (
                <>
                  <a
                    href="/auth?mode=signup"
                    className="w-full py-2.5 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] text-center font-medium text-[#181C1A] hover:bg-[#EDE8DF] text-xs transition-colors"
                  >
                    Sign Up / Create Account
                  </a>
                  <a
                    href="/auth?mode=login"
                    className="w-full py-3 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-center font-medium text-[#FCFBF8] text-xs transition-colors"
                  >
                    Login
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section (#121716 Solid Flat Obsidian Stage + Clinical Consultation Photography) */}
      <section className="relative w-full overflow-hidden bg-[#121716] text-[#FCFBF8] border-b border-[#262B29]">
        {/* Right-aligned static clinical photograph seamlessly feathered into #121716 */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[62%] pointer-events-none select-none overflow-hidden">
          <img
            src="/hero-care.jpg"
            alt="Physician consulting with mother and child using clinical tablet"
            className="w-full h-full object-cover object-center opacity-95"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, #121716 0%, rgba(18,23,22,0.88) 18%, rgba(18,23,22,0.22) 45%, rgba(18,23,22,0.08) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(18,23,22,0.35) 0%, rgba(18,23,22,0) 18%, rgba(18,23,22,0) 78%, rgba(18,23,22,0.82) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 lg:pt-24 lg:pb-16">
          <div className="max-w-[540px] space-y-6">
            <div className="inline-flex items-center gap-2.5 border border-[#C89B6E]/35 bg-[#1A201E] px-3.5 py-1.5 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
              <span className="mv-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C89B6E]">
                ABDM INTEGRATED CLINIC &amp; HOSPITAL NETWORK
              </span>
            </div>

            <h1 className="mv-serif text-4xl sm:text-5xl lg:text-[56px] font-normal tracking-tight leading-[1.05] text-[#FCFBF8]">
              Clinical Precision,
              <br />
              <em className="italic font-normal text-[#C89B6E]">Effortlessly Unified</em>
            </h1>

            <p className="text-sm sm:text-base text-[#C7C4BC] leading-relaxed font-normal max-w-lg">
              Orchestrate patient records, specialist consultations, live hospital bed telemetry, and licensed pharmacy dispatches within one calm, encrypted healthcare architecture.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={session ? getDashboardUrl(session.role) : "/auth?mode=login"}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F6F3EC] hover:bg-[#C89B6E] text-[#181C1A] font-semibold text-xs sm:text-sm tracking-wide transition-all duration-200 group cursor-pointer"
              >
                <span>Enter Ecosystem</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" strokeWidth={1.5} />
              </a>

              <a
                href="#services"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#DFD9CE]/30 hover:border-[#C89B6E] text-[#FCFBF8] hover:text-[#C89B6E] font-medium text-xs sm:text-sm tracking-wide transition-colors"
              >
                Explore Portals
              </a>
            </div>
          </div>

          {/* Mobile/Tablet Hero Photograph Card */}
          <div className="lg:hidden mt-8 rounded-2xl overflow-hidden border border-white/10 bg-[#121716]">
            <img
              src="/hero-care.jpg"
              alt="Physician consulting with mother and child using clinical tablet"
              className="w-full h-64 sm:h-80 object-cover object-center"
            />
          </div>

          {/* Bottom 1px Vertical Hairline Metrics Strip */}
          <div className="mt-16 lg:mt-20 pt-8 border-t border-white/12 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-white/12">
            <div className="md:pr-8 space-y-1">
              <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#C89B6E]">
                01 / Standard
              </p>
              <p className="text-sm font-medium text-[#FCFBF8]">
                ABDM Verified Architecture
              </p>
              <p className="text-xs text-[#9C9A93]">
                AES-256 longitudinal health records and consent-scoped clinical exchange.
              </p>
            </div>
            <div className="md:px-8 space-y-1">
              <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#C89B6E]">
                02 / Telemetry
              </p>
              <p className="text-sm font-medium text-[#FCFBF8]">
                Real-Time Bed & Chat Sync
              </p>
              <p className="text-xs text-[#9C9A93]">
                Instant ICU occupancy visibility, live OPD queues, and direct specialist chat.
              </p>
            </div>
            <div className="md:pl-8 space-y-1">
              <p className="mv-mono text-[10px] uppercase tracking-[0.18em] text-[#C89B6E]">
                03 / Governance
              </p>
              <p className="text-sm font-medium text-[#FCFBF8]">
                Zero-Trust Record Isolation
              </p>
              <p className="text-xs text-[#9C9A93]">
                Strict role separation across patients, physicians, clinics, and pharmacies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Specialized Portals Showcase (#F6F3EC Limestone Canvas) */}
      <section id="services" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-[#DFD9CE]">
            <div className="max-w-2xl space-y-3">
              <p className="mv-mono text-[11px] uppercase tracking-[0.2em] text-[#9A6B42]">
                Role-Dedicated Workspaces
              </p>
              <h2 className="mv-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#181C1A] tracking-tight leading-[1.1]">
                The Ecosystem, <em className="italic text-[#2F5D50]">Tailored to Every Role</em>
              </h2>
            </div>
            <p className="text-sm text-[#575B56] max-w-sm leading-relaxed">
              Five specialized clinical and operational portals built on a shared real-time clinical backbone.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portals.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className="bg-[#FCFBF8] rounded-2xl p-7 border border-[#DFD9CE] hover:border-[#9A6B42]/55 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="h-11 w-11 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#181C1A] flex items-center justify-center transition-colors group-hover:bg-[#E3ECE8] group-hover:text-[#2F5D50]">
                      <Icon className="h-5 w-5" strokeWidth={1.25} />
                    </div>

                    <h3 className="mv-serif text-2xl font-semibold text-[#181C1A] group-hover:text-[#2F5D50] transition-colors leading-snug">
                      {p.title}
                    </h3>
                  </div>

                  <div className="pt-6">
                    <a
                      href={p.link}
                      className="w-full py-3 px-5 rounded-full text-center font-medium text-xs tracking-wide transition-all flex items-center justify-center gap-2 bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] cursor-pointer"
                    >
                      <span>{p.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture & Capabilities Section (2x3 Hairline Editorial Grid) */}
      <section id="features" className="py-24 border-t border-[#DFD9CE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-14">
            <span className="mv-mono text-[11px] text-[#9A6B42] uppercase tracking-[0.2em] block">
              Infrastructure & Clinical Craft
            </span>
            <h2 className="mv-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#181C1A] tracking-tight leading-[1.1]">
              Engineered for Medical Reliability & Speed
            </h2>
            <p className="text-[#575B56] text-sm sm:text-base leading-relaxed">
              Built on verified medical terminology APIs, synchronized telemetry, and calm clinical automation.
            </p>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.index}
                  className={`p-8 sm:p-9 space-y-4 border-[#DFD9CE] ${
                    idx < 5 ? "border-b lg:border-b-0" : ""
                  } ${idx < 3 ? "lg:border-b" : ""} ${
                    idx % 3 !== 2 ? "lg:border-r" : ""
                  } ${idx % 2 === 0 ? "md:border-r lg:border-r-0" : ""} ${
                    idx < 4 ? "md:border-b" : "md:border-b-0"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="mv-mono text-[11px] text-[#8A8D86] tracking-[0.16em] uppercase">
                      {cap.index} &middot; {cap.tag}
                    </span>
                    <Icon className={`h-4 w-4 ${cap.tone}`} strokeWidth={1.35} />
                  </div>
                  <h3 className="mv-serif text-2xl font-semibold text-[#181C1A] leading-snug">
                    {cap.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#575B56] leading-relaxed">
                    {cap.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faqs" className="py-24 border-t border-[#DFD9CE]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <span className="mv-mono text-[11px] text-[#9A6B42] uppercase tracking-[0.2em] block">
              Answers to Common Queries
            </span>
            <h2 className="mv-serif text-3xl sm:text-4xl font-normal text-[#181C1A] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#575B56]">
              Need more assistance? Reach our 24/7 care coordination desk anytime.
            </p>
          </div>

          <div className="divide-y divide-[#DFD9CE] border border-[#DFD9CE] rounded-2xl bg-[#FCFBF8] overflow-hidden">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="transition-colors">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-[#EDE8DF]/45 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-medium text-[#181C1A] pr-6">
                      {faq.q}
                    </span>
                    <ChevronDown
                      strokeWidth={1.5}
                      className={`h-4 w-4 text-[#8A8D86] transition-transform duration-200 shrink-0 ${
                        isOpen ? "rotate-180 text-[#9A6B42]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-sm text-[#575B56] leading-relaxed animate-fade-up">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deep Obsidian Editorial Footer */}
      <MediVerseFooter />
    </div>
  );
}
