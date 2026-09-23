import React, { useState, useEffect } from "react";
import MediVerseFooter from "./mediverse-footer.jsx";
import {
  Mail, Lock, Eye, EyeOff, User, Phone, MapPin, Building2,
  ArrowRight, ArrowLeft, CheckCircle2, Sparkles, ShieldCheck,
  Activity, HeartPulse, Ambulance, Droplets, AlertCircle,
  Plus, Trash2, X, Stethoscope, Home
} from "lucide-react";

/* ─── Fonts & global styles ─── */
const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-display { font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 300; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 300; animation: mv-pulse-line 3s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.4s ease both; }
@keyframes mv-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
.mv-float { animation: mv-float 4s ease-in-out infinite; }
.mv-input { width:100%; padding: 0.65rem 0.875rem 0.65rem 2.75rem; border-radius:0.75rem; border:1.5px solid #e2e8f0; font-size:0.8125rem; color:#334155; background:#fff; outline:none; transition:border 0.15s, box-shadow 0.15s; }
.mv-input:focus { border-color:#3b82f6; box-shadow:0 0 0 3px #dbeafe; }
.mv-input::placeholder { color:#94a3b8; }
.mv-scroll::-webkit-scrollbar { width:5px; }
.mv-scroll::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:8px; }
input[type="password"]::-ms-reveal, input[type="password"]::-ms-clear { display: none; }
`;

/* ─── Backend API Integration ─── */
const API_URL = "http://localhost:5000/api/auth";

async function apiCall(endpoint, payload) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || "API Error");
    err.data = data; // To access isVerified statuses
    throw err;
  }
  return data;
}

/* ─── Google Sign-In ─── */
const GOOGLE_CLIENT_ID = "422542765771-imtn5vp738l1gjc1jvloc2iv22t14fmq.apps.googleusercontent.com";

function decodeJwt(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch { return null; }
}

function useGoogleSignIn(onCredential) {
  useEffect(() => {
    const init = () => {
      if (!window.google?.accounts?.id) return;
      console.log("[GSI Init] Initializing with Client ID:", GOOGLE_CLIENT_ID);
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (resp) => {
          console.log("[GSI Callback] Credential received");
          onCredential(resp.credential);
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
    };

    if (window.google?.accounts?.id) {
      init();
    } else {
      const existing = document.getElementById("gsi-script");
      if (!existing) {
        const script = document.createElement("script");
        script.id = "gsi-script";
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = init;
        document.head.appendChild(script);
      } else {
        existing.addEventListener("load", init);
      }
    }
  }, []);

  const prompt = () => {
    if (window.google?.accounts?.id) {
      console.log("[GSI Prompt] Invoking google.accounts.id.prompt()...");
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed()) {
          console.error("[GSI Error] Not Displayed Reason:", notification.getNotDisplayedReason());
        }
        if (notification.isSkippedMoment()) {
          console.warn("[GSI Warn] Skipped Moment Reason:", notification.getSkippedReason());
        }
        if (notification.isDismissedMoment()) {
          console.warn("[GSI Warn] Dismissed Reason:", notification.getDismissedReason());
        }
      });
    } else {
      console.error("[GSI Error] window.google.accounts.id script is not loaded");
    }
  };

  return { prompt };
}

/* ─── Shared UI primitives ─── */
function Logo({ dark = false }) {
  return (
    <a href="/" className="flex items-center gap-2.5 select-none cursor-pointer">
      <svg width="32" height="32" viewBox="0 0 30 30" className="shrink-0">
        <circle cx="15" cy="15" r="15" fill="#2563EB" />
        <path className="mv-pulse-path"
          d="M4 15 L10 15 L12.5 8 L16 22 L18.5 15 L26 15"
          stroke="#fff" strokeWidth="2.2" fill="none"
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`mv-display font-extrabold text-[17px] tracking-tight ${dark ? "text-white" : "text-slate-800"}`}>
        MediVerse <span className={dark ? "text-blue-300" : "text-blue-600"}>AI</span>
      </span>
    </a>
  );
}

function InputField({ icon: Icon, label, type = "text", placeholder, value, onChange, right, required = true, hint }) {
  const handleChange = (e) => {
    if (type === "tel") {
      e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
    }
    onChange(e);
  };

  return (
    <div>
      {label && <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>}
      <div className="relative">
        <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input 
          type={type} 
          placeholder={type === "tel" ? "e.g. 9876543210" : placeholder} 
          value={value} 
          onChange={handleChange} 
          required={required}
          maxLength={type === "tel" ? 10 : undefined}
          className="mv-input" 
          style={{ paddingLeft: "2.5rem", paddingRight: right ? "2.75rem" : "0.875rem" }} 
        />
        {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

function PasswordField({ label = "Password", value, onChange, placeholder = "Enter password" }) {
  const [show, setShow] = useState(false);
  return (
    <InputField icon={Lock} label={label} type={show ? "text" : "password"} placeholder={placeholder}
      value={value} onChange={onChange}
      right={
        <button type="button" onClick={() => setShow(s => !s)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      } />
  );
}

function PrimaryBtn({ children, type = "button", onClick, loading = false, className = "" }) {
  return (
    <button type={type} onClick={onClick} disabled={loading}
      className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-bold shadow-sm shadow-blue-300 hover:shadow-md hover:from-blue-700 hover:to-blue-800 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 ${className}`}>
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : children}
    </button>
  );
}

function GoogleBtn({ onPrompt, loading = false }) {
  return (
    <button type="button" onClick={onPrompt} disabled={loading}
      className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 hover:border-slate-300 active:scale-[0.99] transition-all cursor-pointer shadow-sm disabled:opacity-60">
      {loading ? (
        <svg className="animate-spin h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 48 48">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.9 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/>
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16.1 19 13 24 13c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.3 35.5 26.8 36.5 24 36.5c-5.2 0-9.6-3.1-11.3-7.6l-6.6 5C9.6 39.4 16.3 44 24 44z"/>
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.9 2.5-2.6 4.6-4.8 6.1l6.2 5.2C37.9 39.5 44 34.5 44 24c0-1.2-.1-2.3-.4-3.5z"/>
        </svg>
      )}
      Continue with Google
    </button>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-slate-200" />
      <span className="text-xs text-slate-400 font-medium">or</span>
      <div className="flex-1 h-px bg-slate-200" />
    </div>
  );
}

function StepBar({ current, total }) {
  return (
    <div className="flex gap-1.5 mb-6">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= current ? "bg-blue-600" : "bg-slate-200"}`} />
      ))}
    </div>
  );
}

function ErrorBox({ msg }) {
  if (!msg) return null;
  return (
    <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-100 rounded-xl">
      <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
      <p className="text-xs text-red-600 font-medium">{msg}</p>
    </div>
  );
}

function AuthShell({ children, onBack }) {
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <style>{FONTS}</style>
      
      {/* Left decorative panel (Premium Brand Showcase) */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-12 shrink-0">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-blue-600/30 to-indigo-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-cyan-600/20 to-blue-600/10 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/4 pointer-events-none" />
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-500/20">
            <Activity size={28} className="text-white" />
          </div>
          <span className="text-2xl font-black text-white tracking-tight">MediVerse</span>
        </div>
        
        <div className="relative z-10 space-y-8 mb-12">
          <h2 className="text-5xl font-extrabold text-white leading-[1.15] tracking-tight">
            Healthcare<br/>reimagined for<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">the digital era.</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-md leading-relaxed font-medium">
            Join the world's most advanced, secure, and unified platform for patients, doctors, and medical centers.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-4 max-w-lg">
            {[
              { icon: ShieldCheck, label: "Bank-grade Security" },
              { icon: HeartPulse, label: "Live Vitals Tracking" },
              { icon: Ambulance, label: "Instant SOS Response" },
              { icon: Activity, label: "Smart Diagnostics" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="bg-white/5 p-2 rounded-xl backdrop-blur-sm border border-white/10"><f.icon size={18} className="text-blue-400" /></div>
                <span className="text-sm font-semibold text-slate-300">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-blue-200/60 text-xs">© 2026 MediVerse AI · Intelligent Healthcare Ecosystem</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-8 overflow-y-auto mv-scroll">
        <div className="w-full max-w-[420px] mv-fade-up">
          <div className="lg:hidden mb-8"><Logo /></div>
          {onBack && (
            <button onClick={onBack} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 mb-5 cursor-pointer transition-colors font-medium">
              <ArrowLeft size={14} /> Back
            </button>
          )}
          {children}
          <div className="mt-8 text-center">
            <button type="button" onClick={() => { localStorage.clear(); showToast('All local browser demo data wiped. You have a completely clean slate!', 'success'); setTimeout(()=>window.location.reload(), 1500); }} className="text-xs text-slate-400 hover:text-slate-600 underline cursor-pointer">Reset All Local Demo Data</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════ 1. LOGIN ══════════════ */
function LoginPage({ go }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { prompt } = useGoogleSignIn(async (credential) => {
    const payload = decodeJwt(credential);
    if (!payload) { setError("Google sign-in failed. Please try again."); return; }
    
    setGoogleLoading(true);
    try {
      const data = await apiCall("/google-login", { email: payload.email, name: payload.name });
      setGoogleLoading(false);
      go("success", { user: data.user });
    } catch (err) {
      setGoogleLoading(false);
      if (err.message.includes("Account not found")) {
        go("register", { prefillEmail: payload.email, prefillName: payload.name });
      } else {
        setError(err.message || "Google sign-in error");
      }
    }
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);

    if (!email || !password) { setError("Please enter your email and password."); setLoading(false); return; }

    try {
      const data = await apiCall("/login", { email, password });
      setLoading(false);
      go("success", { user: data.user });
    } catch (err) {
      setLoading(false);
      if (err.data && err.data.userId) {
        // Account not verified
        go("otp", { 
          userId: err.data.userId, 
          email: email, 
          isEmailVerified: err.data.isEmailVerified, 
          isPhoneVerified: err.data.isPhoneVerified,
          role: err.data.role
        });
      } else {
        setError(err.message);
      }
    }
  };

  return (
    <AuthShell>
      <div className="mb-8">
        <h1 className="mv-display text-2xl font-extrabold text-slate-800">Welcome back 👋</h1>
        <p className="text-sm text-slate-500 mt-1.5">Sign in to continue to your MediVerse dashboard</p>
      </div>
      <form onSubmit={handleLogin} className="space-y-4">
        <InputField icon={Mail} label="Email address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <PasswordField label="Password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
        
        <div className="flex justify-end">
          <button type="button" onClick={() => go("forgot")} className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer">
            Forgot password?
          </button>
        </div>
        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}>Sign in <ArrowRight size={15} /></PrimaryBtn>
      </form>
      <Divider />
      <GoogleBtn onPrompt={() => { setError(""); prompt(); }} loading={googleLoading} />
      <p className="text-center text-sm text-slate-500 mt-6">
        Don't have an account?{" "}
        <button onClick={() => go("register")} className="text-blue-600 font-bold hover:underline cursor-pointer">Create one free</button>
      </p>
    </AuthShell>
  );
}

/* ══════════════ 2. REGISTER ══════════════ */
const ROLES = [
  { id: "patient",  label: "Patient",        icon: HeartPulse,  desc: "Personal health records & appointments" },
  { id: "medical",  label: "Medical Center", icon: Stethoscope, desc: "Pharmacy / clinic management" },
  { id: "hospital", label: "Hospital",       icon: Building2,   desc: "Full hospital operations" },
  { id: "clinic",   label: "Clinic",         icon: Building2,        desc: "Complete clinic & doctor management" },
];

function RegisterPage({ go, prefillEmail = "", prefillName = "" }) {
  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { prompt } = useGoogleSignIn((credential) => {
    const payload = decodeJwt(credential);
    if (!payload) { setError("Google sign-in failed. Please try again."); return; }
    // Google sign-in routes directly to profile mapping
    go("profile", { role, email: payload.email, password: "__google__", googleSignIn: true, googleName: payload.name });
  });

  const strength = (() => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  })();
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-blue-400", "bg-emerald-500"][strength];

  const handleNext = (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password || !confirmPw) { setError("Please fill all fields."); return; }
    if (strength < 2) { setError("Password too weak — use 8+ chars, a number and uppercase letter."); return; }
    if (password !== confirmPw) { setError("Passwords do not match."); return; }
    // Check if account exists will be handled by the backend during final registration step
    setLoading(true);
    setTimeout(() => { setLoading(false); go("profile", { role, email, password }); }, 400);
  };

  return (
    <AuthShell onBack={() => go("login")}>
      <div className="mb-6">
        <h1 className="mv-display text-2xl font-extrabold text-slate-800">Create your account</h1>
        <p className="text-sm text-slate-500 mt-1.5">Join MediVerse AI — free and takes under a minute</p>
      </div>

      {/* Role cards */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        {ROLES.map(r => (
          <button key={r.id} type="button" onClick={() => setRole(r.id)}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${role === r.id ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}>
            <r.icon size={20} />
            <span className="text-[10px] font-bold leading-tight">{r.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleNext} className="space-y-4">
        <InputField icon={Mail} label="Email address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <div>
          <PasswordField label="Create password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters" />
          {password.length > 0 && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1">
                {[1,2,3,4].map(i => <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : "bg-slate-200"}`} />)}
              </div>
              <p className="text-[11px] text-slate-400">Strength: <span className="font-semibold text-slate-600">{strengthLabel}</span></p>
            </div>
          )}
        </div>
        <PasswordField label="Confirm password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder="Re-enter password" />
        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}>Continue — Set up profile <ArrowRight size={15} /></PrimaryBtn>
      </form>
      <Divider />
      <GoogleBtn onPrompt={() => { setError(""); prompt(); }} loading={googleLoading} />
      <p className="text-center text-xs text-slate-400 mt-3">Google sign-in will take you to role profile setup</p>
      <p className="text-center text-sm text-slate-500 mt-3">
        Already have an account?{" "}
        <button onClick={() => go("login")} className="text-blue-600 font-bold hover:underline cursor-pointer">Sign in</button>
      </p>
    </AuthShell>
  );
}

/* ══════════════ 3a. PATIENT PROFILE ══════════════ */
const BLOOD_GROUPS = ["A+","A−","B+","B−","AB+","AB−","O+","O−"];

function PatientProfilePage({ credentials, go }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [address, setAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [allergies, setAllergies] = useState([""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const addAllergy = () => setAllergies(a => [...a, ""]);
  const removeAllergy = i => setAllergies(a => a.filter((_,idx) => idx !== i));
  const updateAllergy = (i, v) => setAllergies(a => a.map((x,idx) => idx === i ? v : x));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step === 0) {
      if (!name || !phone || !age || !address) { setError("Please fill all required fields."); return; }
      setError(""); setStep(1); return;
    }
    if (!bloodGroup) { setError("Please select your blood group."); return; }
    setError(""); setLoading(true);
    setTimeout(async () => {
      const profile = { role:"patient", email:credentials.email, password:credentials.password, confirmPassword:credentials.password, name, phone, age, address, bloodGroup, allergies:allergies.filter(a=>a.trim()) };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "patient", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 700);
  };

  return (
    <AuthShell onBack={step === 1 ? () => setStep(0) : () => go("register")}>
      <StepBar current={step} total={2} />
      <div className="mb-6">
        <div className="h-10 w-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4"><HeartPulse size={20} /></div>
        <h1 className="mv-display text-xl font-extrabold text-slate-800">{step === 0 ? "Personal Information" : "Health Profile"}</h1>
        <p className="text-sm text-slate-500 mt-1">{step === 0 ? "Tell us a bit about yourself" : "Help your doctors understand your health baseline"}</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 0 && (
          <>
            <InputField icon={User} label="Full Name" placeholder="e.g. Ananya Sharma" value={name} onChange={e => setName(e.target.value)} />
            <InputField icon={Phone} label="Mobile Number" type="tel" placeholder="+91 98XXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} />
            <InputField icon={Activity} label="Age" type="number" placeholder="e.g. 28" value={age} onChange={e => setAge(e.target.value)} />
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Home Address <span className="text-red-500">*</span></label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
                <textarea rows={3} placeholder="Street, area, city & pin code" required value={address} onChange={e => setAddress(e.target.value)}
                  className="mv-input resize-none" style={{ paddingLeft:"2.5rem", paddingTop:"0.65rem" }} />
              </div>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">Blood Group <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-4 gap-2">
                {BLOOD_GROUPS.map(bg => (
                  <button key={bg} type="button" onClick={() => setBloodGroup(bg)}
                    className={`py-2.5 rounded-xl text-sm font-extrabold border-2 transition-all cursor-pointer ${bloodGroup === bg ? "bg-red-500 border-red-500 text-white shadow-sm shadow-red-200" : "border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50"}`}>
                    {bg}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-600">Known Allergies <span className="text-slate-400 font-normal">(optional)</span></label>
                <button type="button" onClick={addAllergy} className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:text-blue-800 cursor-pointer"><Plus size={12} /> Add</button>
              </div>
              <div className="space-y-2">
                {allergies.map((a,i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <AlertCircle size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none" />
                      <input type="text" placeholder={`e.g. Penicillin, Dust, Peanuts`} value={a} onChange={e => updateAllergy(i, e.target.value)}
                        className="mv-input" style={{ paddingLeft:"2.5rem" }} />
                    </div>
                    {allergies.length > 1 && (
                      <button type="button" onClick={() => removeAllergy(i)} className="text-slate-300 hover:text-red-500 transition-colors cursor-pointer"><X size={16} /></button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}>
          {step === 0 ? <><span>Next — Health Profile</span><ArrowRight size={15} /></> : <><CheckCircle2 size={15} /><span>Create Account</span></>}
        </PrimaryBtn>
      </form>
    </AuthShell>
  );
}

/* ══════════════ 3b. MEDICAL CENTER PROFILE ══════════════ */
function MedicalProfilePage({ credentials, go }) {
  const [ownerName, setOwnerName] = useState("");
  const [medicalName, setMedicalName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!ownerName || !medicalName || !address || !phone) { setError("Please fill all required fields."); return; }
    setError(""); setLoading(true);
    setTimeout(async () => {
      const profile = { role:"medical", email:credentials.email, password:credentials.password, confirmPassword:credentials.password, name: ownerName, ownerName, medicalName, address, phone };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "medical", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 700);
  };

  return (
    <AuthShell onBack={() => go("register")}>
      <StepBar current={1} total={2} />
      <div className="mb-6">
        <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4"><Stethoscope size={20} /></div>
        <h1 className="mv-display text-xl font-extrabold text-slate-800">Medical Center Details</h1>
        <p className="text-sm text-slate-500 mt-1">Register your pharmacy or clinic on MediVerse</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField icon={User} label="Owner / Manager Name" placeholder="e.g. Sunil Yadav" value={ownerName} onChange={e => setOwnerName(e.target.value)} />
        <InputField icon={Stethoscope} label="Medical Shop / Clinic Name" placeholder="e.g. Apollo Pharmacy, Worli" value={medicalName} onChange={e => setMedicalName(e.target.value)} />
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Store Address <span className="text-red-500">*</span></label>
          <div className="relative">
            <MapPin size={15} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
            <textarea rows={3} placeholder="Full address — street, area, city & pin code" required value={address} onChange={e => setAddress(e.target.value)}
              className="mv-input resize-none" style={{ paddingLeft:"2.5rem", paddingTop:"0.65rem" }} />
          </div>
        </div>
        <InputField icon={Phone} label="Contact Number" type="tel" placeholder="+91 98XXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} />
        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}><CheckCircle2 size={15} /> Register Medical Center</PrimaryBtn>
      </form>
    </AuthShell>
  );
}

/* ══════════════ 3c. HOSPITAL PROFILE ══════════════ */
function HospitalProfilePage({ credentials, go }) {
  const [hospitalName, setHospitalName] = useState("");
  const [address, setAddress] = useState("");
  const [phones, setPhones] = useState(["", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const addPhone = () => setPhones(p => [...p, ""]);
  const removePhone = i => setPhones(p => p.filter((_,idx) => idx !== i));
  const updatePhone = (i, v) => setPhones(p => p.map((x,idx) => idx === i ? v : x));

  const handleSubmit = (e) => {
    e.preventDefault();
    const validPhones = phones.filter(p => p.trim());
    if (!hospitalName || !address || validPhones.length === 0) { setError("Please fill all required fields and at least one phone number."); return; }
    setError(""); setLoading(true);
    setTimeout(async () => {
      const profile = { role:"hospital", email:credentials.email, password:credentials.password, confirmPassword:credentials.password, name: hospitalName, hospitalName, address, phone: validPhones[0], phones:validPhones };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "hospital", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 700);
  };

  return (
    <AuthShell onBack={() => go("register")}>
      <StepBar current={1} total={2} />
      <div className="mb-6">
        <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4"><Building2 size={20} /></div>
        <h1 className="mv-display text-xl font-extrabold text-slate-800">Hospital Registration</h1>
        <p className="text-sm text-slate-500 mt-1">Add your hospital to the MediVerse network</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField icon={Building2} label="Hospital Name" placeholder="e.g. Lilavati Hospital & Research Centre" value={hospitalName} onChange={e => setHospitalName(e.target.value)} />
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Hospital Address <span className="text-red-500">*</span></label>
          <div className="relative">
            <MapPin size={15} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
            <textarea rows={3} placeholder="Full address — street, area, city & pin code" required value={address} onChange={e => setAddress(e.target.value)}
              className="mv-input resize-none" style={{ paddingLeft:"2.5rem", paddingTop:"0.65rem" }} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-600">Contact Numbers <span className="text-red-500">*</span></label>
            <button type="button" onClick={addPhone} className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:text-blue-800 cursor-pointer"><Plus size={12} /> Add Number</button>
          </div>
          <div className="space-y-2">
            {phones.map((p,i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input type="tel" placeholder={i===0 ? "Main reception" : i===1 ? "Emergency / ICU" : `Line ${i+1}`}
                    value={p} onChange={e => updatePhone(i, e.target.value)}
                    className="mv-input" style={{ paddingLeft:"2.5rem" }} />
                </div>
                {phones.length > 1 && (
                  <button type="button" onClick={() => removePhone(i)} className="text-slate-300 hover:text-red-500 transition-colors cursor-pointer"><X size={16} /></button>
                )}
              </div>
            ))}
          </div>
        </div>
        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}><CheckCircle2 size={15} /> Register Hospital</PrimaryBtn>
      </form>
    </AuthShell>
  );
}

/* ══════════════ 3d. CLINIC PROFILE ══════════════ */
function ClinicProfilePage({ credentials, go }) {
  const [clinicName, setClinicName] = useState(credentials.googleName || "");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clinicName || !ownerName || !phone || !address) { setError("Please fill all required fields."); return; }
    setError(""); setLoading(true);
    setTimeout(async () => {
      const profile = { role:"clinic", email:credentials.email, password:credentials.password, confirmPassword:credentials.password, name: clinicName, ownerName, address, phone };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "clinic", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 700);
  };

  return (
    <AuthShell onBack={() => go("register")}>
      <div className="text-center mb-8"><div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4"><Building2 size={24} /></div><h2 className="mv-display text-2xl font-bold text-slate-800">Clinic Profile</h2><p className="text-sm text-slate-500 mt-1">Set up your clinic's workspace</p></div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField icon={Building2} label="Clinic Name" placeholder="e.g. Bandra Wellness Clinic" value={clinicName} onChange={e=>setClinicName(e.target.value)} />
        <InputField icon={User} label="Owner / Manager Name" placeholder="e.g. Dr. Rohan Mehta" value={ownerName} onChange={e=>setOwnerName(e.target.value)} />
        <InputField icon={Phone} label="Primary Contact Number" type="tel" placeholder="10-digit mobile number" value={phone} onChange={e=>setPhone(e.target.value)} />
        <InputField icon={MapPin} label="Clinic Address" placeholder="Full street address" value={address} onChange={e=>setAddress(e.target.value)} />
        {error && <ErrorBox msg={error} />}
        <PrimaryBtn type="submit" loading={loading} className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-indigo-200 mt-2">Complete Registration</PrimaryBtn>
      </form>
    </AuthShell>
  );
}

/* ══════════════ 4. PROFILE ROUTER ══════════════ */
function ProfilePage({ credentials, go }) {
  if (credentials.role === "patient")  return <PatientProfilePage credentials={credentials} go={go} />;
  if (credentials.role === "medical")  return <MedicalProfilePage credentials={credentials} go={go} />;
  if (credentials.role === "hospital") return <HospitalProfilePage credentials={credentials} go={go} />;
  if (credentials.role === "clinic")   return <ClinicProfilePage credentials={credentials} go={go} />;
  return null;
}

/* ══════════════ 5. SUCCESS / WELCOME ══════════════ */
const ROLE_META = {
  patient:  { label:"Patient",        color:"rose",    icon:HeartPulse,  portal:"/patient.html" },
  medical:  { label:"Medical Center", color:"emerald", icon:Stethoscope, portal:"/medical.html" },
  hospital: { label:"Hospital",       color:"blue",    icon:Building2,   portal:"/hospital.html" },
  clinic:   { label:"Clinic",         color:"indigo",  icon:Building2,   portal:"/clinic.html" },
  doctor:   { label:"Doctor",         color:"indigo",  icon:User,        portal:"/doctor.html" },
};
const COLOR_MAP = {
  rose:    { bg:"bg-rose-50",    text:"text-rose-600",    btn:"from-rose-600 to-rose-700",       shadow:"shadow-rose-200" },
  emerald: { bg:"bg-emerald-50", text:"text-emerald-600", btn:"from-emerald-600 to-emerald-700", shadow:"shadow-emerald-200" },
  blue:    { bg:"bg-blue-50",    text:"text-blue-600",    btn:"from-blue-600 to-blue-700",       shadow:"shadow-blue-200" },
  indigo:  { bg:"bg-indigo-50",  text:"text-indigo-600",  btn:"from-indigo-600 to-indigo-700",   shadow:"shadow-indigo-200" },
};

function SuccessPage({ user, go }) {
  const meta = ROLE_META[user.role] || ROLE_META.patient;
  const c = COLOR_MAP[meta.color];
  const Icon = meta.icon;
  const displayName = user.name || user.ownerName || user.hospitalName || user.email.split("@")[0];

  // Save session and auto-redirect
  useEffect(() => {
    localStorage.setItem("mediverse_session", JSON.stringify(user));
    const timer = setTimeout(() => {
      window.location.href = meta.portal;
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mv-root min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 flex items-center justify-center p-6">
      <style>{FONTS}</style>
      <div className="w-full max-w-md mv-fade-up">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400" />
          <div className="p-8 text-center">
            <div className={`h-20 w-20 rounded-3xl ${c.bg} ${c.text} flex items-center justify-center mx-auto mb-5`}>
              <CheckCircle2 size={36} />
            </div>
            <h1 className="mv-display text-2xl font-extrabold text-slate-800">Welcome, {displayName}! 🎉</h1>
            <p className="text-sm text-slate-500 mt-2">Your MediVerse account is ready.</p>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${c.bg} ${c.text} text-xs font-bold mt-3 border border-current/20`}>
              <Icon size={12} /> {meta.label} Account
            </span>

            {/* Profile summary */}
            <div className="mt-6 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left space-y-2.5">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">Account Summary</p>
              {[
                ["Email", user.email],
                user.phone && ["Phone", user.phone],
                user.age && ["Age", `${user.age} years`],
                user.bloodGroup && ["Blood Group", user.bloodGroup],
                user.medicalName && ["Store", user.medicalName],
                user.hospitalName && ["Hospital", user.hospitalName],
                user.phones?.length && ["Contact", user.phones[0]],
                user.allergies?.filter(a=>a).length && ["Allergies", user.allergies.filter(a=>a).join(", ")],
              ].filter(Boolean).map(([k, v]) => (
                <div key={k} className="flex justify-between text-xs">
                  <span className="text-slate-400 font-medium">{k}</span>
                  <span className={`font-bold text-right max-w-[60%] ${k === "Blood Group" ? "text-red-600" : k === "Allergies" ? "text-amber-600" : "text-slate-700"}`}>{v}</span>
                </div>
              ))}
            </div>

            {/* Auto redirect notice */}
            <div className={`mt-5 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl ${c.bg}`}>
              <svg className="animate-spin h-4 w-4 text-current opacity-70" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              <span className={`text-xs font-bold ${c.text}`}>Redirecting to your {meta.label} dashboard…</span>
            </div>
            <a href={meta.portal} className="mt-2 block text-xs text-slate-400 hover:text-blue-600 cursor-pointer transition-colors">
              Click here if not redirected automatically
            </a>
          </div>
        </div>
        <p className="text-center text-xs text-slate-400 mt-5">© 2026 MediVerse AI · Your data is encrypted and secure.</p>
      </div>
    </div>
  );
}


/* ══════════════ 6. FORGOT PASSWORD ══════════════ */
function ForgotPage({ go }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <AuthShell onBack={() => go("login")}>
      <div className="mb-6">
        <h1 className="mv-display text-2xl font-extrabold text-slate-800">Reset password</h1>
        <p className="text-sm text-slate-500 mt-1.5">We'll send a reset link to your registered email</p>
      </div>
      {sent ? (
        <div className="text-center space-y-4 py-4">
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto"><CheckCircle2 size={28} /></div>
          <p className="text-sm font-semibold text-slate-700">Reset link sent!</p>
          <p className="text-xs text-slate-400">Check your inbox at <b>{email}</b> and follow the instructions.</p>
          <button onClick={() => go("login")} className="text-sm text-blue-600 font-bold hover:underline cursor-pointer">Back to Sign In</button>
        </div>
      ) : (
        <form onSubmit={e => { e.preventDefault(); setLoading(true); setTimeout(() => { setLoading(false); setSent(true); }, 900); }} className="space-y-4">
          <InputField icon={Mail} label="Email address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          <PrimaryBtn type="submit" loading={loading}>Send Reset Link <ArrowRight size={15} /></PrimaryBtn>
        </form>
      )}
    </AuthShell>
  );
}

/* ══════════════ 6. OTP VERIFICATION PAGE ══════════════ */
function OtpVerificationPage({ context, go }) {
  const [emailOtp, setEmailOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);
  
  const { userId, email, isEmailVerified } = context;
  const [emailStatus, setEmailStatus] = useState(isEmailVerified);

  useEffect(() => {
    if (emailCooldown > 0) setTimeout(() => setEmailCooldown(c => c - 1), 1000);
  }, [emailCooldown]);

  const verifyEmail = async () => {
    if (!emailOtp || emailOtp.length !== 6) { setError("Enter a valid 6-digit email OTP."); return; }
    try {
      setLoading(true);
      const res = await apiCall("/verify-email-otp", { userId, otp: emailOtp });
      setEmailStatus(true);
      if (res.isVerified) go("success", { user: res.user || { role: context.role || "patient", email: context.email } });
      else go("login"); // Failsafe
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  const resendEmail = async () => {
    try {
      await apiCall("/resend-email-otp", { userId });
      setEmailCooldown(60);
      setError("New Email OTP sent!");
    } catch (err) { setError(err.message); }
  };

  if (emailStatus) {
    go("login");
    return null;
  }

  return (
    <AuthShell onBack={() => go("login")}>
      <div className="text-center mb-8">
        <h2 className="text-xl font-black text-slate-800">Email Verification</h2>
        <p className="text-sm text-slate-500 mt-1">Verify your email to secure your account.</p>
      </div>

      <ErrorBox msg={error} />

      <div className="space-y-6">
        {/* Email Verification */}
        <div className={`p-4 rounded-xl border ${emailStatus ? 'border-green-200 bg-green-50' : 'border-slate-200'}`}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-sm text-slate-700">Verify Email ({email})</h3>
            {emailStatus && <CheckCircle2 size={18} className="text-green-500" />}
          </div>
          {!emailStatus ? (
            <div className="flex gap-2">
              <input type="text" maxLength={6} placeholder="6-digit OTP" value={emailOtp} onChange={e => setEmailOtp(e.target.value)} className="mv-input flex-1" />
              <button onClick={verifyEmail} disabled={loading} className="px-4 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition">Verify</button>
            </div>
          ) : <p className="text-xs text-green-600 font-bold">Email successfully verified!</p>}
          {!emailStatus && (
            <button onClick={resendEmail} disabled={emailCooldown > 0} className="mt-2 text-xs text-blue-600 hover:underline">
              {emailCooldown > 0 ? `Resend in ${emailCooldown}s` : "Resend Email OTP"}
            </button>
          )}
        </div>
      </div>
    </AuthShell>
  );
}

/* ══════════════ ROOT ROUTER ══════════════ */
export default function MediVerseAuth() {
  const [page, setPage] = useState("login");
  const [ctx, setCtx] = useState({});

  const go = (dest, data = {}) => {
    setCtx(prev => ({ ...prev, ...data }));
    setPage(dest);
  };

  if (page === "login")    return <LoginPage go={go} />;
  if (page === "register") return <RegisterPage go={go} prefillEmail={ctx.prefillEmail || ""} prefillName={ctx.prefillName || ""} />;
  if (page === "profile")  return <ProfilePage credentials={ctx} go={go} />;
  if (page === "success")  return <SuccessPage user={ctx.user} go={go} />;
  if (page === "otp")      return <OtpVerificationPage context={ctx} go={go} />;
  if (page === "forgot")   return <ForgotPage go={go} />;
  return <LoginPage go={go} />;
}



