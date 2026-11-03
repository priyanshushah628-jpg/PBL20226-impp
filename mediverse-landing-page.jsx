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
  MessageSquare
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
        if (s && (s.email || "").toLowerCase().trim() === "chittorgarhjts@gmail.com") {
          s = { ...s, role: "hospital", name: "Surana Hospital", hospitalName: "Surana Hospital" };
          localStorage.setItem("mediverse_session", JSON.stringify(s));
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
    if (role === "medical") return "/medical.html";
    if (role === "hospital") return "/hospital.html";
    if (role === "clinic") return "/clinic.html";
    if (role === "doctor") return "/doctor.html";
    return "/patient.html";
  };

  const getPortalLink = (portalId) => {
    if (session) {
      if (session.role === portalId) {
        return `/${portalId}.html`;
      }
      if ((session.email || "").toLowerCase().trim() === "chittorgarhjts@gmail.com" && portalId === "hospital") {
        return "/hospital.html";
      }
      return `/auth.html?role=${portalId}`;
    }
    return `/auth.html?role=${portalId}`;
  };

  const portals = [
    {
      id: "patient",
      title: "Patient Care Portal",
      icon: Stethoscope,
      accent: "from-amber-500 to-orange-500",
      accentBg: "bg-amber-50 text-amber-600 border-amber-200",
      badgeColor: "bg-amber-100 text-amber-800",
      link: getPortalLink("patient"),
      cta: "Launch Patient Portal"
    },
    {
      id: "medical",
      title: "Medical Center & Pharmacy",
      icon: Pill,
      accent: "from-emerald-500 to-teal-500",
      accentBg: "bg-emerald-50 text-emerald-600 border-emerald-200",
      badgeColor: "bg-emerald-100 text-emerald-800",
      link: getPortalLink("medical"),
      cta: "Open Pharmacy Portal"
    },
    {
      id: "hospital",
      title: "Hospital Command Center",
      icon: Building2,
      accent: "from-orange-500 to-amber-600",
      accentBg: "bg-orange-50 text-orange-600 border-orange-200",
      badgeColor: "bg-orange-100 text-orange-800",
      link: getPortalLink("hospital"),
      cta: "Access Hospital Command"
    },
    {
      id: "clinic",
      title: "Clinic & Practice Hub",
      icon: Users,
      accent: "from-amber-500 to-yellow-600",
      accentBg: "bg-amber-50 text-amber-600 border-amber-200",
      badgeColor: "bg-amber-100 text-amber-800",
      link: getPortalLink("clinic"),
      cta: "Manage Clinic Portal"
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
    <div className="min-h-screen mv-bg-canvas text-slate-900 font-sans selection:bg-amber-500 selection:text-white antialiased relative">
      {/* Main Navigation Header */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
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

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#services" className="hover:text-amber-600 transition-colors">Portals & Modules</a>
            <a href="#features" className="hover:text-amber-600 transition-colors">Capabilities</a>
            <a href="#faqs" className="hover:text-amber-600 transition-colors">FAQ</a>
          </div>

          {/* User Session / Action Buttons */}
          <div className="hidden md:flex items-center gap-3.5">
            {session ? (
              <div className="flex items-center gap-2.5">
                <a
                  href={getDashboardUrl(session.role)}
                  className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-900 font-bold text-xs flex items-center gap-2 transition-all shadow-xs"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="max-w-[140px] truncate">{session.name || "My Portal"}</span>
                  <span className="text-[10px] bg-amber-200/70 text-amber-800 px-1.5 py-0.5 rounded font-mono uppercase font-bold">{session.role}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-amber-600" />
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                <a
                  href="/auth.html?mode=signup"
                  className="px-4 py-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-bold text-sm transition-colors"
                >
                  Sign Up
                </a>
                <a
                  href="/auth.html?mode=login"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm shadow-sm shadow-amber-500/25 hover:shadow-md hover:shadow-amber-500/30 transition-all flex items-center gap-2 group cursor-pointer"
                >
                  Login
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
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 py-1.5">Capabilities</a>
            <a href="#faqs" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 py-1.5">FAQ</a>
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
              {session ? (
                <>
                  <a
                    href={getDashboardUrl(session.role)}
                    className="w-full py-3 rounded-xl bg-amber-50 border border-amber-200 text-center font-bold text-amber-900 text-sm flex items-center justify-center gap-2"
                  >
                    <span>Open {session.role.toUpperCase()} Dashboard</span>
                    <ArrowRight className="h-4 w-4 text-amber-600" />
                  </a>
                  <button
                    type="button"
                    onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                    className="w-full py-2.5 rounded-xl text-center font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 text-sm"
                  >
                    Sign Out ({session.name || session.email})
                  </button>
                </>
              ) : (
                <>
                  <a
                    href="/auth.html?mode=signup"
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-center font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Sign Up / Create Account
                  </a>
                  <a
                    href="/auth.html?mode=login"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-center font-bold text-white shadow-sm"
                  >
                    Login
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Banner Section - Complete & Uncut Reference Layout */}
      <section className="relative w-full overflow-hidden bg-slate-100 border-b border-slate-200">
        <div className="relative w-full">
          
          {/* 4K High-Resolution Image - Full Natural Aspect Ratio, Zero Cropping */}
          <img 
            src="/hero-family.jpg" 
            alt="MediVerse Family Healthcare" 
            className="w-full h-auto block select-none"
          />

          {/* Floating White Card (Desktop/Tablet: Positioned to stop precisely at the girl's fingertip) */}
          <div className="absolute top-1/2 -translate-y-1/2 left-[2.5%] w-[26.5%] max-w-[420px] z-10 hidden md:block">
            <div className="bg-white rounded-3xl p-5 md:p-6 lg:p-8 xl:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.18)] border border-slate-100/90 space-y-3 lg:space-y-5">
              
              <h1 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-serif font-bold text-slate-900 tracking-tight leading-[1.2]">
                It’s all in the MediVerse Platform
              </h1>

              <p className="text-slate-600 text-xs md:text-xs lg:text-sm leading-relaxed font-normal">
                High-quality, personalized healthcare – at your fingertips. Schedule and manage your appointments, view test results, order prescription medicines, and so much more.
              </p>

              <div className="pt-1">
                <a
                  href="/auth.html?mode=login"
                  className="inline-flex items-center justify-center px-6 py-2.5 md:px-7 md:py-3 lg:px-8 lg:py-3.5 rounded-full bg-[#0a369d] hover:bg-[#072979] text-white font-bold text-xs lg:text-sm shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
                >
                  Get Started
                </a>
              </div>

            </div>
          </div>

        </div>

        {/* Mobile View Card: Neatly placed below the full picture for optimal readability */}
        <div className="md:hidden p-6 bg-white border-t border-slate-100 space-y-4">
          <h1 className="text-2xl font-serif font-bold text-slate-900 leading-tight">
            It’s all in the MediVerse Platform
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed">
            High-quality, personalized healthcare – at your fingertips. Schedule and manage your appointments, view test results, order prescription medicines, and so much more.
          </p>
          <a
            href="/auth.html?mode=login"
            className="inline-flex items-center justify-center w-full py-3.5 rounded-full bg-[#0a369d] hover:bg-[#072979] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            Get Started
          </a>
        </div>
      </section>

      {/* Interactive Portal Suite Showcase */}
      <section id="services" className="py-20 bg-slate-50/70 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
              Specialized Portals
            </h2>
          </div>

          {/* Bento Grid Portals */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {portals.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-3xl p-7 border border-slate-200/90 shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    {/* Icon & Badge */}
                    <div className="flex items-center justify-between">
                      <div className={`h-12 w-12 rounded-2xl ${p.accentBg} flex items-center justify-center transition-transform group-hover:scale-105 duration-300 shadow-2xs`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${p.badgeColor}`}>
                        Live Workspace
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-amber-600 transition-colors">
                        {p.title}
                      </h3>
                    </div>
                  </div>

                  {/* Button Action */}
                  <div className="pt-6">
                    <a
                      href={p.link}
                      className="w-full py-3 px-4 rounded-xl text-center font-bold text-xs shadow-2xs transition-all flex items-center justify-center gap-2 bg-slate-900 hover:bg-amber-500 text-white group-hover:shadow-sm cursor-pointer"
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
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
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
              <div className="h-12 w-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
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
              <div className="h-12 w-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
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
              <div className="h-12 w-12 rounded-2xl bg-cyan-100 text-cyan-600 flex items-center justify-center">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Clinic & Live OPD Queue</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Streamlined doctor appointment schedules, real-time patient queue token distribution, and estimated consultation wait times.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faqs" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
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
                      activeFaq === idx ? "rotate-180 text-amber-600" : ""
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

      {/* Footer */}
      <MediVerseFooter />
    </div>
  );
}
