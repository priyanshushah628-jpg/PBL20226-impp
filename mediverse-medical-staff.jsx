import React, { useState } from "react";
import { ClipboardList, Plus, Trash2, CheckCircle2, DollarSign, Clock, AlertTriangle, User, Phone, Briefcase, ChevronDown, Calendar, Search, X } from "lucide-react";

export default function MedicalStaff({ currentStore, setStoresData, selectedStoreId }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("Pharmacist");
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().substring(0, 10));
  const [salary, setSalary] = useState("");

  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(new Date().toISOString().substring(0, 10));
  const [payNotes, setPayNotes] = useState("");

  const [successMsg, setSuccessMsg] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const staff = currentStore?.employees || [];

  const handleAddStaff = (e) => {
    e.preventDefault();
    const newStaff = {
      id: "EMP-" + Date.now(),
      name, phone, position, joiningDate,
      salary: parseFloat(salary),
      paidSalary: 0,
      payments: [],
      status: "Active"
    };

    setStoresData(prev => ({
      ...prev,
      [selectedStoreId]: {
        ...prev[selectedStoreId],
        employees: [...staff, newStaff]
      }
    }));

    setName(""); setPhone(""); setSalary(""); setShowAddModal(false);
    setSuccessMsg("Employee added successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handlePaySalary = (e) => {
    e.preventDefault();
    if (!selectedStaff || !payAmount) return;

    const amount = parseFloat(payAmount);
    const payment = {
      id: "PAY-" + Date.now(),
      date: new Date(payDate).toISOString(),
      amount,
      notes: payNotes
    };

    const expense = {
      id: "EXP-" + Date.now(),
      name: `Salary Payment: ${selectedStaff.name}`,
      amount,
      date: new Date(payDate).toISOString(),
      category: "Employee Salaries",
      notes: payNotes
    };

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      const updatedStaff = store.employees.map(emp => {
        if (emp.id === selectedStaff.id) {
          return {
            ...emp,
            paidSalary: (emp.paidSalary || 0) + amount,
            payments: [...(emp.payments || []), payment]
          };
        }
        return emp;
      });

      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          employees: updatedStaff,
          expenses: [...(store.expenses || []), expense]
        }
      };
    });

    setPayAmount(""); setPayNotes(""); setShowPayModal(false); setSelectedStaff(null);
    setSuccessMsg("Salary payment recorded successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleDeleteStaff = (id) => {
    if (!confirm("Are you sure you want to remove this employee?")) return;
    setStoresData(prev => ({
      ...prev,
      [selectedStoreId]: {
        ...prev[selectedStoreId],
        employees: prev[selectedStoreId].employees.filter(e => e.id !== id)
      }
    }));
  };

  const getEmpPosition = (emp) => emp.position || emp.role || "Pharmacist";
  const formatEmpDate = (d) => {
    if (!d) return "—";
    const parsed = new Date(d);
    return Number.isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString("en-IN");
  };
  const getEmpSalary = (emp) => {
    const val = Number(emp.salary);
    return Number.isFinite(val) && val > 0 ? val : 0;
  };

  const totalMonthlySalary = staff.reduce((sum, emp) => sum + getEmpSalary(emp), 0);
  const pharmacistCount = staff.filter(e => getEmpPosition(e).toLowerCase().includes("pharmacist")).length;
  
  const filteredStaff = staff.filter(emp => {
    const pos = getEmpPosition(emp);
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (emp.phone && emp.phone.includes(searchQuery));
    const matchesRole = roleFilter === "All" || pos === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Employee Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage pharmacists, staff, and payrolls.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm cursor-pointer shrink-0">
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <div className="bg-emerald-50 text-emerald-700 p-3.5 rounded-xl border border-emerald-100 flex items-center gap-3 animate-fade-in shadow-sm">
          <CheckCircle2 size={18} />
          <p className="font-bold text-sm">{successMsg}</p>
        </div>
      )}

      {/* 2. Dashboard Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
            <ClipboardList size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Employees</p>
            <p className="text-2xl font-black text-slate-800">{staff.length}</p>
          </div>
        </div>
        
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <User size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Pharmacists</p>
            <p className="text-2xl font-black text-slate-800">{pharmacistCount}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
            <Briefcase size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Other Staff</p>
            <p className="text-2xl font-black text-slate-800">{staff.length - pharmacistCount}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Monthly Payroll</p>
            <p className="text-2xl font-black text-slate-800">₹{totalMonthlySalary.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* 3. Search & Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search employees by name or phone..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="relative w-full sm:w-48 shrink-0">
          <select 
            style={{ WebkitAppearance: "none", MozAppearance: "none", appearance: "none" }}
            className="w-full pl-4 pr-10 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all cursor-pointer appearance-none"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All">All Positions</option>
            <option value="Pharmacist">Pharmacist</option>
            <option value="Manager">Manager</option>
            <option value="Cashier">Cashier</option>
            <option value="Cleaner">Cleaner</option>
          </select>
          <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* 4. Professional Employee Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {staff.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center px-4">
            <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
              <User size={32} className="text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">No employees yet</h3>
            <p className="text-sm text-slate-500 max-w-sm mb-6">Add your first employee to start managing your pharmacy staff, payroll, and roles.</p>
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer shadow-sm">
              <Plus size={16} /> Add Employee
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-sm font-medium">
            No employees match your search or filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200">
                  <th className="px-5 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Employee</th>
                  <th className="px-5 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Position</th>
                  <th className="px-5 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider hidden md:table-cell">Contact</th>
                  <th className="px-5 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider hidden lg:table-cell">Joining Date</th>
                  <th className="px-5 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Salary</th>
                  <th className="px-5 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-bold text-xs uppercase border border-slate-200 shrink-0">
                          {emp.name.substring(0,2)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{emp.name}</p>
                          <p className="text-[10px] text-slate-500 font-medium md:hidden">{emp.phone || "No phone"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                        {getEmpPosition(emp)}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap hidden md:table-cell">
                      <p className="text-sm font-medium text-slate-600">{emp.phone || "—"}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap hidden lg:table-cell">
                      <p className="text-sm font-medium text-slate-600">{formatEmpDate(emp.joiningDate)}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="text-sm font-bold text-slate-800">{getEmpSalary(emp) > 0 ? `₹${getEmpSalary(emp).toLocaleString("en-IN")}` : "Not set"}</p>
                      <p className="text-[10px] font-medium text-slate-400">Paid: ₹{(emp.paidSalary || 0).toLocaleString("en-IN")}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => { setSelectedStaff(emp); setShowPayModal(true); }}
                          className="h-8 px-3 inline-flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-emerald-200"
                        >
                          <DollarSign size={12} /> Pay
                        </button>
                        <button 
                          onClick={() => handleDeleteStaff(emp.id)}
                          className="h-8 w-8 inline-flex items-center justify-center bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer border border-slate-200"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/20 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 my-8 animate-fade-in">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-slate-800 tracking-tight">Add Employee</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Enter details to onboard a new staff member.</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="p-6 space-y-5">
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Full Name *</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input required type="text" placeholder="e.g. Rahul Sharma" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm" value={name} onChange={e=>setName(e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type="tel" placeholder="10-digit number" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm" value={phone} onChange={e=>setPhone(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Position</label>
                    <div className="relative">
                      <Briefcase size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <select style={{ WebkitAppearance: "none", MozAppearance: "none", appearance: "none" }} className="w-full pl-10 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm cursor-pointer appearance-none" value={position} onChange={e=>setPosition(e.target.value)}>
                        <option>Pharmacist</option>
                        <option>Cashier</option>
                        <option>Manager</option>
                        <option>Cleaner</option>
                      </select>
                      <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Monthly Salary (₹) *</label>
                    <div className="relative">
                      <DollarSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input required type="number" min="0" placeholder="e.g. 25000" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm" value={salary} onChange={e=>setSalary(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Joining Date *</label>
                    <div className="relative">
                      <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input required type="date" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm" value={joiningDate} onChange={e=>setJoiningDate(e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 px-6 py-2.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer">
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Salary Modal */}
      {showPayModal && selectedStaff && (
        <div className="fixed inset-0 bg-slate-900/20 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 my-8 animate-fade-in">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-slate-800 tracking-tight">Record Payment</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Process salary for {selectedStaff.name.split(' ')[0]}</p>
              </div>
              <button onClick={() => setShowPayModal(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center gap-4">
              <div className="h-10 w-10 bg-white text-slate-700 rounded-full flex items-center justify-center font-black text-sm border border-slate-200 shadow-sm">
                {selectedStaff.name.substring(0,2).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-slate-800">{selectedStaff.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-slate-500 font-medium">{getEmpPosition(selectedStaff)}</span>
                  <span className="text-xs text-slate-300">•</span>
                  <span className="text-xs text-slate-500 font-medium">Base: <strong className="text-slate-700">{getEmpSalary(selectedStaff) > 0 ? `₹${getEmpSalary(selectedStaff).toLocaleString("en-IN")}` : "Not set"}</strong></span>
                </div>
              </div>
            </div>

            <form onSubmit={handlePaySalary} className="p-6 space-y-5">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Amount Paying (₹) *</label>
                    <div className="relative">
                      <DollarSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input required type="number" min="1" placeholder="e.g. 5000" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm" value={payAmount} onChange={e=>setPayAmount(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Payment Date *</label>
                    <div className="relative">
                      <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input required type="date" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm" value={payDate} onChange={e=>setPayDate(e.target.value)} />
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Notes (Optional)</label>
                  <textarea placeholder="E.g. November 2026 Salary" className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all shadow-sm h-20 resize-none" value={payNotes} onChange={e=>setPayNotes(e.target.value)}></textarea>
                </div>
              </div>

              <div className="bg-slate-50 text-slate-600 p-3.5 rounded-xl border border-slate-200 flex items-start gap-2.5">
                <AlertTriangle size={16} className="shrink-0 mt-0.5 text-slate-400" />
                <p className="text-xs font-medium leading-relaxed">This payment will be securely recorded and automatically added as an expense in the Financials module.</p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowPayModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 px-6 py-2.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer">
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
