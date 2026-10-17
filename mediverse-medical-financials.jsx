import React, { useState, useMemo } from "react";
import { Banknote, TrendingUp, TrendingDown, ArrowDownRight, ArrowUpRight, Plus, Receipt, CheckCircle2 } from "lucide-react";

const EXPENSE_CATEGORIES = [
  "Employee Salaries", "Electricity Bill", "Shop Rent", "Internet / Phone", "Maintenance", "Inventory Purchase", "Miscellaneous"
];

export default function MedicalFinancials({ currentStore, setStoresData, selectedStoreId }) {
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().substring(0, 10));
  const [expenseCategory, setExpenseCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [expenseNotes, setExpenseNotes] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const totalSalesAmount = useMemo(() => {
    if (!currentStore) return 0;
    const posSales = currentStore.sales || [];
    const onlineOrders = currentStore.orders || [];
    return posSales.reduce((sum, s) => sum + s.total, 0) + onlineOrders.reduce((sum, o) => sum + o.total, 0);
  }, [currentStore]);

  const totalPurchaseCost = useMemo(() => {
    if (!currentStore || !currentStore.purchases) return 0;
    return currentStore.purchases.reduce((sum, p) => sum + p.total, 0);
  }, [currentStore]);

  // For gross profit, normally we'd calculate COGS (Cost of Goods Sold).
  // For simplicity here, we assume Gross Profit = Total Sales - Total Purchases 
  // (Assuming all purchases are meant for sales)
  const grossProfit = totalSalesAmount - totalPurchaseCost;

  const totalExpensesAmount = useMemo(() => {
    if (!currentStore || !currentStore.expenses) return 0;
    return currentStore.expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [currentStore]);

  const netProfit = grossProfit - totalExpensesAmount;

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expenseName || !expenseAmount) return;

    const newExpense = {
      id: "EXP-" + Date.now(),
      name: expenseName,
      amount: parseFloat(expenseAmount),
      date: new Date(expenseDate).toISOString(),
      category: expenseCategory,
      notes: expenseNotes
    };

    setStoresData(prev => {
      const store = prev[selectedStoreId];
      return {
        ...prev,
        [selectedStoreId]: {
          ...store,
          expenses: [...(store.expenses || []), newExpense]
        }
      };
    });

    setExpenseName("");
    setExpenseAmount("");
    setExpenseNotes("");
    setSuccessMsg("Expense recorded successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="space-y-6 mv-fade-up">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800 mv-display tracking-tight">Profit & Loss Tracker</h1>
      </div>

      {successMsg && (
        <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200 flex items-center gap-3">
          <CheckCircle2 size={20} />
          <p className="font-bold text-sm">{successMsg}</p>
        </div>
      )}

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><ArrowUpRight size={14} className="text-amber-500" /> Total Sales Revenue</p>
          <h3 className="text-xl font-black text-slate-800">₹{totalSalesAmount.toLocaleString()}</h3>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><ArrowDownRight size={14} className="text-orange-500" /> Total Purchase Cost</p>
          <h3 className="text-xl font-black text-slate-800">₹{totalPurchaseCost.toLocaleString()}</h3>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-center border-b-4 border-b-emerald-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Gross Profit</p>
          <h3 className={`text-xl font-black ${grossProfit >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            ₹{grossProfit.toLocaleString()}
          </h3>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><ArrowDownRight size={14} className="text-rose-500" /> Total Expenses</p>
          <h3 className="text-xl font-black text-slate-800">₹{totalExpensesAmount.toLocaleString()}</h3>
        </div>
      </div>

      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between text-white shadow-xl shadow-slate-900/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="relative z-10 mb-4 md:mb-0">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-1">Net Profit / Loss (All Time)</h2>
          <div className="flex items-center gap-4">
            <h1 className={`text-4xl md:text-5xl font-black mv-display tracking-tight ${netProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {netProfit < 0 ? "-" : ""}₹{Math.abs(netProfit).toLocaleString()}
            </h1>
            <div className={`p-2 rounded-xl ${netProfit >= 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}>
              {netProfit >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2 max-w-sm">Net profit is calculated by deducting total purchases and all recorded operational expenses from total sales revenue.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Record Expense Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Plus size={18} className="text-rose-500" />
              Record New Expense
            </h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Expense Name / Title *</label>
                <input required type="text" placeholder="e.g. November Rent" className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all" value={expenseName} onChange={(e) => setExpenseName(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Amount (₹) *</label>
                <input required type="number" min="0" placeholder="0.00" className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Category *</label>
                <select className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all cursor-pointer bg-white" value={expenseCategory} onChange={(e) => setExpenseCategory(e.target.value)}>
                  {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Date *</label>
                <input required type="date" className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Notes (Optional)</label>
                <textarea placeholder="Additional details..." className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all resize-none h-20" value={expenseNotes} onChange={(e) => setExpenseNotes(e.target.value)}></textarea>
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 py-3 rounded-xl font-black text-sm transition-all cursor-pointer shadow-lg shadow-amber-500/20">
                Save Expense Record
              </button>
            </form>
          </div>
        </div>

        {/* Expense History Table */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-full flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Receipt size={18} className="text-slate-500" />
                Expense Ledger
              </h2>
            </div>
            
            <div className="flex-1 overflow-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 sticky top-0 z-10 backdrop-blur-md">
                    <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Date</th>
                    <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Details</th>
                    <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Category</th>
                    <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(!currentStore || !currentStore.expenses || currentStore.expenses.length === 0) ? (
                    <tr><td colSpan="4" className="p-10 text-center text-sm font-semibold text-slate-400">No expenses recorded yet.</td></tr>
                  ) : (
                    [...currentStore.expenses].sort((a,b) => new Date(b.date) - new Date(a.date)).map((exp, i) => (
                      <tr key={exp.id || i} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                        <td className="px-5 py-4 text-xs font-semibold text-slate-500 whitespace-nowrap">
                          {new Date(exp.date).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-slate-800">{exp.name}</p>
                          {exp.notes && <p className="text-[10px] font-semibold text-slate-400 mt-0.5 truncate max-w-[200px]">{exp.notes}</p>}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold">
                          <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">{exp.category}</span>
                        </td>
                        <td className="px-5 py-4 text-sm font-black text-rose-600 text-right whitespace-nowrap">
                          -₹{exp.amount.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
