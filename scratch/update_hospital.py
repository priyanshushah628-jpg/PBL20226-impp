import re

filepath = r"c:\Users\Admin 4\Downloads\PBL5\mediverse-hospital-portal.jsx"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update imports
imports_find = """import {
  LayoutDashboard, Building2, Users, UserPlus, BedDouble, Activity, Syringe, Wallet,
  Boxes, FileBarChart, BarChart3, Settings, Search, Bell, ChevronDown, ChevronRight,
  ChevronLeft, Menu, X, Plus, Download, TrendingUp, TrendingDown, AlertTriangle,
  Stethoscope, User, LogOut, Home, Filter, Eye, Edit, Sparkles, HeartPulse, Cross,
} from "lucide-react";"""

imports_replace = """import {
  LayoutDashboard, Building2, Users, UserPlus, BedDouble, Activity, Syringe, Wallet,
  Boxes, FileBarChart, BarChart3, Settings, Search, Bell, ChevronDown, ChevronRight,
  ChevronLeft, Menu, X, Plus, Download, TrendingUp, TrendingDown, AlertTriangle,
  Stethoscope, User, LogOut, Home, Filter, Eye, Edit, Sparkles, HeartPulse, Cross, CalendarDays
} from "lucide-react";
import MediVerseFooter from "./mediverse-footer.jsx";"""
content = content.replace(imports_find, imports_replace)

# 2. Add EnhancedPeoplePage replacing PeoplePage
people_find = """function PeoplePage({ title, subtitle, rows, columns, extraCols }) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} subtitle={subtitle} action={<PrimaryButton icon={UserPlus}>Add {title.toLowerCase().slice(0, -1)}</PrimaryButton>} />
      <SectionCard title="Directory" icon={Users}>
        <Table columns={columns} rows={rows} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3"><div className="flex items-center gap-2.5"><Avatar name={r.name} size={8} /><span className="font-medium text-slate-700">{r.name}</span></div></td>
            {extraCols.map((c) => <td key={c} className="py-3 px-3 text-slate-500">{r[c]}</td>)}
            <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}"""

people_replace = """function EnhancedPeoplePage({ type, rows: initialRows }) {
  const [activeTab, setActiveTab] = React.useState("directory");
  const [rows, setRows] = React.useState(initialRows);

  const [formData, setFormData] = React.useState({
    name: "", id: "", role: "", dept: "", joiningDate: "", baseSalary: ""
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!formData.name) return;
    const newRow = {
      name: formData.name,
      dept: formData.dept || formData.role || "General",
      status: "On duty",
      patients: type === "Doctors" ? 0 : undefined,
      ward: type === "Nurses" ? formData.dept : undefined,
      shift: type === "Nurses" ? "Day" : undefined,
      role: type === "Staff" ? formData.role : undefined,
      id: formData.id,
      joiningDate: formData.joiningDate,
      baseSalary: formData.baseSalary,
      attendance: "Present"
    };
    setRows([newRow, ...rows]);
    setActiveTab("directory");
    setFormData({name: "", id: "", role: "", dept: "", joiningDate: "", baseSalary: ""});
  };

  const updateAttendance = (index, status) => {
    const newRows = [...rows];
    newRows[index] = { ...newRows[index], attendance: status };
    setRows(newRows);
  };

  const updateSalaryStatus = (index, status) => {
    const newRows = [...rows];
    newRows[index] = { ...newRows[index], salaryStatus: status };
    setRows(newRows);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader title={type} subtitle={`Manage ${type.toLowerCase()} directory, attendance, and payroll`} />
      
      <div className="flex gap-2 overflow-x-auto pb-2 mv-scroll border-b border-slate-200">
        {["directory", "attendance", "salary", "add"].map((tab) => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"}`}
          >
            {tab === "add" ? `+ Add ${type.slice(0, -1)}` : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === "directory" && (
        <SectionCard title="Directory" icon={Users}>
          <Table columns={["Name", type === "Doctors" ? "Specialization" : "Role/Ward", "Status"]} rows={rows} renderRow={(r, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="py-3 px-3">
                <div className="flex items-center gap-3">
                  <Avatar name={r.name} size={10} />
                  <div>
                    <span className="font-semibold text-slate-700 block">{r.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium">ID: {r.id || `MV-${type.slice(0,2).toUpperCase()}-${1000+i}`}</span>
                  </div>
                </div>
              </td>
              <td className="py-3 px-3 text-slate-600 font-medium">{r.dept || r.role || r.ward}</td>
              <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            </tr>
          )} />
        </SectionCard>
      )}

      {activeTab === "attendance" && (
        <SectionCard title="Today's Attendance" icon={CalendarDays}>
          <Table columns={["Name", "Attendance Status", "Action"]} rows={rows} renderRow={(r, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="py-3 px-3 font-medium text-slate-700">{r.name}</td>
              <td className="py-3 px-3">
                <Badge tone={r.attendance === "Absent" ? "red" : r.attendance === "Present" ? "emerald" : r.attendance === "Leave" ? "amber" : "blue"}>
                  {r.attendance || "Present"}
                </Badge>
              </td>
              <td className="py-3 px-3">
                <select 
                  className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-600 focus:outline-none focus:border-blue-500"
                  value={r.attendance || "Present"}
                  onChange={(e) => updateAttendance(i, e.target.value)}
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Leave">Leave</option>
                  <option value="Late">Late</option>
                  <option value="Week Off">Week Off</option>
                  <option value="Holiday">Holiday</option>
                </select>
              </td>
            </tr>
          )} />
        </SectionCard>
      )}

      {activeTab === "salary" && (
        <SectionCard title="Payroll & Salary Management" icon={Wallet}>
          <Table columns={["Name", "Base Salary", "Status", "Action"]} rows={rows} renderRow={(r, i) => (
            <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="py-3 px-3 font-medium text-slate-700">{r.name}</td>
              <td className="py-3 px-3 text-slate-600 font-medium">₹{r.baseSalary || "85,000"}</td>
              <td className="py-3 px-3">
                <Badge tone={r.salaryStatus === "Paid" ? "emerald" : "amber"}>
                  {r.salaryStatus || "Pending"}
                </Badge>
              </td>
              <td className="py-3 px-3">
                {r.salaryStatus !== "Paid" && (
                  <button 
                    onClick={() => updateSalaryStatus(i, "Paid")}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded-md"
                  >
                    Process Pay
                  </button>
                )}
              </td>
            </tr>
          )} />
        </SectionCard>
      )}

      {activeTab === "add" && (
        <Card className="p-6 sm:p-8 max-w-2xl mx-auto mv-fade-up border-slate-200 shadow-lg">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <UserPlus className="text-blue-600" size={20} /> Add New {type.slice(0, -1)}
          </h3>
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Full Name</label>
                <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-slate-50/50" placeholder="e.g. Dr. Rohan Mehta" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">User ID</label>
                <input required value={formData.id} onChange={e=>setFormData({...formData, id: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-slate-50/50" placeholder={`e.g. MV-${type.slice(0,2).toUpperCase()}-1042`} />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{type === "Doctors" ? "Specialization" : "Role / Department"}</label>
                <input required value={formData.dept} onChange={e=>setFormData({...formData, dept: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-slate-50/50" placeholder={type === "Doctors" ? "e.g. Cardiology" : "e.g. ICU Nurse"} />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Joining Date</label>
                <input type="date" required value={formData.joiningDate} onChange={e=>setFormData({...formData, joiningDate: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-slate-50/50" />
              </div>
              
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Base Salary (₹)</label>
                <input type="number" required value={formData.baseSalary} onChange={e=>setFormData({...formData, baseSalary: e.target.value})} className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-slate-50/50" placeholder="e.g. 150000" />
              </div>
            </div>
            
            <div className="pt-4 flex justify-end border-t border-slate-100 mt-6">
              <PrimaryButton type="submit" icon={Plus}>Add {type.slice(0, -1)}</PrimaryButton>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}"""
content = content.replace(people_find, people_replace)

# 3. Update PAGES
pages_find = """const PAGES = {
  dashboard: DashboardPage, departments: DepartmentsPage,
  doctors: () => <PeoplePage title="Doctors" subtitle="All doctors across departments" rows={doctorsList} columns={["Name", "Department", "Patients", "Status"]} extraCols={["dept", "patients"]} />,
  nurses: () => <PeoplePage title="Nurses" subtitle="Nursing staff by ward and shift" rows={nursesList} columns={["Name", "Ward", "Shift", "Status"]} extraCols={["ward", "shift"]} />,
  staff: () => <PeoplePage title="Staff" subtitle="Support and administrative staff" rows={staffList} columns={["Name", "Role", "Department", "Status"]} extraCols={["role", "dept"]} />,
  beds: BedsPage, icu: ICUPage, ward: WardPage, ot: OTPage,
  billing: BillingPage, inventory: InventoryPage, reports: ReportsPage, analytics: AnalyticsPage, settings: SettingsPage,
};"""

pages_replace = """const PAGES = {
  dashboard: DashboardPage, departments: DepartmentsPage,
  doctors: () => <EnhancedPeoplePage type="Doctors" rows={doctorsList} />,
  nurses: () => <EnhancedPeoplePage type="Nurses" rows={nursesList} />,
  staff: () => <EnhancedPeoplePage type="Staff" rows={staffList} />,
  beds: BedsPage, icu: ICUPage, ward: WardPage, ot: OTPage,
  billing: BillingPage, inventory: InventoryPage, reports: ReportsPage, analytics: AnalyticsPage, settings: SettingsPage,
};"""
content = content.replace(pages_find, pages_replace)

# 4. Update DashboardPage
dash_find = """function DashboardPage({ go }) {
  const occPct = Math.round((bedData.reduce((s, b) => s + b.occupied, 0) / bedData.reduce((s, b) => s + b.total, 0)) * 100);
  return (
    <div className="space-y-6">
      <PageHeader title={hospital.name} subtitle={`${hospital.type} · ${hospital.admin}`} action={<PrimaryButton icon={Plus} onClick={() => go("doctors")}>Add staff</PrimaryButton>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BedDouble} label="Bed occupancy" value={`${occPct}%`} sub={`${bedData.reduce((s, b) => s + b.occupied, 0)} / ${bedData.reduce((s, b) => s + b.total, 0)} beds`} tone="blue" />
        <StatCard icon={Stethoscope} label="Doctors on duty" value="34" trend={4} tone="cyan" />
        <StatCard icon={Users} label="Patients admitted" value="275" trend={-2} tone="emerald" />
        <StatCard icon={Wallet} label="Revenue (MTD)" value="₹58L" trend={9} tone="amber" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Revenue trend" subtitle="Last 6 months, ₹ in lakhs" icon={TrendingUp} className="lg:col-span-2">
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={revenueTrend} margin={{ left: -20, right: 10, top: 5 }}><defs><linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} /><stop offset="100%" stopColor="#2563EB" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={25} /><Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} /><Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#revGrad)" /></AreaChart></ResponsiveContainer></div>
        </SectionCard>
        <SectionCard title="Department load" icon={Building2}>
          <div className="space-y-3">{departments.slice(0, 4).map((d) => (<div key={d.name}><div className="flex justify-between text-xs mb-1"><span className="font-medium text-slate-600">{d.name}</span><span className="text-slate-400">{d.occupancy}%</span></div><ProgressBar value={d.occupancy} tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "blue"} /></div>))}</div>
        </SectionCard>
      </div>
      <SectionCard title="Bed availability by ward" icon={BedDouble} action={<button onClick={() => go("beds")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">Manage <ChevronRight size={13} /></button>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {bedData.map((b) => (<div key={b.ward} className="p-3 rounded-xl border border-slate-100"><p className="text-xs font-semibold text-slate-600">{b.ward}</p><p className="text-lg font-bold text-slate-800 mv-display mt-1">{b.occupied}<span className="text-xs text-slate-400 font-normal">/{b.total}</span></p><ProgressBar value={(b.occupied / b.total) * 100} tone={b.occupied / b.total > 0.85 ? "red" : "blue"} /></div>))}
        </div>
      </SectionCard>
    </div>
  );
}"""

dash_replace = """function DashboardPage({ go }) {
  const occPct = Math.round((bedData.reduce((s, b) => s + b.occupied, 0) / bedData.reduce((s, b) => s + b.total, 0)) * 100);
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="relative overflow-hidden bg-white rounded-3xl p-8 border border-slate-200/60 shadow-xl shadow-slate-200/40">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 opacity-70 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold tracking-wide uppercase mb-4 border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> System Status: Online
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{hospital.admin.split(' ')[0]}</span>
            </h2>
            <p className="text-slate-500 mt-2 text-sm font-medium max-w-lg">Your hospital command center. Review bed occupancy, staff duty roster, and revenue trends below.</p>
          </div>
          <div className="flex gap-3">
            <PrimaryButton icon={Plus} onClick={() => go("doctors")}>Add Staff</PrimaryButton>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all"><BedDouble size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bed Occupancy</p>
              </div>
              <p className="text-2xl font-black text-slate-800">{occPct}% <span className="text-sm font-semibold text-slate-400 ml-1">{bedData.reduce((s, b) => s + b.occupied, 0)} / {bedData.reduce((s, b) => s + b.total, 0)}</span></p>
            </div>
          </div>
          
          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-cyan-50 text-cyan-600 rounded-xl group-hover:scale-110 group-hover:bg-cyan-600 group-hover:text-white transition-all"><Stethoscope size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Doctors on Duty</p>
              </div>
              <p className="text-2xl font-black text-slate-800">34 <span className="text-sm font-semibold text-emerald-500 ml-1">+4%</span></p>
            </div>
          </div>
          
          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all"><Users size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Patients Admitted</p>
              </div>
              <p className="text-2xl font-black text-slate-800">275 <span className="text-sm font-semibold text-red-500 ml-1">-2%</span></p>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition-all"><Wallet size={18} /></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Revenue (MTD)</p>
              </div>
              <p className="text-2xl font-black text-slate-800">₹58L <span className="text-sm font-semibold text-emerald-500 ml-1">+9%</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6 border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2"><TrendingUp className="text-blue-500" size={20}/> Revenue Trend</h3>
            <span className="text-xs font-bold bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg border border-slate-200">Last 6 Months</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend} margin={{ left: -20, right: 10, top: 5 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={3} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2"><Building2 className="text-emerald-500" size={20}/> Department Load</h3>
          </div>
          <div className="space-y-4">
            {departments.slice(0, 5).map((d) => (
              <div key={d.name}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700">{d.name}</span>
                  <span className="text-slate-500 font-medium">{d.occupancy}%</span>
                </div>
                <ProgressBar value={d.occupancy} tone={d.occupancy > 80 ? "red" : d.occupancy > 60 ? "amber" : "blue"} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <SectionCard title="Bed availability by ward" icon={BedDouble} action={<button onClick={() => go("beds")} className="text-xs font-semibold text-blue-600 flex items-center gap-1">Manage <ChevronRight size={13} /></button>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {bedData.map((b) => (
            <div key={b.ward} className="p-4 rounded-2xl border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-colors bg-white shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{b.ward}</p>
              <p className="text-2xl font-black text-slate-800 mv-display mt-2 mb-3">{b.occupied}<span className="text-xs text-slate-400 font-semibold">/{b.total}</span></p>
              <ProgressBar value={(b.occupied / b.total) * 100} tone={b.occupied / b.total > 0.85 ? "red" : "blue"} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}"""
content = content.replace(dash_find, dash_replace)

# 5. Add footer in App
app_find = """        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up"><Page go={setActive} /></div></main>
      </div>"""

app_replace = """        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24"><div key={active} className="mv-fade-up"><Page go={setActive} /></div></main>
        <MediVerseFooter />
      </div>"""
content = content.replace(app_find, app_replace)

with open(filepath, "w", encoding="utf-8") as f:
    f.write(content)

print("Update completed successfully.")
