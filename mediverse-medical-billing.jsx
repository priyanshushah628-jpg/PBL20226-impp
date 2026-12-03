import React, { useState, useEffect, useRef } from "react";
import { Search, Plus, Trash2, CheckCircle2, AlertTriangle, User, Receipt, Barcode, Loader2 } from "lucide-react";
import { BACKEND_URL } from "./apiConfig";

const searchCache = {};
const FALLBACK_CATALOG = [
  "Paracetamol 500mg", "Dolo 650", "Crocin Advance", "Calpol 650", "Augmentin 625",
  "Amoxicillin 250mg", "Azithromycin 500mg", "Cetirizine 10mg", "Pantoprazole 40mg",
  "Pan-D Capsule", "Combiflam", "Zerodol-P", "Neurobion Forte", "Metformin 500mg"
];

export default function MedicalBilling({ currentStore, setStoresData, selectedStoreId }) {
  const [cart, setCart] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  
  // Search state
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [searchError, setSearchError] = useState("");
  
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const suppressSuggestionsRef = useRef(false);

  // Auto-focus barcode input
  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(e.target) && 
        inputRef.current && 
        !inputRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // openFDA Autocomplete Debounce
  useEffect(() => {
    if (suppressSuggestionsRef.current) {
      suppressSuggestionsRef.current = false;
      return;
    }
    const query = barcodeInput.trim();
    const isBarcode = /^\d+$/.test(query);

    if (!query || isBarcode || query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setSearchError("");
      setActiveSuggestionIndex(-1);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError("");
      
      // 1. Search local inventory first (case-insensitive partial match)
      const localMatches = (currentStore?.inventory || [])
        .filter(m => m.name.toLowerCase().includes(query.toLowerCase()) || (m.genericName && m.genericName.toLowerCase().includes(query.toLowerCase())))
        .slice(0, 5)
        .map(m => ({
          name: m.name,
          generic: m.genericName || "Local Inventory",
          form: m.dosageForm || m.type || "Stocked Item",
          manufacturer: m.manufacturer || "",
          isLocal: true,
          qty: m.qty,
          price: m.price
        }));

      if (searchCache[query]) {
        setSuggestions([...localMatches, ...searchCache[query]]);
        setShowSuggestions(true);
        setActiveSuggestionIndex(-1);
        setIsSearching(false);
        return;
      }

      const controller = new AbortController();
      const abortTimer = setTimeout(() => controller.abort(), 3000);
      try {
        const res = await fetch(`${BACKEND_URL}/api/medicines/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal
        });
        const data = await res.json().catch(() => null);
        let backendResults = [];
        if (res.ok && data?.success && data.medicine) {
          const m = data.medicine;
          backendResults = [{
            name: m.name || m.brandName || query,
            generic: m.composition || "",
            form: m.form || m.strength || "",
            manufacturer: m.manufacturer || "",
            isLocal: false
          }];
        } else if (Array.isArray(data?.medicines)) {
          backendResults = data.medicines.map(m => ({
            name: m.name || m.brandName || "",
            generic: m.composition || "",
            form: m.form || "",
            manufacturer: m.manufacturer || "",
            isLocal: false
          })).filter(m => m.name);
        }

        const localFallback = backendResults.length === 0 ? FALLBACK_CATALOG
          .filter(name => name.toLowerCase().includes(query.toLowerCase()) && !localMatches.some(l => l.name.toLowerCase() === name.toLowerCase()))
          .slice(0, 5)
          .map(name => ({ name, generic: "Catalog Suggestion", form: "Tablet / Capsule", manufacturer: "", isLocal: false })) : [];

        const combinedRemote = [...backendResults, ...localFallback];
        searchCache[query] = combinedRemote;
        const all = [...localMatches, ...combinedRemote];
        setSuggestions(all);
        if (all.length === 0) setSearchError("No medicines found in database.");
        setShowSuggestions(all.length > 0);
        setActiveSuggestionIndex(-1);
      } catch (err) {
        const offlineFallback = FALLBACK_CATALOG
          .filter(name => name.toLowerCase().includes(query.toLowerCase()) && !localMatches.some(l => l.name.toLowerCase() === name.toLowerCase()))
          .slice(0, 5)
          .map(name => ({ name, generic: "Offline Catalog", form: "Stock Reference", manufacturer: "", isLocal: false }));
        const combined = [...localMatches, ...offlineFallback];
        setSuggestions(combined);
        if (combined.length === 0) {
          setSearchError("No medicines found in database.");
        }
        setShowSuggestions(combined.length > 0);
      } finally {
        clearTimeout(abortTimer);
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [barcodeInput]);

  const addMedicineToCart = (med) => {
    if (med.qty <= 0) {
      setError(`Out of stock! Only ${med.qty} units available.`);
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.name === med.name);
      if (existing) {
        if (existing.cartQty >= med.qty) {
          setError(`Cannot add more! Only ${med.qty} available.`);
          return prev;
        }
        return prev.map(item => item.name === med.name ? { ...item, cartQty: item.cartQty + 1 } : item);
      }
      return [...prev, { ...med, cartQty: 1 }];
    });
    setBarcodeInput("");
    setSuggestions([]);
    setShowSuggestions(false);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleScanOrSearch = (e) => {
    e.preventDefault();
    setError("");
    setShowSuggestions(false);
    setSuggestions([]);
    const query = barcodeInput.trim();
    if (!query) return;

    const isBarcode = /^\d+$/.test(query);

    // Find in inventory (exact match first)
    let med = (currentStore?.inventory || []).find(m => 
      m.name.toLowerCase() === query.toLowerCase() || 
      (m.barcode && m.barcode === query)
    );

    // If no exact match, try partial match (case-insensitive)
    if (!med && !isBarcode) {
      med = (currentStore?.inventory || []).find(m => 
        m.name.toLowerCase().includes(query.toLowerCase()) || 
        (m.genericName && m.genericName.toLowerCase().includes(query.toLowerCase()))
      );
    }

    if (!med) {
      setError(isBarcode ? "Medicine not found for this barcode." : "Medicine not found in your inventory!");
      return;
    }

    addMedicineToCart(med);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter") {
      if (activeSuggestionIndex >= 0 && suggestions[activeSuggestionIndex]) {
        e.preventDefault();
        selectSuggestion(suggestions[activeSuggestionIndex]);
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  };

  const selectSuggestion = (suggestion) => {
    suppressSuggestionsRef.current = true;
    setBarcodeInput(suggestion.name);
    setShowSuggestions(false);
    setSuggestions([]);
    setError("");
  };

  const removeFromCart = (name) => {
    setCart(prev => prev.filter(item => item.name !== name));
  };

  const updateCartQty = (name, delta) => {
    setCart(prev => prev.map(item => {
      if (item.name === name) {
        const newQty = item.cartQty + delta;
        if (newQty < 1) return item;
        if (newQty > item.qty) {
          setError(`Only ${item.qty} available in stock!`);
          return item;
        }
        return { ...item, cartQty: newQty };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.cartQty), 0);
  const total = subtotal; // add tax if needed

  const confirmBill = () => {
    if (cart.length === 0) return;
    
    const newSale = {
      id: "INV-" + Date.now(),
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      total,
      customerPhone,
      customerName
    };

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      
      // Decrease inventory
      const updatedInventory = (store.inventory || []).map(med => {
        const cartItem = cart.find(c => (c.id && med.id) ? c.id === med.id : c.name === med.name);
        if (cartItem) {
          return { ...med, qty: Math.max(0, med.qty - cartItem.cartQty) };
        }
        return med;
      });

      // Update customers
      let updatedCustomers = [...(store.customers || [])];
      if (customerPhone) {
        const existingCustIdx = updatedCustomers.findIndex(c => c.phone === customerPhone);
        if (existingCustIdx >= 0) {
          updatedCustomers[existingCustIdx].history = [...(updatedCustomers[existingCustIdx].history || []), newSale.id];
          if (customerName) updatedCustomers[existingCustIdx].name = customerName;
        } else {
          updatedCustomers.push({
            id: "CUST-" + Date.now(),
            phone: customerPhone,
            name: customerName || "Unknown",
            history: [newSale.id],
            addedAt: new Date().toISOString()
          });
        }
      }

      const newTransaction = {
        id: "TXN-" + Date.now(),
        date: newSale.date,
        patient: customerName || "Walk-in Customer",
        type: "Cash/POS",
        amount: total,
        status: "Settled"
      };

      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          inventory: updatedInventory,
          sales: [...(store.sales || []), newSale],
          customers: updatedCustomers,
          transactions: [...(store.transactions || []), newTransaction]
        }
      };
    });

    setCart([]);
    setCustomerPhone("");
    setCustomerName("");
    setSuccessMsg("Bill generated and inventory updated successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="space-y-6 mv-fade-up">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-800 mv-display tracking-tight">POS & Quick Billing</h1>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <p className="font-bold text-sm">{successMsg}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - Scanner & Cart */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Barcode size={18} className="text-amber-500" />
              Scan Barcode or Search Medicine
            </h2>
            <form onSubmit={handleScanOrSearch} className="flex gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  ref={inputRef}
                  type="text"
                  placeholder="Scan barcode or type medicine name (e.g. Dolo 650)..."
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all text-slate-800"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => { 
                    if (!suppressSuggestionsRef.current && barcodeInput.trim().length >= 2 && !/^\d+$/.test(barcodeInput.trim())) {
                      setShowSuggestions(true); 
                    }
                  }}
                />
                
                {/* Autocomplete Dropdown */}
                {showSuggestions && (
                  <div 
                    ref={dropdownRef}
                    className="absolute z-50 left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-64 overflow-y-auto"
                  >
                    {isSearching ? (
                      <div className="p-4 text-center flex items-center justify-center gap-2 text-slate-500">
                        <Loader2 size={16} className="animate-spin text-amber-500" />
                        <span className="text-xs font-semibold">Searching medicine catalog...</span>
                      </div>
                    ) : searchError ? (
                      <div className="p-4 text-center text-xs font-semibold text-slate-500">
                        {searchError}
                      </div>
                    ) : suggestions.length > 0 ? (
                      <ul className="py-1">
                        {suggestions.map((sug, idx) => (
                          <li 
                            key={idx} 
                            onClick={() => selectSuggestion(sug)}
                            className={`px-4 py-3 cursor-pointer border-b border-slate-50 last:border-0 transition-colors ${idx === activeSuggestionIndex ? 'bg-amber-50 text-amber-950 font-bold' : 'hover:bg-slate-50'}`}
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-bold text-slate-800">{sug.name}</p>
                              {sug.isLocal ? (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
                                  In Stock: {sug.qty}
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400 font-bold uppercase">Online Catalog</span>
                              )}
                            </div>
                            <p className="text-[10px] font-semibold text-slate-500 flex gap-2 mt-0.5">
                              {sug.generic && <span>{sug.generic}</span>}
                              {sug.form && <span className="text-slate-400">• {sug.form}</span>}
                            </p>
                            {sug.manufacturer && <p className="text-[10px] text-slate-400 mt-1">{sug.manufacturer}</p>}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                )}
              </div>
              <button 
                type="submit" 
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 px-5 py-3 rounded-xl font-black text-sm transition-all cursor-pointer whitespace-nowrap shadow-md shadow-amber-500/20"
              >
                Add to Bill
              </button>
            </form>
            {error && (
              <p className="text-rose-600 text-xs font-bold mt-2 flex items-center gap-1.5">
                <AlertTriangle size={13} /> {error}
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Receipt size={18} className="text-amber-500" />
                Current Bill Items
              </h2>
              <span className="bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold px-3 py-1 rounded-full">{cart.length} items</span>
            </div>
            
            {cart.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                  <Receipt size={24} className="text-slate-300" />
                </div>
                <p className="text-slate-500 font-semibold text-sm">Cart is empty</p>
                <p className="text-slate-400 text-xs mt-1">Scan a product to add it to the bill.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Product</th>
                      <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Price</th>
                      <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Qty</th>
                      <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 text-right">Total</th>
                      <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-slate-800">{item.name}</p>
                          <p className="text-[10px] font-semibold text-slate-400">Stock: {item.qty} available</p>
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-slate-600">₹{item.price}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 bg-slate-50 rounded-lg px-2 py-1 w-max border border-slate-200">
                            <button type="button" onClick={() => updateCartQty(item.name, -1)} className="text-slate-400 hover:text-slate-700 font-bold px-1.5 cursor-pointer">-</button>
                            <span className="text-xs font-black text-slate-800 w-4 text-center">{item.cartQty}</span>
                            <button type="button" onClick={() => updateCartQty(item.name, 1)} className="text-slate-400 hover:text-slate-700 font-bold px-1.5 cursor-pointer">+</button>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right text-sm font-black text-slate-800">₹{item.price * item.cartQty}</td>
                        <td className="px-5 py-4 text-right">
                          <button type="button" onClick={() => removeFromCart(item.name)} className="text-red-400 hover:text-red-600 p-1.5 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Customer & Checkout */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <User size={18} className="text-emerald-500" />
              Customer Info (Optional)
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Mobile Number</label>
                <input 
                  type="tel"
                  placeholder="10-digit number"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-all"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Customer Name</label>
                <input 
                  type="text"
                  placeholder="Enter name"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-all"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-3">
              Payment Summary
            </h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-500">Subtotal</span>
                <span className="font-bold text-slate-800">₹{subtotal}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-500">Tax</span>
                <span className="font-bold text-slate-800">₹0</span>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <span className="font-black text-slate-800 uppercase tracking-wider text-sm">Total</span>
                <span className="font-black text-amber-600 text-xl">₹{total}</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={confirmBill}
              disabled={cart.length === 0}
              className={`w-full py-3.5 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2
                ${cart.length > 0 
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 cursor-pointer shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transform hover:-translate-y-0.5' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
            >
              <CheckCircle2 size={18} />
              Confirm & Print Bill
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
