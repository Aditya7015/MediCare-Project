// Medicine Catalog and Multi-Platform Redirect Service (Tata 1mg, Apollo 24/7, PharmEasy, Blinkit)

export const MEDICINE_CATALOG = [
  {
    id: 'med-1',
    name: 'Dolo 650 Tablet',
    genericName: 'Paracetamol (650mg)',
    manufacturer: 'Micro Labs Ltd',
    category: 'Fever & Pain Relief',
    dosageForm: 'Tablet (Strip of 15)',
    mrp: 34.00,
    discountPrice: 28.90,
    discountPercentage: 15,
    inStock: true,
    prescriptionRequired: false,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80',
    description: 'Effective analgesic and antipyretic for fast relief from high fever, body pain, headache, and viral symptoms.',
    dosageInstruction: '1 tablet every 6 to 8 hours as needed. Do not exceed 4 tablets in 24 hours.',
    tags: ['fever', 'headache', 'body pain', 'viral', 'dolo', 'paracetamol']
  },
  {
    id: 'med-2',
    name: 'Augmentin 625 Duo Tablet',
    genericName: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
    manufacturer: 'GlaxoSmithKline Pharmaceuticals',
    category: 'Antibiotics & Anti-Infectives',
    dosageForm: 'Tablet (Strip of 10)',
    mrp: 223.50,
    discountPrice: 189.98,
    discountPercentage: 15,
    inStock: true,
    prescriptionRequired: true,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&auto=format&fit=crop&q=80',
    description: 'Broad-spectrum antibiotic formulation to treat bacterial respiratory infections, sinusitis, and skin infections.',
    dosageInstruction: '1 tablet twice daily after meals for full prescribed course (usually 5 days).',
    tags: ['antibiotic', 'infection', 'throat', 'amoxicillin', 'cough']
  },
  {
    id: 'med-3',
    name: 'Pan 40 Tablet',
    genericName: 'Pantoprazole (40mg)',
    manufacturer: 'Alkem Laboratories Ltd',
    category: 'Acidity, Gas & Acid Reflux',
    dosageForm: 'Tablet (Strip of 15)',
    mrp: 172.00,
    discountPrice: 137.60,
    discountPercentage: 20,
    inStock: true,
    prescriptionRequired: false,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=300&auto=format&fit=crop&q=80',
    description: 'Proton Pump Inhibitor (PPI) that reduces excess stomach acid production, relieving heartburn and gastritis.',
    dosageInstruction: '1 tablet once daily in the morning 30 minutes before breakfast.',
    tags: ['acidity', 'gas', 'gerd', 'heartburn', 'stomach', 'pantoprazole']
  },
  {
    id: 'med-4',
    name: 'Electral Sachet 21.8gm',
    genericName: 'WHO Recommended Oral Rehydration Salts (ORS)',
    manufacturer: 'FDC Ltd',
    category: 'Hydration & Electrolytes',
    dosageForm: 'Powder Sachet (Single pack)',
    mrp: 23.50,
    discountPrice: 20.00,
    discountPercentage: 15,
    inStock: true,
    prescriptionRequired: false,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=300&auto=format&fit=crop&q=80',
    description: 'Essential electrolyte replacement powder for rapid rehydration during diarrhea, vomiting, heat stroke, or heavy sweating.',
    dosageInstruction: 'Dissolve entire contents of sachet in 1 liter clean drinking water; sip regularly.',
    tags: ['ors', 'electral', 'dehydration', 'diarrhea', 'vomiting', 'electrolytes', 'energy']
  },
  {
    id: 'med-5',
    name: 'Limcee 500mg Chewable Tablet',
    genericName: 'Vitamin C (Ascorbic Acid 500mg) - Orange Flavour',
    manufacturer: 'Abbott Healthcare',
    category: 'Immunity & Supplements',
    dosageForm: 'Chewable Tablet (Strip of 15)',
    mrp: 25.80,
    discountPrice: 21.90,
    discountPercentage: 15,
    inStock: true,
    prescriptionRequired: false,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300&auto=format&fit=crop&q=80',
    description: 'Vital antioxidant chewable supplement to boost immune function, enhance collagen synthesis, and fight viral pathogens.',
    dosageInstruction: '1 tablet to be chewed daily after food.',
    tags: ['vitamin c', 'limcee', 'immunity', 'antioxidant', 'cold']
  },
  {
    id: 'med-6',
    name: 'Allegra 120mg Tablet',
    genericName: 'Fexofenadine Hydrochloride (120mg)',
    manufacturer: 'Sanofi India Ltd',
    category: 'Allergy & Anti-Histamines',
    dosageForm: 'Tablet (Strip of 10)',
    mrp: 235.00,
    discountPrice: 199.75,
    discountPercentage: 15,
    inStock: true,
    prescriptionRequired: false,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300&auto=format&fit=crop&q=80',
    description: 'Non-drowsy modern antihistamine for rapid relief from allergic rhinitis, watery eyes, sneezing, and skin hives.',
    dosageInstruction: '1 tablet once daily with a glass of water.',
    tags: ['allergy', 'sneezing', 'runny nose', 'hives', 'fexofenadine', 'allegra']
  },
  {
    id: 'med-7',
    name: 'Glycomet 500 SR Tablet',
    genericName: 'Metformin Hydrochloride (Sustained Release 500mg)',
    manufacturer: 'USV Ltd',
    category: 'Diabetes Management',
    dosageForm: 'Tablet (Strip of 20)',
    mrp: 48.00,
    discountPrice: 38.40,
    discountPercentage: 20,
    inStock: true,
    prescriptionRequired: true,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1563213126-a4273aed2016?w=300&auto=format&fit=crop&q=80',
    description: 'First-line sustained release biguanide oral antidiabetic medication for managing blood glucose levels in Type 2 Diabetes.',
    dosageInstruction: '1 tablet with or after evening dinner as prescribed.',
    tags: ['diabetes', 'sugar', 'glucose', 'metformin', 'glycomet']
  },
  {
    id: 'med-8',
    name: 'Telma 40 Tablet',
    genericName: 'Telmisartan (40mg)',
    manufacturer: 'Glenmark Pharmaceuticals Ltd',
    category: 'Cardiology & Blood Pressure',
    dosageForm: 'Tablet (Strip of 15)',
    mrp: 145.00,
    discountPrice: 116.00,
    discountPercentage: 20,
    inStock: true,
    prescriptionRequired: true,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=300&auto=format&fit=crop&q=80',
    description: 'Angiotensin II receptor blocker (ARB) to lower high blood pressure and protect cardiac and renal vascular tissue.',
    dosageInstruction: '1 tablet daily at a consistent time in the morning.',
    tags: ['blood pressure', 'hypertension', 'telmisartan', 'cardiac', 'telma']
  },
  {
    id: 'med-9',
    name: 'Digene Ultra Fizz Instant Gel & Powder',
    genericName: 'Magnesium Hydroxide + Aluminium Hydroxide + Simethicone',
    manufacturer: 'Abbott Healthcare',
    category: 'Acidity, Gas & Acid Reflux',
    dosageForm: 'Oral Suspension (200ml)',
    mrp: 165.00,
    discountPrice: 138.60,
    discountPercentage: 16,
    inStock: true,
    prescriptionRequired: false,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80',
    description: 'Fast-acting antacid gel that neutralizes stomach acid within minutes and eases trapped gas and abdominal bloating.',
    dosageInstruction: '2 teaspoons (10ml) after meals or at onset of acidity.',
    tags: ['acidity', 'gas', 'bloating', 'digene', 'gel', 'stomach']
  },
  {
    id: 'med-10',
    name: 'Volini Pain Relief Gel (50gm)',
    genericName: 'Diclofenac Diethylamine + Methyl Salicylate + Menthol',
    manufacturer: 'Sun Pharmaceutical Industries Ltd',
    category: 'Fever & Pain Relief',
    dosageForm: 'Topical Gel Tube',
    mrp: 185.00,
    discountPrice: 155.00,
    discountPercentage: 16,
    inStock: true,
    prescriptionRequired: false,
    tenMinDeliveryAvailable: true,
    image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&auto=format&fit=crop&q=80',
    description: 'Deep penetrating gel providing rapid relief from neck pain, low backache, joint stiffness, and muscle sprains.',
    dosageInstruction: 'Gently massage 3-4 times daily on affected painful area.',
    tags: ['pain', 'joint pain', 'back pain', 'muscle pain', 'volini', 'spray']
  }
];

export function getPlatformRedirects(medicineName) {
  const query = encodeURIComponent(medicineName);
  return {
    tata1mg: {
      name: 'Tata 1mg',
      badge: 'Genuine & Fast Delivery',
      deliveryTime: 'Same Day / 2-4 Hours',
      discountInfo: 'Up to 20% OFF with Care Plan',
      url: `https://www.1mg.com/search/all?name=${query}`,
      color: '#ff6f61'
    },
    apollo: {
      name: 'Apollo 24|7 Pharmacy',
      badge: '⚡ 10-20 Min Delivery in Metros',
      deliveryTime: '10 - 20 Minutes Express',
      discountInfo: 'Flat 15% OFF + Apollo Circle Cashback',
      url: `https://www.apollopharmacy.in/search-medicines/${query}`,
      color: '#02475b'
    },
    pharmeasy: {
      name: 'PharmEasy',
      badge: 'Best Value Deals',
      deliveryTime: 'Today by 8 PM',
      discountInfo: 'Flat 18% OFF + Free Delivery above ₹299',
      url: `https://pharmeasy.in/search/all?name=${query}`,
      color: '#10847e'
    },
    blinkit: {
      name: 'Blinkit Quick Meds',
      badge: '⚡ 10 Min Instant Drop',
      deliveryTime: '8 - 12 Minutes',
      discountInfo: 'Instant doorstep delivery',
      url: `https://blinkit.com/s/?q=${query}`,
      color: '#f8cb46'
    }
  };
}

export function searchMedicines(searchQuery = '', category = '') {
  let list = [...MEDICINE_CATALOG];
  const q = searchQuery.toLowerCase().trim();

  if (category && category !== 'All') {
    list = list.filter(m => m.category.toLowerCase() === category.toLowerCase());
  }

  if (q) {
    list = list.filter(m => 
      m.name.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.tags.some(t => t.includes(q))
    );
  }

  return list.map(m => ({
    ...m,
    redirects: getPlatformRedirects(m.name)
  }));
}
