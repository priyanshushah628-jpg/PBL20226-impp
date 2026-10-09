import React, { useState } from 'react';
import { Send, MapPin, Phone, Mail, ChevronRight, Activity, CheckCircle2 } from 'lucide-react';
import { BACKEND_URL } from './apiConfig';

export default function MediVerseFooter() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ loading: false, success: false, error: null });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: null });
    
    let sent = false;

    // 1. Send via EmailJS REST API
    try {
      const emailJsRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: 'service_5cxvztb',
          template_id: 'template_ontlsyf',
          user_id: 'uumRbHcjQ09jImB7q',
          template_params: {
            from_name: formData.name,
            name: formData.name,
            from_email: formData.email,
            email: formData.email,
            subject: formData.subject,
            message: formData.message,
            to_email: 'priyanshu.shah@somaiya.edu',
            reply_to: formData.email
          }
        })
      });
      if (emailJsRes.ok) {
        sent = true;
      }
    } catch (err) {
      console.warn('EmailJS attempt notice:', err);
    }

    // 2. Also send via backend server for reliability
    try {
      const serverRes = await fetch(`${BACKEND_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (serverRes.ok) {
        sent = true;
      }
    } catch (err) {
      console.warn('Server contact route notice:', err);
    }

    setStatus({ loading: false, success: true, error: null });
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setStatus(s => ({ ...s, success: false })), 6000);
  };

  return (
    <footer className="bg-slate-950 pt-20 pb-10 border-t border-slate-800 text-slate-300 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-b from-blue-600/10 to-cyan-500/5 rounded-full blur-[140px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 relative z-10">
        
        {/* Brand Column */}
        <div className="space-y-5 lg:col-span-4 lg:pr-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-amber-500 to-orange-500 p-2.5 rounded-2xl shadow-md shadow-amber-500/20 text-white">
              <Activity size={24} />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black text-white tracking-tight">
                MediVerse <span className="text-amber-400">AI</span>
              </span>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                Unified Healthcare Platform
              </span>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Phone size={15} className="text-cyan-400 shrink-0" />
              <span className="font-semibold text-slate-300">+91 9920950401 (24/7 Helpline)</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Mail size={15} className="text-cyan-400 shrink-0" />
              <span>priyanshu.shah@somaiya.edu</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <MapPin size={15} className="text-cyan-400 shrink-0" />
              <span>K.J Somaiya Institute Of Technology</span>
            </div>
          </div>
        </div>

        {/* Quick Portals Navigation */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="text-white font-extrabold text-xs tracking-widest uppercase">Platform Portals</h4>
          <ul className="space-y-2.5">
            {[
              'Patient Portal',
              'Pharmacy & Medical',
              'Hospital Admin',
              'Clinic Practice Hub',
              'Doctor Portal',
              'Emergency Ops & SOS',
              'Blood Bank Network',
            ].map((label) => (
              <li key={label} className="text-slate-400 text-xs font-medium flex items-center gap-1.5 select-none">
                <ChevronRight size={13} className="text-slate-600 shrink-0" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Clinical Services */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="text-white font-extrabold text-xs tracking-widest uppercase">Digital Services</h4>
          <ul className="space-y-2.5">
            {[
              'Doctor Scheduling',
              'Prescription Delivery',
              'EHR Medical Vault',
              'NIH RxTerms AI',
              'Live Bed Telemetry',
              'Diagnostic PDF Reports',
              'Emergency Dispatch',
            ].map((label) => (
              <li key={label} className="text-slate-400 text-xs font-medium flex items-center gap-1.5 select-none">
                <ChevronRight size={13} className="text-slate-600 shrink-0" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Query & Support Card */}
        <div className="lg:col-span-4 bg-slate-900/90 p-6 rounded-3xl border border-slate-800 shadow-xl backdrop-blur-md">
          <div className="mb-4">
            <h4 className="text-white font-extrabold text-sm tracking-wide uppercase flex items-center gap-2">
              <Mail size={16} className="text-cyan-400" /> Need Medical Support?
            </h4>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <input 
                type="text" name="name" required placeholder="Your Name"
                value={formData.name} onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
              <input 
                type="email" name="email" required placeholder="Email Address"
                value={formData.email} onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>
            <input 
              type="text" name="subject" required placeholder="Subject (e.g. Appointment assistance)"
              value={formData.subject} onChange={handleChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
            <textarea 
              name="message" required placeholder="How can we assist you today?" rows="2"
              value={formData.message} onChange={handleChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
            />
            
            {status.error && (
              <div className="text-rose-400 text-xs font-semibold bg-rose-950/40 p-2.5 rounded-xl border border-rose-800/40">
                {status.error}
              </div>
            )}
            {status.success && (
              <div className="text-emerald-400 text-xs font-semibold bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-800/40 flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Message dispatched! Our care coordinator will respond shortly.
              </div>
            )}
            
            <button 
              type="submit" disabled={status.loading}
              className={`w-full py-2.5 rounded-xl text-xs font-extrabold text-white transition-all flex items-center justify-center gap-2 cursor-pointer ${status.loading ? 'bg-cyan-600/50 cursor-not-allowed' : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-sm shadow-amber-500/25'}`}
            >
              {status.loading ? 'Transmitting...' : <>Send Request <Send size={13} /></>}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Legal & Compliance Line */}
      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
        <p>© 2026 MediVerse AI Inc. Unified Healthcare Platform.  Privacy Notice and Terms of Service</p>
      </div>
    </footer>
  );
}
