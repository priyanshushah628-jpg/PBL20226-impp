import React, { useState } from 'react';
import { Send, MapPin, Phone, Mail, ChevronRight, Activity } from 'lucide-react';

export default function MediVerseFooter() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ loading: false, success: false, error: null });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: null });
    
    try {
      const res = await fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (data.success) {
        setStatus({ loading: false, success: true, error: null });
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setStatus(s => ({...s, success: false})), 5000);
      } else {
        throw new Error(data.error || 'Failed to send message');
      }
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message });
    }
  };

  return (
    <footer className="bg-slate-900 pt-16 pb-8 border-t border-slate-800 text-slate-300 mt-20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative z-10">
        
        <div className="space-y-4 lg:pr-4">
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <Activity size={24} className="text-white" />
            </div>
            <span className="text-xl font-black text-white tracking-tight">MediVerse</span>
          </div>
          <p className="text-sm text-slate-400 font-medium leading-relaxed">
            Connected Healthcare, Simplified. A premium ecosystem designed for seamless patient care, clinical operations, and medical management.
          </p>
          <div className="pt-4 space-y-3">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Phone size={16} className="text-blue-400" />
              <span>+1 (800) 123-4567</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Mail size={16} className="text-blue-400" />
              <span>support@mediverse.com</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 tracking-wide text-sm uppercase">Platform</h4>
          <ul className="space-y-3">
            {['Find Hospitals', 'Find Clinics', 'Find Doctors', 'Pharmacy Delivery'].map((link) => (
              <li key={link}>
                <a href="#" className="text-slate-400 hover:text-white transition-colors text-sm font-medium flex items-center gap-2 group">
                  <ChevronRight size={14} className="text-slate-600 group-hover:text-blue-400 transition-colors" />
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 tracking-wide text-sm uppercase">Services</h4>
          <ul className="space-y-3">
            {['Appointments', 'Online Consultation', 'Laboratory Services', 'Emergency Assistance'].map((link) => (
              <li key={link}>
                <a href="#" className="text-slate-400 hover:text-white transition-colors text-sm font-medium flex items-center gap-2 group">
                  <ChevronRight size={14} className="text-slate-600 group-hover:text-blue-400 transition-colors" />
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
          <h4 className="text-white font-bold mb-2 tracking-wide text-sm uppercase flex items-center gap-2">
            <Mail size={16} className="text-blue-400" /> Contact Support
          </h4>
          <p className="text-xs text-slate-400 mb-5">Have a question? We're here to help.</p>
          
          <form onSubmit={handleSubmit} className="space-y-3">
            <input 
              type="text" name="name" required placeholder="Full Name"
              value={formData.name} onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
            <input 
              type="email" name="email" required placeholder="Email Address"
              value={formData.email} onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
            <input 
              type="text" name="subject" required placeholder="Subject"
              value={formData.subject} onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
            <textarea 
              name="message" required placeholder="Your message..." rows="2"
              value={formData.message} onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
            />
            
            {status.error && <div className="text-red-400 text-xs font-medium bg-red-400/10 p-2 rounded-lg border border-red-400/20">{status.error}</div>}
            {status.success && <div className="text-emerald-400 text-xs font-medium bg-emerald-400/10 p-2 rounded-lg border border-emerald-400/20">Query sent successfully! We'll reply soon.</div>}
            
            <button 
              type="submit" disabled={status.loading}
              className={`w-full py-2.5 rounded-lg text-sm font-bold text-white transition-all flex items-center justify-center gap-2 ${status.loading ? 'bg-blue-600/50 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/20'}`}
            >
              {status.loading ? (
                <>Sending...</>
              ) : (
                <>Send Query <Send size={14} /></>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-16 pt-6 border-t border-slate-800/50 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
        <p>© {new Date().getFullYear()} MediVerse Healthcare. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Terms & Conditions</a>
        </div>
      </div>
    </footer>
  );
}
