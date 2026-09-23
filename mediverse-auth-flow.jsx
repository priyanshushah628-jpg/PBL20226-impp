import React, { useState } from "react";
import {
  ShieldCheck, Activity, Users, Building2, ArrowRight, Mail, Lock, User, Eye,
  EyeOff, CheckCircle2, Sparkles, HeartPulse, Stethoscope, Ambulance, Phone,
  KeyRound, ArrowLeft, Fingerprint,
} from "lucide-react";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-display { font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 300; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 300; animation: mv-pulse-line 3s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.4s ease both; }
@keyframes mv-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
.mv-float { animation: mv-float 5s ease-in-out infinite; }
`;

/* ---------------------------- shared bits ---------------------------- */
function Logo({ dark = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="32" height="32" viewBox="0 0 30 30" className="shrink-0">
        <circle cx="15" cy="15" r="15" fill="#2563EB" />
        <path className="mv-pulse-path" d="M4 15 L10 15 L12.5 8 L16 22 L18.5 15 L26 15" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`mv-display font-extrabold text-[17px] tracking-tight ${dark ? "text-white" : "text-slate-800"}`}>MediVerse <span className="text-blue-600">AI</span></span>
    </div>
  );
}

function Field({ icon: Icon, type = "text", placeholder, value, onChange, right }) {
  return (
    <div className="relative">
      <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input type={type} placeholder={placeholder} value={value} onChange={onChange}
        className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 transition-all" />
      {right}
    </div>
  );
}

function PrimaryButton({ children, icon: Icon = ArrowRight, onClick, className = "", full = true }) {
  return (
    <button onClick={onClick} className={`${full ? "w-full" : ""} inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 hover:shadow-md active:scale-[0.99] transition-all ${className}`}>
      {children} <Icon size={16} />
    </button>
  );
}

function AuthShell({ children, step, totalSteps, title, subtitle, backTo, onBack }) {
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex">
      <style>{FONTS}</style>
      {/* Left visual panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 relative overflow-hidden flex-col justify-between p-10">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <div className="absolute -left-16 bottom-10 h-56 w-56 rounded-full bg-white/10 mv-float" />
        <Logo dark />
        <div className="relative z-10">
          <h2 className="mv-display text-3xl font-extrabold text-white leading-tight">Care, connected.<br />Data, protected.</h2>
          <p className="text-blue-100 text-sm mt-3 max-w-sm">One secure platform for patients, doctors and hospitals — records, appointments, labs and emergency response, together.</p>
          <div className="flex gap-6 mt-8">
            {[{ icon: ShieldCheck, label: "HIPAA-ready security" }, { icon: HeartPulse, label: "Real-time vitals" }, { icon: Ambulance, label: "24/7 emergency" }].map((f) => (
              <div key={f.label} className="flex items-center gap-2 text-white/90 text-xs font-medium max-w-[90px]"><f.icon size={16} className="shrink-0" /> {f.label}</div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-blue-100/70 text-xs">© 2026 MediVerse AI · Intelligent Healthcare Ecosystem</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm mv-fade-up">
          <div className="lg:hidden mb-8"><Logo /></div>
          {onBack && <button onClick={onBack} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 mb-5"><ArrowLeft size={14} /> Back</button>}
          {totalSteps && (
            <div className="flex gap-1.5 mb-6">
              {Array.from({ length: totalSteps }).map((_, i) => <div key={i} className={`h-1 flex-1 rounded-full ${i < step ? "bg-blue-600" : "bg-slate-200"}`} />)}
            </div>
          )}
          <h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500 mt-1.5 mb-7">{subtitle}</p>}
          {!subtitle && <div className="mb-7" />}
          {children}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Landing ------------------------------ */
function LandingPage({ go }) {
  const roles = [
    { icon: Users, label: "Patients", detail: "Records, appointments, reminders" },
    { icon: Stethoscope, label: "Doctors", detail: "Prescriptions, consultations, AI support" },
    { icon: Building2, label: "Hospitals", detail: "Beds, staff, billing, inventory" },
    { icon: Ambulance, label: "Emergency", detail: "SOS, live ambulances, triage" },
  ];
  return (
    <div className="mv-root min-h-screen bg-slate-50">
      <style>{FONTS}</style>
      <header className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
        <Logo />
        <div className="flex items-center gap-3">
          <button onClick={() => go("login")} className="text-sm font-semibold text-slate-600 hover:text-slate-800 px-4 py-2">Sign in</button>
          <button onClick={() => go("register")} className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl shadow-sm shadow-blue-200">Get started</button>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-14 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div className="mv-fade-up">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100 mb-5"><Sparkles size={12} /> AI-powered healthcare, end to end</span>
          <h1 className="mv-display text-4xl sm:text-5xl font-extrabold text-slate-800 leading-[1.1]">The intelligent<br />healthcare ecosystem.</h1>
          <p className="text-slate-500 text-base mt-5 max-w-md">MediVerse AI connects patients, doctors, hospitals, labs and emergency response on one secure platform — built for real clinical workflows.</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <button onClick={() => go("register")} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 hover:shadow-md transition-all">Create free account <ArrowRight size={16} /></button>
            <button onClick={() => go("login")} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-white transition-all">Sign in</button>
          </div>
          <div className="flex items-center gap-6 mt-10 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-500" /> End-to-end encrypted</span>
            <span className="flex items-center gap-1.5"><Activity size={14} className="text-blue-500" /> Real-time sync</span>
          </div>
        </div>
        <div className="relative mv-fade-up">
          <div className="absolute -top-6 -right-6 h-40 w-40 bg-cyan-100 rounded-full blur-3xl opacity-60" />
          <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/60 p-6">
            <div className="flex items-center justify-between mb-5"><span className="mv-display font-bold text-slate-700 text-sm">Health score</span><span className="text-xs text-emerald-600 font-semibold">+4 this month</span></div>
            <div className="flex items-end gap-1.5 h-24 mb-4">{[40, 55, 48, 70, 62, 80, 82].map((h, i) => <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-blue-600 to-cyan-400" style={{ height: `${h}%` }} />)}</div>
            <div className="grid grid-cols-2 gap-3">
              {roles.map((r) => (<div key={r.label} className="p-3 rounded-xl border border-slate-100"><r.icon size={16} className="text-blue-600 mb-1.5" /><p className="text-xs font-semibold text-slate-700">{r.label}</p><p className="text-[10px] text-slate-400 mt-0.5">{r.detail}</p></div>))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------- Login -------------------------------- */
function LoginPage({ go }) {
  const [show, setShow] = useState(false);
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue to your dashboard">
      <div className="space-y-3">
        <Field icon={Mail} type="email" placeholder="Email address" />
        <Field icon={Lock} type={show ? "text" : "password"} placeholder="Password" right={<button onClick={() => setShow((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>} />
        <div className="flex justify-end"><button onClick={() => go("forgot")} className="text-xs font-semibold text-blue-600">Forgot password?</button></div>
        <PrimaryButton onClick={() => go("otp")}>Sign in</PrimaryButton>
        <button className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"><Fingerprint size={16} /> Sign in with biometrics</button>
      </div>
      <p className="text-center text-sm text-slate-500 mt-6">Don't have an account? <button onClick={() => go("register")} className="text-blue-600 font-semibold">Create one</button></p>
    </AuthShell>
  );
}

/* ------------------------------ Register ------------------------------ */
function RegisterPage({ go }) {
  const [role, setRole] = useState("Patient");
  return (
    <AuthShell title="Create your account" subtitle="Join MediVerse AI in under a minute">
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2 mb-1">
          {["Patient", "Doctor", "Hospital"].map((r) => (
            <button key={r} onClick={() => setRole(r)} className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${role === r ? "bg-blue-600 border-blue-600 text-white" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}>{r}</button>
          ))}
        </div>
        <Field icon={User} placeholder="Full name" />
        <Field icon={Mail} type="email" placeholder="Email address" />
        <Field icon={Phone} type="tel" placeholder="Phone number" />
        <Field icon={Lock} type="password" placeholder="Create password" />
        <label className="flex items-start gap-2 text-xs text-slate-500 pt-1"><input type="checkbox" className="mt-0.5" /> I agree to the Terms of Service and Privacy Policy</label>
        <PrimaryButton onClick={() => go("otp")}>Create account</PrimaryButton>
      </div>
      <p className="text-center text-sm text-slate-500 mt-6">Already have an account? <button onClick={() => go("login")} className="text-blue-600 font-semibold">Sign in</button></p>
    </AuthShell>
  );
}

/* ---------------------------- Forgot Password -------------------------- */
function ForgotPasswordPage({ go }) {
  return (
    <AuthShell title="Reset your password" subtitle="Enter the email linked to your account and we'll send a code" onBack={() => go("login")}>
      <div className="space-y-3">
        <Field icon={Mail} type="email" placeholder="Email address" />
        <PrimaryButton onClick={() => go("otp-reset")}>Send reset code</PrimaryButton>
      </div>
    </AuthShell>
  );
}

/* --------------------------------- OTP --------------------------------- */
function OTPPage({ go, next = "dashboard-preview" }) {
  const [values, setValues] = useState(["", "", "", "", "", ""]);
  const setDigit = (i, v) => {
    if (!/^\d?$/.test(v)) return;
    const next6 = [...values]; next6[i] = v; setValues(next6);
    if (v && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
  };
  return (
    <AuthShell title="Verify your identity" subtitle="Enter the 6-digit code sent to your registered mobile number" onBack={() => go("login")}>
      <div className="flex gap-2 justify-between mb-2">
        {values.map((v, i) => (
          <input key={i} id={`otp-${i}`} value={v} onChange={(e) => setDigit(i, e.target.value)} maxLength={1}
            className="w-11 h-12 text-center text-lg font-bold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 mv-display" />
        ))}
      </div>
      <p className="text-xs text-slate-400 mb-5">Didn't get a code? <button className="text-blue-600 font-semibold">Resend</button> in 00:28</p>
      <PrimaryButton onClick={() => go(next)}>Verify code</PrimaryButton>
    </AuthShell>
  );
}

/* ------------------------------ Reset Password -------------------------- */
function ResetPasswordPage({ go }) {
  const [show, setShow] = useState(false);
  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password you haven't used before">
      <div className="space-y-3">
        <Field icon={Lock} type={show ? "text" : "password"} placeholder="New password" right={<button onClick={() => setShow((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>} />
        <Field icon={KeyRound} type={show ? "text" : "password"} placeholder="Confirm new password" />
        <div className="space-y-1.5 py-1">
          {["At least 8 characters", "One uppercase letter", "One number or symbol"].map((r) => (<div key={r} className="flex items-center gap-2 text-xs text-slate-400"><CheckCircle2 size={13} className="text-emerald-400" /> {r}</div>))}
        </div>
        <PrimaryButton onClick={() => go("login")}>Reset password</PrimaryButton>
      </div>
    </AuthShell>
  );
}

/* ------------------------------ Success stub ---------------------------- */
function DashboardPreview({ go }) {
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <style>{FONTS}</style>
      <div className="text-center mv-fade-up max-w-sm">
        <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5"><CheckCircle2 size={28} /></div>
        <h1 className="mv-display text-xl font-extrabold text-slate-800">You're verified</h1>
        <p className="text-sm text-slate-500 mt-2">Your identity has been confirmed. You'd land in your dashboard from here — see the Patient, Doctor and Hospital portal files for what that looks like.</p>
        <PrimaryButton onClick={() => go("landing")} full={false} className="mt-6 mx-auto">Back to start</PrimaryButton>
      </div>
    </div>
  );
}

/* --------------------------------- App ---------------------------------- */
const PAGES = {
  landing: LandingPage, login: LoginPage, register: RegisterPage, forgot: ForgotPasswordPage,
  otp: (p) => <OTPPage {...p} next="dashboard-preview" />,
  "otp-reset": (p) => <OTPPage {...p} next="reset" />,
  reset: ResetPasswordPage, "dashboard-preview": DashboardPreview,
};

export default function App() {
  const [page, setPage] = useState("landing");
  const Page = PAGES[page] || LandingPage;
  return <Page go={setPage} />;
}
