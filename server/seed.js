const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./mediverse.sqlite');

(async () => {
  db.run('UPDATE Users SET hospitalId = ? WHERE email = ?', ['HOSP-3', 'chittorgarhjts@gmail.com'], (err) => {
    if (err) console.error(err);
    else console.log('Updated hospitalId for hospital account');
  });

  const surgeries = [
    ['Patient A', 'Dr. Smith', '2026-08-23', '09:00', 120, 'Cardiology', 'OT-1', 'HOSP-3', 'SCHEDULED'],
    ['Patient B', 'Dr. Jones', '2026-08-24', '14:00', 60, 'Neurology', 'OT-2', 'HOSP-3', 'SCHEDULED']
  ];
  const sStmt = db.prepare("INSERT INTO Surgeries (patientName, surgeonName, scheduledDate, startTime, duration, department, otRoom, hospitalId, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))");
  surgeries.forEach(s => sStmt.run(s));
  sStmt.finalize();

  const depts = [
    ['Cardiology', 'Dr. Smith', 15, 'HOSP-3'],
    ['Neurology', 'Dr. Jones', 10, 'HOSP-3']
  ];
  const dStmt = db.prepare("INSERT INTO Departments (name, headDoctor, totalBeds, hospitalId, createdAt, updatedAt) VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))");
  depts.forEach(d => dStmt.run(d));
  dStmt.finalize();
  
  const invoices = [
    ['Patient A', 15000, 'PAID', 'HOSP-3'],
    ['Patient C', 5000, 'PENDING', 'HOSP-3']
  ];
  const iStmt = db.prepare("INSERT INTO Invoices (patientName, amount, status, hospitalId, createdAt, updatedAt) VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))");
  invoices.forEach(i => iStmt.run(i));
  iStmt.finalize();

  console.log('Dummy data seeded for HOSP-3');
})();
