import React, { useState, useEffect, useMemo } from "react";
import { 
  Users, Search, Mail, Phone, Clock, Send, Plus, CheckCircle2, 
  AlertCircle, Settings, X, Sparkles, RefreshCw, FileText, UserCheck
} from "lucide-react";
import emailjs from "@emailjs/browser";

export default function MedicalCustomers({ currentStore, initialFocus = "all" }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState({ current: 0, total: 0 });
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success' | 'error', text: string }

  // EmailJS Configuration State with persistent local storage
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [emailJsConfig, setEmailJsConfig] = useState(() => {
    try {
      const saved = localStorage.getItem("mediverse_pharmacy_emailjs_config");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      serviceId: "service_5cxvztb",
      templateId: "template_ontlsyf",
      publicKey: "uumRbHcjQ09jImB7q"
    };
  });

  // Add Customer Modal State
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustEmail, setNewCustEmail] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");

  // Email Blast Subject & Template
  const storeName = currentStore?.name || "Priyanshu Pharmacy & Medical Store";
  const managerName = currentStore?.manager || "Priyanshu Shah";
  const storePhone = currentStore?.phone || "+91 98000 00002";
  const storeAddress = currentStore?.address || "Hill Road, Bandra West, Mumbai";

  const [emailSubject, setEmailSubject] = useState(
    `Special Healthcare Discount from ${storeName}`
  );

  const [emailBody, setEmailBody] = useState(
    `Dear [Name],\n\nWe appreciate your continued trust in ${storeName}. We are excited to offer you an exclusive 15% discount on all wellness supplements, vitamins, and healthcare essentials this week!\n\nVisit us at ${storeAddress} or call our helpline at ${storePhone} for quick home delivery.\n\nWarm regards,\n${managerName}\n${storeName}`
  );

  // Local storage for manually added customers
  const [manualCustomers, setManualCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem("mediverse_pharmacy_customers");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      {
        id: "CUST-101",
        name: "Aarav Mehta",
        email: "aarav.mehta@gmail.com",
        phone: "+91 98201 11223",
        history: ["INV-401", "INV-409"],
        addedAt: new Date(Date.now() - 86400000 * 4).toISOString()
      },
      {
        id: "CUST-102",
        name: "Neha Sharma",
        email: "neha.sharma@outlook.com",
        phone: "+91 98199 44556",
        history: ["INV-412"],
        addedAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: "CUST-103",
        name: "Rohan Kulkarni",
        email: "rohan.kulkarni@somaiya.edu",
        phone: "+91 97022 33445",
        history: ["INV-415", "INV-421"],
        addedAt: new Date(Date.now() - 86400000 * 1).toISOString()
      }
    ];
  });

  // Save manual customers to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("mediverse_pharmacy_customers", JSON.stringify(manualCustomers));
    } catch (e) {}
  }, [manualCustomers]);

  // Aggregate customers from manual entries, store orders, and billing sales
  const customers = useMemo(() => {
    const custMap = new Map();

    // 1. Add manual customers
    manualCustomers.forEach(c => {
      custMap.set(c.email || c.phone, c);
    });

    // 2. Add from store customers
    (currentStore?.customers || []).forEach(c => {
      const key = c.email || c.phone;
      if (!custMap.has(key)) {
        custMap.set(key, {
          id: c.id || "CUST-" + Math.floor(Math.random() * 10000),
          name: c.name || "Customer",
          email: c.email || (c.name.toLowerCase().replace(/[^a-z0-9]/g, "") + "@gmail.com"),
          phone: c.phone || "Unknown",
          history: c.history || [],
          addedAt: c.addedAt || new Date().toISOString()
        });
      }
    });

    // 3. Add from orders
    (currentStore?.orders || []).forEach(o => {
      const email = o.email || (o.patient ? o.patient.toLowerCase().replace(/[^a-z0-9]/g, "") + "@gmail.com" : null);
      const key = email || o.phone || o.id;
      if (!custMap.has(key)) {
        custMap.set(key, {
          id: "CUST-ORD-" + o.id,
          name: o.patient || "Online Customer",
          email: email || "customer@example.com",
          phone: o.phone || "+91 98000 00000",
          history: [o.id],
          addedAt: o.date || new Date().toISOString()
        });
      } else {
        const existing = custMap.get(key);
        if (!existing.history.includes(o.id)) {
          existing.history.push(o.id);
        }
      }
    });

    return Array.from(custMap.values());
  }, [currentStore, manualCustomers]);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (c.phone && c.phone.includes(searchQuery))
  );

  const toggleSelectCustomer = (id) => {
    setSelectedCustomers(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedCustomers.length === filteredCustomers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(filteredCustomers.map(c => c.id));
    }
  };

  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustEmail.trim()) {
      setStatusMessage({ type: "error", text: "Please enter customer name and a valid email address." });
      return;
    }

    const newEntry = {
      id: "CUST-" + Date.now(),
      name: newCustName.trim(),
      email: newCustEmail.trim(),
      phone: newCustPhone.trim() || "N/A",
      history: [],
      addedAt: new Date().toISOString()
    };

    setManualCustomers(prev => [newEntry, ...prev]);
    setSelectedCustomers(prev => [...prev, newEntry.id]);
    setShowAddCustomerModal(false);
    setNewCustName("");
    setNewCustEmail("");
    setNewCustPhone("");
    setStatusMessage({ type: "success", text: `Added ${newEntry.name} to customer directory!` });
  };

  const handleSaveEmailJsConfig = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem("mediverse_pharmacy_emailjs_config", JSON.stringify(emailJsConfig));
      setShowConfigModal(false);
      setStatusMessage({ type: "success", text: "EmailJS API configurations saved successfully!" });
    } catch (err) {
      setStatusMessage({ type: "error", text: "Failed to persist EmailJS credentials." });
    }
  };

  const handleSendEmailBlast = async () => {
    if (selectedCustomers.length === 0) {
      setStatusMessage({ type: "error", text: "Please select at least one customer from the list." });
      return;
    }

    if (!emailSubject.trim() || !emailBody.trim()) {
      setStatusMessage({ type: "error", text: "Please provide both an email subject and body text." });
      return;
    }

    const targetList = customers.filter(c => selectedCustomers.includes(c.id));
    const validTargets = targetList.filter(c => c.email && c.email.includes("@"));

    if (validTargets.length === 0) {
      setStatusMessage({ type: "error", text: "None of the selected customers have a valid email address." });
      return;
    }

    setIsSending(true);
    setSendProgress({ current: 0, total: validTargets.length });
    setStatusMessage(null);

    let sentCount = 0;
    let failCount = 0;

    for (let i = 0; i < validTargets.length; i++) {
      const cust = validTargets[i];
      setSendProgress({ current: i + 1, total: validTargets.length });

      // Personalize message and subject
      const personalizedSubject = emailSubject
        .replace(/\[Name\]/gi, cust.name)
        .replace(/\[PharmacyName\]/gi, storeName);

      const personalizedMessage = emailBody
        .replace(/\[Name\]/gi, cust.name)
        .replace(/\[PharmacyName\]/gi, storeName)
        .replace(/\[PharmacyPhone\]/gi, storePhone)
        .replace(/\[PharmacyAddress\]/gi, storeAddress)
        .replace(/\[OwnerName\]/gi, managerName);

      const templateParams = {
        to_email: cust.email,
        to_name: cust.name,
        name: cust.name,
        from_name: storeName,
        pharmacy_name: storeName,
        subject: personalizedSubject,
        message: personalizedMessage,
        reply_to: storePhone || "priyanshu.shah@somaiya.edu"
      };

      let success = false;

      // Method 1: EmailJS SDK
      try {
        if (emailJsConfig.publicKey && emailJsConfig.serviceId && emailJsConfig.templateId) {
          emailjs.init(emailJsConfig.publicKey);
          await emailjs.send(emailJsConfig.serviceId, emailJsConfig.templateId, templateParams);
          success = true;
        }
      } catch (sdkErr) {
        console.warn(`EmailJS SDK error for ${cust.email}:`, sdkErr);
      }

      // Method 2: EmailJS REST API fallback
      if (!success) {
        try {
          const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              service_id: emailJsConfig.serviceId || "service_5cxvztb",
              template_id: emailJsConfig.templateId || "template_ontlsyf",
              user_id: emailJsConfig.publicKey || "uumRbHcjQ09jImB7q",
              template_params: templateParams
            })
          });
          if (res.ok) success = true;
        } catch (fetchErr) {
          console.warn(`EmailJS REST API error for ${cust.email}:`, fetchErr);
        }
      }

      if (success) {
        sentCount++;
      } else {
        failCount++;
      }

      // Small pause between dispatches to respect client-side rate limits
      await new Promise(r => setTimeout(r, 400));
    }

    setIsSending(false);

    if (sentCount > 0) {
      setStatusMessage({
        type: "success",
        text: `Successfully sent ${sentCount} promotional email(s) via EmailJS! ${failCount > 0 ? `(${failCount} failed)` : ""}`
      });
      setSelectedCustomers([]);
    } else {
      setStatusMessage({
        type: "error",
        text: "Failed to dispatch emails via EmailJS. Please verify your EmailJS Service ID and Template ID in Settings."
      });
    }
  };

  return (
    <div className="space-y-6 mv-fade-up">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 mv-display tracking-tight flex items-center gap-2.5">
            <Mail className="text-amber-500" size={26} /> Customer Directory & Mail Blast
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Manage customer emails & broadcast promotional campaigns powered by EmailJS.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowConfigModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-sm cursor-pointer"
          >
            <Settings size={14} className="text-slate-500" /> EmailJS Setup
          </button>
          <button
            type="button"
            onClick={() => setShowAddCustomerModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-slate-950 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Plus size={14} /> Add Customer
          </button>
        </div>
      </div>

      {/* Global Status Banner */}
      {statusMessage && (
        <div 
          className={`flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold animate-fade-in ${
            statusMessage.type === "success" 
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200" 
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === "success" ? <CheckCircle2 size={16} className="text-emerald-600" /> : <AlertCircle size={16} className="text-red-600" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Customer Directory Table */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-amber-200/80 overflow-hidden shadow-sm flex flex-col">
          <div className="p-4 border-b border-amber-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-amber-50/40 shrink-0">
            <div className="relative flex-1 w-full md:max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Search by name, email, or phone..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="text-xs font-bold text-amber-900 bg-amber-100/70 border border-amber-200 px-3 py-1.5 rounded-xl">
              {filteredCustomers.length} Customers Available
            </div>
          </div>
          
          <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 sticky top-0 z-10 backdrop-blur-md">
                  <th className="px-4 py-3 border-b border-slate-100 w-10">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-amber-500 focus:ring-amber-400 w-4 h-4 cursor-pointer"
                      checked={filteredCustomers.length > 0 && selectedCustomers.length === filteredCustomers.length}
                      onChange={selectAll}
                    />
                  </th>
                  <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Customer Details</th>
                  <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Contact Channels</th>
                  <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 text-center">Invoices</th>
                  <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 text-right">Registered</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-12 text-center text-xs font-semibold text-slate-400 space-y-2">
                      <Mail className="mx-auto text-slate-300 h-8 w-8 mb-2" />
                      <p>No customers found matching your search.</p>
                      <button 
                        type="button" 
                        onClick={() => setShowAddCustomerModal(true)} 
                        className="text-amber-700 font-bold hover:underline inline-block mt-1 cursor-pointer"
                      >
                        + Add a new customer
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((cust) => {
                    const isSelected = selectedCustomers.includes(cust.id);
                    return (
                      <tr 
                        key={cust.id} 
                        onClick={() => toggleSelectCustomer(cust.id)}
                        className={`transition-colors border-b border-slate-50 cursor-pointer select-none ${
                          isSelected ? "bg-amber-50/60 hover:bg-amber-50/80" : "hover:bg-slate-50/60"
                        }`}
                      >
                        <td className="px-4 py-3.5 w-10" onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            className="rounded border-slate-300 text-amber-500 focus:ring-amber-400 w-4 h-4 cursor-pointer"
                            checked={isSelected}
                            onChange={() => toggleSelectCustomer(cust.id)}
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            {cust.name}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono font-medium block mt-0.5">
                            {cust.id}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="space-y-1">
                            <span className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-md flex items-center gap-1.5 w-fit">
                              <Mail size={11} className="text-amber-600 shrink-0" />
                              <span className="truncate max-w-[170px]">{cust.email}</span>
                            </span>
                            {cust.phone && cust.phone !== "N/A" && (
                              <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                                <Phone size={10} className="text-slate-400 shrink-0" /> {cust.phone}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2.5 py-1 rounded-full border border-emerald-200">
                            {cust.history?.length || 0} Orders
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-slate-400 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5 text-[11px]">
                            <Clock size={11} /> {new Date(cust.addedAt || Date.now()).toLocaleDateString()}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Email Blast Composer */}
        <div className="bg-white rounded-3xl border border-amber-200/90 overflow-hidden shadow-sm flex flex-col self-start sticky top-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-5 text-slate-950 flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Mail size={18} />
                Email Blast (EmailJS)
              </h2>
              <p className="text-[11px] text-slate-900 font-semibold mt-0.5">Send bulk newsletters & discount alerts</p>
            </div>
            <div className="bg-slate-950/15 px-3 py-1.5 rounded-xl text-xs font-black text-slate-950">
              {selectedCustomers.length} Selected
            </div>
          </div>
          
          {/* Composer Body */}
          <div className="p-5 space-y-4 bg-amber-50/20">
            {/* Subject Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Subject Line <span className="text-amber-600">*</span>
              </label>
              <input 
                type="text"
                placeholder="e.g. Exclusive 15% Discount on All Medicines"
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all text-slate-800"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
              />
            </div>

            {/* Body Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Email Message Body <span className="text-amber-600">*</span>
                </label>
                <span className="text-[10px] text-slate-400 font-medium">Supports placeholders</span>
              </div>
              <textarea 
                rows={9}
                className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-medium outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all resize-none shadow-sm leading-relaxed text-slate-800 font-mono"
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
              />
            </div>
            
            {/* Placeholder Pills */}
            <div className="bg-white p-3 rounded-2xl border border-amber-200/60 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Personalization Tags:</p>
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-mono font-bold">[Name]</span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-mono font-bold">[PharmacyName]</span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-mono font-bold">[PharmacyPhone]</span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-mono font-bold">[OwnerName]</span>
              </div>
            </div>

            {/* EmailJS Status Tag */}
            <div className="flex items-center justify-between text-[11px] px-3 py-2 bg-white rounded-xl border border-slate-100 text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Service: <strong className="text-slate-700">{emailJsConfig.serviceId}</strong>
              </span>
              <button 
                type="button" 
                onClick={() => setShowConfigModal(true)} 
                className="text-amber-700 hover:text-amber-800 font-bold cursor-pointer"
              >
                Change Keys
              </button>
            </div>

            {/* Send Button */}
            <button 
              type="button"
              onClick={handleSendEmailBlast}
              disabled={selectedCustomers.length === 0 || isSending}
              className={`w-full py-3.5 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 ${
                selectedCustomers.length > 0 && !isSending
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 cursor-pointer shadow-lg shadow-amber-500/25 transform hover:-translate-y-0.5' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isSending ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  Sending ({sendProgress.current}/{sendProgress.total})...
                </>
              ) : (
                <>
                  <Send size={15} />
                  Send Mail Blast ({selectedCustomers.length} {selectedCustomers.length === 1 ? 'Customer' : 'Customers'})
                </>
              )}
            </button>
          </div>
        </div>

      </div>

      {/* Modal: Add New Customer */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-amber-200">
            <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center shadow-md shadow-amber-500/20">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h2 className="mv-display font-extrabold text-slate-900 text-base leading-tight">Add New Customer</h2>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">Register for marketing updates & order history</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCustomerModal(false)}
                className="h-8 w-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Full Customer Name <span className="text-amber-600">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Ramesh Patel"
                  className="w-full text-xs py-2.5 px-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-800 font-semibold"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Email Address <span className="text-amber-600">*</span>
                </label>
                <input
                  required
                  type="email"
                  placeholder="e.g. ramesh.patel@gmail.com"
                  className="w-full text-xs py-2.5 px-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-800 font-semibold"
                  value={newCustEmail}
                  onChange={(e) => setNewCustEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98200 12345"
                  className="w-full text-xs py-2.5 px-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-800 font-semibold"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-black shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: EmailJS Configuration Setup */}
      {showConfigModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-amber-200">
            <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center shadow-md shadow-amber-500/20">
                  <Settings size={20} />
                </div>
                <div>
                  <h2 className="mv-display font-extrabold text-slate-900 text-base leading-tight">EmailJS Setup</h2>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">Configure keys to send marketing emails</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="h-8 w-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveEmailJsConfig} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  EmailJS Service ID <span className="text-amber-600">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. service_5cxvztb"
                  className="w-full text-xs py-2.5 px-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-800 font-semibold"
                  value={emailJsConfig.serviceId}
                  onChange={(e) => setEmailJsConfig({ ...emailJsConfig, serviceId: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  EmailJS Template ID <span className="text-amber-600">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. template_ontlsyf"
                  className="w-full text-xs py-2.5 px-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-800 font-semibold"
                  value={emailJsConfig.templateId}
                  onChange={(e) => setEmailJsConfig({ ...emailJsConfig, templateId: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  EmailJS Public Key (User ID) <span className="text-amber-600">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. uumRbHcjQ09jImB7q"
                  className="w-full text-xs py-2.5 px-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 text-slate-800 font-semibold"
                  value={emailJsConfig.publicKey}
                  onChange={(e) => setEmailJsConfig({ ...emailJsConfig, publicKey: e.target.value })}
                />
              </div>

              <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 text-[11px] text-amber-900 space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <Sparkles size={13} className="text-amber-600" /> Pre-Configured Live Keys
                </p>
                <p>Default credentials from your MediVerse setup are active and ready to dispatch emails immediately.</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-black shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
