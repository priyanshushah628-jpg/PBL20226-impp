import React, { useState, useEffect } from "react";
import { BACKEND_URL } from "./apiConfig";
import {
  Mail, Lock, Eye, EyeOff, User, Phone, MapPin, Building2,
  ArrowRight, ArrowLeft, CheckCircle2, Sparkles, ShieldCheck,
  Activity, HeartPulse, Heart, Ambulance, Droplets, AlertCircle,
  Plus, Trash2, X, Stethoscope, Home, KeyRound, Check, Pill
} from "lucide-react";

/* ─── Editorial Design Fonts & Hairline Tokens ─── */
const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif; color: #181C1A; }
.mv-serif { font-family: 'Cormorant Garamond', Georgia, serif; letter-spacing: -0.015em; }
.mv-mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 300; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 300; animation: mv-pulse-line 3s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) both; }
.mv-input { 
  width: 100%; 
  padding: 0.75rem 1rem 0.75rem 2.75rem; 
  border-radius: 0.75rem; 
  border: 1px solid #DFD9CE; 
  font-size: 0.875rem; 
  color: #181C1A; 
  background: #FCFBF8; 
  outline: none; 
  transition: border-color 0.2s ease, box-shadow 0.2s ease; 
}
.mv-input:focus { 
  border-color: #9A6B42; 
  box-shadow: 0 0 0 3px rgba(154, 107, 66, 0.14); 
}
.mv-input::placeholder { color: #8A8D86; }
.mv-scroll::-webkit-scrollbar { width: 5px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #CFC7B8; border-radius: 8px; }
input[type="password"]::-ms-reveal, input[type="password"]::-ms-clear { display: none; }
`;

/* ─── Backend API Integration ─── */
const API_URL = `${BACKEND_URL}/api/auth`;

export const ROLE_NAMES = {
  patient: "Patient",
  medical: "Medical Center",
  clinic: "Clinic",
  hospital: "Hospital Admin",
  doctor: "Doctor",
  bloodbank: "Blood Bank",
  master_admin: "Master Admin",
  emergency: "Emergency"
};

const ROLE_EMAIL_PLACEHOLDERS = {
  patient: "you@example.com",
  medical: "pharmacy@mediverse.health",
  clinic: "clinic@mediverse.health",
  hospital: "admin@hospital.com",
  doctor: "doctor.rohan@hospital.com",
  master_admin: "master@mediverse.ai",
};

export const PRIMARY_ACCOUNTS = {
  "priyanshu.shah@somaiya.edu": { role: "patient", name: "Priyanshu Shah", password: "Admin@1234" },
  "priyanshushah628@gmail.com": { role: "medical", name: "Somaiya Medical Center", medicalName: "Somaiya Medical Center", password: "Admin@1234" },
  "chittorgarhjts@gmail.com": { role: "hospital", name: "Surana Hospital", hospitalName: "Surana Hospital", hospitalId: "HOSP-3", password: "Admin@1234" },
  "purvishah855@gmail.com": { role: "clinic", name: "Bhavya Clinic", clinicName: "Bhavya Clinic", clinicId: "CLINIC-15", password: "Admin@1234" },
  "doctor.rohan@hospital.com": {
    role: "doctor",
    name: "Dr. Rohan Mehta",
    doctorId: "DR-MV-1042",
    specialty: "Cardiology",
    department: "Cardiology",
    hospitalName: "Surana Hospital",
    hospitalId: "HOSP-3",
    password: "Admin@1234"
  },
  "master@mediverse.ai": {
    role: "master_admin",
    name: "Platform Owner (Master Admin)",
    password: "Admin@1234"
  }
};

export function sanitizeStoredSession() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (!raw) return;
    const sess = JSON.parse(raw);
    if (!sess || !sess.email) return;
    const emailLower = sess.email.trim().toLowerCase();
    if (PRIMARY_ACCOUNTS[emailLower]) {
      const primary = PRIMARY_ACCOUNTS[emailLower];
      const needsFix =
        sess.role !== primary.role ||
        (primary.hospitalName && sess.hospitalName !== primary.hospitalName) ||
        (primary.hospitalId && sess.hospitalId !== primary.hospitalId) ||
        (primary.clinicId && sess.clinicId !== primary.clinicId) ||
        (primary.clinicName && sess.clinicName !== primary.clinicName) ||
        (primary.medicalName && sess.medicalName !== primary.medicalName);
      if (needsFix) {
        const corrected = { ...sess, ...primary };
        delete corrected.password;
        localStorage.setItem("mediverse_session", JSON.stringify(corrected));
      }
    }
  } catch (e) {}
}

export function getKnownAccounts() {
  sanitizeStoredSession();
  try {
    const raw = localStorage.getItem("mediverse_registered_accounts");
    let result = {};
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach(acc => {
          if (acc && acc.email) {
            result[acc.email.trim().toLowerCase()] = acc;
          }
        });
      } else if (parsed && typeof parsed === "object") {
        result = parsed;
      }
    }
    const merged = {
      "doctor@mediverse.com": {
        role: "doctor",
        name: "Dr. Rohan Mehta",
        doctorId: "DOC-101",
        specialty: "Cardiology",
        department: "Cardiology",
        hospitalName: "Surana Hospital",
        hospitalId: "HOSP-3",
        password: "Demo@123"
      },
      ...result,
      ...PRIMARY_ACCOUNTS
    };
    return merged;
  } catch (e) {
    return { ...PRIMARY_ACCOUNTS };
  }
}

export function saveRegisteredAccount(email, accountData) {
  if (!email) return;
  const key = email.trim().toLowerCase();
  if (PRIMARY_ACCOUNTS[key]) {
    accountData = { ...accountData, ...PRIMARY_ACCOUNTS[key] };
  }
  try {
    const raw = localStorage.getItem("mediverse_registered_accounts");
    let current = {};
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach(a => { if (a && a.email) current[a.email.trim().toLowerCase()] = a; });
        } else if (typeof parsed === "object") {
          current = parsed;
        }
      } catch(e) {}
    }
    current[key] = { ...(current[key] || {}), ...accountData };
    if (PRIMARY_ACCOUNTS[key]) {
      current[key] = { ...current[key], ...PRIMARY_ACCOUNTS[key] };
    }
    localStorage.setItem("mediverse_registered_accounts", JSON.stringify(current));
  } catch (e) {}
}

function formatPersonName(name, email) {
  if (name && typeof name === "string") {
    const trimmed = name.trim();
    if (trimmed && !trimmed.toLowerCase().includes("demo")) {
      return trimmed;
    }
  }
  if (!email) return "User";
  const userPart = email.split("@")[0].toLowerCase();
  if (userPart.includes("priyanshu")) {
    return "Priyanshu Shah";
  }
  const cleaned = userPart.replace(/[0-9]/g, "").replace(/[._-]/g, " ").trim();
  if (cleaned) {
    return cleaned.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  }
  return email.split("@")[0];
}

async function apiCall(endpoint, payload) {
  try {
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
  } catch (err) {
    if (err.data) throw err;
    // Friendly graceful fallback for standalone client demos if backend is not started
    if (err.message && (err.message.includes("Failed to fetch") || err.message.includes("NetworkError"))) {
      console.warn("Backend server not detected at localhost:5000. Activating offline demo sandbox.");
      if (endpoint === "/login") {
        const emailLower = (payload.email || "").toLowerCase().trim();
        const knownAccounts = getKnownAccounts();
        const existingAcc = knownAccounts[emailLower];
        const selectedRole = payload.role;

        if (!existingAcc) {
          const roleLabel = selectedRole ? (ROLE_NAMES[selectedRole] || selectedRole) : "";
          const err = new Error(
            roleLabel
              ? `Offline mode: Backend server unreachable and no local ${roleLabel} account found for this email. Please create an account.`
              : `Offline mode: Backend server unreachable and no local account found for this email. Please create an account.`
          );
          err.data = { notFound: true, expectedRole: selectedRole, offlineFallback: true };
          throw err;
        }

        // Strict password verification against the account's registered password
        const enteredPw = payload.password || "";
        const expectedPw = existingAcc.password;
        const pwMatch = expectedPw ? (enteredPw === expectedPw) : (enteredPw.length >= 6);
        if (!pwMatch) {
          const err = new Error("Incorrect password. Please try again or reset your password.");
          err.data = { wrongPassword: true };
          throw err;
        }

        // Enforce strict role-portal matching uniformly for ALL accounts (no silent role flipping)
        if (selectedRole && existingAcc.role !== selectedRole) {
          const expectedName = ROLE_NAMES[selectedRole] || selectedRole;
          const actualName = ROLE_NAMES[existingAcc.role] || existingAcc.role;
          const err = new Error(
            `This email is registered as ${actualName}, not as ${expectedName}. Please create an account for ${expectedName} or switch to the ${actualName} portal.`
          );
          err.data = { roleMismatch: true, registeredRole: existingAcc.role, expectedRole: selectedRole };
          throw err;
        }

        const mockRole = existingAcc.role;
        const personName = formatPersonName(existingAcc.name || payload.name, payload.email);
        let userObj = {
          id: existingAcc.id || ("user-" + Date.now()),
          email: emailLower,
          name: mockRole === "medical" ? (existingAcc.medicalName || existingAcc.name || "Medical Center") : personName,
          role: mockRole,
          accountStatus: "active",
          isVerified: true,
          isOfflineFallback: true
        };

        if (mockRole === "patient") {
          userObj = {
            ...userObj,
            name: existingAcc.name || personName,
            age: payload.age || existingAcc?.age || "28",
            gender: payload.gender || existingAcc?.gender || "Male",
            bloodGroup: payload.bloodGroup || existingAcc?.bloodGroup || "O+",
            phone: payload.phone || existingAcc?.phone || "+91 98000 00001",
            address: payload.address || existingAcc?.address || "Mumbai, Maharashtra",
            allergies: existingAcc?.allergies || ["Penicillin", "Peanuts"]
          };
        } else if (mockRole === "medical") {
          userObj = {
            ...userObj,
            name: existingAcc?.medicalName || existingAcc?.name || "Somaiya Medical Center",
            medicalName: existingAcc?.medicalName || existingAcc?.name || "Somaiya Medical Center",
            ownerName: existingAcc?.ownerName || personName,
            phone: existingAcc?.phone || "+91 98000 00002",
            address: existingAcc?.address || "Somaiya Vidyavihar, Mumbai",
            manager: existingAcc?.manager || existingAcc?.ownerName || personName
          };
        } else if (mockRole === "hospital") {
          userObj = {
            ...userObj,
            name: existingAcc?.hospitalName || existingAcc?.name || "Surana Hospital",
            hospitalName: existingAcc?.hospitalName || existingAcc?.name || "Surana Hospital",
            hospitalId: existingAcc?.hospitalId || "HOSP-3",
            admin: existingAcc?.admin || personName || "Hospital Admin",
            phone: existingAcc?.phone || "+91 98000 00003",
            address: existingAcc?.address || "Kandivali West, Mumbai"
          };
        } else if (mockRole === "clinic") {
          userObj = {
            ...userObj,
            name: existingAcc?.clinicName || existingAcc?.name || "Bhavya Clinic",
            clinicName: existingAcc?.clinicName || existingAcc?.name || "Bhavya Clinic",
            clinicId: existingAcc?.clinicId || "CLINIC-15",
            admin: existingAcc?.admin || personName || "Clinic Admin",
            phone: existingAcc?.phone || "+91 98000 00004",
            address: existingAcc?.address || "Mumbai, Maharashtra"
          };
        } else if (mockRole === "doctor") {
          userObj = {
            ...userObj,
            name: existingAcc?.name || personName || "Dr. Rohan Mehta",
            doctorId: existingAcc?.doctorId || "DR-MV-1042",
            specialty: existingAcc?.specialty || "Cardiology",
            department: existingAcc?.department || existingAcc?.specialty || "Cardiology",
            hospitalName: existingAcc?.hospitalName || "Surana Hospital",
            hospitalId: existingAcc?.hospitalId || "HOSP-3",
            phone: existingAcc?.phone || "+91 98000 00005"
          };
        } else if (mockRole === "bloodbank") {
          userObj = {
            ...userObj,
            name: existingAcc?.bankName || existingAcc?.name || "Red Cross Central Blood Bank",
            bankId: existingAcc?.bankId || "BB-MUM-01",
            phone: existingAcc?.phone || "+91 98000 00007",
            address: existingAcc?.address || "Lamington Road, Mumbai"
          };
        } else if (mockRole === "master_admin") {
          userObj = {
            ...userObj,
            name: existingAcc?.name || "Platform Owner (Master Admin)",
            phone: existingAcc?.phone || "+91 99209 50401"
          };
        }

        saveRegisteredAccount(emailLower, userObj);
        return { user: userObj, token: "token-" + Date.now(), isOfflineFallback: true };
      }
      if (endpoint === "/validate-email") {
        return { valid: true, email: payload.email };
      }
      if (endpoint === "/register") {
        saveRegisteredAccount(payload.email, payload);
        return {
          userId: "demo-reg-" + Date.now(),
          email: payload.email,
          role: payload.role || "patient",
          isEmailVerified: false,
          isPhoneVerified: false
        };
      }
      if (endpoint === "/verify-email-otp") {
        const known = getKnownAccounts();
        const acc = known[(payload.email || "").toLowerCase()] || {};
        const verifiedRole = acc.role || "patient";
        const verifiedUser = {
          id: payload.userId || "demo-user-1",
          email: payload.email || acc.email || "verified@mediverse.health",
          role: verifiedRole,
          name: acc.name || formatPersonName("", payload.email)
        };
        saveRegisteredAccount(verifiedUser.email, verifiedUser);
        return {
          isVerified: true,
          user: verifiedUser,
          token: "token-" + Date.now()
        };
      }
      if (endpoint === "/resend-email-otp") {
        return { success: true };
      }
      if (endpoint === "/google-login") {
        const emailLower = (payload.email || "").toLowerCase().trim();
        const knownAccounts = getKnownAccounts();
        const existingAcc = knownAccounts[emailLower];
        const selectedRole = payload.role;

        if (!existingAcc) {
          const roleLabel = selectedRole ? (ROLE_NAMES[selectedRole] || selectedRole) : "";
          const err = new Error(
            roleLabel
              ? `No ${roleLabel} account found for this Google email. Please create an account.`
              : `No account found with this Google email. Please create an account.`
          );
          err.data = { notFound: true, expectedRole: selectedRole };
          throw err;
        }

        if (selectedRole && existingAcc.role !== selectedRole) {
          const expectedName = ROLE_NAMES[selectedRole] || selectedRole;
          const actualName = ROLE_NAMES[existingAcc.role] || existingAcc.role;
          const err = new Error(
            `This Google account is registered as ${actualName}, not as ${expectedName}. Please create an account for ${expectedName} or switch to the ${actualName} portal.`
          );
          err.data = { roleMismatch: true, registeredRole: existingAcc.role, expectedRole: selectedRole };
          throw err;
        }

        const mockRole = existingAcc.role;
        const personName = formatPersonName(payload.name || existingAcc.name, payload.email);
        const userObj = {
          id: existingAcc.id || ("user-g-" + Date.now()),
          email: payload.email,
          name: mockRole === "medical" ? (existingAcc.medicalName || existingAcc.name || "Somaiya Medical Center") : personName,
          medicalName: mockRole === "medical" ? (existingAcc.medicalName || "Somaiya Medical Center") : undefined,
          ownerName: personName,
          role: mockRole,
          accountStatus: "active",
          isVerified: true
        };
        saveRegisteredAccount(payload.email, userObj);

        return {
          token: "demo-jwt-g-" + Date.now(),
          user: userObj
        };
      }
      if (endpoint === "/forgot-password") {
        console.log(`\n======================================`);
        console.log(`[DEMO] PASSWORD RESET OTP FOR ${payload.email}: 123456`);
        console.log(`======================================\n`);
        return {
          success: true,
          message: "Password reset OTP sent to your registered email.",
          email: payload.email
        };
      }
      if (endpoint === "/verify-reset-otp") {
        return {
          success: true,
          message: "OTP verified successfully."
        };
      }
      if (endpoint === "/reset-password") {
        return {
          success: true,
          message: "Password has been reset successfully. Old password has been permanently erased."
        };
      }
    }
    throw err;
  }
}

/* ─── Google Sign-In ─── */
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "422542765771-imtn5vp738l1gjc1jvloc2iv22t14fmq.apps.googleusercontent.com";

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
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (resp) => {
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
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed()) {
          console.warn("[GSI] Notification not displayed:", notification.getNotDisplayedReason());
        }
      });
    } else {
      console.warn("[GSI] Google Accounts SDK not loaded");
    }
  };

  return { prompt };
}

/* ─── Shared UI primitives ─── */
function Logo({ dark = false }) {
  return (
    <a href="/" className="flex items-center gap-3 select-none cursor-pointer group">
      <div
        className={`h-9 w-9 rounded-full border flex items-center justify-center transition-colors duration-300 ${
          dark
            ? "border-[#C89B6E]/40 bg-[#1A201E] text-[#FCFBF8] group-hover:border-[#C89B6E]"
            : "border-[#181C1A]/20 bg-[#FCFBF8] text-[#181C1A] group-hover:border-[#9A6B42]"
        }`}
      >
        <span className="mv-serif text-sm font-semibold tracking-tight">MV</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={`mv-serif text-2xl font-semibold tracking-tight ${dark ? "text-[#FCFBF8]" : "text-[#181C1A]"}`}>
          MediVerse
        </span>
        <span className={`mv-serif italic text-xl font-medium ${dark ? "text-[#C89B6E]" : "text-[#9A6B42]"}`}>
          Ai
        </span>
      </div>
    </a>
  );
}

function InputField({ icon: Icon, label, type = "text", placeholder, value, onChange, right, required = true, hint, name, autoComplete, ...rest }) {
  const handleChange = (e) => {
    if (type === "tel") {
      e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
    }
    onChange(e);
  };

  return (
    <div>
      {label && (
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">
          {label}{required && <span className="text-[#A95335] ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <Icon size={16} strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8D86] pointer-events-none" />
        <input 
          type={type} 
          name={name}
          autoComplete={autoComplete}
          placeholder={type === "tel" ? "e.g. 9876543210" : placeholder} 
          value={value} 
          onChange={handleChange} 
          required={required}
          maxLength={type === "tel" ? 10 : undefined}
          className="mv-input" 
          style={{ paddingLeft: "2.75rem", paddingRight: right ? "2.75rem" : "1rem" }} 
          {...rest}
        />
        {right && <div className="absolute right-3.5 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {hint && <p className="text-[11px] text-[#8A8D86] mt-1">{hint}</p>}
    </div>
  );
}

function PasswordField({ label = "Password", value, onChange, placeholder = "Enter password", name, autoComplete = "new-password", ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <InputField 
      icon={Lock} 
      label={label} 
      type={show ? "text" : "password"} 
      placeholder={placeholder} 
      value={value} 
      name={name}
      autoComplete={autoComplete}
      onChange={onChange}
      right={
        <button 
          type="button" 
          onClick={() => setShow(s => !s)} 
          aria-label={show ? "Hide password" : "Show password"}
          className="text-[#8A8D86] hover:text-[#181C1A] transition-colors cursor-pointer"
        >
          {show ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
        </button>
      } 
      {...rest}
    />
  );
}

function PrimaryBtn({ children, type = "button", onClick, loading = false, className = "" }) {
  return (
    <button 
      type={type} 
      onClick={onClick} 
      disabled={loading}
      className={`w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs sm:text-sm font-semibold tracking-wide active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-60 ${className}`}
    >
      {loading ? (
        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : children}
    </button>
  );
}

function GoogleBtn({ onPrompt, loading = false }) {
  return (
    <button 
      type="button" 
      onClick={onPrompt} 
      disabled={loading}
      className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-full border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF]/70 hover:border-[#9A6B42]/50 text-[#181C1A] text-xs sm:text-sm font-semibold active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4 text-[#575B56]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <svg width="17" height="17" viewBox="0 0 48 48">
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
    <div className="relative my-6 text-center">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-[#DFD9CE]" />
      </div>
      <span className="mv-mono relative bg-[#FCFBF8] px-3 text-[10px] font-medium tracking-[0.18em] text-[#8A8D86] uppercase">
        OR CONTINUE WITH
      </span>
    </div>
  );
}

function StepBar({ current, total }) {
  return (
    <div className="flex gap-2 mb-6">
      {Array.from({ length: total }).map((_, i) => (
        <div 
          key={i} 
          className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= current ? "bg-[#2F5D50]" : "bg-[#EDE8DF]"}`} 
        />
      ))}
    </div>
  );
}

function ErrorBox({ msg }) {
  if (!msg) return null;
  return (
    <div className="flex items-start gap-2.5 p-3.5 bg-[#F9ECE8] border border-[#A95335]/35 rounded-xl mv-fade-up">
      <AlertCircle size={16} strokeWidth={1.5} className="text-[#A95335] shrink-0 mt-0.5" />
      <p className="text-xs text-[#7D3A22] font-semibold leading-relaxed">{msg}</p>
    </div>
  );
}

function AuthShell({ children, onBack }) {
  return (
    <div className="min-h-screen bg-[#F6F3EC] flex mv-root">
      <style>{FONTS}</style>
      
      {/* Left Obsidian Editorial Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#121716] relative overflow-hidden flex-col justify-between p-12 lg:p-16 shrink-0 border-r border-[#262B29]">
        {/* Architectural Concentric Rings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 480 480"
          className="absolute right-[-110px] top-1/2 -translate-y-1/2 w-[440px] h-[440px] opacity-25 pointer-events-none"
          fill="none"
        >
          <circle cx="240" cy="240" r="110" stroke="#C89B6E" strokeWidth="0.9" />
          <circle cx="240" cy="240" r="165" stroke="#5D9685" strokeWidth="0.8" strokeDasharray="4 6" />
          <circle cx="240" cy="240" r="220" stroke="#EAE3D6" strokeOpacity="0.45" strokeWidth="0.7" />
        </svg>

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between">
          <Logo dark={true} />
        </div>
        
        {/* Editorial Feature Highlights */}
        <div className="relative z-10 mt-14 mb-auto space-y-6 max-w-lg">
          <p className="mv-mono text-[10px] uppercase tracking-[0.22em] text-[#C89B6E]">
            Clinical Access &middot; Zero-Trust Portal
          </p>
          <h2 className="mv-serif text-4xl sm:text-5xl font-normal text-[#FCFBF8] leading-[1.08] tracking-tight">
            Intelligent Care, <br />
            <em className="italic text-[#C89B6E]">
              Effortlessly Unified
            </em>
          </h2>
          <p className="text-[#C7C4BC] text-sm sm:text-base leading-relaxed font-normal">
            Next-generation clinical platform uniting patients, specialists, hospital bed telemetry, and licensed pharmacies with calm precision.
          </p>
        </div>

        {/* Bottom Status */}
        <div className="relative z-10 flex items-center justify-between text-xs text-[#8A8D86] pt-6 border-t border-[#262B29]">
          <span>© 2026 MediVerse AI Inc.</span>
          <span className="mv-mono text-[10px] uppercase tracking-[0.16em] text-[#C7C4BC]">
            Unified Healthcare Platform
          </span>
        </div>
      </div>

      {/* Right Form Panel (#F6F3EC Warm Limestone Canvas) */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 overflow-y-auto mv-scroll bg-[#F6F3EC] relative">
        <div className="w-full max-w-[470px] mv-fade-up bg-[#FCFBF8] p-8 sm:p-10 rounded-[20px] border border-[#DFD9CE] shadow-[0_14px_36px_-14px_rgba(24,28,26,0.08)] relative z-10">
          
          <div className="lg:hidden mb-6 flex justify-between items-center pb-4 border-b border-[#DFD9CE]">
            <Logo />
            <a href="/" className="mv-mono text-[11px] uppercase tracking-wider font-semibold text-[#9A6B42] hover:text-[#181C1A]">
              Home
            </a>
          </div>

          {onBack && (
            <button 
              type="button"
              onClick={onBack} 
              className="inline-flex items-center gap-1.5 text-xs text-[#575B56] hover:text-[#181C1A] mb-5 cursor-pointer transition-colors font-semibold"
            >
              <ArrowLeft size={14} strokeWidth={1.5} /> Back
            </button>
          )}

          {children}

        </div>
      </div>
    </div>
  );
}

/* ══════════════ 1. LOGIN ══════════════ */
function LoginPage({ go }) {
  const [selectedRole, setSelectedRole] = useState("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { prompt } = useGoogleSignIn(async (credential) => {
    const payload = decodeJwt(credential);
    if (!payload) { setError("Google sign-in failed. Please try again."); return; }
    
    setGoogleLoading(true);
    const targetRole = selectedRole || "patient";

    try {
      const data = await apiCall("/google-login", { email: payload.email, name: payload.name, role: targetRole });
      setGoogleLoading(false);
      let userObj = data.user;
      if (data.token) {
        localStorage.setItem("mediverse_token", data.token);
        if (userObj?.email) localStorage.setItem(`token_${userObj.email}`, data.token);
      }
      go("success", { user: { ...userObj, token: data.token } });
    } catch (err) {
      setGoogleLoading(false);
      if (err.data?.notFound || (err.message && (err.message.includes("Account not found") || err.message.includes("No account found") || err.message.includes("create an account")))) {
        setError(err.message || `No ${ROLE_NAMES[targetRole] || targetRole} account found for this Google email. Please create an account.`);
      } else {
        setError(err.message || "Google sign-in error");
      }
    }
  });

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const roleParam = params.get("role");
      if (roleParam) {
        setSelectedRole(roleParam);
      }
    } catch (e) {}
  }, []);

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setPassword("");
    setShowPassword(false);
    setError("");
  };

  const handleEmailChange = (val) => {
    setEmail(val);
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);

    if (!email || !password) { 
      setError("Please enter your email and password."); 
      setLoading(false); 
      return; 
    }

    const emailTrimmed = email.trim().toLowerCase();
    const targetRole = selectedRole || (PRIMARY_ACCOUNTS[emailTrimmed]?.role || "patient");

    // Enforce strict role-portal matching before hitting backend (prevents backend silent role flip)
    const primaryAcc = PRIMARY_ACCOUNTS[emailTrimmed];
    if (primaryAcc && targetRole && primaryAcc.role !== targetRole) {
      const expectedName = ROLE_NAMES[targetRole] || targetRole;
      const actualName = ROLE_NAMES[primaryAcc.role] || primaryAcc.role;
      setLoading(false);
      setError(
        `This email is registered as ${actualName}, not as ${expectedName}. Please create an account for ${expectedName} or switch to the ${actualName} portal.`
      );
      return;
    }

    try {
      const data = await apiCall("/login", { email: emailTrimmed, password, role: targetRole });
      setLoading(false);
      let userObj = data.user || {};

      if (targetRole && userObj.role && userObj.role !== targetRole) {
        const expectedName = ROLE_NAMES[targetRole] || targetRole;
        const actualName = ROLE_NAMES[userObj.role] || userObj.role;
        setError(
          `This email is registered as ${actualName}, not as ${expectedName}. Please create an account for ${expectedName} or switch to the ${actualName} portal.`
        );
        return;
      }

      if (primaryAcc) {
        const canonicalMeta = { ...primaryAcc };
        delete canonicalMeta.password;
        userObj = { ...userObj, ...canonicalMeta };
      }

      if (data.token) {
        localStorage.setItem("mediverse_token", data.token);
        if (userObj?.email) localStorage.setItem(`token_${userObj.email}`, data.token);
      }
      go("success", { user: { ...userObj, token: data.token } });
    } catch (err) {
      setLoading(false);
      if (err.data && err.data.userId) {
        // Account not verified
        go("otp", { 
          userId: err.data.userId, 
          email: email.trim(), 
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
      <div className="mb-6">
        <p className="mv-mono text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] mb-1.5">
          Portal Sign In
        </p>
        <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">Welcome Back</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-6">
        {[
          { role: "patient", name: "Patient" },
          { role: "medical", name: "Medical Centers" },
          { role: "clinic", name: "Clinics" },
          { role: "hospital", name: "Hospital Admin" },
          { role: "doctor", name: "Hospital Doctor" },
          { role: "master_admin", name: "Master Admin" },
        ].map((d) => {
          const isSelected = selectedRole === d.role;
          return (
            <button
              key={d.role}
              type="button"
              onClick={() => handleSelectRole(d.role)}
              className={`py-2.5 px-2 rounded-xl text-center transition-all cursor-pointer text-xs ${
                isSelected
                  ? "border border-[#2F5D50] bg-[#E3ECE8] text-[#181C1A] font-semibold"
                  : "border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] font-medium hover:border-[#9A6B42]/55 hover:bg-[#EDE8DF]/50"
              }`}
            >
              {d.name}
            </button>
          );
        })}
      </div>

      {selectedRole === "doctor" && (
        <div className="mb-4 p-3.5 bg-[#EDE8DF]/70 border border-[#DFD9CE] rounded-xl text-xs text-[#181C1A] font-medium leading-relaxed">
          Hospital Doctor portal. Please enter the login email and password provisioned for you by your hospital administrator.
        </div>
      )}
      {selectedRole === "master_admin" && (
        <div className="mb-4 p-3.5 bg-[#E3ECE8]/65 border border-[#2F5D50]/25 rounded-xl text-xs text-[#181C1A] font-medium leading-relaxed">
          Platform Governance Console. Restricted to authorized Master Admin credentials provisioned on the ecosystem root plane.
        </div>
      )}
      
      <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
        {/* Hidden inputs to absorb browser autofill hooks */}
        <input type="text" name="fake_usernamestub" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
        <input type="password" name="fake_passwordstub" style={{ display: "none" }} tabIndex={-1} autoComplete="new-password" />

        <div>
          <label className="block text-[11px] font-semibold text-[#575B56] tracking-wider uppercase mb-1.5">
            EMAIL ADDRESS <span className="text-[#A95335]">*</span>
          </label>
          <input 
            type="email" 
            name="user_email_address"
            autoComplete="off"
            placeholder={ROLE_EMAIL_PLACEHOLDERS[selectedRole] || "you@example.com"} 
            value={email} 
            onChange={e => handleEmailChange(e.target.value)} 
            required
            className="w-full px-4 py-3 rounded-xl bg-[#FCFBF8] border border-[#DFD9CE] text-[#181C1A] text-sm placeholder:text-[#8A8D86] focus:outline-none focus:ring-2 focus:ring-[#9A6B42]/20 focus:border-[#9A6B42] transition-all"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-[11px] font-semibold text-[#575B56] tracking-wider uppercase">
              PASSWORD <span className="text-[#A95335]">*</span>
            </label>
            <button 
              type="button" 
              onClick={() => go("forgot")} 
              className="text-xs font-semibold text-[#9A6B42] hover:text-[#181C1A] hover:underline cursor-pointer transition-colors"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input 
              key={`login-password-${selectedRole}`}
              type={showPassword ? "text" : "password"} 
              name={`user_secret_password_${selectedRole}`}
              autoComplete="new-password"
              data-lpignore="true"
              data-form-type="other"
              placeholder="Enter password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
              className="w-full px-4 py-3 pr-10 rounded-xl bg-[#FCFBF8] border border-[#DFD9CE] text-[#181C1A] text-sm placeholder:text-[#8A8D86] focus:outline-none focus:ring-2 focus:ring-[#9A6B42]/20 focus:border-[#9A6B42] transition-all"
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(s => !s)} 
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A8D86] hover:text-[#181C1A] transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        <ErrorBox msg={error} />

        {error && selectedRole !== "master_admin" && (error.toLowerCase().includes("create an account") || error.toLowerCase().includes("not found")) && (
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => go("register", { prefillEmail: email, initialRole: selectedRole })}
              className="w-full py-2.5 px-4 rounded-full bg-[#EDE8DF] hover:bg-[#E3ECE8] border border-[#DFD9CE] text-[#181C1A] font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Create {ROLE_NAMES[selectedRole] || "New"} Account</span>
              <ArrowRight size={13} strokeWidth={1.5} className="text-[#9A6B42]" />
            </button>
          </div>
        )}

        {error && error.includes("switch to") && (() => {
          const switchTail = (error.split("switch to")[1] || error);
          const targetRole = switchTail.includes("Master Admin")
            ? "master_admin"
            : switchTail.includes("Medical Center")
            ? "medical"
            : switchTail.includes("Clinic")
            ? "clinic"
            : switchTail.includes("Hospital Admin")
            ? "hospital"
            : switchTail.includes("Doctor")
            ? "doctor"
            : "patient";
          const targetLabel = targetRole === "master_admin"
            ? "Master Admin"
            : targetRole === "medical"
            ? "Medical Centers"
            : targetRole === "clinic"
            ? "Clinics"
            : targetRole === "hospital"
            ? "Hospital Admin"
            : targetRole === "doctor"
            ? "Hospital Doctor"
            : "Patient";
          return (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => handleSelectRole(targetRole)}
                className="w-full py-2.5 px-3 rounded-full bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#181C1A] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Switch to {targetLabel} Tab</span>
                <ArrowRight size={13} strokeWidth={1.5} />
              </button>
            </div>
          );
        })()}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs sm:text-sm font-semibold tracking-wide active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <>
              Sign In to Portal <ArrowRight size={15} strokeWidth={1.5} />
            </>
          )}
        </button>
      </form>

      <Divider />
      
      <GoogleBtn onPrompt={() => { setError(""); prompt(); }} loading={googleLoading} />
      
      <div className="text-center text-xs text-[#575B56] mt-6 font-medium">
        Don't have an account yet?{" "}
        <button 
          type="button"
          onClick={() => go("register")} 
          className="text-[#9A6B42] hover:text-[#181C1A] font-semibold hover:underline cursor-pointer transition-colors"
        >
          Create one free
        </button>
      </div>
    </AuthShell>
  );
}

/* ══════════════ 2. REGISTER ══════════════ */
const ROLES = [
  { id: "patient",  label: "Patient",        icon: HeartPulse,  desc: "Appointments & records" },
  { id: "medical",  label: "Pharmacy Store", icon: Stethoscope, desc: "Stock & prescription orders" },
  { id: "hospital", label: "Hospital",       icon: Building2,   desc: "Beds, staff & emergency" },
  { id: "clinic",   label: "Private Clinic", icon: Building2,   desc: "OPD queues & doctors" },
];

function RegisterPage({ go, prefillEmail = "", prefillName = "", initialRole = "" }) {
  const [role, setRole] = useState(() => {
    if (initialRole && ROLES.some(x => x.id === initialRole)) return initialRole;
    try {
      const params = new URLSearchParams(window.location.search);
      const r = params.get("role");
      if (r && ROLES.some(x => x.id === r)) return r;
    } catch (e) {}
    return "patient";
  });
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { prompt } = useGoogleSignIn((credential) => {
    const payload = decodeJwt(credential);
    if (!payload) { setError("Google sign-in failed. Please try again."); return; }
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
  const strengthColor = ["", "bg-[#A95335]", "bg-[#9A6B42]", "bg-[#5D9685]", "bg-[#2F5D50]"][strength];

  const handleNext = async (e) => {
    e.preventDefault();
    setError("");
    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail || !password || !confirmPw) { setError("Please fill all required fields."); return; }
    
    // 1. Check email format first
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(normalizedEmail)) {
      setError("Please enter a valid email address that you can access.");
      return;
    }

    if (strength < 2) { setError("Password too weak — use 8+ chars, a number, and uppercase letter."); return; }
    if (password !== confirmPw) { setError("Passwords do not match."); return; }
    
    setLoading(true);
    try {
      // 2. Validate email domain DNS/MX & database duplicate on backend
      await apiCall("/validate-email", { email: normalizedEmail });
      setLoading(false);
      go("profile", { role, email: normalizedEmail, password });
    } catch (err) {
      setLoading(false);
      setError(err.message || "Please enter a valid email address that you can access.");
    }
  };

  return (
    <AuthShell onBack={() => go("login")}>
      <div className="mb-6">
        <p className="mv-mono text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] mb-1.5">
          Account Provisioning
        </p>
        <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">Create your account</h1>
        <p className="text-xs text-[#575B56] mt-1">Select your role and initialize your clinical workspace</p>
      </div>

      {/* Role cards */}
      <div className="grid grid-cols-2 gap-2.5 mb-6">
        {ROLES.map(r => (
          <button 
            key={r.id} 
            type="button" 
            onClick={() => setRole(r.id)}
            className={`flex flex-col items-center gap-1.5 p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              role === r.id 
                ? "border-[#2F5D50] bg-[#E3ECE8] text-[#181C1A]" 
                : "border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:border-[#9A6B42]/55 hover:bg-[#EDE8DF]/40"
            }`}
          >
            <r.icon size={19} strokeWidth={1.35} className={role === r.id ? "text-[#2F5D50]" : "text-[#8A8D86]"} />
            <div>
              <div className="text-xs font-semibold leading-tight text-[#181C1A]">{r.label}</div>
              <div className="text-[10px] text-[#8A8D86] mt-0.5">{r.desc}</div>
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={handleNext} className="space-y-4">
        <InputField 
          icon={Mail} 
          label="Email Address" 
          type="email" 
          placeholder="you@example.com" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
        />
        
        <div>
          <PasswordField 
            label="Create Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            placeholder="Min. 8 characters" 
          />
          {password.length > 0 && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map(i => (
                  <div 
                    key={i} 
                    className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : "bg-[#EDE8DF]"}`} 
                  />
                ))}
              </div>
              <p className="text-[10px] text-[#8A8D86] font-medium">
                Password Strength: <span className="font-semibold text-[#181C1A]">{strengthLabel}</span>
              </p>
            </div>
          )}
        </div>

        <PasswordField 
          label="Confirm Password" 
          value={confirmPw} 
          onChange={e => setConfirmPw(e.target.value)} 
          placeholder="Re-enter password" 
        />
        
        <ErrorBox msg={error} />
        
        <PrimaryBtn type="submit" loading={loading}>
          Continue to Profile Setup <ArrowRight size={15} strokeWidth={1.5} />
        </PrimaryBtn>
      </form>

      <Divider />
      
      <GoogleBtn onPrompt={() => { setError(""); prompt(); }} loading={googleLoading} />
      
      <p className="text-center text-xs text-[#575B56] mt-6 font-medium">
        Already registered?{" "}
        <button type="button" onClick={() => go("login")} className="text-[#9A6B42] hover:text-[#181C1A] font-semibold hover:underline cursor-pointer transition-colors">
          Sign In
        </button>
      </p>
    </AuthShell>
  );
}

/* ══════════════ 3a. PATIENT PROFILE ══════════════ */
const BLOOD_GROUPS = ["A+","A−","B+","B−","AB+","AB−","O+","O−"];

function PatientProfilePage({ credentials, go }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(credentials.googleName || "");
  const [gender, setGender] = useState("Male");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [dob, setDob] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [address, setAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [allergies, setAllergies] = useState([""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const addAllergy = () => setAllergies(a => [...a, ""]);
  const removeAllergy = i => setAllergies(a => a.filter((_, idx) => idx !== i));
  const updateAllergy = (i, v) => setAllergies(a => a.map((x, idx) => idx === i ? v : x));

  const handleDobChange = (e) => {
    const val = e.target.value;
    setDob(val);
    if (val) {
      const birthYear = new Date(val).getFullYear();
      const currentYear = new Date().getFullYear();
      if (birthYear && currentYear >= birthYear) {
        setAge(String(currentYear - birthYear));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step === 0) {
      if (!name || !phone || !age || !address) { setError("Please fill all required fields."); return; }
      setError(""); setStep(1); return;
    }
    if (!bloodGroup) { setError("Please select your blood group."); return; }
    setError(""); setLoading(true);
    setTimeout(async () => {
      const profile = { 
        role: "patient", 
        email: (credentials.email || "").trim().toLowerCase(), 
        password: credentials.password, 
        confirmPassword: credentials.password, 
        name, 
        gender,
        phone, 
        age, 
        dob,
        height,
        weight,
        address, 
        bloodGroup, 
        allergies: allergies.filter(a => a.trim()) 
      };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "patient", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 600);
  };

  return (
    <AuthShell onBack={step === 1 ? () => setStep(0) : () => go("register")}>
      <StepBar current={step} total={2} />
      <div className="mb-6">
        <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center mb-3">
          <HeartPulse size={19} strokeWidth={1.35} />
        </div>
        <h1 className="mv-serif text-2xl font-semibold text-[#181C1A]">
          {step === 0 ? "Patient Information" : "Clinical Baseline"}
        </h1>
        <p className="text-xs text-[#575B56] mt-1">
          {step === 0 ? "Tell us your personal contact details" : "Blood group & known allergy triggers"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 0 && (
          <>
            <InputField icon={User} label="Full Legal Name" placeholder="e.g. Priyanshu Shah" value={name} onChange={e => setName(e.target.value)} />
            
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Gender <span className="text-[#A95335]">*</span></label>
              <div className="grid grid-cols-3 gap-2">
                {["Male", "Female", "Other"].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      gender === g
                        ? "bg-[#181C1A] border-[#181C1A] text-[#FCFBF8]"
                        : "border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] hover:border-[#9A6B42]/55 hover:bg-[#EDE8DF]/40"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <InputField icon={Phone} label="Mobile Number" type="tel" placeholder="+91 98XXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} />
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Date of Birth</label>
                <input 
                  type="date" 
                  value={dob} 
                  onChange={handleDobChange} 
                  className="mv-input text-xs" 
                  style={{ paddingLeft: "1rem" }} 
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Age <span className="text-[#A95335]">*</span></label>
                <input 
                  type="number" 
                  required
                  placeholder="e.g. 19" 
                  value={age} 
                  onChange={e => setAge(e.target.value)} 
                  className="mv-input text-xs" 
                  style={{ paddingLeft: "1rem" }} 
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Home Delivery Address <span className="text-[#A95335]">*</span></label>
              <div className="relative">
                <MapPin size={16} strokeWidth={1.5} className="absolute left-3.5 top-3.5 text-[#8A8D86] pointer-events-none" />
                <textarea 
                  rows={3} 
                  placeholder="Flat/House, building, street, area, city & pin code" 
                  required 
                  value={address} 
                  onChange={e => setAddress(e.target.value)}
                  className="mv-input resize-none" 
                  style={{ paddingLeft: "2.75rem", paddingTop: "0.75rem" }} 
                />
              </div>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-2">Blood Group <span className="text-[#A95335]">*</span></label>
              <div className="grid grid-cols-4 gap-2">
                {BLOOD_GROUPS.map(bg => (
                  <button 
                    key={bg} 
                    type="button" 
                    onClick={() => setBloodGroup(bg)}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                      bloodGroup === bg 
                        ? "bg-[#A95335] border-[#A95335] text-[#FCFBF8]" 
                        : "border-[#DFD9CE] bg-[#FCFBF8] text-[#181C1A] hover:border-[#A95335]/50 hover:bg-[#EDE8DF]/40"
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Height <span className="text-[#8A8D86] font-normal lowercase">(optional)</span></label>
                <input 
                  type="text" 
                  placeholder="e.g. 175 cm or 5'9''" 
                  value={height} 
                  onChange={e => setHeight(e.target.value)} 
                  className="mv-input text-xs" 
                  style={{ paddingLeft: "1rem" }} 
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Weight <span className="text-[#8A8D86] font-normal lowercase">(optional)</span></label>
                <input 
                  type="text" 
                  placeholder="e.g. 68 kg" 
                  value={weight} 
                  onChange={e => setWeight(e.target.value)} 
                  className="mv-input text-xs" 
                  style={{ paddingLeft: "1rem" }} 
                />
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[#575B56]">Known Drug Allergies <span className="text-[#8A8D86] font-normal lowercase">(optional)</span></label>
                <button type="button" onClick={addAllergy} className="flex items-center gap-1 text-xs text-[#2F5D50] font-semibold hover:text-[#181C1A] cursor-pointer">
                  <Plus size={12} strokeWidth={1.75} /> Add More
                </button>
              </div>
              <div className="space-y-2">
                {allergies.map((a, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <AlertCircle size={15} strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A6B42] pointer-events-none" />
                      <input 
                        type="text" 
                        placeholder="e.g. Penicillin, Sulfa drugs, Peanuts" 
                        value={a} 
                        onChange={e => updateAllergy(i, e.target.value)}
                        className="mv-input" 
                        style={{ paddingLeft: "2.75rem" }} 
                      />
                    </div>
                    {allergies.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeAllergy(i)} 
                        className="p-1.5 text-[#8A8D86] hover:text-[#A95335] transition-colors cursor-pointer"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <ErrorBox msg={error} />
        
        <PrimaryBtn type="submit" loading={loading}>
          {step === 0 ? <><span>Next: Health Profile</span><ArrowRight size={15} strokeWidth={1.5} /></> : <><CheckCircle2 size={15} strokeWidth={1.5} /><span>Complete Registration</span></>}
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
      const profile = { 
        role: "medical", 
        email: (credentials.email || "").trim().toLowerCase(), 
        password: credentials.password, 
        confirmPassword: credentials.password, 
        name: ownerName, 
        ownerName, 
        medicalName, 
        address, 
        phone 
      };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "medical", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 600);
  };

  return (
    <AuthShell onBack={() => go("register")}>
      <div className="mb-6">
        <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center mb-3">
          <Stethoscope size={19} strokeWidth={1.35} />
        </div>
        <h1 className="mv-serif text-2xl font-semibold text-[#181C1A]">Pharmacy / Medical Store</h1>
        <p className="text-xs text-[#575B56] mt-1">Enroll your dispensary to receive digital prescription dispatches</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField icon={User} label="Owner / Pharmacist Name" placeholder="e.g. Sunil Yadav" value={ownerName} onChange={e => setOwnerName(e.target.value)} />
        <InputField icon={Stethoscope} label="Store Name" placeholder="e.g. Apollo Pharmacy, Worli" value={medicalName} onChange={e => setMedicalName(e.target.value)} />
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Pharmacy Address <span className="text-[#A95335]">*</span></label>
          <div className="relative">
            <MapPin size={16} strokeWidth={1.5} className="absolute left-3.5 top-3.5 text-[#8A8D86] pointer-events-none" />
            <textarea 
              rows={3} 
              placeholder="Store address, shop no, street, pin code" 
              required 
              value={address} 
              onChange={e => setAddress(e.target.value)}
              className="mv-input resize-none" 
              style={{ paddingLeft: "2.75rem", paddingTop: "0.75rem" }} 
            />
          </div>
        </div>
        <InputField icon={Phone} label="Primary Contact Phone" type="tel" placeholder="+91 98XXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} />
        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}>
          <CheckCircle2 size={15} strokeWidth={1.5} /> Register Pharmacy Center
        </PrimaryBtn>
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
  const removePhone = i => setPhones(p => p.filter((_, idx) => idx !== i));
  const updatePhone = (i, v) => setPhones(p => p.map((x, idx) => idx === i ? v : x));

  const handleSubmit = (e) => {
    e.preventDefault();
    const validPhones = phones.filter(p => p.trim());
    if (!hospitalName || !address || validPhones.length === 0) { 
      setError("Please fill all required fields and at least one contact phone."); 
      return; 
    }
    setError(""); setLoading(true);
    setTimeout(async () => {
      const profile = { 
        role: "hospital", 
        email: (credentials.email || "").trim().toLowerCase(), 
        password: credentials.password, 
        confirmPassword: credentials.password, 
        name: hospitalName, 
        hospitalName, 
        address, 
        phone: validPhones[0], 
        phones: validPhones 
      };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "hospital", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 600);
  };

  return (
    <AuthShell onBack={() => go("register")}>
      <div className="mb-6">
        <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center mb-3">
          <Building2 size={19} strokeWidth={1.35} />
        </div>
        <h1 className="mv-serif text-2xl font-semibold text-[#181C1A]">Hospital Administration</h1>
        <p className="text-xs text-[#575B56] mt-1">Join the real-time bed telemetry and emergency care grid</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField icon={Building2} label="Hospital Entity Name" placeholder="e.g. Lilavati Hospital & Research Centre" value={hospitalName} onChange={e => setHospitalName(e.target.value)} />
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">Hospital Address <span className="text-[#A95335]">*</span></label>
          <div className="relative">
            <MapPin size={16} strokeWidth={1.5} className="absolute left-3.5 top-3.5 text-[#8A8D86] pointer-events-none" />
            <textarea 
              rows={3} 
              placeholder="Campus address, area, city, pin code" 
              required 
              value={address} 
              onChange={e => setAddress(e.target.value)}
              className="mv-input resize-none" 
              style={{ paddingLeft: "2.75rem", paddingTop: "0.75rem" }} 
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#575B56]">Emergency & Reception Lines <span className="text-[#A95335]">*</span></label>
            <button type="button" onClick={addPhone} className="flex items-center gap-1 text-xs text-[#2F5D50] font-semibold hover:text-[#181C1A] cursor-pointer">
              <Plus size={12} strokeWidth={1.75} /> Add Line
            </button>
          </div>
          <div className="space-y-2">
            {phones.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Phone size={15} strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8D86] pointer-events-none" />
                  <input 
                    type="tel" 
                    placeholder={i === 0 ? "Main Reception" : i === 1 ? "ICU / Trauma Emergency Desk" : `Hotline ${i+1}`}
                    value={p} 
                    onChange={e => updatePhone(i, e.target.value)}
                    className="mv-input" 
                    style={{ paddingLeft: "2.75rem" }} 
                  />
                </div>
                {phones.length > 1 && (
                  <button type="button" onClick={() => removePhone(i)} className="p-1.5 text-[#8A8D86] hover:text-[#A95335] cursor-pointer">
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}>
          <CheckCircle2 size={15} strokeWidth={1.5} /> Register Hospital Workspace
        </PrimaryBtn>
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
      const profile = { 
        role: "clinic", 
        email: (credentials.email || "").trim().toLowerCase(), 
        password: credentials.password, 
        confirmPassword: credentials.password, 
        name: clinicName, 
        ownerName, 
        address, 
        phone 
      };
      try {
        const data = await apiCall("/register", profile);
        setLoading(false);
        go("otp", { userId: data.userId, email: data.email, role: "clinic", isEmailVerified: false, isPhoneVerified: false });
      } catch(err) {
        setLoading(false);
        setError(err.message);
      }
    }, 600);
  };

  return (
    <AuthShell onBack={() => go("register")}>
      <div className="mb-6">
        <div className="h-10 w-10 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center mb-3">
          <Building2 size={19} strokeWidth={1.35} />
        </div>
        <h1 className="mv-serif text-2xl font-semibold text-[#181C1A]">Clinic & Practice Setup</h1>
        <p className="text-xs text-[#575B56] mt-1">Configure your multi-doctor outpatient clinic</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField icon={Building2} label="Clinic Name" placeholder="e.g. Bandra Wellness Clinic" value={clinicName} onChange={e => setClinicName(e.target.value)} />
        <InputField icon={User} label="Medical Director / Owner" placeholder="e.g. Dr. Sneha Patil" value={ownerName} onChange={e => setOwnerName(e.target.value)} />
        <InputField icon={Phone} label="Primary Reception Contact" type="tel" placeholder="10-digit mobile number" value={phone} onChange={e => setPhone(e.target.value)} />
        <InputField icon={MapPin} label="Clinic Address" placeholder="Street, landmark, city" value={address} onChange={e => setAddress(e.target.value)} />
        <ErrorBox msg={error} />
        <PrimaryBtn type="submit" loading={loading}>
          <CheckCircle2 size={15} strokeWidth={1.5} /> Complete Clinic Setup
        </PrimaryBtn>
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
  patient:      { label: "Patient",                 color: "blue",    icon: HeartPulse,  portal: "/patient" },
  medical:      { label: "Medical Store",           color: "emerald", icon: Stethoscope, portal: "/medical" },
  hospital:     { label: "Hospital Admin",          color: "indigo",  icon: Building2,   portal: "/hospital" },
  clinic:       { label: "Clinic",                  color: "sky",     icon: Building2,   portal: "/clinic" },
  doctor:       { label: "Doctor",                  color: "indigo",  icon: User,        portal: "/doctor" },
  bloodbank:    { label: "Blood Bank Service",      color: "red",     icon: Droplets,    portal: "/bloodbank" },
  master_admin: { label: "Master Admin",            color: "slate",   icon: ShieldCheck, portal: "/admin.html" },
};

function SuccessPage({ user }) {
  const emailLower = (user?.email || "").toLowerCase().trim();
  const primaryAcc = PRIMARY_ACCOUNTS[emailLower];
  const effectiveRole = primaryAcc ? primaryAcc.role : (user?.role || "patient");
  const primaryMeta = primaryAcc ? { ...primaryAcc } : {};
  delete primaryMeta.password;

  const effectiveUser = {
    ...user,
    ...primaryMeta,
    role: effectiveRole,
    name:
      effectiveRole === "hospital"
        ? (primaryMeta.hospitalName || user?.hospitalName || user?.name || "Surana Hospital")
        : effectiveRole === "medical"
        ? (primaryMeta.medicalName || user?.medicalName || user?.name || "Medical Center")
        : effectiveRole === "clinic"
        ? (primaryMeta.clinicName || user?.clinicName || user?.name || "Clinic")
        : (primaryMeta.name || user?.name || "User"),
  };
  const meta = ROLE_META[effectiveRole] || ROLE_META.patient;
  const displayName =
    effectiveRole === "medical" || effectiveRole === "hospital" || effectiveRole === "clinic"
      ? effectiveUser.name
      : formatPersonName(effectiveUser.name, effectiveUser.email);

  useEffect(() => {
    localStorage.setItem("mediverse_session", JSON.stringify({ ...effectiveUser, name: displayName }));
    const timer = setTimeout(() => {
      window.location.href = meta.portal;
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F3EC] flex flex-col items-center justify-center p-6 sm:p-12 mv-root relative">
      <style>{FONTS}</style>
      
      {/* Brand Logo at Top */}
      <div className="mb-6">
        <Logo />
      </div>

      {/* Centered Ivory Card */}
      <div className="w-full max-w-[460px] bg-[#FCFBF8] p-8 sm:p-10 rounded-[20px] border border-[#DFD9CE] shadow-[0_14px_36px_-14px_rgba(24,28,26,0.08)] mv-fade-up">
        <div className="text-center space-y-6">
          <div>
            <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">
              Welcome to MediVerse
            </h1>
            <p className="text-sm text-[#575B56] mt-2 font-medium">
              Hello, <span className="text-[#181C1A] font-semibold">{displayName}</span>
            </p>
          </div>

          <div className="bg-[#EDE8DF]/55 border border-[#DFD9CE] rounded-xl p-4 sm:p-5 flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-[#575B56]">Assigned Role</span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E3ECE8] border border-[#2F5D50]/20 text-[#2F5D50] text-xs font-semibold">
              <ShieldCheck size={14} strokeWidth={1.5} className="text-[#2F5D50]" /> {meta.label.replace(" Service", "").replace(" Store", "")}
            </span>
          </div>

          <div className="flex items-center justify-center gap-2.5 p-3.5 sm:p-4 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl text-[#181C1A] text-xs sm:text-sm font-medium">
            <svg className="animate-spin h-4 w-4 text-[#9A6B42]" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Redirecting to {meta.label.replace(" Service", "").replace(" Store", "")} Dashboard...
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════ 6. FORGOT PASSWORD ══════════════ */
function ForgotPage({ go }) {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password, 3: Success
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const strength = (() => {
    let s = 0;
    if (newPassword.length >= 8) s++;
    if (/[A-Z]/.test(newPassword)) s++;
    if (/[0-9]/.test(newPassword)) s++;
    if (/[^A-Za-z0-9]/.test(newPassword)) s++;
    return s;
  })();
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["", "bg-[#A95335]", "bg-[#9A6B42]", "bg-[#5D9685]", "bg-[#2F5D50]"][strength];

  // STEP 1: Send OTP to registered email
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError("");
    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      await apiCall("/forgot-password", { email: normalizedEmail });
      setLoading(false);
      setStep(2);
      setCooldown(60);
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to send reset OTP. Please check your email address.");
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setError("");
    setLoading(true);
    try {
      await apiCall("/forgot-password", { email: email.trim().toLowerCase() });
      setLoading(false);
      setCooldown(60);
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to resend OTP.");
    }
  };

  // STEP 2: Verify OTP and save new password (erasing old password forever)
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    const normalizedEmail = (email || "").trim().toLowerCase();
    const cleanOtp = (otp || "").trim();

    if (!cleanOtp || cleanOtp.length !== 6) {
      setError("Please enter the 6-digit OTP sent to your email.");
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match. Please verify both fields.");
      return;
    }

    setLoading(true);
    try {
      await apiCall("/reset-password", {
        email: normalizedEmail,
        otp: cleanOtp,
        newPassword,
        confirmPassword
      });
      setLoading(false);
      setStep(3);
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to reset password. Please verify the OTP code.");
    }
  };

  return (
    <AuthShell onBack={() => step === 1 ? go("login") : setStep(1)}>
      {step === 1 && (
        <>
          <div className="mb-6">
            <p className="mv-mono text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] mb-1.5">
              Credential Recovery
            </p>
            <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">Forgot Password?</h1>
            <p className="text-xs text-[#575B56] mt-1">
              Enter your registered email and we'll dispatch a secure verification OTP.
            </p>
          </div>

          <form onSubmit={handleRequestOtp} className="space-y-4" autoComplete="off">
            <div>
              <label className="block text-[11px] font-semibold text-[#575B56] tracking-wider uppercase mb-1.5">
                REGISTERED EMAIL ADDRESS <span className="text-[#A95335]">*</span>
              </label>
              <input 
                type="email" 
                name="forgot_email"
                autoComplete="off"
                placeholder="you@example.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required
                className="w-full px-4 py-3 rounded-xl bg-[#FCFBF8] border border-[#DFD9CE] text-[#181C1A] text-sm placeholder:text-[#8A8D86] focus:outline-none focus:ring-2 focus:ring-[#9A6B42]/20 focus:border-[#9A6B42] transition-all"
              />
            </div>

            <ErrorBox msg={error} />

            <button 
              type="submit" 
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs sm:text-sm font-semibold tracking-wide active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <>Send Verification OTP <ArrowRight size={15} strokeWidth={1.5} /></>
              )}
            </button>

            <div className="text-center pt-2">
              <button 
                type="button" 
                onClick={() => go("login")} 
                className="text-xs font-medium text-[#575B56] hover:text-[#181C1A] transition-colors cursor-pointer"
              >
                Remember password? <span className="text-[#9A6B42] font-semibold">Sign In</span>
              </button>
            </div>
          </form>
        </>
      )}

      {step === 2 && (
        <>
          <div className="mb-6">
            <p className="mv-mono text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] mb-1.5">
              Verification Step
            </p>
            <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">Enter OTP & Set Password</h1>
            <p className="text-xs text-[#575B56] mt-1">
              OTP sent to <b className="text-[#181C1A]">{email}</b>. Old password will be permanently erased.
            </p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-4" autoComplete="off">
            {/* OTP Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-semibold text-[#575B56] tracking-wider uppercase">
                  ENTER 6-DIGIT OTP <span className="text-[#A95335]">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || loading}
                  className="text-xs font-semibold text-[#9A6B42] hover:text-[#181C1A] hover:underline cursor-pointer disabled:opacity-50"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
              <input 
                type="text" 
                maxLength={6}
                name="reset_otp"
                placeholder="123456" 
                value={otp} 
                onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))} 
                required
                className="w-full px-4 py-3 rounded-xl bg-[#FCFBF8] border border-[#DFD9CE] text-[#181C1A] text-center mv-mono font-semibold text-lg tracking-[0.4em] placeholder:tracking-normal placeholder:font-sans placeholder:text-[#8A8D86] focus:outline-none focus:ring-2 focus:ring-[#9A6B42]/20 focus:border-[#9A6B42] transition-all"
              />
            </div>

            {/* New Password Input */}
            <div>
              <label className="block text-[11px] font-semibold text-[#575B56] tracking-wider uppercase mb-1.5">
                NEW PASSWORD <span className="text-[#A95335]">*</span>
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  name="new_password"
                  placeholder="Min. 8 characters" 
                  value={newPassword} 
                  onChange={e => setNewPassword(e.target.value)} 
                  required
                  className="w-full px-4 py-3 pr-10 rounded-xl bg-[#FCFBF8] border border-[#DFD9CE] text-[#181C1A] text-sm placeholder:text-[#8A8D86] focus:outline-none focus:ring-2 focus:ring-[#9A6B42]/20 focus:border-[#9A6B42] transition-all"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(s => !s)} 
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A8D86] hover:text-[#181C1A] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>

              {newPassword.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map(i => (
                      <div 
                        key={i} 
                        className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : "bg-[#EDE8DF]"}`} 
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-[#8A8D86] font-medium">
                    Password Strength: <span className="font-semibold text-[#181C1A]">{strengthLabel}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Confirm New Password Input */}
            <div>
              <label className="block text-[11px] font-semibold text-[#575B56] tracking-wider uppercase mb-1.5">
                CONFIRM NEW PASSWORD <span className="text-[#A95335]">*</span>
              </label>
              <div className="relative">
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  name="confirm_password"
                  placeholder="Re-enter new password" 
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  required
                  className="w-full px-4 py-3 pr-10 rounded-xl bg-[#FCFBF8] border border-[#DFD9CE] text-[#181C1A] text-sm placeholder:text-[#8A8D86] focus:outline-none focus:ring-2 focus:ring-[#9A6B42]/20 focus:border-[#9A6B42] transition-all"
                />
                <button 
                  type="button" 
                  onClick={() => setShowConfirmPassword(s => !s)} 
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A8D86] hover:text-[#181C1A] transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <div className="p-3.5 bg-[#EDE8DF]/65 border border-[#DFD9CE] rounded-xl flex items-start gap-2.5">
              <ShieldCheck size={16} strokeWidth={1.5} className="text-[#9A6B42] shrink-0 mt-0.5" />
              <p className="text-[11px] text-[#575B56] leading-relaxed font-medium">
                Upon saving, your old password will be <b className="text-[#181C1A]">erased forever</b> and replaced with your new secure password in our database.
              </p>
            </div>

            <ErrorBox msg={error} />

            <button 
              type="submit" 
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs sm:text-sm font-semibold tracking-wide active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <>Save New Password <Check size={15} strokeWidth={1.5} /></>
              )}
            </button>
          </form>
        </>
      )}

      {step === 3 && (
        <div className="text-center space-y-5 py-4">
          <div className="h-14 w-14 rounded-2xl bg-[#E3ECE8] border border-[#2F5D50]/20 text-[#2F5D50] flex items-center justify-center mx-auto">
            <CheckCircle2 size={30} strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="mv-serif text-2xl font-semibold text-[#181C1A]">Password Reset Successfully!</h2>
            <p className="text-xs text-[#575B56] mt-2 leading-relaxed">
              Your old password has been permanently erased from our dataset. Your new password has been securely saved.
            </p>
          </div>
          <button 
            type="button"
            onClick={() => go("login")} 
            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs sm:text-sm font-semibold tracking-wide active:scale-[0.99] transition-all cursor-pointer"
          >
            Sign In with New Password <ArrowRight size={15} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </AuthShell>
  );
}

/* ══════════════ 7. OTP VERIFICATION PAGE ══════════════ */
function OtpVerificationPage({ context, go }) {
  const [emailOtp, setEmailOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);
  
  const { userId, email, isEmailVerified } = context;
  const [emailStatus, setEmailStatus] = useState(isEmailVerified);

  useEffect(() => {
    if (emailCooldown > 0) {
      const timer = setTimeout(() => setEmailCooldown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [emailCooldown]);

  const verifyEmail = async () => {
    if (!emailOtp || emailOtp.length !== 6) { 
      setError("Please enter a valid 6-digit OTP code."); 
      return; 
    }
    try {
      setLoading(true);
      const res = await apiCall("/verify-email-otp", { userId, otp: emailOtp });
      setEmailStatus(true);
      if (res.isVerified) {
        if (res.token) {
          localStorage.setItem("mediverse_token", res.token);
          if (res.user?.email) localStorage.setItem(`token_${res.user.email}`, res.token);
        }
        const finalUser = { ...(res.user || { role: context.role || "patient", email: context.email }), token: res.token };
        saveRegisteredAccount(context.email, finalUser);
        go("success", { user: finalUser });
      } else {
        go("login");
      }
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
      setError("A new 6-digit OTP has been dispatched to your email!");
    } catch (err) { setError(err.message); }
  };

  if (emailStatus) {
    go("login");
    return null;
  }

  return (
    <AuthShell onBack={() => go("login")}>
      <div className="text-center mb-6">
        <div className="h-12 w-12 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center mx-auto mb-3">
          <KeyRound size={22} strokeWidth={1.35} />
        </div>
        <h2 className="mv-serif text-2xl font-semibold text-[#181C1A] tracking-tight">Security Verification</h2>
        <p className="text-xs text-[#575B56] mt-1">
          Enter the 6-digit verification code sent to <b className="text-[#181C1A]">{email}</b>
        </p>
      </div>

      <ErrorBox msg={error} />

      <div className="space-y-4 mt-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575B56] mb-1.5">6-Digit One-Time Code</label>
          <input 
            type="text" 
            maxLength={6} 
            placeholder="• • • • • •" 
            value={emailOtp} 
            onChange={e => setEmailOtp(e.target.value.replace(/[^0-9]/g, ''))} 
            className="w-full text-center text-xl mv-mono tracking-widest py-3 bg-[#FCFBF8] border border-[#DFD9CE] rounded-xl text-[#181C1A] outline-none focus:border-[#9A6B42] focus:ring-2 focus:ring-[#9A6B42]/20" 
          />
        </div>

        <PrimaryBtn onClick={verifyEmail} loading={loading}>
          Verify & Sign In <ArrowRight size={15} strokeWidth={1.5} />
        </PrimaryBtn>

        <div className="text-center pt-2">
          <button 
            type="button" 
            onClick={resendEmail} 
            disabled={emailCooldown > 0} 
            className="text-xs font-semibold text-[#9A6B42] hover:text-[#181C1A] disabled:text-[#8A8D86] cursor-pointer transition-colors"
          >
            {emailCooldown > 0 ? `Resend OTP in ${emailCooldown}s` : "Didn't receive code? Resend OTP"}
          </button>
        </div>
      </div>
    </AuthShell>
  );
}

/* ══════════════ ROOT ROUTER ══════════════ */
export default function MediVerseAuth() {
  const getInitialPage = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = (params.get("mode") || params.get("tab") || params.get("page") || "").toLowerCase();
      if (mode === "register" || mode === "signup" || mode === "create" || mode === "sign-up") {
        return "register";
      }
    } catch (e) {}
    return "login";
  };

  const [page, setPage] = useState(getInitialPage);
  const [ctx, setCtx] = useState({});

  const go = (dest, data = {}) => {
    setCtx(prev => ({ ...prev, ...data }));
    setPage(dest);
  };

  if (page === "login")    return <LoginPage go={go} />;
  if (page === "register") return <RegisterPage go={go} prefillEmail={ctx.prefillEmail || ""} prefillName={ctx.prefillName || ""} initialRole={ctx.initialRole || ""} />;
  if (page === "profile")  return <ProfilePage credentials={ctx} go={go} />;
  if (page === "success")  return <SuccessPage user={ctx.user} go={go} />;
  if (page === "otp")      return <OtpVerificationPage context={ctx} go={go} />;
  if (page === "forgot")   return <ForgotPage go={go} />;
  return <LoginPage go={go} />;
}
