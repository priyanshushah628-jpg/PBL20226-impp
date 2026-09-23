import re

with open('mediverse-emergency-portal.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace hospitalCapacity and add getBedRecords
hospital_capacity_code = """
const getBedRecords = () => {
  try {
    const saved = localStorage.getItem('mediverse_bed_records');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return [];
};

const defaultHospitalCapacity = [
  { name: "Apollo Hospital, Bandra", er: 82, icu: 90, distance: "2.1 km" },
  { name: "Lilavati Hospital, Bandra", er: 58, icu: 65, distance: "3.4 km" },
  { name: "Kokilaben Hospital, Andheri", er: 71, icu: 74, distance: "6.8 km" },
  { name: "Hinduja Hospital, Khar", er: 45, icu: 50, distance: "4.2 km" },
];
"""
content = re.sub(r'const hospitalCapacity = \[.*?\];', hospital_capacity_code, content, flags=re.DOTALL)


# Update App to hold global states
app_code = """
export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  
  const [bedRecords, setBedRecords] = useState(getBedRecords());
  React.useEffect(() => {
    const onStorage = () => setBedRecords(getBedRecords());
    window.addEventListener('storage', onStorage);
    // initial fetch
    onStorage();
    // mock interval update for demo sync
    const interval = setInterval(onStorage, 2000);
    return () => {
      window.removeEventListener('storage', onStorage);
      clearInterval(interval);
    };
  }, []);

  const Page = PAGES[active] || DashboardPage;
  return (
    <div className="mv-root min-h-screen bg-slate-50 flex">
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar active={active} setMobileOpen={setMobileOpen} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up">
          <Page go={setActive} bedRecords={bedRecords} />
        </div></main>
      </div>
    </div>
  );
}
"""
content = re.sub(r'export default function App\(\) \{.*?\n\}\n', app_code, content, flags=re.DOTALL)


# Update DashboardPage and CapacityPage to use bedRecords
dashboard_code = """
function DashboardPage({ go, bedRecords }) {
  const apolloBeds = bedRecords || [];
  const erBeds = apolloBeds.filter(b => b.ward === 'Emergency');
  const icuBeds = apolloBeds.filter(b => b.ward === 'ICU');
  
  const erOcc = erBeds.length ? (erBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / erBeds.length) * 100 : 82;
  const icuOcc = icuBeds.length ? (icuBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / icuBeds.length) * 100 : 90;
  
  const avgCapacity = Math.round((erOcc + icuOcc) / 2);

"""
content = re.sub(r'function DashboardPage\(\{ go \}\) \{', dashboard_code, content)
content = content.replace('value="64%"', 'value={`${avgCapacity}%`}')

capacity_code = """
function CapacityPage({ bedRecords }) {
  const erBeds = bedRecords.filter(b => b.ward === 'Emergency');
  const icuBeds = bedRecords.filter(b => b.ward === 'ICU');
  
  const liveErPct = erBeds.length ? Math.round((erBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / erBeds.length) * 100) : 82;
  const liveIcuPct = icuBeds.length ? Math.round((icuBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / icuBeds.length) * 100) : 90;
  
  const hospitalCapacity = defaultHospitalCapacity.map(h => {
    if (h.name.includes("Apollo")) {
      return { ...h, er: liveErPct, icu: liveIcuPct, erLiveBeds: erBeds.length - erBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length, icuLiveBeds: icuBeds.length - icuBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length };
    }
    return h;
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Hospital Capacity" subtitle="Nearby ER and ICU capacity for routing decisions" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {hospitalCapacity.map((h) => (
          <Card key={h.name} className={`p-5 mv-fade-up ${h.name.includes('Apollo') ? 'border-2 border-blue-400/50 shadow-md shadow-blue-100' : ''}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                {h.name} {h.name.includes('Apollo') && <span className="bg-blue-100 text-blue-700 text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">Live Sync</span>}
              </p>
              <Badge tone="slate">{h.distance}</Badge>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-600">ER Capacity</span>
                  <span className="font-bold text-slate-800">{h.er}% {h.erLiveBeds !== undefined && <span className="text-slate-400 font-normal ml-1">({h.erLiveBeds} beds avail)</span>}</span>
                </div>
                <ProgressBar value={h.er} tone={h.er > 85 ? "red" : h.er > 70 ? "amber" : "emerald"} />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-600">ICU Capacity</span>
                  <span className="font-bold text-slate-800">{h.icu}% {h.icuLiveBeds !== undefined && <span className="text-slate-400 font-normal ml-1">({h.icuLiveBeds} beds avail)</span>}</span>
                </div>
                <ProgressBar value={h.icu} tone={h.icu > 85 ? "red" : h.icu > 70 ? "amber" : "emerald"} />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
"""
content = re.sub(r'function CapacityPage\(\) \{.*?\n\}\n', capacity_code, content, flags=re.DOTALL)

with open('mediverse-emergency-portal.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated mediverse-emergency-portal.jsx")
