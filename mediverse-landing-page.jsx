import React, { useState, useEffect } from "react";
import MediVerseFooter from "./mediverse-footer.jsx";
import {
  Heart,
  ShieldCheck,
  Activity,
  Users,
  Building2,
  Stethoscope,
  Pill,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Smartphone,
  ChevronRight,
  Menu,
  X,
  LogOut,
  UserCheck,
  Star,
  FileText,
  Search,
  MapPin,
  TrendingUp,
  Award,
  Globe,
  PhoneCall,
  Calendar,
  Truck,
  Shield,
  HelpCircle,
  ChevronDown,
  Sparkles,
  Ambulance,
  Droplet,
  Zap,
  Check,
  ExternalLink,
  MessageSquare,
  BadgeCheck
} from "lucide-react";

export default function MediVerseLandingPage() {
  const [session, setSession] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFaq, setActiveFaq] = useState(0);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mediverse_session");
      if (saved) {
        setSession(JSON.parse(saved));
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
    if (role === "medical") return "/medical.html";
    if (role === "hospital") return "/hospital.html";
    if (role === "clinic") return "/clinic.html";
    if (role === "doctor") return "/doctor.html";
    if (role === "emergency") return "/emergency.html";
    if (role === "bloodbank") return "/bloodbank.html";
    return "/patient.html";
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (session) {
      window.location.href = getDashboardUrl(session.role);
    } else {
      window.location.href = "/auth.html";
    }
  };

  const getPortalLink = (portalId) => {
    if (portalId === "emergency") return "/emergency.html";
    if (portalId === "bloodbank") return "/bloodbank.html";
    if (session) {
      return `/${portalId}.html`;
    }
    return `/auth.html?role=${portalId}`;
  };

  const portals = [
    {
      id: "patient",
      title: "Patient Care Portal",
      tagline: "Your Complete Health Command Center",
      description: "Book doctor visits, get medicine delivered to your doorstep, manage digitized EHR records, and chat directly with care specialists.",
      icon: Stethoscope,
      accent: "from-blue-600 to-cyan-600",
      accentBg: "bg-blue-50 text-blue-600 border-blue-200",
      badgeColor: "bg-blue-100 text-blue-800",
      link: getPortalLink("patient"),
      features: [
        "Doctor scheduling across hospitals & clinics",
        "Online pharmacy cart with NIH RxTerms",
        "Encrypted EHR & downloadable PDF reports",
        "Real-time live doctor chat & late alerts"
      ],
      cta: "Launch Patient Portal"
    },
    {
      id: "medical",
      title: "Medical Center & Pharmacy",
      tagline: "Smart Inventory & Prescription Dispatch",
      description: "Automated stock tracking, digital prescription order fulfillment, dynamic financial ledgers, and delivery partner dispatch.",
      icon: Pill,
      accent: "from-emerald-600 to-teal-600",
      accentBg: "bg-emerald-50 text-emerald-600 border-emerald-200",
      badgeColor: "bg-emerald-100 text-emerald-800",
      link: getPortalLink("medical"),
      features: [
        "Real-time inventory levels & low stock alerts",
        "Digital prescription dispatch & billing",
        "Customer records & sales analytics",
        "Automated financial reconciliation"
      ],
      cta: "Open Pharmacy Portal"
    },
    {
      id: "hospital",
      title: "Hospital Command Center",
      tagline: "Enterprise Clinical & Resource Ops",
      description: "Real-time ICU, ventilator, and ward bed allocations, emergency SOS dispatching, and multi-department staff scheduling.",
      icon: Building2,
      accent: "from-indigo-600 to-purple-600",
      accentBg: "bg-indigo-50 text-indigo-600 border-indigo-200",
      badgeColor: "bg-indigo-100 text-indigo-800",
      link: getPortalLink("hospital"),
      features: [
        "Live ICU & ventilator bed availability",
        "Staff shift scheduling & OPD queues",
        "Emergency ambulance triage",
        "Cross-department analytics dashboard"
      ],
      cta: "Access Hospital Command"
    },
    {
      id: "clinic",
      title: "Clinic & Practice Hub",
      tagline: "Outpatient Clinic Management",
      description: "Tailored for private clinics and multi-doctor practices. Fast token queues, appointment slots, and patient history reviews.",
      icon: Users,
      accent: "from-sky-600 to-blue-600",
      accentBg: "bg-sky-50 text-sky-600 border-sky-200",
      badgeColor: "bg-sky-100 text-sky-800",
      link: getPortalLink("clinic"),
      features: [
        "Daily patient consultation queues",
        "Digital prescription generator",
        "Doctor shift & fee management",
        "Quick clinic vitals logging"
      ],
      cta: "Manage Clinic Portal"
    },
    {
      id: "emergency",
      title: "Emergency & SOS Network",
      tagline: "Rapid Ambulance & Critical Triage",
      description: "High-priority rapid dispatch system coordinating between trauma centers, live ambulances, and emergency rooms.",
      icon: Ambulance,
      accent: "from-rose-600 to-red-600",
      accentBg: "bg-rose-50 text-rose-600 border-rose-200",
      badgeColor: "bg-rose-100 text-rose-800",
      link: getPortalLink("emergency"),
      features: [
        "One-tap Emergency SOS beacon",
        "GPS ambulance route navigation",
        "Live ICU bed reserve coordination",
        "Direct trauma team alert line"
      ],
      cta: "Launch Emergency Ops"
    },
    {
      id: "doctor",
      title: "Physician & Specialist Portal",
      tagline: "Clinical Appointments & AI Decision Support",
      description: "Comprehensive workstation for doctors. Review today's patient queue, issue digital prescriptions, initiate video visits, and access AI assistance.",
      icon: Stethoscope,
      accent: "from-cyan-600 to-blue-600",
      accentBg: "bg-cyan-50 text-cyan-600 border-cyan-200",
      badgeColor: "bg-cyan-100 text-cyan-800",
      link: getPortalLink("doctor"),
      features: [
        "Live daily consultation queue & appointment calendar",
        "Digital prescription & signature generator",
        "Secure WebRTC video consultation suite",
        "MediVerse AI clinical decision assistant"
      ],
      cta: "Launch Doctor Portal"
    },
    {
      id: "bloodbank",
      title: "Blood Bank & Donor Network",
      tagline: "Verified Inventory & Donor Matching",
      description: "Live plasma and blood component tracking across blood groups (A+, B+, O-, etc.) with instant emergency request matching.",
      icon: Droplet,
      accent: "from-red-600 to-pink-600",
      accentBg: "bg-red-50 text-red-600 border-red-200",
      badgeColor: "bg-red-100 text-red-800",
      link: getPortalLink("bloodbank"),
      features: [
        "Real-time component units (RBC, Platelets)",
        "Donor registry & urgent blood requests",
        "Cross-hospital component transfer",
        "Cold chain expiry monitoring"
      ],
      cta: "View Blood Inventory"
    }
  ];

  const faqs = [
    {
      q: "How does prescription medicine ordering and delivery work?",
      a: "Once you register as a patient, you can search for medicines using the NIH RxTerms database. Our system automatically routes your cart to the closest verified partner pharmacy (such as Apollo Pharmacy or Wellness Forever), who packages and dispatches the medications with real-time ETA tracking."
    },
    {
      q: "Is my medical data encrypted and ABDM compliant?",
      a: "Yes. All personal health records, lab reports, doctor notes, and prescriptions are protected with bank-grade AES-256 encryption. We strictly comply with national ABDM guidelines and international healthcare privacy standards."
    },
    {
      q: "Can pharmacies and clinics join the MediVerse ecosystem?",
      a: "Absolutely. Healthcare providers can sign up directly via the Auth Portal by choosing 'Medical Center', 'Hospital', or 'Clinic'. Once registered, an enterprise workspace with inventory management, billing ledgers, and doctor rosters is instantly provisioned."
    },
    {
      q: "How does the real-time Bed & ICU availability tracker work?",
      a: "Participating hospitals update their active ward, ICU, and ventilator metrics through their Hospital Command Portal. Patients and emergency responders can view live bed vacancies in real-time before booking or during emergency transit."
    },
    {
      q: "Can I consult doctors through both in-person visits and online chat?",
      a: "Yes! Patients can filter specialists by consultation mode, schedule in-clinic visits, view Google Maps routes, and initiate direct live messaging with their consulting doctor through our interactive floating chat drawer."
    }
  ];

  return (
    <div className="min-h-screen mv-bg-canvas text-slate-900 font-sans selection:bg-cyan-500 selection:text-white antialiased relative">
      {/* Top Notice Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-slate-200">
              MediVerse Network Active:
            </span>
            <span className="text-slate-400 hidden sm:inline">
              1,240+ Hospitals & Pharmacies Connected in Maharashtra
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <a href="/emergency.html" className="flex items-center gap-1.5 font-bold text-rose-400 hover:text-rose-300 transition-colors">
              <Ambulance size={14} /> 24/7 Emergency Ops
            </a>
            <span className="text-slate-600 hidden md:inline">|</span>
            <a href="/auth.html" className="hidden md:inline hover:text-white transition-colors">
              Support: 1800-MEDIVERSE
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <a href="/" className="flex items-center gap-3.5 group">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform duration-300">
              <Activity className="h-6 w-6 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-slate-900">
                  MediVerse
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-blue-600 to-cyan-600 text-[10px] font-extrabold text-white uppercase tracking-wider">
                  AI
                </span>
              </div>
              <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Intelligent Healthcare Cloud
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#services" className="hover:text-blue-600 transition-colors">Portals & Modules</a>
            <a href="#features" className="hover:text-blue-600 transition-colors">Platform Capabilities</a>
            <a href="#network" className="hover:text-blue-600 transition-colors">Hospital Network</a>
            <a href="#faqs" className="hover:text-blue-600 transition-colors">FAQ</a>
          </div>

          {/* User Session / Action Buttons */}
          <div className="hidden md:flex items-center gap-3.5">
            {session ? (
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 p-1.5 pr-3 rounded-2xl">
                <div className="h-8 w-8 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  {(session.name || session.email || "U").charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-900 leading-tight">
                    {session.name || session.email?.split("@")[0]}
                  </span>
                  <span className="text-[10px] font-semibold text-blue-600 capitalize">
                    {session.role} Portal
                  </span>
                </div>
                <a
                  href={getDashboardUrl(session.role)}
                  className="ml-2 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                >
                  Dashboard →
                </a>
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <>
                <a
                  href="/auth.html"
                  className="px-4 py-2.5 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-bold text-sm transition-colors"
                >
                  Sign In
                </a>
                <a
                  href="/auth.html"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center gap-2 group"
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </a>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-6 space-y-4 shadow-xl animate-fade-up">
            <a href="#services" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 py-1.5">Portals & Modules</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 py-1.5">Platform Capabilities</a>
            <a href="#network" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 py-1.5">Hospital Network</a>
            <a href="#faqs" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 py-1.5">FAQ</a>
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
              {session ? (
                <>
                  <a
                    href={getDashboardUrl(session.role)}
                    className="w-full py-3 rounded-xl bg-blue-600 text-center font-bold text-white shadow-md"
                  >
                    Go to {session.role.toUpperCase()} Dashboard
                  </a>
                  <button
                    onClick={handleLogout}
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-center font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <a
                    href="/auth.html"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-center font-bold text-white shadow-md"
                  >
                    Get Started / Sign In
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-12 pb-24 lg:pt-20 lg:pb-32 overflow-hidden">
        {/* Ambient Gradient Glow Orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-cyan-100/50 via-blue-100/30 to-transparent blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-teal-100/40 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
              {/* Pill Tag */}
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200/80 text-blue-900 text-xs font-bold shadow-sm">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>Next-Gen Medical Ecosystem</span>
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
                <span className="text-blue-600 font-extrabold">v3.0 Live</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
                Intelligent Healthcare, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-500">
                  Connected in One Place.
                </span>
              </h1>

              {/* Lead Paragraph */}
              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Connect seamlessly with top specialists, licensed pharmacies, emergency trauma centers, and clinical blood banks. Manage electronic health records, order prescription medicines with live delivery, and track hospital bed availability in real-time.
              </p>

              {/* Interactive Network Search Bar */}
              <form onSubmit={handleSearchSubmit} className="pt-2 max-w-xl mx-auto lg:mx-0">
                <div className="bg-white p-2 rounded-2xl border border-slate-300/80 shadow-[0_10px_35px_-8px_rgba(0,0,0,0.08)] flex items-center gap-2 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
                  <div className="flex items-center gap-3 pl-3.5 flex-1">
                    <Search className="h-5 w-5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search doctors, pharmacies, ICU beds, or medicines..."
                      className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none py-2 font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all shrink-0 flex items-center gap-2 cursor-pointer"
                  >
                    Search Network
                  </button>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-3.5 text-xs text-slate-500 mt-3.5 font-medium flex-wrap">
                  <span className="font-bold text-slate-700">Quick Searches:</span>
                  <a href={getPortalLink("patient")} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 transition-colors shadow-2xs">
                    Cardiologists
                  </a>
                  <a href={getPortalLink("medical")} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 transition-colors shadow-2xs">
                    Apollo Pharmacy
                  </a>
                  <a href={getPortalLink("hospital")} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 transition-colors shadow-2xs">
                    Live ICU Beds
                  </a>
                  <a href={getPortalLink("bloodbank")} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 transition-colors shadow-2xs">
                    Blood Bank (O+)
                  </a>
                </div>
              </form>

              {/* Trust Metrics Bar */}
              <div className="pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-6 text-center lg:text-left">
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900">45,000+</div>
                  <div className="text-xs font-semibold text-slate-500 mt-1 flex items-center justify-center lg:justify-start gap-1">
                    <Users size={13} className="text-blue-600" /> Patients Treated
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-blue-600">1,240+</div>
                  <div className="text-xs font-semibold text-slate-500 mt-1 flex items-center justify-center lg:justify-start gap-1">
                    <Building2 size={13} className="text-cyan-600" /> Medical Facilities
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600">99.8%</div>
                  <div className="text-xs font-semibold text-slate-500 mt-1 flex items-center justify-center lg:justify-start gap-1">
                    <Truck size={13} className="text-emerald-600" /> On-Time Dispatch
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Mockup Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                
                {/* Floating Glow Backdrop */}
                <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 via-cyan-400 to-teal-400 rounded-3xl blur-xl opacity-30 group-hover:opacity-100 transition duration-1000 -z-10 animate-pulse-glow" />

                {/* Main Glassmorphic Dashboard Window */}
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-blue-900/10 overflow-hidden backdrop-blur-md">
                  
                  {/* Window Title Bar */}
                  <div className="bg-slate-900 px-4 py-3.5 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-rose-500" />
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono font-medium text-slate-400">
                      <Lock className="h-3 w-3 text-emerald-400" />
                      <span>mediverse.ai/portal-live</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="text-[10px] font-bold text-emerald-400">LIVE</span>
                    </div>
                  </div>

                  {/* Window Interactive Content */}
                  <div className="p-6 space-y-4 bg-gradient-to-b from-slate-50/50 to-white">
                    
                    {/* Active Patient Card */}
                    <div className="flex items-center justify-between p-3.5 bg-blue-50/80 rounded-2xl border border-blue-100">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-600 text-white font-black flex items-center justify-center text-sm shadow-sm">
                          AS
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-sm font-extrabold text-slate-900">Ananya Sharma</h4>
                            <BadgeCheck className="h-4 w-4 text-blue-600" />
                          </div>
                          <p className="text-[11px] font-medium text-slate-500">ABDM ID: MV-88192-MH</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider">
                        Verified
                      </span>
                    </div>

                    {/* ECG Live Heart Pulse Line Widget */}
                    <div className="p-3.5 bg-slate-900 rounded-2xl text-white space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
                          <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 animate-pulse" />
                          Vitals Monitor Telemetry
                        </span>
                        <span className="text-emerald-400 font-mono text-[11px] font-bold">72 BPM · Normal</span>
                      </div>
                      <svg className="w-full h-10" viewBox="0 0 300 40">
                        <path
                          className="animate-ecg"
                          d="M0 20 L40 20 L50 10 L60 32 L70 5 L80 25 L90 20 L150 20 L160 12 L170 30 L180 8 L190 24 L200 20 L300 20"
                          fill="none"
                          stroke="#06b6d4"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    {/* Upcoming Doctor Appointment Widget */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-blue-600" /> Next Consultation
                        </span>
                        <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                          In-Clinic Visit
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div>
                          <h5 className="text-sm font-bold text-slate-900">Dr. Rohan Mehta</h5>
                          <p className="text-xs text-slate-500">Chief of Cardiology · Lilavati Hospital</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-800">Tomorrow</p>
                          <p className="text-[11px] font-semibold text-blue-600">10:30 AM</p>
                        </div>
                      </div>
                    </div>

                    {/* Real-Time Medicine Delivery Card */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                          <Truck className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold">Order #MED-90271</h5>
                          <p className="text-[11px] text-slate-400">Apollo Pharmacy · Out for Delivery</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-extrabold px-2.5 py-1 bg-emerald-500 text-slate-950 rounded-lg">
                        Arriving in 14 min
                      </span>
                    </div>

                  </div>
                </div>

                {/* Floating Bottom Left Badge */}
                <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xl flex items-center gap-3 max-w-xs hidden sm:flex">
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="text-xs font-extrabold text-slate-900">ABDM & HIPAA Compliant</h5>
                    <p className="text-[11px] text-slate-500">Bank-grade AES-256 end-to-end security.</p>
                  </div>
                </div>

                {/* Floating Top Right Bed Availability Badge */}
                <div className="absolute -top-5 -right-5 bg-white p-3 rounded-2xl border border-slate-200/90 shadow-lg items-center gap-2.5 hidden sm:flex">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Live Emergency ICU</div>
                    <div className="text-xs font-extrabold text-slate-900">14 Beds Available</div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Partner Hospitals & Pharmacy Chains Banner */}
      <section id="network" className="py-12 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-8">
            Integrated with India's Premier Hospitals, Laboratories & Pharmacy Networks
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 font-extrabold text-slate-500 text-sm sm:text-base">
            <span className="flex items-center gap-2 hover:text-blue-600 transition-colors">
              <Building2 className="h-5 w-5 text-blue-600" /> Apollo Hospitals & Pharmacy
            </span>
            <span className="flex items-center gap-2 hover:text-blue-600 transition-colors">
              <Building2 className="h-5 w-5 text-cyan-600" /> Lilavati Hospital & Research
            </span>
            <span className="flex items-center gap-2 hover:text-blue-600 transition-colors">
              <Building2 className="h-5 w-5 text-teal-600" /> Wellness Forever Chemist
            </span>
            <span className="flex items-center gap-2 hover:text-blue-600 transition-colors">
              <Building2 className="h-5 w-5 text-indigo-600" /> KEM Government Hospital
            </span>
            <span className="flex items-center gap-2 hover:text-blue-600 transition-colors">
              <Building2 className="h-5 w-5 text-rose-600" /> Metropolis Diagnostic Labs
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Portal Suite Showcase */}
      <section id="services" className="py-24 bg-slate-50/70 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-100/70 text-blue-800 text-xs font-extrabold uppercase tracking-wider">
              Comprehensive Platform Architecture
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
              Six Purpose-Built Portals. <br />
              <span className="text-blue-600">One Unified Cloud.</span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Every participant in modern healthcare gets an optimized, role-specific workspace designed for speed, security, and effortless coordination.
            </p>
          </div>

          {/* Bento Grid Portals */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {portals.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-5">
                    {/* Icon & Badge */}
                    <div className="flex items-center justify-between">
                      <div className={`h-14 w-14 rounded-2xl ${p.accentBg} flex items-center justify-center transition-transform group-hover:scale-105 duration-300 shadow-sm`}>
                        <Icon className="h-7 w-7" />
                      </div>
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${p.badgeColor}`}>
                        Ready to Demo
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {p.title}
                      </h3>
                      <p className="text-xs font-bold text-slate-400 mt-0.5">
                        {p.tagline}
                      </p>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed font-normal">
                      {p.description}
                    </p>

                    {/* Features list */}
                    <ul className="space-y-2.5 pt-2 border-t border-slate-100">
                      {p.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Button Action */}
                  <div className="pt-6">
                    <a
                      href={p.link}
                      className={`w-full py-3.5 px-4 rounded-xl text-center font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 bg-slate-900 hover:bg-blue-600 text-white group-hover:shadow-md cursor-pointer`}
                    >
                      {p.cta} <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Highlight Capabilities Bento Feature Section */}
      <section id="features" className="py-24 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
              State-of-the-Art Technology
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Engineered for Medical Reliability & Speed
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Built on modern APIs, real-time sync, and intelligent clinical automation to eliminate healthcare delays.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">NIH RxTerms & OpenFDA AI</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Real-time autocomplete queries against the US National Library of Medicine clinical API with instant dosage recommendations, indications, and allergy warnings.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Truck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Quick-Cart Pharmacy Ordering</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Food-delivery style medicine checkout: add items with dynamic multipliers, view itemized totals, choose card or UPI checkout, and dispatch to your address.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-cyan-100 text-cyan-600 flex items-center justify-center">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Live Hospital Bed Telemetry</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Instant visibility into ICU, ventilator, and general ward occupancy across city hospitals so patients and EMT squads never encounter a full emergency ward.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Live Doctor Chat & Late Alerts</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Communicate directly with your scheduled doctor via an interactive chat window, and tap "Send Late Alert" if you're running 15 minutes behind schedule.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">PDF Receipts & Lab Records</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Download printable lab reports, diagnostic test certificates, and transaction receipts with real compiled PDF document downloads at the click of a button.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <Ambulance className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Emergency SOS Command</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Rapid emergency triage with automated GPS coordinate transmission, doctor availability alerts, and live trauma response tracking.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Security & Regulatory Standards */}
      <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-extrabold text-cyan-400 uppercase tracking-widest">
                Data Privacy & Compliance
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                Bank-Grade AES-256 Protection <br />
                for Every Health Record.
              </h2>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                We safeguard sensitive diagnostic data, clinical notes, and payment histories using hardware-accelerated cryptographic isolation. No third-party tracking or data reselling.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <CheckCircle2 size={16} className="text-cyan-400" /> End-to-End Encryption
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <CheckCircle2 size={16} className="text-cyan-400" /> ABDM Health ID Ready
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <CheckCircle2 size={16} className="text-cyan-400" /> HIPAA Security Rule
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 backdrop-blur-sm">
                <Lock className="h-7 w-7 text-blue-400 mb-3" />
                <h4 className="text-sm font-bold text-white">Role-Based Access</h4>
                <p className="text-xs text-slate-400 mt-1">Strict tenant segregation between patient, pharmacy, and hospital registries.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 backdrop-blur-sm">
                <ShieldCheck className="h-7 w-7 text-emerald-400 mb-3" />
                <h4 className="text-sm font-bold text-white">Verified Providers</h4>
                <p className="text-xs text-slate-400 mt-1">Every practicing physician and pharmacy is vetted against state registration boards.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 backdrop-blur-sm">
                <Activity className="h-7 w-7 text-teal-400 mb-3" />
                <h4 className="text-sm font-bold text-white">Immutable Audit Logs</h4>
                <p className="text-xs text-slate-400 mt-1">Every prescription change and medical record access timestamped for compliance.</p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 backdrop-blur-sm">
                <Zap className="h-7 w-7 text-amber-400 mb-3" />
                <h4 className="text-sm font-bold text-white">Instant Failover</h4>
                <p className="text-xs text-slate-400 mt-1">99.99% high-availability SLA ensuring emergency operations never go offline.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faqs" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
              Answers to Common Queries
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-500">
              Need more assistance? Reach our 24/7 care coordination desk anytime.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl overflow-hidden transition-all duration-200 hover:border-slate-300"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-bold text-slate-900 flex justify-between items-center hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 transition-transform duration-200 shrink-0 ${
                      activeFaq === idx ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="p-5 pt-0 text-sm text-slate-600 border-t border-slate-100 bg-slate-50/50 leading-relaxed animate-fade-up">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_60%)] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 text-center space-y-7 relative z-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Ready to Experience the Future of Healthcare?
          </h2>
          <p className="text-blue-100 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Create your account today as a patient, physician, or medical store operator to access all portals instantly.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center items-center gap-4">
            <a
              href="/auth.html"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-blue-700 font-black text-sm hover:bg-slate-50 transition-all shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 duration-200 cursor-pointer flex items-center justify-center gap-2"
            >
              Sign Up or Login Now <ArrowRight size={16} />
            </a>
            <a
              href="/patient.html"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-900/40 hover:bg-blue-900/60 border border-white/20 text-white font-extrabold text-sm transition-all duration-200 cursor-pointer"
            >
              Explore Live Patient Portal
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <MediVerseFooter />
    </div>
  );
}
