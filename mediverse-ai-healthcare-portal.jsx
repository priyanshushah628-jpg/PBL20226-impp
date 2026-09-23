import React, { useState } from "react";
import {
  LayoutDashboard, MessageCircle, Stethoscope, FileScan, TrendingUp, Pill,
  GraduationCap, Siren, Search, Bell, ChevronDown, ChevronRight, ChevronLeft, Menu,
  X, Send, User, LogOut, Home, Sparkles, AlertTriangle, CheckCircle2, Upload,
  BookOpen, HeartPulse, Brain, ShieldAlert,
} from "lucide-react";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-display { font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; }
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 240; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 240; animation: mv-pulse-line 2.6s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
@keyframes mv-dot { 0%, 60%, 100% { opacity: 0.3; } 30% { opacity: 1; } }
.mv-dot { animation: mv-dot 1.2s ease-in-out infinite; }
`;

const NAV = [
  { group: "Assistant", items: [{ id: "dashboard", label: "Overview", icon: LayoutDashboard }, { id: "chatbot", label: "AI Chatbot", icon: MessageCircle }] },
  { group: "Clinical tools", items: [{ id: "symptom", label: "Symptom Checker", icon: Stethoscope }, { id: "analysis", label: "Report Analysis", icon: FileScan }, { id: "risk", label: "Risk Prediction", icon: TrendingUp }] },
  { group: "Knowledge", items: [{ id: "medicine", label: "Medicine Information", icon: Pill }, { id: "education", label: "Health Education", icon: GraduationCap }, { id: "emergency", label: "Emergency Guidance", icon: Siren }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = { blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100", amber: "bg-amber-50 text-amber-700 border-amber-100", red: "bg-red-50 text-red-700 border-red-100", slate: "bg-slate-100 text-slate-600 border-slate-200" };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function Card({ children, className = "" }) { return <div className={`bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (<Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>{(title || action) && (<div className="flex items-start justify-between mb-5"><div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}<div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div></div>{action}</div>)}{children}</Card>);
}
function StatCard({ icon: Icon, label, value, sub, tone = "blue" }) {
  const tones = { blue: "from-blue-500 to-blue-600", cyan: "from-cyan-500 to-cyan-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500" };
  return (<Card className="p-5 relative overflow-hidden mv-fade-up"><div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} /><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm`}><Icon size={18} /></div><p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p><p className="text-xs text-slate-500 mt-1">{label}</p>{sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}</Card>);
}
function PrimaryButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>; }
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up"><div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>{action}</div>; }
function DisclaimerBanner() {
  return <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-800 text-xs mb-5"><ShieldAlert size={15} className="shrink-0 mt-0.5" /> AI guidance is informational only and doesn't replace professional medical advice. For emergencies, contact emergency services immediately.</div>;
}

function DashboardPage({ go }) {
  const tools = [
    { id: "chatbot", icon: MessageCircle, label: "AI Chatbot", detail: "Ask anything about your health" },
    { id: "symptom", icon: Stethoscope, label: "Symptom Checker", detail: "Describe symptoms, get guidance" },
    { id: "analysis", icon: FileScan, label: "Report Analysis", detail: "Upload a report for AI review" },
    { id: "risk", icon: TrendingUp, label: "Risk Prediction", detail: "Estimate long-term health risk" },
    { id: "medicine", icon: Pill, label: "Medicine Information", detail: "Look up dosage and interactions" },
    { id: "education", icon: GraduationCap, label: "Health Education", detail: "Learn about conditions and care" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="AI Healthcare" subtitle="Clinical-grade AI tools for patients and clinicians" action={<PrimaryButton icon={Siren} onClick={() => go("emergency")} className="!from-red-600 !to-red-700 !shadow-red-200">Emergency guidance</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={MessageCircle} label="Conversations this month" value="1,204" tone="blue" />
        <StatCard icon={FileScan} label="Reports analyzed" value="386" tone="cyan" />
        <StatCard icon={CheckCircle2} label="Accuracy (validated)" value="94.2%" tone="emerald" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((t) => (
          <Card key={t.id} className="p-5 cursor-pointer hover:border-blue-200 transition-colors mv-fade-up" onClick={() => go(t.id)}>
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><t.icon size={18} /></div>
            <p className="text-sm font-semibold text-slate-700 mt-3">{t.label}</p>
            <p className="text-xs text-slate-400 mt-1">{t.detail}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ChatBubble({ from, children }) {
  return (
    <div className={`flex ${from === "user" ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${from === "user" ? "bg-blue-600 text-white rounded-br-md" : "bg-slate-100 text-slate-700 rounded-bl-md"}`}>{children}</div>
    </div>
  );
}

function ChatbotPage() {
  const [messages, setMessages] = useState([{ from: "ai", text: "Hi, I'm the MediVerse AI assistant. I can help with general health questions, explain symptoms, or guide you to the right kind of care. What's on your mind?" }]);
  const [input, setInput] = useState("");
  const send = () => {
    if (!input.trim()) return;
    setMessages((m) => [...m, { from: "user", text: input }, { from: "ai", text: "Thanks for sharing that. Based on what you've described, this sounds mild, but I'd recommend monitoring it for 24 hours and consulting a general physician if it persists or worsens." }]);
    setInput("");
  };
  return (
    <div className="space-y-6">
      <PageHeader title="AI Chatbot" subtitle="General health questions, answered instantly" />
      <DisclaimerBanner />
      <Card className="p-5 mv-fade-up">
        <div className="h-80 overflow-y-auto mv-scroll space-y-3 mb-4">{messages.map((m, i) => <ChatBubble key={i} from={m.from}>{m.text}</ChatBubble>)}</div>
        <div className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type your question…" className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          <PrimaryButton icon={Send} onClick={send}>Send</PrimaryButton>
        </div>
      </Card>
    </div>
  );
}

function SymptomCheckerPage() {
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState([]);
  const symptoms = ["Fever", "Headache", "Cough", "Fatigue", "Nausea", "Chest pain", "Shortness of breath", "Sore throat"];
  const toggle = (s) => setSelected((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  return (
    <div className="space-y-6">
      <PageHeader title="Symptom Checker" subtitle="Select your symptoms to get AI-guided next steps" />
      <DisclaimerBanner />
      <SectionCard title="Select symptoms" icon={Stethoscope}>
        <div className="flex flex-wrap gap-2 mb-5">
          {symptoms.map((s) => (<button key={s} onClick={() => toggle(s)} className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors ${selected.includes(s) ? "bg-blue-600 border-blue-600 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{s}</button>))}
        </div>
        <PrimaryButton icon={Sparkles} onClick={() => setStep(2)}>Analyze symptoms</PrimaryButton>
        {step === 2 && (
          <div className="mt-5 p-4 rounded-xl bg-blue-50 border border-blue-100 mv-fade-up">
            <p className="text-sm font-semibold text-blue-800 flex items-center gap-2"><Brain size={15} /> Likely assessment</p>
            <p className="text-xs text-blue-700 mt-2">Your combination of symptoms is commonly associated with a mild viral infection. Rest, fluids, and monitoring are recommended. Seek care if fever exceeds 102°F or symptoms persist beyond 3 days.</p>
            <div className="flex gap-2 mt-3"><Badge tone="amber">Moderate confidence</Badge><Badge tone="blue">Non-urgent</Badge></div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function AnalysisPage() {
  const [uploaded, setUploaded] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader title="Medical Report Analysis" subtitle="Upload a lab report for an AI-assisted read" />
      <SectionCard title="Upload report" icon={FileScan}>
        {!uploaded ? (
          <div className="border-2 border-dashed border-slate-200 rounded-xl py-12 flex flex-col items-center justify-center text-center">
            <Upload size={28} className="text-slate-300 mb-3" />
            <p className="text-sm font-semibold text-slate-600">Drag and drop a report, or browse</p>
            <p className="text-xs text-slate-400 mt-1">PDF, JPG or PNG up to 10MB</p>
            <GhostButton className="mt-4" onClick={() => setUploaded(true)}>Browse files</GhostButton>
          </div>
        ) : (
          <div className="mv-fade-up">
            <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 mb-4"><FileScan size={18} className="text-blue-600" /><p className="text-sm font-medium text-slate-700">Lipid_Profile_July2026.pdf</p><Badge tone="emerald">Analyzed</Badge></div>
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
              <p className="text-sm font-semibold text-blue-800 flex items-center gap-2"><Brain size={15} /> AI summary</p>
              <p className="text-xs text-blue-700 mt-2">Total cholesterol and LDL are within the upper normal range. HDL is healthy. No immediate concern, but continuing current diet and medication is recommended. Discuss trend with your cardiologist at the next visit.</p>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function RiskPage() {
  const risks = [
    { label: "Cardiovascular risk (10-yr)", value: 18, tone: "amber" },
    { label: "Type 2 diabetes risk", value: 9, tone: "emerald" },
    { label: "Hypertension progression risk", value: 32, tone: "red" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Risk Prediction" subtitle="AI-estimated long-term health risk based on your records" />
      <DisclaimerBanner />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {risks.map((r) => (
          <Card key={r.label} className="p-5 mv-fade-up">
            <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold">{r.label}</p>
            <p className={`text-3xl font-extrabold mv-display mt-2 ${{ red: "text-red-600", amber: "text-amber-600", emerald: "text-emerald-600" }[r.tone]}`}>{r.value}%</p>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden mt-3"><div className={`h-full rounded-full ${{ red: "bg-red-500", amber: "bg-amber-500", emerald: "bg-emerald-500" }[r.tone]}`} style={{ width: `${r.value}%` }} /></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MedicinePage() {
  const [query, setQuery] = useState("Amlodipine");
  return (
    <div className="space-y-6">
      <PageHeader title="Medicine Information" subtitle="Look up dosage, uses and interactions" />
      <SectionCard title="Search medicine" icon={Pill}>
        <div className="flex gap-2 mb-5"><input value={query} onChange={(e) => setQuery(e.target.value)} className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" /><PrimaryButton icon={Search}>Search</PrimaryButton></div>
        <div className="p-4 rounded-xl border border-slate-100">
          <p className="text-sm font-bold text-slate-700 mv-display">{query} 5mg</p>
          <p className="text-xs text-slate-400 mt-1">Class: Calcium channel blocker · Used for: Hypertension, angina</p>
          <div className="grid sm:grid-cols-2 gap-4 mt-4 text-xs">
            <div><p className="text-slate-400 font-semibold uppercase mb-1">Typical dosage</p><p className="text-slate-600">5–10mg once daily</p></div>
            <div><p className="text-slate-400 font-semibold uppercase mb-1">Common side effects</p><p className="text-slate-600">Swelling, dizziness, flushing</p></div>
          </div>
          <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-100 text-amber-800 text-xs flex items-start gap-2"><AlertTriangle size={13} className="shrink-0 mt-0.5" /> May interact with grapefruit juice and certain blood pressure medications. Always confirm with your prescribing doctor.</div>
        </div>
      </SectionCard>
    </div>
  );
}

function EducationPage() {
  const topics = [
    { title: "Understanding Hypertension", tag: "Cardiology", read: "4 min read" },
    { title: "Managing Type 2 Diabetes", tag: "Endocrinology", read: "6 min read" },
    { title: "Recognizing Stroke Symptoms (FAST)", tag: "Neurology", read: "3 min read" },
    { title: "Building a Heart-Healthy Diet", tag: "Nutrition", read: "5 min read" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Health Education" subtitle="Clear, trustworthy explainers on common conditions" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {topics.map((t) => (<Card key={t.title} className="p-5 mv-fade-up cursor-pointer hover:border-blue-200"><div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center"><BookOpen size={18} /></div><p className="text-sm font-semibold text-slate-700 mt-3">{t.title}</p><div className="flex items-center gap-2 mt-2"><Badge tone="slate">{t.tag}</Badge><span className="text-xs text-slate-400">{t.read}</span></div></Card>))}
      </div>
    </div>
  );
}

function EmergencyPage() {
  const steps = [
    { title: "Call for help immediately", detail: "Dial 112 (or 108 for ambulance) and clearly state the location and nature of the emergency." },
    { title: "Check responsiveness and breathing", detail: "Gently shake the person and check if they are breathing normally." },
    { title: "Begin CPR if trained", detail: "If unresponsive and not breathing normally, start chest compressions at 100–120 per minute." },
    { title: "Do not leave the person alone", detail: "Stay with them until emergency responders arrive, and keep them still if injury is suspected." },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Guidance" subtitle="Immediate steps for a medical emergency" action={<PrimaryButton icon={Siren} className="!from-red-600 !to-red-700 !shadow-red-200">Call 112</PrimaryButton>} />
      <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-800 text-sm font-semibold flex items-center gap-2 mv-fade-up"><AlertTriangle size={16} /> If this is a life-threatening emergency, call your local emergency number now.</div>
      <SectionCard title="What to do" icon={HeartPulse}>
        <div className="space-y-4">{steps.map((s, i) => (<div key={i} className="flex gap-3"><div className="h-7 w-7 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-xs font-bold shrink-0 mv-display">{i + 1}</div><div><p className="text-sm font-semibold text-slate-700">{s.title}</p><p className="text-xs text-slate-500 mt-0.5">{s.detail}</p></div></div>))}</div>
      </SectionCard>
    </div>
  );
}

const PAGES = { dashboard: DashboardPage, chatbot: ChatbotPage, symptom: SymptomCheckerPage, analysis: AnalysisPage, risk: RiskPage, medicine: MedicinePage, education: EducationPage, emergency: EmergencyPage };

function Logo({ collapsed }) {
  return (<div className="flex items-center gap-2.5 px-1"><svg width="30" height="30" viewBox="0 0 30 30" className="shrink-0"><circle cx="15" cy="15" r="15" fill="#2563EB" /><path className="mv-pulse-path" d="M4 15 L10 15 L12.5 8 L16 22 L18.5 15 L26 15" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{!collapsed && <span className="mv-display font-extrabold text-white text-[15px] tracking-tight">MediVerse <span className="text-cyan-400">AI</span></span>}</div>);
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen bg-slate-900 z-50 flex flex-col transition-all duration-300 ${collapsed ? "w-20" : "w-72"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0"><Logo collapsed={collapsed} /><button className="lg:hidden text-white/60" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-6">
          {NAV.map((group) => (<div key={group.group}>{!collapsed && <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold px-3 mb-2">{group.group}</p>}<div className="space-y-1">{group.items.map((item) => { const isActive = active === item.id; return (<button key={item.id} onClick={() => { go(item.id); setMobileOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors relative ${isActive ? "bg-white/10 text-white font-semibold" : "text-white/60 hover:bg-white/5 hover:text-white/90"}`}>{isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 bg-cyan-400 rounded-r-full" />}<item.icon size={17} className="shrink-0" />{!collapsed && <span className="truncate">{item.label}</span>}</button>); })}</div></div>))}
        </nav>
        <div className="p-3 border-t border-white/10 shrink-0">
          <button onClick={() => setCollapsed((c) => !c)} className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-white/50 hover:bg-white/5 hover:text-white/80 text-xs font-medium">{collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/50 hover:bg-white/5 hover:text-red-300 text-sm"><LogOut size={17} /> {!collapsed && "Sign out"}</button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ active, setMobileOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = PAGE_TITLES[active];
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/70 flex items-center justify-between px-4 sm:px-6 gap-3">
      <div className="flex items-center gap-3 min-w-0"><button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="hidden sm:block min-w-0"><p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> AI Healthcare <ChevronRight size={11} /> {meta?.group}</p><p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p></div></div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-slate-400" /><input placeholder="Search symptoms, medicines, topics…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button className="relative h-9 w-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-50"><Bell size={17} /></button>
        <div className="relative"><button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50"><div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center text-xs font-bold mv-display">AS</div><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up"><p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">ananya.sharma@email.com</p><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><User size={14} /> Profile</button><button className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Sign out</button></div>)}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up"><Page go={setActive} /></div></main>
      </div>
    </div>
  );
}
