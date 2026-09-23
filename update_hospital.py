import re

with open('mediverse-hospital-portal.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add BED_STATUSES, BED_TYPES, and INITIAL_BED_RECORDS
bed_data_code = """
const BED_STATUSES = ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'MAINTENANCE', 'UNAVAILABLE'];
const BED_TYPES = ['General', 'ICU', 'Emergency', 'Private Room', 'Pediatric', 'Maternity'];

const generateInitialBeds = () => {
  const beds = [];
  let idCounter = 1;
  const addBeds = (ward, type, total, occupied) => {
    for (let i = 0; i < total; i++) {
      beds.push({
        id: `B-${idCounter++}`,
        ward,
        room: `Rm ${Math.floor(i / 4) + 1}`,
        type,
        status: i < occupied ? 'OCCUPIED' : 'AVAILABLE',
        patient: i < occupied ? `Patient ${idCounter}` : null
      });
    }
  };
  addBeds('General Ward', 'General', 120, 94);
  addBeds('ICU', 'ICU', 40, 35);
  addBeds('Pediatric Ward', 'Pediatric', 30, 12);
  addBeds('Maternity Ward', 'Maternity', 25, 18);
  addBeds('Emergency', 'Emergency', 20, 15);
  return beds;
};

// We will load from localStorage or use initial
const getBedRecords = () => {
  try {
    const saved = localStorage.getItem('mediverse_bed_records');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  const initial = generateInitialBeds();
  localStorage.setItem('mediverse_bed_records', JSON.stringify(initial));
  return initial;
};

const bedData = [
  { ward: "General Ward", total: 120, occupied: 94 },
  { ward: "ICU", total: 40, occupied: 35 },
  { ward: "Pediatric Ward", total: 30, occupied: 12 },
  { ward: "Maternity Ward", total: 25, occupied: 18 },
  { ward: "Operation Theatre", total: 8, occupied: 5 },
]; // fallback
"""
content = re.sub(r'const bedData = \[.*?\];', bed_data_code, content, flags=re.DOTALL)


new_pages_code = """
function BedsPage({ bedRecords, setBedRecords, go }) {
  const [activeTab, setActiveTab] = React.useState('overview');
  const [filterWard, setFilterWard] = React.useState('All');
  
  const getAggregatedData = () => {
    const wards = [...new Set(bedRecords.map(b => b.ward))];
    return wards.map(w => {
      const wardBeds = bedRecords.filter(b => b.ward === w);
      return {
        ward: w,
        total: wardBeds.length,
        occupied: wardBeds.filter(b => b.status === 'OCCUPIED').length,
        reserved: wardBeds.filter(b => b.status === 'RESERVED').length,
        available: wardBeds.filter(b => b.status === 'AVAILABLE').length,
        cleaning: wardBeds.filter(b => b.status === 'CLEANING').length,
      };
    });
  };
  
  const aggregatedData = getAggregatedData();
  
  const [form, setForm] = React.useState({ ward: 'General Ward', room: '', type: 'General', patientName: '' });
  
  const handleAddBed = () => {
    const newBed = {
      id: `B-${Date.now().toString().slice(-4)}`,
      ward: form.ward,
      room: form.room || 'Rm X',
      type: form.type,
      status: 'AVAILABLE',
      patient: null
    };
    const updated = [newBed, ...bedRecords];
    setBedRecords(updated);
    localStorage.setItem('mediverse_bed_records', JSON.stringify(updated));
  };
  
  const updateBedStatus = (id, newStatus, patient = undefined) => {
    const updated = bedRecords.map(b => {
      if (b.id === id) {
        return { ...b, status: newStatus, patient: patient !== undefined ? patient : b.patient };
      }
      return b;
    });
    setBedRecords(updated);
    localStorage.setItem('mediverse_bed_records', JSON.stringify(updated));
  };

  const handleAssign = (id) => {
    const pName = prompt('Enter Patient Name:');
    if (!pName) return;
    const existing = bedRecords.find(b => b.patient === pName && b.status === 'OCCUPIED');
    if (existing) {
      alert('Patient is already assigned to ' + existing.id);
      return;
    }
    updateBedStatus(id, 'OCCUPIED', pName);
  };
  
  const filteredBeds = filterWard === 'All' ? bedRecords : bedRecords.filter(b => b.ward === filterWard);
  
  return (
    <div className="space-y-6">
      <PageHeader title="Bed Management" subtitle="Comprehensive view and control over bed inventory" action={<div className="flex gap-2"><PrimaryButton onClick={() => setActiveTab(activeTab === 'manage' ? 'overview' : 'manage')} icon={activeTab === 'manage' ? LayoutDashboard : Settings}>{activeTab === 'manage' ? 'Overview' : 'Manage Beds'}</PrimaryButton></div>} />
      
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard icon={BedDouble} label="Total Beds" value={bedRecords.length} tone="blue" />
            <StatCard icon={Activity} label="Available" value={bedRecords.filter(b => b.status === 'AVAILABLE').length} tone="emerald" />
            <StatCard icon={User} label="Occupied" value={bedRecords.filter(b => b.status === 'OCCUPIED').length} tone="red" />
            <StatCard icon={Sparkles} label="Cleaning/Maint" value={bedRecords.filter(b => ['CLEANING', 'MAINTENANCE'].includes(b.status)).length} tone="amber" />
          </div>
          
          <SectionCard title="Live Occupancy by Ward" icon={BedDouble}>
            <Table columns={["Ward", "Total Beds", "Available", "Occupied", "Cleaning", "Occupancy %"]} rows={aggregatedData} renderRow={(r, i) => {
              const occPct = r.total ? ((r.occupied / r.total) * 100) : 0;
              return (
              <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="py-3 px-3 font-medium text-slate-700">{r.ward}</td>
                <td className="py-3 px-3 text-slate-500">{r.total}</td>
                <td className="py-3 px-3 font-bold text-emerald-600">{r.available}</td>
                <td className="py-3 px-3 font-bold text-red-600">{r.occupied}</td>
                <td className="py-3 px-3 text-slate-500">{r.cleaning}</td>
                <td className="py-3 px-3 w-40"><ProgressBar value={occPct} tone={occPct > 85 ? 'red' : occPct > 60 ? 'amber' : 'blue'} /></td>
              </tr>
            )}} />
          </SectionCard>
        </>
      )}

      {activeTab === 'manage' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-5">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">Add New Bed</h3>
              <div className="space-y-3">
                <select value={form.ward} onChange={e => setForm({...form, ward: e.target.value})} className="w-full text-sm p-2 rounded-lg border border-slate-200">
                  {BED_TYPES.map(w => <option key={w} value={w==='General'?'General Ward':w}>{w==='General'?'General Ward':w}</option>)}
                </select>
                <input placeholder="Room (e.g. 101)" value={form.room} onChange={e => setForm({...form, room: e.target.value})} className="w-full text-sm p-2 rounded-lg border border-slate-200" />
                <PrimaryButton onClick={handleAddBed} className="w-full justify-center">Add Bed</PrimaryButton>
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">Filters</h3>
              <select value={filterWard} onChange={e => setFilterWard(e.target.value)} className="w-full text-sm p-2 rounded-lg border border-slate-200">
                <option value="All">All Wards</option>
                {[...new Set(bedRecords.map(b => b.ward))].map(w => <option key={w} value={w}>{w}</option>)}
              </select>
            </Card>
          </div>
          
          <div className="lg:col-span-3">
            <SectionCard title="Bed List" icon={ListOrdered}>
              <Table columns={["ID", "Room", "Ward", "Status", "Patient", "Actions"]} rows={filteredBeds.slice(0, 50)} renderRow={(b, i) => (
                <tr key={b.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="py-3 px-3 font-semibold text-slate-700">{b.id}</td>
                  <td className="py-3 px-3 text-slate-600">{b.room}</td>
                  <td className="py-3 px-3 text-slate-600">{b.ward}</td>
                  <td className="py-3 px-3"><Badge tone={{AVAILABLE: 'emerald', OCCUPIED: 'red', RESERVED: 'blue', CLEANING: 'amber', MAINTENANCE: 'slate', UNAVAILABLE: 'slate'}[b.status]}>{b.status}</Badge></td>
                  <td className="py-3 px-3 text-slate-600">{b.patient || '-'}</td>
                  <td className="py-3 px-3">
                    <select value="" onChange={(e) => {
                      const act = e.target.value;
                      if (act === 'Assign') handleAssign(b.id);
                      else if (act === 'Release') updateBedStatus(b.id, 'CLEANING', null);
                      else if (act === 'Mark Clean') updateBedStatus(b.id, 'AVAILABLE', null);
                      else if (act === 'Reserve') updateBedStatus(b.id, 'RESERVED');
                    }} className="text-xs p-1 rounded border border-slate-200 bg-white text-slate-700">
                      <option value="">Action...</option>
                      {b.status === 'AVAILABLE' && <option value="Assign">Assign Patient</option>}
                      {b.status === 'AVAILABLE' && <option value="Reserve">Reserve</option>}
                      {b.status === 'OCCUPIED' && <option value="Release">Release Bed</option>}
                      {b.status === 'CLEANING' && <option value="Mark Clean">Mark Clean</option>}
                    </select>
                  </td>
                </tr>
              )} />
              {filteredBeds.length > 50 && <p className="text-xs text-slate-500 mt-4 text-center">Showing 50 of {filteredBeds.length} records...</p>}
            </SectionCard>
          </div>
        </div>
      )}
    </div>
  );
}

function ICUPage({ bedRecords }) {
  const icuBeds = bedRecords.filter(b => b.ward === 'ICU');
  const occupied = icuBeds.filter(b => b.status === 'OCCUPIED').length;
  const total = icuBeds.length;
  return (
    <div className="space-y-6">
      <PageHeader title="ICU" subtitle="Intensive care capacity and critical patients" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Activity} label="ICU beds occupied" value={`${occupied}/${total}`} tone="red" />
        <StatCard icon={HeartPulse} label="Critical patients" value={occupied} tone="amber" />
        <StatCard icon={AlertTriangle} label="Ventilators in use" value={Math.floor(occupied * 0.7)} tone="blue" />
      </div>
      <SectionCard title="ICU occupancy" icon={Activity}><ProgressBar value={(occupied / total) * 100} tone="red" /><p className="text-xs text-slate-400 mt-2">{total - occupied} beds available</p></SectionCard>
    </div>
  );
}

function WardPage({ bedRecords }) {
  const wards = [...new Set(bedRecords.filter(b => b.ward.includes('Ward')).map(b => b.ward))];
  return (
    <div className="space-y-6">
      <PageHeader title="Ward" subtitle="General, pediatric and maternity ward status" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {wards.map((w) => {
          const wBeds = bedRecords.filter(b => b.ward === w);
          const occ = wBeds.filter(b => b.status === 'OCCUPIED').length;
          const tot = wBeds.length;
          return (
          <Card key={w} className="p-5 mv-fade-up"><p className="text-sm font-semibold text-slate-700">{w}</p><p className="text-2xl font-bold text-slate-800 mv-display mt-2">{occ}<span className="text-sm text-slate-400 font-normal">/{tot}</span></p><ProgressBar value={(occ / tot) * 100} tone="blue" /></Card>
          )
        })}
      </div>
    </div>
  );
}
"""
content = re.sub(r'function BedsPage\(\) \{.*?\n\}\n\nfunction ICUPage\(\) \{.*?\n\}\n\nfunction WardPage\(\) \{.*?\n\}', new_pages_code, content, flags=re.DOTALL)

# Add bedRecords propagation in DashboardPage and Analytics
dashboard_code = """
function DashboardPage({ go, bedRecords }) {
  const total = bedRecords.length;
  const occupied = bedRecords.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length;
  const occPct = total ? Math.round((occupied / total) * 100) : 0;
  
  const getAggregatedData = () => {
    const wards = [...new Set(bedRecords.map(b => b.ward))];
    return wards.map(w => {
      const wardBeds = bedRecords.filter(b => b.ward === w);
      return {
        ward: w,
        total: wardBeds.length,
        occupied: wardBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length,
      };
    });
  };
  const dynamicBedData = getAggregatedData();
"""
content = re.sub(r'function DashboardPage\(\{ go \}\) \{\n  const occPct = [^\n]*;', dashboard_code, content)
content = content.replace('bedData.reduce', 'dynamicBedData.reduce')
content = content.replace('bedData.map', 'dynamicBedData.map')

analytics_code = """
function AnalyticsPage({ bedRecords }) {
  const getAggregatedData = () => {
    const wards = [...new Set(bedRecords.map(b => b.ward))];
    return wards.map(w => {
      const wardBeds = bedRecords.filter(b => b.ward === w);
      return {
        ward: w,
        occupied: wardBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length,
      };
    });
  };
  const dynamicBedData = getAggregatedData();
  const bedPie = dynamicBedData.map((b) => ({ name: b.ward, value: b.occupied }));
"""
content = re.sub(r'function AnalyticsPage\(\) \{\n  const bedPie = bedData.map\([^\n]*\);', analytics_code, content)

# Replace const PAGES to include bedRecords props
pages_code = """
const PAGES = {
  dashboard: DashboardPage, departments: DepartmentsPage,
  doctors: () => <EnhancedPeoplePage type="Doctors" rows={doctorsList} />,
  nurses: () => <EnhancedPeoplePage type="Nurses" rows={nursesList} />,
  staff: () => <EnhancedPeoplePage type="Staff" rows={staffList} />,
  schedules: DoctorSchedulesPage,
  beds: BedsPage, icu: ICUPage, ward: WardPage, ot: OTPage,
  billing: BillingPage, inventory: InventoryPage, reports: ReportsPage, analytics: AnalyticsPage, settings: SettingsPage,
};
"""
# Will replace later down where it sets `<Page go={setActive} />` instead!

app_code = """
export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  
  const [bedRecords, setBedRecords] = useState(getBedRecords());
  
  // Listen for changes from emergency portal if any
  React.useEffect(() => {
    const onStorage = () => setBedRecords(getBedRecords());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24"><div key={active} className="mv-fade-up">
          <Page go={setActive} bedRecords={bedRecords} setBedRecords={setBedRecords} />
        </div></main>
        <MediVerseFooter />
      </div>
    </div>
  );
}
"""

content = re.sub(r'export default function App\(\) \{.*?\n\}\n', app_code, content, flags=re.DOTALL)

# Add LayoutDashboard to lucide-react imports if missing (it's already there)

with open('mediverse-hospital-portal.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated mediverse-hospital-portal.jsx")
