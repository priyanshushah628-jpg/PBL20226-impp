import React, { useState, useMemo } from "react";
import { Users, Search, MessageCircle, Phone, Clock, Send } from "lucide-react";

export default function MedicalCustomers({ currentStore }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [whatsappMsg, setWhatsappMsg] = useState("Hi [Name],\n\nWe have a special 10% discount on all medicines this Diwali! Visit our pharmacy to claim your offer.\n\nRegards,\n" + (currentStore?.name || "Your Pharmacy"));
  
  const customers = useMemo(() => {
    let custMap = new Map();
    (currentStore?.customers || []).forEach(c => {
      custMap.set(c.phone, c);
    });
    (currentStore?.orders || []).forEach(o => {
       const phone = o.phone || "Unknown";
       if (!custMap.has(phone)) {
          custMap.set(phone, {
             id: "CUST-" + o.id,
             name: o.patient || "Online Customer",
             phone: phone,
             history: [o.id],
             addedAt: o.date
          });
       } else {
          custMap.get(phone).history.push(o.id);
       }
    });
    return Array.from(custMap.values());
  }, [currentStore]);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery)
  );

  const toggleSelectCustomer = (phone) => {
    setSelectedCustomers(prev => 
      prev.includes(phone) ? prev.filter(p => p !== phone) : [...prev, phone]
    );
  };

  const selectAll = () => {
    if (selectedCustomers.length === filteredCustomers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(filteredCustomers.map(c => c.phone));
    }
  };

  const handleSendWhatsApp = () => {
    if (selectedCustomers.length === 0) {
      alert("Please select at least one customer.");
      return;
    }
    
    const firstPhone = selectedCustomers[0];
    const targetCust = customers.find(c => c.phone === firstPhone);
    const personalizedMsg = whatsappMsg.replace("[Name]", targetCust?.name || "Customer");
    
    let formattedPhone = firstPhone;
    if (formattedPhone.length === 10) formattedPhone = "91" + formattedPhone;
    
    const url = "https://wa.me/" + formattedPhone + "?text=" + encodeURIComponent(personalizedMsg);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 mv-fade-up">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 mv-display tracking-tight">Customer CRM & WhatsApp</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">Manage your customer directory and send promotional updates.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Customer Directory Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-full flex flex-col">
          <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-slate-50/50 shrink-0">
            <div className="relative flex-1 w-full md:max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Search by name or number..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-2 rounded-xl">
              {filteredCustomers.length} Customers Found
            </div>
          </div>
          
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 sticky top-0 z-10 backdrop-blur-md">
                  <th className="px-5 py-3 border-b border-slate-100">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-amber-500 focus:ring-amber-400 w-4 h-4 cursor-pointer"
                      checked={selectedCustomers.length > 0 && selectedCustomers.length === filteredCustomers.length}
                      onChange={selectAll}
                    />
                  </th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Customer Info</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">History</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 text-right">Added On</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length === 0 ? (
                  <tr><td colSpan="4" className="p-10 text-center text-sm font-semibold text-slate-400">No customers found. Make a sale to save a customer!</td></tr>
                ) : (
                  filteredCustomers.map((cust, i) => (
                    <tr key={i} className={`transition-colors border-b border-slate-50 ${selectedCustomers.includes(cust.phone) ? "bg-amber-50/50" : "hover:bg-slate-50/50"}`}>
                      <td className="px-5 py-4 w-10">
                        <input 
                          type="checkbox" 
                          className="rounded border-slate-300 text-amber-500 focus:ring-amber-400 w-4 h-4 cursor-pointer"
                          checked={selectedCustomers.includes(cust.phone)}
                          onChange={() => toggleSelectCustomer(cust.phone)}
                        />
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-slate-800">{cust.name}</p>
                        <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mt-0.5"><Phone size={10} /> {cust.phone}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-2 py-1 rounded-full border border-emerald-100">
                          {cust.history?.length || 0} Purchases
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-400 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5"><Clock size={12} /> {new Date(cust.addedAt || new Date()).toLocaleDateString()}</div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* WhatsApp Broadcast Composer */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-full flex flex-col">
          <div className="bg-[#075E54] p-5 text-white flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <MessageCircle size={18} />
                WhatsApp Blast
              </h2>
              <p className="text-[10px] text-white/80 mt-1 font-semibold">Send promotional updates directly</p>
            </div>
            <div className="bg-white/20 px-3 py-1.5 rounded-xl text-xs font-black">
              {selectedCustomers.length} selected
            </div>
          </div>
          
          <div className="p-5 flex-1 flex flex-col bg-[#E5DDD5]">
            <label className="block text-xs font-bold text-slate-600 mb-1.5 ml-1">Message Template</label>
            <textarea 
              className="w-full flex-1 min-h-[200px] p-4 border border-slate-200 rounded-2xl text-sm font-semibold outline-none focus:ring-2 focus:ring-[#128C7E] transition-all resize-none shadow-sm shadow-[#128C7E]/10"
              value={whatsappMsg}
              onChange={(e) => setWhatsappMsg(e.target.value)}
            ></textarea>
            
            <p className="text-[10px] font-semibold text-slate-500 mt-3 text-center">
              Use <code className="bg-slate-200 px-1 rounded text-slate-700">[Name]</code> to personalize the message.
            </p>

            <button 
              onClick={handleSendWhatsApp}
              disabled={selectedCustomers.length === 0}
              className={`mt-4 w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${selectedCustomers.length > 0 ? 'bg-[#128C7E] hover:bg-[#075E54] text-white cursor-pointer shadow-lg shadow-[#128C7E]/20 transform hover:-translate-y-0.5' : 'bg-slate-300 text-slate-500 cursor-not-allowed'}`}
            >
              <Send size={18} />
              Send via WhatsApp
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
