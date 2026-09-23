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
  Sparkles
} from "lucide-react";

export default function MediVerseLandingPage() {
  const [session, setSession] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFaq, setActiveFaq] = useState(null);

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
    if (role === "hospital") return "/medical.html";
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

  const faqs = [
    {
      q: "How does prescription medicine ordering work?",
      a: "Once you register as a patient, you can upload your prescription or search for medicines directly. Our system routes your request to nearest verified partner pharmacies who prepare and dispatch your delivery with live tracking."
    },
    {
      q: "Is my medical data encrypted and secure?",
      a: "Yes. All personal health records, lab reports, and diagnostic documents are encrypted using bank-grade AES-256 protocols, fully compliant with ABDM and international HIPAA data protection guidelines."
    },
    {
      q: "How can medical stores and pharmacies join the network?",
      a: "Pharmacy owners can select the 'Medical Center & Pharmacy' role during sign up. After filling in your store details, your digital store inventory and order management dashboard will be instantly provisioned."
    },
    {
      q: "Can I book both in-person and video consultations with doctors?",
      a: "Yes. The Patient Portal allows you to filter verified doctors by specialty, distance, and consultation mode (in-clinic visit or HD video call)."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-600 selection:text-white antialiased">
      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Activity className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-slate-900">
                MediVerse <span className="text-blue-600">Health</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Integrated Medical Network</span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#services" className="hover:text-blue-600 transition-colors">Services</a>
            <a href="#portals" className="hover:text-blue-600 transition-colors">For Patients & Pharmacies</a>
            <a href="#partners" className="hover:text-blue-600 transition-colors">Partner Network</a>
            <a href="#faqs" className="hover:text-blue-600 transition-colors">FAQs</a>
          </div>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href="/auth.html"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition-all flex items-center gap-2"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-6 space-y-4">
            <a href="#services" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700">Services</a>
            <a href="#portals" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700">For Patients & Pharmacies</a>
            <a href="#partners" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700">Partner Network</a>
            <a href="#faqs" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700">FAQs</a>
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
              <a
                href="/auth.html"
                className="w-full py-3 rounded-xl bg-blue-600 text-center font-bold text-white shadow-md"
              >
                Sign In / Register
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-16 lg:pb-28 bg-gradient-to-b from-blue-50/50 via-slate-50 to-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-800 text-xs font-bold">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                <span>Verified Healthcare Infrastructure</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Modern Healthcare, <br />
                <span className="text-blue-600">Connected in One Place</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Connect directly with certified doctors, accredited pharmacies, and specialty hospitals. Book consultations, manage digital health records, and order prescription medicines with fast home delivery.
              </p>

              {/* Interactive Search Bar Component */}
              <form onSubmit={handleSearchSubmit} className="pt-2 max-w-xl mx-auto lg:mx-0">
                <div className="bg-white p-2 rounded-2xl border border-slate-300 shadow-xl shadow-slate-200/50 flex items-center gap-2">
                  <div className="flex items-center gap-2 pl-3 flex-1">
                    <Search className="h-5 w-5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search doctors, medicines, or pharmacies nearby..."
                      className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none py-2 font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all shrink-0 flex items-center gap-2"
                  >
                    Search Network
                  </button>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-4 text-xs text-slate-500 mt-3 font-medium">
                  <span className="font-semibold text-slate-700">Popular:</span>
                  <a href="/auth.html" className="hover:text-blue-600 underline">Cardiologist</a>
                  <a href="/auth.html" className="hover:text-blue-600 underline">Apollo Pharmacy</a>
                  <a href="/auth.html" className="hover:text-blue-600 underline">Dolo 650mg</a>
                  <a href="/auth.html" className="hover:text-blue-600 underline">Blood Test</a>
                </div>
              </form>

              {/* Trust Metrics */}
              <div className="pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-6 text-center lg:text-left">
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">45,000+</div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">Patients Served</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-blue-600">1,200+</div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">Partner Pharmacies</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-emerald-600">99.8%</div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">On-Time Medicine Delivery</div>
                </div>
              </div>
            </div>

            {/* Right Product Mockup */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                
                {/* Main Product Preview Window */}
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-300/60 overflow-hidden">
                  {/* Top Window Bar */}
                  <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-400" />
                      <div className="w-3 h-3 rounded-full bg-amber-400" />
                      <div className="w-3 h-3 rounded-full bg-emerald-400" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">mediverse.health/patient-portal</span>
                    <Lock className="h-3 w-3 text-slate-400" />
                  </div>

                  {/* Window Content */}
                  <div className="p-5 space-y-4">
                    {/* Patient Profile Card Header */}
                    <div className="flex items-center justify-between p-3.5 bg-blue-50/60 rounded-2xl border border-blue-100">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm">
                          AS
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">Ananya Sharma</h4>
                          <p className="text-[11px] font-medium text-slate-500">Patient ID: MV-PT-88192</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                        ACTIVE PROFILE
                      </span>
                    </div>

                    {/* Upcoming Appointment */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-blue-600" /> Next Appointment</span>
                        <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded">In-Clinic Visit</span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div>
                          <h5 className="text-sm font-bold text-slate-900">Dr. Rohan Mehta</h5>
                          <p className="text-xs text-slate-500">Senior Cardiologist · Lilavati Hospital</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-800">Tomorrow</p>
                          <p className="text-[11px] text-slate-500">10:30 AM</p>
                        </div>
                      </div>
                    </div>

                    {/* Active Order Card */}
                    <div className="p-4 rounded-2xl bg-slate-900 text-white shadow-md flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                          <Truck className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold">Prescription Order #ORD-90271</h5>
                          <p className="text-[11px] text-slate-400">Apollo Pharmacy · Out for Delivery</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-1 bg-emerald-500 text-slate-950 rounded-lg">
                        Arriving 15 min
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sub floating badge */}
                <div className="absolute -bottom-5 -left-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-xl flex items-center gap-3 max-w-xs hidden sm:flex">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">100% Verified Pharmacies</h5>
                    <p className="text-[11px] text-slate-500">All medical stores are licensed and audited.</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Partner Logos Banner */}
      <section id="partners" className="py-10 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">Trusted by Leading Healthcare Networks & Pharmacy Chains</p>
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-16 opacity-75 font-extrabold text-slate-400 text-sm sm:text-base">
            <span className="flex items-center gap-1.5 text-slate-600"><Building2 className="h-4 w-4 text-blue-600" /> Apollo Pharmacy</span>
            <span className="flex items-center gap-1.5 text-slate-600"><Building2 className="h-4 w-4 text-blue-600" /> Wellness Forever</span>
            <span className="flex items-center gap-1.5 text-slate-600"><Building2 className="h-4 w-4 text-blue-600" /> Lilavati Hospital</span>
            <span className="flex items-center gap-1.5 text-slate-600"><Building2 className="h-4 w-4 text-blue-600" /> Metropolis Labs</span>
            <span className="flex items-center gap-1.5 text-slate-600"><Building2 className="h-4 w-4 text-blue-600" /> Holy Spirit Hospital</span>
          </div>
        </div>
      </section>

      {/* Key Services & Portals Section */}
      <section id="services" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Complete Healthcare Suite</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Tailored Solutions for Every User</h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Whether you are a patient looking for care or a pharmacy managing inventory, MediVerse provides built-for-purpose portals.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Card 1: Patients */}
            <div id="portals" className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md hover:shadow-xl transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Stethoscope className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Patient Portal</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Book doctor appointments, track pharmacy orders in real-time, store health records digitally, and manage intake reminders.
                </p>
                <ul className="space-y-2 text-xs font-medium text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Instant doctor appointment booking</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Live medicine delivery tracking</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Centralized medical record vault</li>
                </ul>
              </div>
              <a
                href={session && session.role === "patient" ? "/patient.html" : "/auth.html"}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs text-center shadow-sm transition-colors block"
              >
                Access Patient Portal →
              </a>
            </div>

            {/* Card 2: Medical Centers */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md hover:shadow-xl transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Pill className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Medical Center & Pharmacy</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Manage medicine stock levels, receive incoming digital orders, process prescription billing, and view store analytics.
                </p>
                <ul className="space-y-2 text-xs font-medium text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Automated inventory & stock alerts</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Online prescription order dispatch</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Transaction & billing ledger</li>
                </ul>
              </div>
              <a
                href={session && session.role === "medical" ? "/medical.html" : "/auth.html"}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs text-center shadow-sm transition-colors block"
              >
                Access Medical Store Portal →
              </a>
            </div>

            {/* Card 3: Hospital Admin */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md hover:shadow-xl transition-all flex flex-col justify-between space-y-6 md:col-span-2 lg:col-span-1">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Building2 className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Hospital Administration</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Hospital command center to monitor bed occupancy, manage doctor rosters, handle OPD queues, and process emergency alerts.
                </p>
                <ul className="space-y-2 text-xs font-medium text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> ICU & ward bed allocation</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Doctor shift & duty scheduling</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Emergency SOS alert routing</li>
                </ul>
              </div>
              <a
                href="/auth.html"
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs text-center shadow-sm transition-colors block"
              >
                Hospital Admin Access →
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* Security & Compliance Banner */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Enterprise Security</span>
              <h2 className="text-3xl font-extrabold">Your Health Data is Safe and Encrypted</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                We enforce strict privacy standards to ensure medical records are accessible only to authorized patients and verified doctors.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
                <ShieldCheck className="h-6 w-6 text-emerald-400 mb-2" />
                <h4 className="text-sm font-bold">AES-256 Encryption</h4>
                <p className="text-xs text-slate-400 mt-1">Bank-grade encryption for all data storage.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
                <Lock className="h-6 w-6 text-blue-400 mb-2" />
                <h4 className="text-sm font-bold">Role-Based Access</h4>
                <p className="text-xs text-slate-400 mt-1">Strict isolation between patient and store data.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faqs" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Frequently Asked Questions</span>
            <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-bold text-slate-900 flex justify-between items-center hover:bg-slate-50 transition-colors"
                >
                  <span className="text-sm sm:text-base">{faq.q}</span>
                  <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform ${activeFaq === idx ? "rotate-180 text-blue-600" : ""}`} />
                </button>
                {activeFaq === idx && (
                  <div className="p-5 pt-0 text-sm text-slate-600 border-t border-slate-100 bg-slate-50/50 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Get Started with MediVerse Health Today</h2>
          <p className="text-blue-100 max-w-xl mx-auto text-sm sm:text-base">
            Create an account as a patient or pharmacy owner to experience seamless digital healthcare management.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="/auth.html"
              className="px-8 py-4 rounded-xl bg-white text-blue-600 font-extrabold text-sm hover:bg-slate-100 transition-all shadow-lg"
            >
              Sign Up Now →
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <MediVerseFooter />
    </div>
  );
}
