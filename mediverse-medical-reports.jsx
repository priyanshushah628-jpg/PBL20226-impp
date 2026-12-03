import React, { useState, useMemo } from "react";
import { FileBarChart, Calendar, TrendingUp, TrendingDown, Package, CreditCard } from "lucide-react";

export default function MedicalReports({ currentStore }) {
  const [reportType, setReportType] = useState("sales"); // 'sales' or 'purchases'
  const [dateFilter, setDateFilter] = useState("today"); // 'today', 'week', 'month', 'all'
  
  const filterByDate = (dateString) => {
    if (dateFilter === "all") return true;
    const d = new Date(dateString);
    const today = new Date();
    if (dateFilter === "today") {
      return d.toDateString() === today.toDateString();
    }
    if (dateFilter === "week") {
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      return d >= weekAgo;
    }
    if (dateFilter === "month") {
      return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
    }
    return true;
  };

  const filteredSales = useMemo(() => {
    if (!currentStore) return [];
    const posSales = currentStore.sales || [];
    const onlineOrders = (currentStore.orders || []).map(o => ({ ...o, type: 'Online Order' }));
    const allSales = [...posSales, ...onlineOrders];
    return allSales.filter(s => filterByDate(s.date)).sort((a,b) => new Date(b.date) - new Date(a.date));
  }, [currentStore, dateFilter]);

  const filteredPurchases = useMemo(() => {
    if (!currentStore || !currentStore.purchases) return [];
    return currentStore.purchases.filter(p => filterByDate(p.date)).sort((a,b) => new Date(b.date) - new Date(a.date));
  }, [currentStore, dateFilter]);

  const totalSalesAmount = filteredSales.reduce((sum, s) => sum + s.total, 0);
  const totalPurchasesAmount = filteredPurchases.reduce((sum, p) => sum + p.total, 0);

  return (
    <div className="space-y-6 mv-fade-up">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 mv-display tracking-tight">Sales & Purchases</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">View detailed reports and transaction history.</p>
        </div>
        <div className="flex bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
          {["today", "week", "month", "all"].map(filter => (
            <button
              key={filter}
              onClick={() => setDateFilter(filter)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                dateFilter === filter ? "bg-amber-100 text-amber-950 border border-amber-300 font-bold" : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {filter === "all" ? "All Time" : filter === "today" ? "Today" : `This ${filter}`}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1">Total Sales</p>
            <h3 className="text-2xl font-black text-slate-800">₹{totalSalesAmount.toLocaleString()}</h3>
            <p className="text-xs font-semibold text-slate-500 mt-1">{filteredSales.length} invoices generated</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
            <TrendingUp size={24} />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1">Total Purchases</p>
            <h3 className="text-2xl font-black text-slate-800">₹{totalPurchasesAmount.toLocaleString()}</h3>
            <p className="text-xs font-semibold text-slate-500 mt-1">{filteredPurchases.length} purchase orders</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
            <TrendingDown size={24} />
          </div>
        </div>
      </div>

      {/* Tabs for Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-100">
          <button 
            onClick={() => setReportType("sales")}
            className={`flex-1 py-4 text-sm font-bold transition-colors border-b-2 cursor-pointer ${
              reportType === "sales" ? "border-amber-500 text-amber-900 bg-amber-50/50" : "border-transparent text-slate-500 hover:bg-slate-50"
            }`}
          >
            Sales Report
          </button>
          <button 
            onClick={() => setReportType("purchases")}
            className={`flex-1 py-4 text-sm font-bold transition-colors border-b-2 cursor-pointer ${
              reportType === "purchases" ? "border-amber-500 text-amber-900 bg-amber-50/50" : "border-transparent text-slate-500 hover:bg-slate-50"
            }`}
          >
            Purchases Report
          </button>
        </div>

        <div className="overflow-x-auto">
          {reportType === "sales" && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Date</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Invoice ID</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Customer</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Items</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.length === 0 ? (
                  <tr><td colSpan="5" className="p-8 text-center text-sm font-semibold text-slate-400">No sales found for this period.</td></tr>
                ) : (
                  filteredSales.map((sale, i) => (
                    <tr key={sale.id || i} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                      <td className="px-5 py-3 text-xs font-semibold text-slate-500">
                        {new Date(sale.date).toLocaleDateString()} {new Date(sale.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>
                      <td className="px-5 py-3 text-xs font-bold text-amber-800">{sale.id}</td>
                      <td className="px-5 py-3 text-xs font-semibold text-slate-700">{sale.customerName || sale.patient || "Walk-in Customer"}</td>
                      <td className="px-5 py-3 text-xs font-semibold text-slate-600">
                        {Array.isArray(sale.items) && sale.items.length > 0
                          ? `${sale.items.length} items (${sale.items.map(it => it.name).join(', ').substring(0, 30)}${sale.items.map(it => it.name).join(', ').length > 30 ? '...' : ''})`
                          : (typeof sale.items === 'string' && sale.items.trim() ? sale.items.substring(0, 40) + (sale.items.length > 40 ? '...' : '') : "Counter Sale")}
                      </td>
                      <td className="px-5 py-3 text-sm font-black text-slate-800 text-right">₹{sale.total}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {reportType === "purchases" && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Date</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Purchase ID</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Supplier</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">Items</th>
                  <th className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 text-right">Cost</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.length === 0 ? (
                  <tr><td colSpan="5" className="p-8 text-center text-sm font-semibold text-slate-400">No purchases found for this period.</td></tr>
                ) : (
                  filteredPurchases.map((purchase, i) => (
                    <tr key={purchase.id || i} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                      <td className="px-5 py-3 text-xs font-semibold text-slate-500">
                        {new Date(purchase.date).toLocaleDateString()} {new Date(purchase.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>
                      <td className="px-5 py-3 text-xs font-bold text-rose-600">{purchase.id}</td>
                      <td className="px-5 py-3 text-xs font-semibold text-slate-700">{purchase.supplier || "Vendor"}</td>
                      <td className="px-5 py-3 text-xs font-semibold text-slate-600">
                        {purchase.items?.length || 0} items
                      </td>
                      <td className="px-5 py-3 text-sm font-black text-slate-800 text-right">₹{purchase.total}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
