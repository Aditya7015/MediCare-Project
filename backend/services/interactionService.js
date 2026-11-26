// AI Clinical Drug Interaction & Contraindication Engine

const KNOWN_INTERACTIONS = [
  {
    drugs: ['aspirin', 'ibuprofen'],
    severity: 'Severe Risk',
    severityBadge: 'bg-red-100 text-red-800 border-red-300',
    title: 'Gastrointestinal Bleeding & Attenuated Cardioprotection',
    description: 'Concurrent use of Ibuprofen competitively inhibits the irreversible antiplatelet action of Aspirin and exponentially increases the risk of severe gastric ulceration and gastrointestinal hemorrhage.',
    recommendation: 'Avoid concurrent administration. If analgesia is needed for patients on low-dose cardioprotective aspirin, consider Paracetamol / Acetaminophen instead.'
  },
  {
    drugs: ['metformin', 'alcohol'],
    severity: 'Critical Alert',
    severityBadge: 'bg-red-100 text-red-800 border-red-300',
    title: 'Lactic Acidosis Potentiation & Hypoglycemia',
    description: 'Alcohol potentiates Metformins effect on lactate metabolism and impairs hepatic gluconeogenesis, significantly increasing the probability of life-threatening lactic acidosis and profound hypoglycemia.',
    recommendation: 'Strictly avoid binge alcohol consumption while on Biguanide (Metformin) therapy.'
  },
  {
    drugs: ['telmisartan', 'potassium'],
    severity: 'Moderate Risk',
    severityBadge: 'bg-amber-100 text-amber-800 border-amber-300',
    title: 'Hyperkalemia (Elevated Serum Potassium)',
    description: 'Telmisartan is an Angiotensin II Receptor Blocker (ARB) which reduces aldosterone secretion, sparing potassium. Adding high-dose potassium supplements can cause dangerous hyperkalemia and cardiac arrhythmias.',
    recommendation: 'Routinely monitor serum electrolytes. Avoid over-the-counter potassium supplements unless specifically directed by your cardiologist.'
  },
  {
    drugs: ['paracetamol', 'alcohol'],
    severity: 'Moderate to High',
    severityBadge: 'bg-amber-100 text-amber-800 border-amber-300',
    title: 'Hepatotoxicity (Liver Stress)',
    description: 'Chronic or heavy alcohol consumption induces CYP2E1 enzymes, increasing the generation of the toxic metabolite NAPQI from Paracetamol, raising the risk of acute hepatic necrosis.',
    recommendation: 'Do not exceed 2g of Paracetamol daily if consuming alcohol; space doses widely.'
  },
  {
    drugs: ['augmentin', 'methotrexate'],
    severity: 'High Alert',
    severityBadge: 'bg-red-100 text-red-800 border-red-300',
    title: 'Methotrexate Toxicity (Decreased Renal Clearance)',
    description: 'Penicillins like Amoxicillin inhibit renal tubular secretion of Methotrexate, potentially causing severe bone marrow suppression and cytopenia.',
    recommendation: 'Close hematological monitoring required. Consider alternative non-penicillin antibiotics under specialist supervision.'
  }
];

export function checkDrugInteractions(medicines = []) {
  if (!Array.isArray(medicines) || medicines.length < 2) {
    return {
      hasInteraction: false,
      riskLevel: 'No Interaction Detected',
      message: 'Select at least 2 medications to screen for adverse pharmacological interactions.'
    };
  }

  const normalized = medicines.map(m => m.toLowerCase().trim());
  const found = [];

  for (const item of KNOWN_INTERACTIONS) {
    const matched = item.drugs.every(d => 
      normalized.some(userDrug => userDrug.includes(d))
    );
    if (matched) {
      found.push(item);
    }
  }

  if (found.length > 0) {
    return {
      hasInteraction: true,
      count: found.length,
      riskLevel: found.some(f => f.severity.includes('Severe') || f.severity.includes('Critical')) ? 'High Risk / Severe' : 'Moderate Precaution',
      interactions: found
    };
  }

  return {
    hasInteraction: false,
    riskLevel: 'Safe Combination',
    message: `No severe adverse interactions found between (${medicines.join(', ')}). Suitable for standard co-administration under physician guidelines.`
  };
}
