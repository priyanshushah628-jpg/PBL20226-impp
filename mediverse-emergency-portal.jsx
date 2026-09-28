import React, { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard, Siren, Ambulance, Map as MapIcon, Building2, ListOrdered,
  HeartCrack, Flag, BellRing, Phone, Search, Bell, ChevronDown, ChevronRight,
  ChevronLeft, Menu, X, Plus, User, LogOut, Home, Filter, Eye, Clock, MapPin,
  AlertTriangle, Activity, Users, TrendingUp, TrendingDown, Navigation, Radio,
  ShieldAlert, RefreshCw, Compass, Layers, CheckCircle2, Zap, ArrowLeft
} from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import MediVerseFooter from "./mediverse-footer.jsx";

function getReturnPortal() {
  try {
    const raw = localStorage.getItem("mediverse_session");
    if (raw) {
      const s = JSON.parse(raw);
      if (s.role === "hospital") return { label: "Hospital Command", url: "/hospital.html" };
      if (s.role === "doctor") return { label: "Doctor Portal", url: "/doctor.html" };
      if (s.role === "clinic") return { label: "Clinic Hub", url: "/clinic.html" };
      if (s.role === "medical") return { label: "Pharmacy Portal", url: "/medical.html" };
      if (s.role === "bloodbank") return { label: "Blood Bank", url: "/bloodbank.html" };
    }
  } catch (e) {}
  return { label: "Patient Dashboard", url: "/patient.html" };
}

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
.mv-display { font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; }
.mv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.mv-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
@keyframes mv-pulse-line { 0% { stroke-dashoffset: 240; } 100% { stroke-dashoffset: 0; } }
.mv-pulse-path { stroke-dasharray: 240; animation: mv-pulse-line 2.6s linear infinite; }
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
@keyframes mv-ping-dot { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(2.4); opacity: 0; } }
.mv-ping::before { content: ''; position: absolute; inset: 0; border-radius: 9999px; background: currentColor; animation: mv-ping-dot 1.6s ease-out infinite; }
`;

const initialSosRequests = [
  { id: "SOS-4821", caller: "Vikram Sharma", location: "Hill Road, Bandra West", priority: "Critical", type: "Cardiac arrest", eta: "3 min", status: "Dispatched", coords: [19.0544, 72.8402], phone: "+91 98200 48210", assignedAmbulance: "MH-04-AB-1123" },
  { id: "SOS-4822", caller: "Meena Iyer", location: "Western Express Hwy, Andheri East", priority: "High", type: "Road accident", eta: "6 min", status: "En route", coords: [19.1136, 72.8697], phone: "+91 98200 48221", assignedAmbulance: "MH-04-AB-3341" },
  { id: "SOS-4823", caller: "Farhan Sheikh", location: "Central Ave, Powai", priority: "Medium", type: "Fall injury", eta: "11 min", status: "Queued", coords: [19.1176, 72.9060], phone: "+91 98200 48232", assignedAmbulance: null },
  { id: "SOS-4824", caller: "Kavya Reddy", location: "Worli Sea Face, Worli", priority: "Low", type: "Fever, non-urgent", eta: "18 min", status: "Queued", coords: [19.0166, 72.8166], phone: "+91 98200 48243", assignedAmbulance: null },
];

const initialAmbulances = [
  { id: "MH-04-AB-1123", driver: "Ravi Pawar", zone: "Bandra–Andheri", status: "En route", eta: "3 min", coords: [19.0660, 72.8340], speed: 48, fuel: 84, phone: "+91 98201 11234", targetIncident: "SOS-4821" },
  { id: "MH-04-AB-2298", driver: "Sanjay Kadam", zone: "Powai–Vikhroli", status: "Available", eta: "Standby", coords: [19.0760, 72.8777], speed: 0, fuel: 92, phone: "+91 98202 22981", targetIncident: null },
  { id: "MH-04-AB-3341", driver: "Imran Sheikh", zone: "Worli–Dadar", status: "En route", eta: "6 min", coords: [19.0980, 72.8550], speed: 52, fuel: 76, phone: "+91 98203 33412", targetIncident: "SOS-4822" },
  { id: "MH-04-AB-4405", driver: "Deepak Rane", zone: "Bandra–Andheri", status: "At scene", eta: "0 min", coords: [19.0515, 72.8290], speed: 0, fuel: 68, phone: "+91 98204 44053", targetIncident: "SOS-4821" },
];

const getBedRecords = () => {
  try {
    const saved = localStorage.getItem('mediverse_bed_records');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return [];
};

const defaultHospitalCapacity = [
  { name: "Apollo Hospital, Bandra", er: 82, icu: 90, distance: "2.1 km", coords: [19.0544, 72.8402], phone: "+91 22 2642 1111", traumaLevel: "Level 1 Trauma Ready" },
  { name: "Lilavati Hospital, Bandra", er: 58, icu: 65, distance: "3.4 km", coords: [19.0515, 72.8290], phone: "+91 22 2675 1000", traumaLevel: "Cardiac ICU Ready" },
  { name: "Kokilaben Hospital, Andheri", er: 71, icu: 74, distance: "6.8 km", coords: [19.1311, 72.8252], phone: "+91 22 4269 6969", traumaLevel: "Comprehensive Trauma" },
  { name: "Hinduja Hospital, Khar", er: 45, icu: 50, distance: "4.2 km", coords: [19.0700, 72.8360], phone: "+91 22 2445 1515", traumaLevel: "Pediatric & Neuro ER" },
];


const traumaCases = [
  { id: "TR-102", patient: "Unidentified male, ~40y", injury: "Multiple trauma, RTA", severity: "Critical", arrived: "10 min ago" },
  { id: "TR-103", patient: "Sunita Deshmukh, 29y", injury: "Head injury", severity: "Serious", arrived: "22 min ago" },
];

const emergencyContactsDir = [
  { name: "Mumbai Police Control", phone: "100" }, { name: "Fire Brigade", phone: "101" },
  { name: "National Emergency Number", phone: "112" }, { name: "MediVerse Central Dispatch", phone: "+91 22 6000 1234" },
];

const alertsTrend = [
  { hour: "6am", calls: 3 }, { hour: "9am", calls: 8 }, { hour: "12pm", calls: 12 },
  { hour: "3pm", calls: 9 }, { hour: "6pm", calls: 15 }, { hour: "9pm", calls: 11 },
];

const NAV = [
  { group: "Live ops", items: [{ id: "dashboard", label: "Overview", icon: LayoutDashboard }, { id: "sos", label: "SOS Requests", icon: Siren }, { id: "ambulances", label: "Live Ambulances", icon: Ambulance }, { id: "map", label: "Google Maps", icon: MapIcon }] },
  { group: "Capacity", items: [{ id: "capacity", label: "Hospital Capacity", icon: Building2 }, { id: "queue", label: "Emergency Queue", icon: ListOrdered }, { id: "trauma", label: "Trauma Cases", icon: HeartCrack }] },
  { group: "Response", items: [{ id: "priority", label: "Priority Levels", icon: Flag }, { id: "alerts", label: "Alerts", icon: BellRing }, { id: "contacts", label: "Emergency Contacts", icon: Phone }] },
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { label: i.label, group: g.group }])));

function Badge({ children, tone = "blue" }) {
  const tones = { blue: "bg-blue-50 text-blue-700 border-blue-100", emerald: "bg-emerald-50 text-emerald-700 border-emerald-100", amber: "bg-amber-50 text-amber-700 border-amber-100", red: "bg-red-50 text-red-700 border-red-100", slate: "bg-slate-100 text-slate-600 border-slate-200", cyan: "bg-cyan-50 text-cyan-700 border-cyan-100" };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tones[tone]}`}>{children}</span>;
}
function statusTone(s) { return { Critical: "red", High: "amber", Medium: "blue", Low: "slate", Dispatched: "blue", "En route": "amber", Queued: "slate", Available: "emerald", "At scene": "cyan", Serious: "amber" }[s] || "blue"; }
function Card({ children, className = "" }) { return <div className={`bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>; }
function SectionCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 mv-fade-up ${className}`}>
      {(title || action) && (<div className="flex items-start justify-between mb-5"><div className="flex items-center gap-3">{Icon && <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Icon size={18} /></div>}<div><h3 className="mv-display font-bold text-slate-800 text-[15px]">{title}</h3>{subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}</div></div>{action}</div>)}
      {children}
    </Card>
  );
}
function StatCard({ icon: Icon, label, value, sub, trend, tone = "blue", live }) {
  const tones = { blue: "from-blue-500 to-blue-600", cyan: "from-cyan-500 to-cyan-600", emerald: "from-emerald-500 to-emerald-600", amber: "from-amber-500 to-amber-500", red: "from-red-500 to-red-600" };
  return (
    <Card className="p-5 relative overflow-hidden mv-fade-up">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} />
      <div className="flex items-center justify-between"><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm relative`}>{live && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 relative text-red-500 mv-ping" />}<Icon size={18} /></div>{trend !== undefined && <span className={`text-xs font-semibold flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : "text-red-500"}`}>{trend > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {Math.abs(trend)}%</span>}</div>
      <p className="text-2xl font-bold text-slate-800 mt-3 mv-display">{value}</p><p className="text-xs text-slate-500 mt-1">{label}</p>{sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}
    </Card>
  );
}
function EmptyState({ icon: Icon = Filter, title, detail }) { return <div className="flex flex-col items-center justify-center text-center py-12 px-4"><div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3"><Icon size={20} /></div><p className="text-sm font-semibold text-slate-600">{title}</p>{detail && <p className="text-xs text-slate-400 mt-1 max-w-xs">{detail}</p>}</div>; }
function Table({ columns, rows, renderRow }) {
  if (!rows.length) return <EmptyState title="Nothing to show yet" />;
  return <div className="overflow-x-auto mv-scroll -mx-1"><table className="w-full text-sm min-w-[640px]"><thead><tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">{columns.map((c) => <th key={c} className="py-2 px-3 font-semibold">{c}</th>)}</tr></thead><tbody>{rows.map((row, i) => renderRow(row, i))}</tbody></table></div>;
}
function PrimaryButton({ children, icon: Icon, onClick, className = "", tone = "blue" }) {
  const tones = { blue: "from-blue-600 to-blue-700 shadow-blue-200", red: "from-red-600 to-red-700 shadow-red-200" };
  return <button onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br ${tones[tone]} text-white text-sm font-semibold shadow-sm hover:shadow-md active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={16} />} {children}</button>;
}
function GhostButton({ children, icon: Icon, onClick, className = "" }) { return <button onClick={onClick} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all ${className}`}>{Icon && <Icon size={15} />} {children}</button>; }
function PageHeader({ title, subtitle, action }) { return <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mv-fade-up"><div><h1 className="mv-display text-2xl font-extrabold text-slate-800">{title}</h1>{subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}</div>{action}</div>; }
function ProgressBar({ value, tone = "blue" }) { const tones = { blue: "bg-blue-600", amber: "bg-amber-500", red: "bg-red-500", emerald: "bg-emerald-500" }; return <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${tones[tone]} rounded-full`} style={{ width: `${value}%` }} /></div>; }

function LiveEmergencyMap({
  height = "h-[450px]",
  viewMode = "standard",
  sosList,
  setSosList,
  ambulanceList,
  setAmbulanceList,
  hospitalList = defaultHospitalCapacity,
  focusIncidentId = null,
  go,
  onDispatch
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState(viewMode === "fleet" ? "ambulances" : "all");
  const [gpsSimulating, setGpsSimulating] = useState(true);
  const [lastTelemetryPing, setLastTelemetryPing] = useState(new Date().toLocaleTimeString());
  const [toastMessage, setToastMessage] = useState("");

  const showMapToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  // Sync global dispatch handler if provided
  useEffect(() => {
    if (typeof onDispatch === "function") {
      window.dispatchEmergencyUnit = onDispatch;
    }
  }, [onDispatch]);

  // Periodic Live GPS Simulation
  useEffect(() => {
    if (!gpsSimulating) return;

    const interval = setInterval(() => {
      setLastTelemetryPing(new Date().toLocaleTimeString());

      setAmbulanceList(prevAmbs => {
        return prevAmbs.map(amb => {
          if (amb.status !== "En route" || !amb.targetIncident) return amb;

          const targetInc = (sosList || []).find(s => s.id === amb.targetIncident);
          if (!targetInc || !targetInc.coords) return amb;

          const [curLat, curLng] = amb.coords;
          const [tgtLat, tgtLng] = targetInc.coords;

          const dLat = tgtLat - curLat;
          const dLng = tgtLng - curLng;
          const dist = Math.sqrt(dLat * dLat + dLng * dLng);

          if (dist < 0.0025) {
            return {
              ...amb,
              coords: targetInc.coords,
              status: "At scene",
              eta: "0 min",
              speed: 0
            };
          }

          const stepRatio = Math.min(0.12, 0.0016 / dist);
          const newLat = curLat + dLat * stepRatio;
          const newLng = curLng + dLng * stepRatio;
          const newSpeed = Math.floor(45 + Math.random() * 12);
          const estMinutes = Math.max(1, Math.round(dist * 80));

          return {
            ...amb,
            coords: [Number(newLat.toFixed(5)), Number(newLng.toFixed(5))],
            speed: newSpeed,
            eta: `${estMinutes} min`
          };
        });
      });
    }, 3200);

    return () => clearInterval(interval);
  }, [gpsSimulating, sosList]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    if (mapContainerRef.current._leaflet_id) {
      delete mapContainerRef.current._leaflet_id;
    }

    const map = L.map(mapContainerRef.current, {
      center: [19.0650, 72.8450],
      zoom: 12,
      zoomControl: false,
      scrollWheelZoom: false,
    });
    mapInstanceRef.current = map;

    L.control.zoom({ position: "topright" }).addTo(map);

    // OpenStreetMap clean city map tiles (no API key watermark)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      subdomains: "abc",
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;

    const timer = setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 200);

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      clearTimeout(timer);
      if (resizeObserver) resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (mapContainerRef.current && mapContainerRef.current._leaflet_id) {
        delete mapContainerRef.current._leaflet_id;
      }
    };
  }, []);

  // Update Markers and Routes on Map
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. Render Hospitals
    if (activeFilter === "all" || activeFilter === "hospitals") {
      hospitalList.forEach(hosp => {
        if (!hosp.coords) return;
        const marker = L.marker(hosp.coords, {
          icon: L.divIcon({
            className: "mv-map-marker-hosp",
            html: `
              <div style="position:relative; display:flex; flex-direction:column; align-items:center; cursor:pointer;">
                <div style="width:34px; height:34px; background:#1D4ED8; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2.5px solid white; box-shadow:0 3px 10px rgba(29,78,216,0.5);">
                  <svg style="width:17px; height:17px; color:white;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5v14"/><path d="M5 12h14"/>
                  </svg>
                </div>
                <div style="margin-top:2px; background:#0F172A; color:white; font-size:9px; font-weight:800; font-family:Inter,sans-serif; padding:1.5px 5px; border-radius:4px; white-space:nowrap; border:1px solid rgba(255,255,255,0.25);">
                  ${hosp.name.split(',')[0]}
                </div>
              </div>
            `,
            iconSize: [80, 48],
            iconAnchor: [40, 20],
            popupAnchor: [0, -22]
          })
        });

        marker.bindPopup(`
          <div style="font-family:Inter,sans-serif; min-width:210px; padding:4px;">
            <div style="border-bottom:1px solid #E2E8F0; padding-bottom:5px; margin-bottom:5px;">
              <strong style="color:#0F172A; font-size:13px;">${hosp.name}</strong>
              <div style="font-size:10px; color:#64748B;">${hosp.traumaLevel || 'Trauma Center'} · ${hosp.distance}</div>
            </div>
            <div style="font-size:11px; color:#475569; line-height:1.5;">
              <div><strong>ER Occupancy:</strong> <span style="font-weight:700; color:${hosp.er > 80 ? '#DC2626' : '#059669'};">${hosp.er}%</span></div>
              <div><strong>ICU Capacity:</strong> <span style="font-weight:700; color:${hosp.icu > 85 ? '#DC2626' : '#059669'};">${hosp.icu}%</span></div>
              <div><strong>Hotline:</strong> ${hosp.phone}</div>
            </div>
            <div style="margin-top:8px;">
              <a href="tel:${hosp.phone}" style="display:block; text-align:center; background:#1D4ED8; color:white; font-size:11px; font-weight:700; padding:4px 8px; border-radius:6px; text-decoration:none;">Direct Line ER</a>
            </div>
          </div>
        `);
        layerGroup.addLayer(marker);
      });
    }

    // 2. Render SOS Incidents
    if (activeFilter === "all" || activeFilter === "incidents") {
      (sosList || []).forEach(inc => {
        if (!inc.coords) return;
        const isCritical = inc.priority === "Critical";
        const isHigh = inc.priority === "High";
        const color = isCritical ? "#DC2626" : (isHigh ? "#EA580C" : "#2563EB");

        const marker = L.marker(inc.coords, {
          icon: L.divIcon({
            className: "mv-map-marker-sos",
            html: `
              <div style="position:relative; display:flex; flex-direction:column; align-items:center; cursor:pointer;">
                <div style="position:relative; width:34px; height:34px; background:${color}; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2.5px solid white; box-shadow:0 3px 12px ${color}80;">
                  <span style="position:absolute; inset:-5px; border-radius:50%; background:${color}; opacity:0.5; animation:ping 1.2s cubic-bezier(0,0,0.2,1) infinite;"></span>
                  <svg style="width:18px; height:18px; color:white; position:relative; z-index:2;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"/><path d="M21 12h1"/><path d="M18.5 4.5 19.5 3.5"/><path d="M2 12h1"/><path d="M12 2v1"/><path d="M4.5 4.5 3.5 3.5"/>
                  </svg>
                </div>
                <div style="margin-top:2px; background:${color}; color:white; font-size:9px; font-weight:800; font-family:Inter,sans-serif; padding:1.5px 5px; border-radius:4px; white-space:nowrap; text-transform:uppercase; letter-spacing:0.4px; border:1px solid white;">
                  ${inc.priority} · ${inc.id}
                </div>
              </div>
            `,
            iconSize: [80, 48],
            iconAnchor: [40, 20],
            popupAnchor: [0, -22]
          })
        });

        marker.bindPopup(`
          <div style="font-family:Inter,sans-serif; min-width:215px; padding:4px;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:5px; margin-bottom:5px;">
              <strong style="color:#0F172A; font-size:13px;">${inc.id}</strong>
              <span style="font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px; background:${isCritical ? '#FEE2E2; color:#DC2626' : '#FEF3C7; color:#D97706'};">${inc.priority}</span>
            </div>
            <div style="font-size:11px; color:#475569; line-height:1.5;">
              <div><strong>Emergency:</strong> ${inc.type}</div>
              <div><strong>Caller:</strong> ${inc.caller}</div>
              <div><strong>Location:</strong> ${inc.location}</div>
              <div><strong>Status:</strong> ${inc.status}</div>
              <div><strong>Assigned Fleet:</strong> ${inc.assignedAmbulance || 'None (In Queue)'}</div>
            </div>
            <div style="margin-top:8px;">
              ${!inc.assignedAmbulance ? `
                <button onclick="window.dispatchEmergencyUnit('${inc.id}')" style="width:100%; background:#DC2626; color:white; font-size:11px; font-weight:700; padding:5px 8px; border-radius:6px; border:none; cursor:pointer;">
                  ⚡ Instant Dispatch Nearest Unit
                </button>
              ` : `
                <span style="display:block; text-align:center; font-size:11px; color:#059669; font-weight:700; background:#D1FAE5; padding:4px 6px; border-radius:6px;">
                  ✓ Unit Dispatched (ETA ${inc.eta})
                </span>
              `}
            </div>
          </div>
        `);
        layerGroup.addLayer(marker);

        if (focusIncidentId && focusIncidentId === inc.id) {
          map.setView(inc.coords, 14, { animate: true });
          marker.openPopup();
        }
      });
    }

    // 3. Render Ambulances and Dispatch Routes
    if (activeFilter === "all" || activeFilter === "ambulances") {
      (ambulanceList || []).forEach(amb => {
        if (!amb.coords) return;
        const isEnRoute = amb.status === "En route";
        const isAtScene = amb.status === "At scene";
        const color = isEnRoute ? "#DC2626" : (isAtScene ? "#0891B2" : "#059669");

        const marker = L.marker(amb.coords, {
          icon: L.divIcon({
            className: "mv-map-marker-amb",
            html: `
              <div style="position:relative; display:flex; flex-direction:column; align-items:center; cursor:pointer;">
                <div style="position:relative; width:34px; height:34px; background:${color}; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2.5px solid white; box-shadow:0 3px 12px rgba(0,0,0,0.35);">
                  ${isEnRoute ? `<span style="position:absolute; inset:-4px; border-radius:50%; background:${color}; opacity:0.5; animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>` : ''}
                  <svg style="width:18px; height:18px; color:white; position:relative; z-index:2;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
                  </svg>
                </div>
                <div style="margin-top:2px; background:#0F172A; color:white; font-size:9px; font-weight:800; font-family:Inter,sans-serif; padding:1.5px 5px; border-radius:4px; white-space:nowrap; border:1px solid rgba(255,255,255,0.25);">
                  ${amb.id.split('-').slice(-2).join('-')} · ${amb.status}
                </div>
              </div>
            `,
            iconSize: [80, 48],
            iconAnchor: [40, 20],
            popupAnchor: [0, -22]
          })
        });

        marker.bindPopup(`
          <div style="font-family:Inter,sans-serif; min-width:215px; padding:4px;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:5px; margin-bottom:5px;">
              <strong style="color:#0F172A; font-size:13px;">${amb.id}</strong>
              <span style="font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px; background:${isEnRoute ? '#FEE2E2; color:#DC2626' : (isAtScene ? '#CFFAFE; color:#0891B2' : '#D1FAE5; color:#059669')};">${amb.status}</span>
            </div>
            <div style="font-size:11px; color:#475569; line-height:1.5;">
              <div><strong>Driver:</strong> ${amb.driver}</div>
              <div><strong>Zone:</strong> ${amb.zone}</div>
              <div><strong>Speed:</strong> ${amb.speed} km/h · <strong>Fuel:</strong> ${amb.fuel}%</div>
              <div><strong>Destination:</strong> ${amb.targetIncident || 'Standby in Zone'}</div>
              <div><strong>ETA:</strong> <span style="color:#2563EB; font-weight:700;">${amb.eta}</span></div>
            </div>
            <div style="margin-top:8px;">
              <a href="tel:${amb.phone}" style="display:block; text-align:center; background:#2563EB; color:white; font-size:11px; font-weight:700; padding:4px 8px; border-radius:6px; text-decoration:none;">Contact Driver</a>
            </div>
          </div>
        `);
        layerGroup.addLayer(marker);

        // Draw animated dispatch route line to target incident
        if (isEnRoute && amb.targetIncident) {
          const targetInc = (sosList || []).find(s => s.id === amb.targetIncident);
          if (targetInc && targetInc.coords) {
            const polyline = L.polyline([amb.coords, targetInc.coords], {
              color: "#DC2626",
              weight: 3.5,
              opacity: 0.85,
              dashArray: "6, 8"
            });
            polyline.bindTooltip(`Route: ${amb.id} → ${targetInc.type}`, { sticky: true });
            layerGroup.addLayer(polyline);
          }
        }
      });
    }
  }, [ambulanceList, sosList, hospitalList, activeFilter, focusIncidentId]);

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([19.0650, 72.8450], 12, { animate: true });
    }
  };

  return (
    <div className={`relative ${height} rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex flex-col bg-slate-900`}>
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] bg-slate-900/95 border border-red-500/60 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xl backdrop-blur-md mv-fade-up flex items-center gap-2">
          <Siren size={15} className="text-red-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Interactive Controls Overlay */}
      <div className="absolute top-3 left-3 right-3 sm:right-auto z-[900] flex flex-wrap items-center gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-xl border border-slate-200/90 shadow-md">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeFilter === "all" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          All Layers
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("ambulances")}
          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
            activeFilter === "ambulances" ? "bg-red-600 text-white shadow-xs" : "text-slate-600 hover:bg-red-50 hover:text-red-700"
          }`}
        >
          <Ambulance size={13} /> Fleet ({ambulanceList?.length || 4})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("incidents")}
          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
            activeFilter === "incidents" ? "bg-amber-600 text-white shadow-xs" : "text-slate-600 hover:bg-amber-50 hover:text-amber-700"
          }`}
        >
          <Siren size={13} /> SOS ({sosList?.length || 4})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("hospitals")}
          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
            activeFilter === "hospitals" ? "bg-blue-600 text-white shadow-xs" : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
          }`}
        >
          <Building2 size={13} /> Hospitals (4)
        </button>

        <div className="h-4 w-[1px] bg-slate-200 mx-0.5 hidden sm:block" />

        <button
          type="button"
          onClick={() => setGpsSimulating(prev => !prev)}
          className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
            gpsSimulating 
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
              : "bg-slate-100 text-slate-500 border border-slate-200"
          }`}
          title="Toggle live vehicle movement simulation"
        >
          <span className={`h-2 w-2 rounded-full ${gpsSimulating ? "bg-emerald-500 animate-ping" : "bg-slate-400"}`} />
          {gpsSimulating ? "GPS Live Sim: ON" : "GPS: Paused"}
        </button>

        <button
          type="button"
          onClick={handleRecenter}
          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          title="Recenter Map View"
        >
          <Compass size={15} />
        </button>
      </div>

      {/* Map Canvas */}
      <div className="flex-1 w-full h-full relative" style={{ minHeight: "100%" }}>
        <div ref={mapContainerRef} className="w-full h-full" style={{ minHeight: "100%" }} />
      </div>

      {/* Telemetry Status Bar at Bottom */}
      <div className="absolute bottom-2 left-2 right-2 sm:right-auto z-[900] bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/90 shadow-md text-[11px] text-slate-600 flex items-center gap-3">
        <span className="flex items-center gap-1 font-bold text-slate-800">
          <Radio size={12} className="text-emerald-500 animate-pulse" /> Mumbai 108 Dispatch Grid
        </span>
        <span className="text-slate-300">|</span>
        <span className="text-slate-500">
          Active: <strong className="text-slate-700">{(ambulanceList || []).filter(a => a.status === "En route").length} en route</strong>
        </span>
        <span className="text-slate-300 hidden sm:inline">|</span>
        <span className="text-slate-400 text-[10px] hidden sm:inline">Last ping: {lastTelemetryPing}</span>
      </div>
    </div>
  );
}


function DashboardPage({ go, bedRecords, sosList, setSosList, ambulanceList, setAmbulanceList, onDispatch }) {
  const apolloBeds = bedRecords || [];
  const erBeds = apolloBeds.filter(b => b.ward === 'Emergency');
  const icuBeds = apolloBeds.filter(b => b.ward === 'ICU');
  
  const erOcc = erBeds.length ? (erBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / erBeds.length) * 100 : 82;
  const icuOcc = icuBeds.length ? (icuBeds.filter(b => b.status === 'OCCUPIED' || b.status === 'RESERVED').length / icuBeds.length) * 100 : 90;
  
  const avgCapacity = Math.round((erOcc + icuOcc) / 2);

    const returnPortal = getReturnPortal();
    return (
    <div className="space-y-6">
      <PageHeader 
        title="Emergency Response Center" 
        subtitle="Real-time SOS, ambulance and hospital capacity overview" 
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <a 
              href={returnPortal.url}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <ArrowLeft size={14} className="text-slate-500" />
              <span>Back to {returnPortal.label}</span>
            </a>
            <PrimaryButton icon={Siren} tone="red" onClick={() => go("sos")}>View active SOS</PrimaryButton>
          </div>
        } 
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Siren} label="Active SOS requests" value={(sosList || []).length} tone="red" live />
        <StatCard icon={Ambulance} label="Ambulances en route" value={(ambulanceList || []).filter((a) => a.status === "En route").length} tone="blue" />
        <StatCard icon={Building2} label="Avg. ER capacity" value={`${avgCapacity}%`} trend={-3} tone="amber" />
        <StatCard icon={Clock} label="Avg. response time" value="6.4 min" trend={-8} tone="emerald" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Live map" subtitle="Active incidents, ambulances and live dispatch routes" icon={MapIcon} className="lg:col-span-2">
          <LiveEmergencyMap 
            height="h-80 sm:h-96" 
            viewMode="compact" 
            sosList={sosList} 
            setSosList={setSosList} 
            ambulanceList={ambulanceList} 
            setAmbulanceList={setAmbulanceList} 
            go={go} 
            onDispatch={onDispatch}
          />
        </SectionCard>
        <SectionCard title="Call volume today" icon={Activity}>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={alertsTrend} margin={{ left: -20, right: 5, top: 5 }}><defs><linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EF4444" stopOpacity={0.25} /><stop offset="100%" stopColor="#EF4444" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" /><XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={20} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Area type="monotone" dataKey="calls" stroke="#EF4444" strokeWidth={2.5} fill="url(#callGrad)" /></AreaChart></ResponsiveContainer></div>
        </SectionCard>
      </div>
      <SectionCard title="Priority queue" icon={Siren} action={<button onClick={() => go("sos")} className="text-xs font-semibold text-blue-600 flex items-center gap-1 cursor-pointer">View all <ChevronRight size={13} /></button>}>
        <div className="space-y-2">{(sosList || []).map((r) => (<div key={r.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/70 transition-colors"><div className="flex items-center gap-3"><Badge tone={statusTone(r.priority)}>{r.priority}</Badge><div><p className="text-sm font-semibold text-slate-700">{r.type}</p><p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={11} /> {r.location}</p></div></div><div className="flex items-center gap-3"><span className="text-xs font-semibold text-slate-600">ETA {r.eta}</span><Badge tone={statusTone(r.status)}>{r.status}</Badge></div></div>))}</div>
      </SectionCard>
    </div>
  );
}

function SOSPage({ go, sosList, setSosList, setSelectedIncidentForMap, onDispatch }) {
  return (
    <div className="space-y-6">
      <PageHeader title="SOS Requests" subtitle="Live incoming emergency calls, sorted by priority" action={<GhostButton icon={Filter}>Filter</GhostButton>} />
      <div className="space-y-3">
        {(sosList || []).map((r) => (
          <Card key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mv-fade-up">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center relative">
                <span className="absolute inset-0 rounded-xl" />
                <Siren size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">{r.type} <span className="text-xs text-slate-400 font-normal">· {r.id}</span></p>
                <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={11} /> {r.location} · caller {r.caller}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusTone(r.priority)}>{r.priority}</Badge>
              <span className="text-xs font-semibold text-slate-600">ETA {r.eta}</span>
              <Badge tone={statusTone(r.status)}>{r.status}</Badge>
              {!r.assignedAmbulance ? (
                <button 
                  type="button"
                  onClick={() => {
                    if (typeof onDispatch === "function") {
                      onDispatch(r.id);
                    } else if (typeof window.dispatchEmergencyUnit === "function") {
                      window.dispatchEmergencyUnit(r.id);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-all"
                  title="Assign and dispatch nearest available ambulance"
                >
                  <Zap size={13} /> Dispatch
                </button>
              ) : (
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-xl border border-emerald-100 flex items-center gap-1">
                  <CheckCircle2 size={12} /> {r.assignedAmbulance.split("-").slice(-2).join("-")}
                </span>
              )}
              <GhostButton 
                icon={Navigation}
                onClick={() => {
                  if (setSelectedIncidentForMap) setSelectedIncidentForMap(r.id);
                  if (go) go("map");
                }}
              >
                Track Map
              </GhostButton>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AmbulancesPage({ go, sosList, setSosList, ambulanceList, setAmbulanceList, onDispatch }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Live Ambulances" subtitle="Fleet status and live positions on Mumbai 108 network" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Fleet map" subtitle="Live GPS positions & dispatch paths" icon={MapIcon} className="lg:col-span-2">
          <LiveEmergencyMap 
            height="h-[460px]" 
            viewMode="fleet" 
            sosList={sosList} 
            setSosList={setSosList} 
            ambulanceList={ambulanceList} 
            setAmbulanceList={setAmbulanceList} 
            go={go} 
            onDispatch={onDispatch}
          />
        </SectionCard>
        <SectionCard title="Fleet status" icon={Ambulance}>
          <div className="space-y-3">{(ambulanceList || []).map((a) => (
            <div key={a.id} className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold text-slate-700">{a.id}</p>
                <Badge tone={statusTone(a.status)}>{a.status}</Badge>
              </div>
              <p className="text-xs text-slate-400 mt-1">{a.driver} · {a.zone}</p>
              <div className="flex justify-between items-center text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                <span>Speed: <strong className="text-slate-700">{a.speed} km/h</strong></span>
                <span>Fuel: <strong className="text-slate-700">{a.fuel}%</strong></span>
                {a.eta !== "—" && <span className="text-blue-600 font-bold">ETA {a.eta}</span>}
              </div>
            </div>
          ))}</div>
        </SectionCard>
      </div>
    </div>
  );
}

function MapPage({ go, sosList, setSosList, ambulanceList, setAmbulanceList, selectedIncidentForMap, onDispatch }) {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Live GPS & Emergency Command Map" 
        subtitle="City-wide real-time tracking of emergencies, ambulances, and hospital ER capacity" 
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Ambulance} label="Active Ambulances" value={(ambulanceList || []).length} tone="blue" />
        <StatCard icon={Navigation} label="Ambulances En Route" value={(ambulanceList || []).filter(a => a.status === "En route").length} tone="red" live />
        <StatCard icon={Siren} label="Pending Incidents" value={(sosList || []).filter(s => s.status === "Queued").length} tone="amber" />
        <StatCard icon={Building2} label="Network Hospitals" value={defaultHospitalCapacity.length} tone="emerald" />
      </div>

      <SectionCard 
        title="Live City Emergency Grid (OpenStreetMap & Satellite)" 
        subtitle="Interactive telemetry map with live routing, GPS updates, and 1-click dispatch" 
        icon={MapIcon}
      >
        <LiveEmergencyMap 
          height="h-[540px]" 
          viewMode="command" 
          sosList={sosList} 
          setSosList={setSosList} 
          ambulanceList={ambulanceList} 
          setAmbulanceList={setAmbulanceList} 
          focusIncidentId={selectedIncidentForMap}
          go={go} 
          onDispatch={onDispatch}
        />
      </SectionCard>

      {/* Real-time Fleet Telemetry Table */}
      <SectionCard title="Live Fleet Telemetry & Dispatches" icon={Radio}>
        <div className="overflow-x-auto mv-scroll -mx-1">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-left text-slate-400 text-xs uppercase tracking-wide border-b border-slate-100">
                <th className="py-2.5 px-3 font-semibold">Vehicle</th>
                <th className="py-2.5 px-3 font-semibold">Driver</th>
                <th className="py-2.5 px-3 font-semibold">Zone</th>
                <th className="py-2.5 px-3 font-semibold">Live GPS</th>
                <th className="py-2.5 px-3 font-semibold">Speed</th>
                <th className="py-2.5 px-3 font-semibold">Fuel</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">ETA</th>
              </tr>
            </thead>
            <tbody>
              {(ambulanceList || []).map(a => (
                <tr key={a.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-800">{a.id}</td>
                  <td className="py-3 px-3 text-slate-600 font-medium">{a.driver}</td>
                  <td className="py-3 px-3 text-slate-500">{a.zone}</td>
                  <td className="py-3 px-3 text-slate-400 font-mono text-xs">{a.coords ? `${a.coords[0].toFixed(4)}, ${a.coords[1].toFixed(4)}` : "—"}</td>
                  <td className="py-3 px-3 font-semibold text-slate-700">{a.speed} km/h</td>
                  <td className="py-3 px-3 text-slate-600">{a.fuel}%</td>
                  <td className="py-3 px-3"><Badge tone={statusTone(a.status)}>{a.status}</Badge></td>
                  <td className="py-3 px-3 font-bold text-blue-600">{a.eta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}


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

function QueuePage({ sosList, go, setSelectedIncidentForMap, onDispatch }) {
  const currentRequests = sosList || initialSosRequests;
  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Queue" subtitle="Cases waiting to be triaged or assigned" />
      <SectionCard title="Queue" icon={ListOrdered}>
        <Table columns={["ID", "Type", "Location", "Priority", "ETA", "Status", "Action"]} rows={currentRequests} renderRow={(r, i) => (
          <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
            <td className="py-3 px-3 font-medium text-slate-700">{r.id}</td>
            <td className="py-3 px-3 text-slate-500">{r.type}</td>
            <td className="py-3 px-3 text-slate-500">{r.location}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.priority)}>{r.priority}</Badge></td>
            <td className="py-3 px-3 text-slate-500">{r.eta}</td>
            <td className="py-3 px-3"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
            <td className="py-3 px-3">
              {!r.assignedAmbulance ? (
                <button
                  type="button"
                  onClick={() => {
                    if (typeof onDispatch === "function") {
                      onDispatch(r.id);
                    } else if (typeof window.dispatchEmergencyUnit === "function") {
                      window.dispatchEmergencyUnit(r.id);
                    }
                  }}
                  className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  ⚡ Dispatch
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (setSelectedIncidentForMap) setSelectedIncidentForMap(r.id);
                    if (go) go("map");
                  }}
                  className="px-2.5 py-1 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Track Map
                </button>
              )}
            </td>
          </tr>
        )} />
      </SectionCard>
    </div>
  );
}

function TraumaPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Trauma Cases" subtitle="Active trauma bay patients" action={<PrimaryButton icon={Plus} tone="red">Log new case</PrimaryButton>} />
      <div className="space-y-3">
        {traumaCases.map((t) => (
          <Card key={t.id} className="p-4 flex items-center justify-between mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center"><HeartCrack size={18} /></div><div><p className="text-sm font-semibold text-slate-700">{t.patient} <span className="text-xs text-slate-400 font-normal">· {t.id}</span></p><p className="text-xs text-slate-400">{t.injury} · arrived {t.arrived}</p></div></div><Badge tone={statusTone(t.severity)}>{t.severity}</Badge></Card>
        ))}
      </div>
    </div>
  );
}

function PriorityPage() {
  const levels = [
    { level: "Critical", desc: "Immediate life threat — cardiac arrest, severe trauma, respiratory failure", color: "red", eta: "< 5 min" },
    { level: "High", desc: "Serious but stable — major injuries, chest pain, stroke symptoms", color: "amber", eta: "< 10 min" },
    { level: "Medium", desc: "Urgent, not immediately life-threatening — fractures, moderate injuries", color: "blue", eta: "< 20 min" },
    { level: "Low", desc: "Non-urgent — minor complaints, can be scheduled", color: "slate", eta: "< 40 min" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Priority Levels" subtitle="Triage classification used across the response network" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {levels.map((l) => (<Card key={l.level} className="p-5 mv-fade-up"><div className="flex items-center justify-between mb-2"><Badge tone={l.color}>{l.level}</Badge><span className="text-xs text-slate-400 font-semibold">Target: {l.eta}</span></div><p className="text-sm text-slate-600">{l.desc}</p></Card>))}
      </div>
    </div>
  );
}

function AlertsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Alerts" subtitle="System and capacity alerts requiring attention" />
      <div className="space-y-3">
        {[
          { title: "ICU capacity above 90%", detail: "Apollo Hospital, Bandra — consider diverting non-critical cases", tone: "red" },
          { title: "Ambulance MH-04-AB-2298 idle 20+ min", detail: "Powai–Vikhroli zone — confirm availability", tone: "amber" },
          { title: "Call volume spike detected", detail: "38% above average for this hour", tone: "blue" },
        ].map((a, i) => (
          <Card key={i} className="p-4 flex items-start gap-3 mv-fade-up"><div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${{ red: "bg-red-50 text-red-500", amber: "bg-amber-50 text-amber-600", blue: "bg-blue-50 text-blue-600" }[a.tone]}`}><AlertTriangle size={16} /></div><div><p className="text-sm font-semibold text-slate-700">{a.title}</p><p className="text-xs text-slate-500 mt-0.5">{a.detail}</p></div></Card>
        ))}
      </div>
    </div>
  );
}

function ContactsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Emergency Contacts" subtitle="Quick-dial directory for dispatch" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {emergencyContactsDir.map((c) => (<Card key={c.name} className="p-4 flex items-center justify-between mv-fade-up"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center"><Phone size={16} /></div><p className="text-sm font-semibold text-slate-700">{c.name}</p></div><a href="#" className="text-sm font-bold text-blue-600">{c.phone}</a></Card>))}
      </div>
    </div>
  );
}

const PAGES = { dashboard: DashboardPage, sos: SOSPage, ambulances: AmbulancesPage, map: MapPage, capacity: CapacityPage, queue: QueuePage, trauma: TraumaPage, priority: PriorityPage, alerts: AlertsPage, contacts: ContactsPage };

function Logo({ collapsed }) {
  return (
    <div className="flex items-center gap-3 px-1 select-none">
      <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-md shadow-amber-500/20 shrink-0">
        <Activity size={20} />
      </div>
      {!collapsed && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 leading-none">
            <span className="font-black text-slate-900 text-[17px] tracking-tight">
              MediVerse
            </span>
            <span className="font-black text-amber-500 text-[17px]">
              Ai
            </span>
          </div>
          <span className="text-[9px] uppercase tracking-wider font-extrabold text-red-700 bg-red-50 px-1.5 py-0.5 rounded-full border border-red-200 mt-1 w-fit">
            Emergency SOS 108
          </span>
        </div>
      )}
    </div>
  );
}

function Sidebar({ active, go, mobileOpen, setMobileOpen, collapsed, setCollapsed }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen mv-sidebar-matching z-50 flex flex-col transition-all duration-300 shadow-sm ${collapsed ? "w-20" : "w-72"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200/80 shrink-0"><Logo collapsed={collapsed} /><button className="lg:hidden text-slate-400 hover:text-slate-700" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <div className="p-3 pb-0 shrink-0">
          <a
            href={getReturnPortal().url}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-extrabold text-blue-700 bg-blue-50/90 hover:bg-blue-100 transition-all border border-blue-200 shadow-2xs cursor-pointer"
            title={`Back to ${getReturnPortal().label}`}
          >
            <ArrowLeft size={15} />
            {!collapsed && <span className="truncate">Back to {getReturnPortal().label}</span>}
          </a>
        </div>
        <nav className="flex-1 overflow-y-auto mv-scroll py-4 px-3 space-y-6">
          {NAV.map((group) => (<div key={group.group}>{!collapsed && <p className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold px-3 mb-2">{group.group}</p>}<div className="space-y-1">{group.items.map((item) => { const isActive = active === item.id; return (<button key={item.id} onClick={() => { go(item.id); setMobileOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${isActive ? "bg-gradient-to-r from-rose-600 to-red-600 text-white font-extrabold shadow-md shadow-rose-500/25" : "text-slate-600 hover:bg-rose-50/70 hover:text-rose-600"}`}><item.icon size={17} className={`shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />{!collapsed && <span className="truncate">{item.label}</span>}</button>); })}</div></div>))}
        </nav>
        <div className="p-3 border-t border-slate-200/80 shrink-0 space-y-1">
          <button onClick={() => setCollapsed((c) => !c)} className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 text-xs font-semibold cursor-pointer transition-colors">{collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}</button>
          <button onClick={() => { localStorage.removeItem("mediverse_session"); window.location.href = "/auth.html"; }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold cursor-pointer transition-colors"><LogOut size={16} /> {!collapsed && "Sign out"}</button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ active, setMobileOpen, sosList }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = PAGE_TITLES[active];
  const count = (sosList || initialSosRequests).length;
  const returnPortal = getReturnPortal();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 gap-3 shadow-2xs">
      <div className="flex items-center gap-3 min-w-0"><button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="hidden sm:block min-w-0"><p className="text-[11px] text-slate-400 flex items-center gap-1 truncate"><Home size={11} /> Emergency <ChevronRight size={11} /> {meta?.group}</p><p className="text-sm font-bold text-slate-800 mv-display truncate">{meta?.label}</p></div></div>
      <div className="hidden md:flex items-center flex-1 max-w-sm relative"><Search size={15} className="absolute left-3 text-slate-400" /><input placeholder="Search SOS ID, ambulance, hospital…" className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <a 
          href={returnPortal.url}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all border border-blue-200/90 shadow-2xs cursor-pointer"
          title={`Return to ${returnPortal.label}`}
        >
          <ArrowLeft size={14} />
          <span className="hidden sm:inline">Back to</span> <span>{returnPortal.label}</span>
        </a>
        <button className="relative h-9 w-9 rounded-xl border border-red-200 bg-red-50 text-red-600 flex items-center justify-center"><Radio size={17} /><span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">{count}</span></button>
        <div className="relative">
          <button onClick={() => setMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50"><div className="h-8 w-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white flex items-center justify-center text-xs font-bold mv-display">DC</div><ChevronDown size={14} className="text-slate-400 hidden sm:block" /></button>
          {menuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 mv-fade-up"><p className="px-3 py-2 text-xs text-slate-400 border-b border-slate-50">dispatch@mediverse.ai</p><button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"><User size={14} /> Profile</button><button onClick={() => { localStorage.removeItem("mediverse_session"); window.location.href = "/auth.html"; }} className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Sign out</button></div>)}
        </div>
      </div>
    </header>
  );
}


export default function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sosList, setSosList] = useState(initialSosRequests);
  const [ambulanceList, setAmbulanceList] = useState(initialAmbulances);
  const [selectedIncidentForMap, setSelectedIncidentForMap] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleDispatchEmergencyUnit = (incidentId) => {
    const inc = (sosList || []).find(s => s.id === incidentId);
    if (!inc) return;

    let availableAmb = (ambulanceList || []).find(a => a.status === "Available") ||
                       (ambulanceList || []).find(a => a.status === "At scene") ||
                       (ambulanceList || []).find(a => a.status !== "En route");

    if (!availableAmb) {
      const backupId = `MH-04-AB-${Math.floor(5000 + Math.random() * 4000)}`;
      availableAmb = {
        id: backupId,
        driver: "Pradeep Joshi",
        zone: "Central Rapid Reserve",
        status: "Available",
        eta: "4 min",
        coords: [19.0700, 72.8500],
        speed: 50,
        fuel: 90,
        phone: "+91 98205 99110",
        targetIncident: null
      };
      setAmbulanceList(prev => [availableAmb, ...prev]);
    }

    setAmbulanceList(prev => prev.map(a => {
      if (a.id === availableAmb.id) {
        return {
          ...a,
          status: "En route",
          speed: 54,
          eta: "4 min",
          targetIncident: incidentId
        };
      }
      return a;
    }));

    setSosList(prev => prev.map(s => {
      if (s.id === incidentId) {
        return {
          ...s,
          status: "Dispatched",
          assignedAmbulance: availableAmb.id,
          eta: "4 min"
        };
      }
      return s;
    }));

    showToast(`⚡ Dispatched ${availableAmb.id} (${availableAmb.driver}) to ${inc.type} at ${inc.location}!`);
  };

  useEffect(() => {
    window.dispatchEmergencyUnit = handleDispatchEmergencyUnit;
    return () => {
      delete window.dispatchEmergencyUnit;
    };
  });
  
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
    <div className="mv-root min-h-screen mv-bg-canvas flex relative overflow-x-hidden">
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] bg-slate-900/95 border border-red-500/70 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur-md mv-fade-up flex items-center gap-2">
          <Siren size={16} className="text-red-400 animate-pulse shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
      {/* Decorative ambient glowing orbs */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-rose-500/10 via-orange-500/8 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-64 w-[450px] h-[450px] bg-gradient-to-tr from-cyan-400/8 via-blue-500/8 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <style>{FONTS}</style>
      <Sidebar active={active} go={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <Topbar active={active} setMobileOpen={setMobileOpen} sosList={sosList} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><div key={active} className="mv-fade-up">
          <Page 
            go={setActive} 
            bedRecords={bedRecords}
            sosList={sosList}
            setSosList={setSosList}
            ambulanceList={ambulanceList}
            setAmbulanceList={setAmbulanceList}
            selectedIncidentForMap={selectedIncidentForMap}
            setSelectedIncidentForMap={setSelectedIncidentForMap}
            onDispatch={handleDispatchEmergencyUnit}
          />
        </div></main>
        <MediVerseFooter />
      </div>
    </div>
  );
}
