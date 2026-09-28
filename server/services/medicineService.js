/**
 * MediVerse Medicine Search Service
 * 
 * Two-tier medicine search system:
 * 1. Primary: Indian Medicine Database (handles Indian brands like Neurobion Forte, Dolo 650, Crocin, Calpol, Zerodol-P, etc.)
 * 2. Secondary: OpenFDA (strictly as a secondary fallback if not found in Indian Medicine DB)
 * 
 * Includes strict relevance matching to prevent unrelated matches (e.g. Neurobion Forte must NEVER return Pred Forte).
 */

// Curated high-fidelity Indian Medicine knowledge base
const CURATED_INDIAN_MEDICINES = [
  {
    name: "Neurobion Forte Tablet",
    brandName: "Neurobion Forte",
    manufacturer: "Procter & Gamble Health Ltd",
    composition: "Vitamin B Complex with B12 (Thiamine Mononitrate 10mg, Riboflavin 10mg, Pyridoxine Hydrochloride 3mg, Cyanocobalamin 15mcg, Nicotinamide 45mg, Calcium Pantothenate 50mg)",
    strength: "Therapeutic B-Complex Formulation",
    form: "Tablet",
    package: "Strip of 30 tablets",
    purpose: "Nerve nourishment, peripheral neuropathy, vitamin B deficiency, relief from tingling, numbness & muscular weakness.",
    dosage: "Adults: 1 tablet daily orally after meals with water, or as directed by a healthcare professional.",
    warnings: "Do not exceed the recommended daily dose. Consult your doctor if pregnant, nursing, or undergoing chemotherapy."
  },
  {
    name: "Dolo 650 Tablet",
    brandName: "Dolo 650",
    manufacturer: "Micro Labs Ltd",
    composition: "Paracetamol IP 650mg",
    strength: "650 mg",
    form: "Tablet",
    package: "Strip of 15 tablets",
    purpose: "Antipyretic & Analgesic — Fast relief from high fever, headaches, body aches, toothaches, and viral discomfort.",
    dosage: "Adults: 1 tablet every 6 to 8 hours as needed after meals. Maximum 4,000 mg (6 tablets) per 24 hours.",
    warnings: "Overdose can cause severe liver damage. Avoid alcohol. Do not take concomitantly with other paracetamol products."
  },
  {
    name: "Crocin Advance 500mg Tablet",
    brandName: "Crocin",
    manufacturer: "GlaxoSmithKline Pharmaceuticals Ltd",
    composition: "Paracetamol IP 500mg (Optizorb Fast Release Technology)",
    strength: "500 mg",
    form: "Tablet",
    package: "Strip of 15 tablets",
    purpose: "Fast-acting analgesic and antipyretic for fever, migraine, sore throat, and muscular pain.",
    dosage: "Adults: 1 to 2 tablets every 4 to 6 hours as needed. Do not exceed 8 tablets in 24 hours.",
    warnings: "Use with caution in patients with hepatic or renal impairment. Seek medical attention if fever lasts >3 days."
  },
  {
    name: "Calpol 650+ Tablet",
    brandName: "Calpol",
    manufacturer: "GlaxoSmithKline Pharmaceuticals Ltd",
    composition: "Paracetamol IP 650mg",
    strength: "650 mg",
    form: "Tablet",
    package: "Strip of 15 tablets",
    purpose: "Effective relief from moderate to high fever, cold symptoms, headaches, and joint stiffness.",
    dosage: "Adults: 1 tablet every 6 hours after food. Maximum 4 tablets in 24 hours.",
    warnings: "Contraindicated in severe liver disease. Keep out of reach of children."
  },
  {
    name: "Zerodol-P Tablet",
    brandName: "Zerodol-P",
    manufacturer: "Ipca Laboratories Ltd",
    composition: "Aceclofenac IP 100mg + Paracetamol IP 325mg",
    strength: "100mg + 325mg",
    form: "Tablet",
    package: "Strip of 10 tablets",
    purpose: "Potent NSAID anti-inflammatory analgesic for osteoarthritis, rheumatoid arthritis, back pain, and dental pain.",
    dosage: "Adults: 1 tablet twice daily strictly after food in the morning and evening.",
    warnings: "Avoid in patients with active peptic ulcers, GI bleeding, severe renal or cardiac impairment, or late pregnancy."
  },
  {
    name: "Combiflam Tablet",
    brandName: "Combiflam",
    manufacturer: "Sanofi India Ltd",
    composition: "Ibuprofen IP 400mg + Paracetamol IP 325mg",
    strength: "400mg + 325mg",
    form: "Tablet",
    package: "Strip of 20 tablets",
    purpose: "Dual-action NSAID and analgesic for acute inflammatory pain, sprains, dental extraction, and fever.",
    dosage: "1 tablet 2 to 3 times daily strictly after meals to prevent gastric mucosal irritation.",
    warnings: "Avoid in patients with aspirin allergy, active peptic ulcer disease, or third-trimester pregnancy."
  },
  {
    name: "Pan-D Capsule",
    brandName: "Pan-D",
    manufacturer: "Alkem Laboratories Ltd",
    composition: "Pantoprazole Sodium IP 40mg + Domperidone IP 30mg (Sustained Release)",
    strength: "40mg + 30mg",
    form: "Capsule",
    package: "Strip of 15 capsules",
    purpose: "Proton pump inhibitor with prokinetic for gastroesophageal reflux disease (GERD), acid reflux, and nausea.",
    dosage: "1 capsule once daily in the morning on an empty stomach, 30 to 60 minutes before breakfast.",
    warnings: "Swallow whole with water; do not crush, chew, or open the capsule."
  },
  {
    name: "Augmentin 625 Duo Tablet",
    brandName: "Augmentin",
    manufacturer: "GlaxoSmithKline Pharmaceuticals Ltd",
    composition: "Amoxicillin Trihydrate IP eq. to Amoxicillin 500mg + Potassium Clavulanate IP eq. to Clavulanic Acid 125mg",
    strength: "500mg + 125mg",
    form: "Tablet",
    package: "Strip of 10 tablets",
    purpose: "Broad-spectrum beta-lactamase inhibitor antibiotic for respiratory, ENT, skin, and urinary tract infections.",
    dosage: "Adults: 1 tablet twice daily at the start of a meal for 5 to 7 days.",
    warnings: "Complete full course prescribed. Screen for penicillin hypersensitivity before administration."
  },
  {
    name: "Pred Forte Ophthalmic Suspension",
    brandName: "Pred Forte",
    manufacturer: "Allergan India Pvt Ltd",
    composition: "Prednisolone Acetate IP 1.0% w/v",
    strength: "1.0% w/v",
    form: "Ophthalmic Suspension (Eye Drops)",
    package: "Vial of 5 ml",
    purpose: "Steroid anti-inflammatory treatment for steroid-responsive inflammation of the palpebral and bulbar conjunctiva, cornea, and anterior segment.",
    dosage: "Instill 1 to 2 drops into conjunctival sac 2 to 4 times daily as prescribed by an ophthalmologist.",
    warnings: "For ophthalmic use only. Shake well before use. Prolonged use may increase intraocular pressure."
  },
  {
    name: "Paracetamol 500mg Tablet",
    brandName: "Paracetamol",
    manufacturer: "Generic Pharmacopeia of India",
    composition: "Paracetamol IP 500mg",
    strength: "500 mg",
    form: "Tablet",
    package: "Strip of 10 tablets",
    purpose: "Analgesic and antipyretic for mild-to-moderate fever, headache, body aches, and post-immunization discomfort.",
    dosage: "Adults: 500mg to 1000mg orally every 4 to 6 hours as required. Max 4,000 mg in 24 hours.",
    warnings: "Avoid duplicate acetaminophen products. Use caution with pre-existing hepatic impairment."
  }
];

/**
 * Clean and normalize string for robust matching
 */
function normalizeText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, ' ') // strip HTML tags
    .replace(/[-_.,/\\()\[\]+]/g, ' ') // replace punctuation/hyphens with space
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Helper to match individual tokens without false-positive substrings on short tokens
 */
function tokenMatch(t1, t2) {
  if (t1 === t2) return true;
  if (t1.length >= 3 && t2.length >= 3) {
    return t1.startsWith(t2) || t2.startsWith(t1);
  }
  return false;
}

/**
 * Score relevance between user query and candidate medicine
 * Returns a score between 0 and 100. Returns 0 if unrelated.
 * 
 * Strict protection rule:
 * Multi-word queries require the primary brand anchor (first distinctive word) to match.
 * Searching "Neurobion Forte" will NOT match "Pred Forte" because "neurobion" is missing!
 */
function scoreMatch(query, candidateName, candidateBrand = '', candidateComposition = '') {
  const normQ = normalizeText(query);
  const normName = normalizeText(candidateName);
  const normBrand = normalizeText(candidateBrand);
  const normComp = normalizeText(candidateComposition);

  if (!normQ) return 0;

  // 1. Exact match with brand or full name
  if (normBrand === normQ || normName === normQ) {
    return 100;
  }

  const qTokens = normQ.split(' ').filter(Boolean);
  const nameTokens = normName.split(' ').filter(Boolean);
  const brandTokens = normBrand.split(' ').filter(Boolean);
  const compTokens = normComp.split(' ').filter(Boolean);

  if (qTokens.length === 0) return 0;

  // Primary anchor token is the first distinctive word (e.g. 'neurobion' in 'neurobion forte')
  const anchorToken = qTokens[0];

  // Check if anchor token is present in candidate name or candidate brand
  const hasAnchorInNameOrBrand = 
    nameTokens.some(t => tokenMatch(t, anchorToken)) ||
    brandTokens.some(t => tokenMatch(t, anchorToken));

  const hasAnchorInComp = compTokens.some(t => tokenMatch(t, anchorToken));

  // If anchor token is completely missing from name, brand AND composition, it is an unrelated medicine!
  if (!hasAnchorInNameOrBrand && !hasAnchorInComp) {
    return 0;
  }

  // 2. Candidate starts with normalized query (prefix match)
  if (normName.startsWith(normQ) || normBrand.startsWith(normQ)) {
    return 95;
  }

  // 3. All query tokens exist in candidate name or brand
  const allTokensInNameOrBrand = qTokens.every(qTok => 
    nameTokens.some(nTok => tokenMatch(nTok, qTok)) ||
    brandTokens.some(bTok => tokenMatch(bTok, qTok))
  );

  if (allTokensInNameOrBrand) {
    return 90;
  }

  // 4. Primary anchor token matches in name/brand + ratio of matched tokens
  if (hasAnchorInNameOrBrand) {
    const matchedCount = qTokens.filter(qTok => 
      nameTokens.some(nTok => tokenMatch(nTok, qTok)) ||
      brandTokens.some(bTok => tokenMatch(bTok, qTok))
    ).length;

    const ratio = matchedCount / qTokens.length;
    if (ratio >= 0.5) {
      return 60 + Math.round(ratio * 25);
    }
  }

  // 5. Composition / Salt match (e.g. searching "Paracetamol" finds medicines with paracetamol in composition)
  if (hasAnchorInComp || normComp.includes(normQ)) {
    return 65;
  }

  return 0;
}

/**
 * Search the primary Indian Medicine Database (1mg API with curated local catalog fallback)
 */
async function searchIndianMedicineAPI(query) {
  const normQuery = normalizeText(query);
  const candidates = [];

  // 1. First, check curated Indian medicine database for instant, verified match
  for (const med of CURATED_INDIAN_MEDICINES) {
    const score = scoreMatch(query, med.name, med.brandName, med.composition);
    if (score >= 60) {
      candidates.push({ ...med, score });
    }
  }

  // Sort candidates by score descending
  candidates.sort((a, b) => b.score - a.score);

  // If high-confidence match (score >= 95) found in curated repository, return immediately
  if (candidates.length > 0 && candidates[0].score >= 95) {
    return formatIndianResult(candidates[0]);
  }

  // 2. Query upstream Indian Medicine API (Tata 1mg search engine)
  const apiUrl = process.env.INDIAN_MEDICINE_API_URL || 
    `https://www.1mg.com/api/v1/search/autocomplete?name=${encodeURIComponent(query)}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const response = await fetch(apiUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      }
    });

    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      const results = data.results || [];

      // Filter for medicine/drug items
      const drugItems = results.filter(it => 
        it.res_type === 'sku' || it.type === 'drug' || it.type === 'allopathy' || it.type === 'otc'
      );

      for (const item of drugItems) {
        const cleanName = (item.name || item.label || '').replace(/<[^>]*>/g, '').trim();
        const brand = item.brand_name || cleanName.split(' ')[0] || '';
        const manufacturer = item.marketer_name || item.manufacturer_name || 'Indian Pharmaceutical Manufacturer';
        const composition = item.drug_name || '';
        const strength = item.strength || '';
        const form = item.product_form_info?.name || item.pack_form || 'Tablet';
        const pack = item.pack_size_label || '';

        const score = scoreMatch(query, cleanName, brand, composition);

        if (score >= 60) {
          // Check if we can enrich purpose/dosage from curated list
          const enriched = CURATED_INDIAN_MEDICINES.find(cm => 
            normalizeText(cm.brandName) === normalizeText(brand) || 
            normalizeText(cleanName).includes(normalizeText(cm.brandName))
          );

          candidates.push({
            name: cleanName,
            brandName: brand,
            manufacturer: manufacturer,
            composition: composition || enriched?.composition || 'Standard Approved Composition',
            strength: strength || enriched?.strength || '',
            form: form,
            package: pack,
            purpose: enriched?.purpose || 'Indicated for therapeutic management as prescribed by physician.',
            dosage: enriched?.dosage || 'As directed by a licensed healthcare practitioner.',
            warnings: enriched?.warnings || 'Consult your doctor or pharmacist prior to use.',
            score
          });
        }
      }
    }
  } catch (err) {
    console.warn(`[Indian Medicine API] Upstream fetch notice: ${err.message}`);
  }

  // Sort all candidates by score descending
  candidates.sort((a, b) => b.score - a.score);

  if (candidates.length > 0 && candidates[0].score >= 60) {
    return formatIndianResult(candidates[0]);
  }

  return null;
}

function formatIndianResult(med) {
  return {
    name: med.name,
    brandName: med.brandName,
    manufacturer: med.manufacturer,
    composition: med.composition,
    strength: med.strength || '',
    form: med.form || 'Tablet',
    package: med.package || '',
    purpose: med.purpose || '',
    dosage: med.dosage || '',
    warnings: med.warnings || ''
  };
}

/**
 * Search the secondary OpenFDA API
 * Only called when medicine is not found in the Indian Medicine API.
 */
async function searchOpenFDAAPI(query) {
  const baseUrl = process.env.OPENFDA_API_URL || 'https://api.fda.gov/drug/label.json';

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    // 1. Strict phrase query
    let searchUrl = `${baseUrl}?search=openfda.brand_name:"${encodeURIComponent(query)}"+OR+openfda.generic_name:"${encodeURIComponent(query)}"+OR+openfda.substance_name:"${encodeURIComponent(query)}"&limit=5`;
    let res = await fetch(searchUrl, { signal: controller.signal });
    let data = res.ok ? await res.json() : null;

    // 2. If no direct results, try general term search
    if (!data || !data.results || data.results.length === 0) {
      searchUrl = `${baseUrl}?search=${encodeURIComponent(query)}&limit=5`;
      res = await fetch(searchUrl, { signal: controller.signal });
      data = res.ok ? await res.json() : null;
    }

    clearTimeout(timeout);

    if (!data || !data.results || data.results.length === 0) {
      return null;
    }

    const candidates = [];

    for (const item of data.results) {
      const brand = item.openfda?.brand_name?.[0] || item.brand_name?.[0] || '';
      const generic = item.openfda?.generic_name?.[0] || item.generic_name?.[0] || '';
      const substance = item.openfda?.substance_name?.[0] || '';
      const manufacturer = item.openfda?.manufacturer_name?.[0] || 'FDA Registered Manufacturer';
      const cleanName = brand || generic || substance;
      const composition = item.active_ingredient?.[0] || generic || substance || 'FDA Regulated Active Substance';
      const form = item.openfda?.dosage_form?.[0] || item.openfda?.route?.[0] || 'Oral';
      const packageInfo = item.openfda?.package_label_principal_display_panel?.[0] || null;

      // Validate through strict scoreMatch
      const score = scoreMatch(query, cleanName, brand, `${generic} ${substance} ${composition}`);

      // Only accept candidates that are truly relevant (score >= 60)
      if (score >= 60) {
        candidates.push({
          name: cleanName,
          brandName: brand || cleanName,
          manufacturer: manufacturer,
          composition: composition,
          strength: item.openfda?.dosage_form?.[0] || '',
          form: form,
          package: packageInfo ? 'FDA Monitored Packaging' : '',
          purpose: item.purpose?.[0] || item.indications_and_usage?.[0] || 'FDA Approved Indications and Usage.',
          dosage: item.dosage_and_administration?.[0] || 'Refer to FDA approved label dosage instructions.',
          warnings: item.warnings?.[0] || item.boxed_warning?.[0] || 'Consult physician before use.',
          score
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);

    if (candidates.length > 0 && candidates[0].score >= 60) {
      return candidates[0];
    }

    return null;
  } catch (err) {
    console.warn(`[OpenFDA API] Upstream fetch notice: ${err.message}`);
    return null;
  }
}

/**
 * Main Medicine Search Dispatcher
 * Flow:
 * Normalize search text -> Search Indian API -> If match, return Indian API result
 * If no match -> Search OpenFDA -> If match, return OpenFDA result
 * If no match -> Return null ("Medicine not found")
 */
async function searchMedicine(query) {
  if (!query || typeof query !== 'string' || !query.trim()) {
    return {
      success: false,
      message: "Please provide a valid medicine name to search"
    };
  }

  const trimmedQuery = query.trim();

  // 1. Primary API: Indian Medicine Database
  const indianResult = await searchIndianMedicineAPI(trimmedQuery);
  if (indianResult) {
    return {
      success: true,
      source: "indian_medicine_api",
      medicine: indianResult
    };
  }

  // 2. Secondary API: OpenFDA Fallback
  const fdaResult = await searchOpenFDAAPI(trimmedQuery);
  if (fdaResult) {
    return {
      success: true,
      source: "openfda",
      medicine: fdaResult
    };
  }

  // 3. Medicine Not Found
  return {
    success: false,
    message: "Medicine not found"
  };
}

module.exports = {
  normalizeText,
  scoreMatch,
  searchMedicine,
  searchIndianMedicineAPI,
  searchOpenFDAAPI
};
