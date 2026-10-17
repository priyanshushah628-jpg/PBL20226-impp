const fs = require('fs');
const path = require('path');

function updateFile(filePath, transforms) {
  const fullPath = path.resolve(filePath);
  if (!fs.existsSync(fullPath)) {
    console.error(`File not found: ${fullPath}`);
    return;
  }
  let content = fs.readFileSync(fullPath, 'utf8');
  let original = content;

  for (const { search, replace } of transforms) {
    if (typeof search === 'string') {
      content = content.split(search).join(replace);
    } else if (search instanceof RegExp) {
      content = content.replace(search, replace);
    }
  }

  if (content !== original) {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Updated ${filePath}`);
  } else {
    console.log(`No changes made to ${filePath}`);
  }
}

// 1. mediverse-medical-center-portal.jsx
updateFile('mediverse-medical-center-portal.jsx', [
  {
    search: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    replace: 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
  },
  {
    search: 'ord.status === "Out for Delivery" ? "blue"',
    replace: 'ord.status === "Out for Delivery" ? "amber"'
  },
  {
    search: 'ord.status === "Out for Delivery" ? "bg-blue-500"',
    replace: 'ord.status === "Out for Delivery" ? "bg-amber-500"'
  },
  {
    search: 'className="px-3.5 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm shadow-blue-200"',
    replace: 'className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:from-amber-600 hover:to-amber-700 rounded-xl text-xs font-black cursor-pointer transition-colors shadow-sm shadow-amber-500/20"'
  },
  {
    search: '<Settings size={16} className="text-blue-500" />',
    replace: '<Settings size={16} className="text-amber-500" />'
  },
  {
    search: 'focus:ring-2 focus:ring-blue-200',
    replace: 'focus:ring-2 focus:ring-amber-200 focus:border-amber-400'
  },
  {
    search: 'focus:ring-2 focus:ring-blue-100',
    replace: 'focus:ring-2 focus:ring-amber-200 focus:border-amber-400'
  },
  {
    search: 'text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-all shadow-sm hover:shadow cursor-pointer',
    replace: 'text-slate-950 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 px-3 py-1.5 rounded-lg transition-all shadow-sm hover:shadow cursor-pointer font-black shadow-amber-500/20'
  },
  {
    search: 'text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 px-2 py-1.5 rounded-lg transition-all cursor-pointer',
    replace: 'text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100/80 px-2 py-1.5 rounded-lg transition-all cursor-pointer border border-amber-200'
  }
]);

// 2. mediverse-medical-reports.jsx
updateFile('mediverse-medical-reports.jsx', [
  {
    search: 'dateFilter === filter ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50"',
    replace: 'dateFilter === filter ? "bg-amber-100 text-amber-950 border border-amber-300 font-bold" : "text-slate-500 hover:bg-slate-50"'
  },
  {
    search: 'reportType === "sales" ? "border-blue-500 text-blue-600 bg-blue-50/30" : "border-transparent text-slate-500 hover:bg-slate-50"',
    replace: 'reportType === "sales" ? "border-amber-500 text-amber-900 bg-amber-50/50" : "border-transparent text-slate-500 hover:bg-slate-50"'
  },
  {
    search: 'reportType === "purchases" ? "border-blue-500 text-blue-600 bg-blue-50/30" : "border-transparent text-slate-500 hover:bg-slate-50"',
    replace: 'reportType === "purchases" ? "border-amber-500 text-amber-900 bg-amber-50/50" : "border-transparent text-slate-500 hover:bg-slate-50"'
  },
  {
    search: '<td className="px-5 py-3 text-xs font-bold text-blue-600">{sale.id}</td>',
    replace: '<td className="px-5 py-3 text-xs font-bold text-amber-800">{sale.id}</td>'
  }
]);

// 3. mediverse-medical-customers.jsx
updateFile('mediverse-medical-customers.jsx', [
  {
    search: 'focus:ring-2 focus:ring-blue-200',
    replace: 'focus:ring-2 focus:ring-amber-200 focus:border-amber-400'
  },
  {
    search: 'text-blue-600 focus:ring-blue-500',
    replace: 'text-amber-500 focus:ring-amber-400'
  },
  {
    search: 'bg-blue-50/40',
    replace: 'bg-amber-50/50'
  }
]);

// 4. mediverse-medical-financials.jsx
updateFile('mediverse-medical-financials.jsx', [
  {
    search: '<ArrowUpRight size={14} className="text-blue-500" />',
    replace: '<ArrowUpRight size={14} className="text-amber-500" />'
  },
  {
    search: 'focus:ring-2 focus:ring-blue-200',
    replace: 'focus:ring-2 focus:ring-amber-200 focus:border-amber-400'
  },
  {
    search: 'className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer"',
    replace: 'className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 py-3 rounded-xl font-black text-sm transition-all cursor-pointer shadow-lg shadow-amber-500/20"'
  }
]);

// 5. mediverse-medical-staff.jsx
updateFile('mediverse-medical-staff.jsx', [
  {
    search: 'bg-blue-50 text-blue-600',
    replace: 'bg-amber-50 text-amber-600'
  },
  {
    search: 'focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
    replace: 'focus:ring-2 focus:ring-amber-200 focus:border-amber-400'
  },
  {
    search: 'className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center gap-2 cursor-pointer"',
    replace: 'className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 px-6 py-2.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer"'
  },
  {
    search: 'className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center gap-2 cursor-pointer"',
    replace: 'className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 px-6 py-2.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer"'
  }
]);

console.log('Retheming complete.');
