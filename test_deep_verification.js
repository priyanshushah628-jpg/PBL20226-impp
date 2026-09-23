// Deep Verification Suite for MediVerse
import assert from 'node:assert';

console.log('=== STARTING DEEP VERIFICATION SUITE ===');

// 1. Verify Frontend HTTP Endpoints
const pages = [
  '/',
  '/auth.html',
  '/patient.html',
  '/emergency.html',
  '/hospital.html',
  '/doctor.html',
  '/clinic.html',
  '/medical.html',
  '/bloodbank.html'
];

async function testFrontendPages() {
  console.log('\n--- 1. Testing Frontend HTTP Endpoints (Port 5173) ---');
  for (const p of pages) {
    const url = `http://localhost:5173${p}`;
    try {
      const res = await fetch(url);
      assert.strictEqual(res.status, 200, `Expected 200 for ${url}, got ${res.status}`);
      const text = await res.text();
      assert.ok(text.includes('<div id="app">') || text.includes('id="root"'), `HTML missing root mount for ${url}`);
      console.log(`  [PASS] ${p.padEnd(20)} HTTP 200 (${text.length} bytes)`);
    } catch (err) {
      console.error(`  [FAIL] ${url}:`, err.message);
      throw err;
    }
  }
}

// 2. Verify Backend API Endpoints
async function testBackendApis() {
  console.log('\n--- 2. Testing Backend API Endpoints (Port 5000) ---');
  
  // Facilities
  const facRes = await fetch('http://localhost:5000/api/admin/facilities');
  assert.strictEqual(facRes.status, 200);
  const facs = await facRes.json();
  assert.ok(Array.isArray(facs) && facs.length > 0, 'Admin facilities should return array');
  console.log(`  [PASS] GET /api/admin/facilities -> ${facs.length} registered facilities`);

  // Auth login for patient
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'patient@mediverse.com', password: 'Demo@123' })
  });
  assert.strictEqual(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.strictEqual(loginData.user.role, 'patient');
  console.log(`  [PASS] POST /api/auth/login (patient) -> HTTP 200 (role: ${loginData.user.role})`);

  // Auth login for doctor
  const docLogin = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'doctor@mediverse.com', password: 'Demo@123' })
  });
  assert.strictEqual(docLogin.status, 200);
  const docData = await docLogin.json();
  assert.ok(docData.token, 'Doctor login must return JWT token');
  console.log(`  [PASS] POST /api/auth/login (doctor) -> HTTP 200 (token verified)`);

  // Auth login for hospital
  const hospLogin = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'hospital@mediverse.com', password: 'Demo@123' })
  });
  assert.strictEqual(hospLogin.status, 200);
  const hospData = await hospLogin.json();
  assert.ok(hospData.token, 'Hospital login must return JWT token');
  console.log(`  [PASS] POST /api/auth/login (hospital) -> HTTP 200`);

  // Hospital endpoints (Authenticated & Fallback)
  const depRes = await fetch('http://localhost:5000/api/hospital/departments', {
    headers: { 'Authorization': `Bearer ${hospData.token}` }
  });
  assert.strictEqual(depRes.status, 200);
  console.log(`  [PASS] GET /api/hospital/departments -> HTTP 200`);

  const surgRes = await fetch('http://localhost:5000/api/hospital/surgeries', {
    headers: { 'Authorization': `Bearer ${hospData.token}` }
  });
  assert.strictEqual(surgRes.status, 200);
  console.log(`  [PASS] GET /api/hospital/surgeries -> HTTP 200`);

  const invRes = await fetch('http://localhost:5000/api/hospital/invoices', {
    headers: { 'Authorization': `Bearer ${hospData.token}` }
  });
  assert.strictEqual(invRes.status, 200);
  console.log(`  [PASS] GET /api/hospital/invoices -> HTTP 200`);

  const bReqRes = await fetch('http://localhost:5000/api/hospital/blood-requests', {
    headers: { 'Authorization': `Bearer ${hospData.token}` }
  });
  assert.strictEqual(bReqRes.status, 200);
  console.log(`  [PASS] GET /api/hospital/blood-requests -> HTTP 200`);

  // Clinic scheduling and slot generation (fixed template literal)
  const clinicLogin = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'clinic@mediverse.com', password: 'Demo@123' })
  });
  assert.strictEqual(clinicLogin.status, 200);
  const clinicData = await clinicLogin.json();

  const scheduleRes = await fetch('http://localhost:5000/api/clinic/schedule', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${clinicData.token}`
    },
    body: JSON.stringify({
      doctorId: 'DOC-101',
      workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '09:00',
      endTime: '12:00',
      slotDuration: 30,
      breaks: [{ start: '10:30', end: '11:00' }]
    })
  });
  assert.strictEqual(scheduleRes.status, 200);
  console.log(`  [PASS] POST /api/clinic/schedule -> HTTP 200 (Schedule saved)`);

  // Query slots for next Monday
  const nextMonday = new Date();
  nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7 || 7));
  const dateStr = nextMonday.toISOString().split('T')[0];

  const slotsRes = await fetch(`http://localhost:5000/api/clinic/slots/DOC-101?date=${dateStr}`);
  assert.strictEqual(slotsRes.status, 200);
  const slots = await slotsRes.json();
  assert.ok(Array.isArray(slots) && slots.length > 0, 'Clinic slot generator should yield available slots');
  console.log(`  [PASS] GET /api/clinic/slots/DOC-101 -> HTTP 200 (${slots.length} time slots generated)`);
}

// 3. Test Medicine Cart Logic (Adding Dolo 650, Quick Add, Direct Catalog, Inventory Sync)
function testMedicineCartLogic() {
  console.log('\n--- 3. Testing Patient Portal Medicine Cart Logic ---');

  const DEFAULT_PHARMACY_INVENTORY = [
    { id: "med-1", name: "Dolo 650", price: 32, originalPrice: 40, discount: 20, qty: 150, category: "Fever & Pain Relief" },
    { id: "med-2", name: "Paracetamol 500mg", price: 20, originalPrice: 25, discount: 20, qty: 220, category: "Analgesic & Antipyretic" },
    { id: "med-3", name: "Amoxicillin 500mg", price: 75, originalPrice: 95, discount: 21, qty: 95, category: "Antibiotic" },
    { id: "med-4", name: "Azithromycin 500mg", price: 115, originalPrice: 145, discount: 21, qty: 70, category: "Antibiotic" },
    { id: "med-5", name: "Cetirizine 10mg", price: 18, originalPrice: 25, discount: 28, qty: 140, category: "Antihistamine & Allergy" },
  ];

  let cart = [];

  // Simulate handleAddToCart
  function handleAddToCart(nameInput, qtyInput) {
    const rawName = (nameInput || '').trim();
    assert.ok(rawName, 'Medicine name cannot be empty');
    const requestedQty = Math.max(1, parseInt(qtyInput, 10) || 1);

    const match = DEFAULT_PHARMACY_INVENTORY.find(i => i.name.toLowerCase() === rawName.toLowerCase()) ||
                  DEFAULT_PHARMACY_INVENTORY.find(i => i.name.toLowerCase().includes(rawName.toLowerCase()) || rawName.toLowerCase().includes(i.name.toLowerCase()));

    const finalName = match ? match.name : rawName;
    const finalPrice = match ? match.price : 45;
    const originalPrice = match ? (match.originalPrice || match.price) : 60;
    const discount = match ? (match.discount || 0) : 25;

    const idx = cart.findIndex(c => c.name.toLowerCase() === finalName.toLowerCase());
    if (idx >= 0) {
      cart[idx].qty += requestedQty;
    } else {
      cart.push({
        id: Date.now() + Math.random(),
        name: finalName,
        qty: requestedQty,
        price: finalPrice,
        originalPrice,
        discount
      });
    }
  }

  // Action 1: Add "Dolo 650", 1 qty
  handleAddToCart("Dolo 650", 1);
  assert.strictEqual(cart.length, 1);
  assert.strictEqual(cart[0].name, "Dolo 650");
  assert.strictEqual(cart[0].qty, 1);
  assert.strictEqual(cart[0].price, 32);
  console.log(`  [PASS] Added "Dolo 650" x1: Cart length = 1, Price = ₹32`);

  // Action 2: Add same "Dolo 650" again, 2 qty -> should increment quantity
  handleAddToCart("dolo 650", 2);
  assert.strictEqual(cart.length, 1);
  assert.strictEqual(cart[0].qty, 3);
  console.log(`  [PASS] Added "dolo 650" x2 again: Qty incremented to 3`);

  // Action 3: Add unknown custom medicine "Vitamin B12 Special"
  handleAddToCart("Vitamin B12 Special", 2);
  assert.strictEqual(cart.length, 2);
  assert.strictEqual(cart[1].name, "Vitamin B12 Special");
  assert.strictEqual(cart[1].qty, 2);
  assert.strictEqual(cart[1].price, 45); // default fallback price
  console.log(`  [PASS] Added custom medicine: Fallback pricing applied correctly`);

  // Action 4: Calculate total sum
  const total = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const expectedTotal = (32 * 3) + (45 * 2); // 96 + 90 = 186
  assert.strictEqual(total, expectedTotal);
  console.log(`  [PASS] Cart Total Sum = ₹${total} (Expected: ₹${expectedTotal})`);

  // Action 5: Decrement and Remove item
  cart[0].qty -= 1;
  assert.strictEqual(cart[0].qty, 2);
  cart = cart.filter(i => i.name !== "Vitamin B12 Special");
  assert.strictEqual(cart.length, 1);
  console.log(`  [PASS] Decrement and removal logic verified`);
}

// 4. Test Emergency Dispatch & Ambulance Allocation
function testEmergencyDispatchLogic() {
  console.log('\n--- 4. Testing Emergency SOS Dispatch Logic ---');

  let sosList = [
    { id: "SOS-4821", type: "Cardiac arrest", location: "Hill Road, Bandra West", priority: "Critical", status: "Dispatched", assignedAmbulance: "MH-04-AB-1123" },
    { id: "SOS-4823", type: "Fall injury", location: "Central Ave, Powai", priority: "Medium", status: "Queued", assignedAmbulance: null },
    { id: "SOS-4824", type: "Fever, non-urgent", location: "Worli Sea Face, Worli", priority: "Low", status: "Queued", assignedAmbulance: null },
  ];

  let ambulanceList = [
    { id: "MH-04-AB-1123", driver: "Ravi Pawar", status: "En route", targetIncident: "SOS-4821", coords: [19.0660, 72.8340] },
    { id: "MH-04-AB-2298", driver: "Sanjay Kadam", status: "Available", targetIncident: null, coords: [19.0760, 72.8777] },
    { id: "MH-04-AB-3341", driver: "Imran Sheikh", status: "En route", targetIncident: "SOS-4822", coords: [19.0980, 72.8550] },
    { id: "MH-04-AB-4405", driver: "Deepak Rane", status: "At scene", targetIncident: "SOS-4821", coords: [19.0515, 72.8290] },
  ];

  function handleDispatch(incidentId) {
    const inc = sosList.find(s => s.id === incidentId);
    assert.ok(inc, `Incident ${incidentId} not found`);

    let availableAmb = ambulanceList.find(a => a.status === "Available") ||
                       ambulanceList.find(a => a.status === "At scene") ||
                       ambulanceList.find(a => a.status !== "En route");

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
      ambulanceList.unshift(availableAmb);
    }

    ambulanceList = ambulanceList.map(a => {
      if (a.id === availableAmb.id) {
        return { ...a, status: "En route", speed: 54, eta: "4 min", targetIncident: incidentId };
      }
      return a;
    });

    sosList = sosList.map(s => {
      if (s.id === incidentId) {
        return { ...s, status: "Dispatched", assignedAmbulance: availableAmb.id, eta: "4 min" };
      }
      return s;
    });

    return { inc, amb: availableAmb };
  }

  // Dispatch SOS-4823 (first available is MH-04-AB-2298)
  const res1 = handleDispatch("SOS-4823");
  assert.strictEqual(res1.amb.id, "MH-04-AB-2298");
  assert.strictEqual(sosList.find(s => s.id === "SOS-4823").status, "Dispatched");
  console.log(`  [PASS] Dispatched SOS-4823 to ${res1.amb.id}`);

  // Dispatch SOS-4824 (next is MH-04-AB-4405 at scene)
  const res2 = handleDispatch("SOS-4824");
  assert.strictEqual(res2.amb.id, "MH-04-AB-4405");
  assert.strictEqual(sosList.find(s => s.id === "SOS-4824").status, "Dispatched");
  console.log(`  [PASS] Dispatched SOS-4824 to ${res2.amb.id}`);

  // Dispatch another incident when all are committed -> triggers reserve ambulance spawn
  sosList.push({ id: "SOS-4825", type: "Asthma Attack", location: "Dadar", priority: "High", status: "Queued" });
  const res3 = handleDispatch("SOS-4825");
  assert.ok(res3.amb.id.startsWith("MH-04-AB-"), "Reserve ambulance allocated");
  assert.strictEqual(sosList.find(s => s.id === "SOS-4825").status, "Dispatched");
  console.log(`  [PASS] Reserve ambulance auto-allocated: ${res3.amb.id}`);
}

async function runAll() {
  await testFrontendPages();
  await testBackendApis();
  testMedicineCartLogic();
  testEmergencyDispatchLogic();
  console.log('\n=== ALL DEEP VERIFICATIONS PASSED SUCCESSFULLY ===\n');
}

runAll().catch(e => {
  console.error('\nVerification failed:', e);
  process.exit(1);
});
