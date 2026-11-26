// Advanced AI Clinical Reasoning & LLM Diagnostic Engine
import https from 'https';

const CLINICAL_DISEASE_PROFILES = [
  {
    id: 't2_diabetes',
    condition: 'Type 2 Diabetes Mellitus / Metabolic Dysregulation',
    category: 'Endocrinology & Metabolism',
    severity: 'Moderate',
    triageLevel: 'Requires Specialist Consultation',
    keywords: ['glucose', 'sugar', 'hba1c', 'thirst', 'frequent urination', 'fatigue', 'weight loss', 'blurred vision', 'polyuria', 'polydipsia'],
    minBiomarkers: { 'Fasting Blood Glucose': 126, 'HbA1c': 6.5 },
    summary: 'Biomarkers and clinical signs strongly correlate with elevated plasma glucose and insulin resistance characteristic of Type 2 Diabetes.',
    precautions: [
      'Monitor blood glucose levels daily (fasting and 2 hours post-meal).',
      'Inspect feet daily for cuts, blisters, or sores to avoid diabetic neuropathy complications.',
      'Maintain strict medication adherence; do not alter dosages without consulting your endocrinologist.',
      'Stay hydrated and carry fast-acting glucose tablets in case of sudden hypoglycemia signs (tremors, sweating).'
    ],
    dietPlan: {
      recommendations: [
        'Complex low-glycemic carbs: Steel-cut oats, brown rice, quinoa, millets (ragi, jowar).',
        'High-fiber legumes and leafy greens (spinach, fenugreek/methi, broccoli).',
        'Lean proteins: Tofu, paneer, skinless poultry, eggs, and sprouted lentils.',
        'Healthy fats: Almonds, walnuts, chia seeds, and virgin olive oil in moderation.'
      ],
      restrictions: [
        'Refined sugars, carbonated soft drinks, sweetened juices, and confectionery.',
        'High GI refined flour items (white bread, maida, pastries, instant noodles).',
        'Deep-fried snacks, trans fats, and excess saturated animal fats.'
      ],
      hydration: '3.0 to 3.5 Liters of water daily; herbal fenugreek or cinnamon water.'
    },
    exercise: {
      type: 'Aerobic & Resistance Combination',
      duration: '30 to 45 minutes daily, 5 days per week',
      routine: [
        'Brisk walking or stationary cycling after major meals to blunt postprandial glucose spikes.',
        'Light strength training (resistance bands or bodyweight squats) 3 times weekly.',
        'Gentle yoga (Pranayama, Mandukasana, Surya Namaskar).'
      ],
      contraindications: 'Avoid vigorous high-intensity workouts if fasting blood sugar is above 250 mg/dL.'
    },
    suggestedMedicines: [
      { name: 'Metformin 500mg', dosage: '1 tablet with dinner (Under prescription)', type: 'Prescription', timing: 'Post meal' },
      { name: 'Alpha Lipoic Acid + B-Complex', dosage: '1 capsule daily', type: 'Nutraceutical', timing: 'Morning' },
      { name: 'Accu-Chek Blood Glucose Test Strips', dosage: 'As needed for daily monitoring', type: 'Diagnostic Aid', timing: 'Fasting / Post-meal' }
    ],
    recommendedSpecialist: 'Endocrinologist / Diabetologist',
    consultationUrgency: 'Within 48 to 72 hours'
  },
  {
    id: 'hypertension',
    condition: 'Essential Hypertension (Stage 1/2 Elevated Blood Pressure)',
    category: 'Cardiovascular Health',
    severity: 'High',
    triageLevel: 'Cardiology Evaluation Recommended',
    keywords: ['blood pressure', 'bp', 'systolic', 'diastolic', 'headache', 'chest heaviness', 'dizziness', 'palpitations', 'neck pain'],
    minBiomarkers: { 'Systolic Blood Pressure': 135, 'Diastolic Blood Pressure': 88 },
    summary: 'Clinical indicators indicate sustained high arterial pressure. Long-term management is crucial to safeguard renal and cardiac health.',
    precautions: [
      'Track resting BP twice daily (morning and evening) using a calibrated digital cuff.',
      'Restrict daily dietary sodium intake strictly to less than 2,000 mg (under 1 teaspoon salt).',
      'Avoid sudden emotional spikes and practice stress management techniques.',
      'Seek emergency attention immediately if experiencing severe sudden headache with vision blurring or chest pressure.'
    ],
    dietPlan: {
      recommendations: [
        'DASH (Dietary Approaches to Stop Hypertension) diet rich in potassium and magnesium.',
        'Potassium-rich fruits: Bananas, oranges, tender coconut water, and apricots.',
        'Garlic, flaxseeds, beets, and pomegranate which boost nitric oxide production.',
        'Steamed vegetables, whole grain chapati, and skimmed milk.'
      ],
      restrictions: [
        'Pickles, papads, canned soups, processed chips, and soy sauce.',
        'Excess caffeine, energy drinks, and alcohol.',
        'Cured meats, salted butter, and high-sodium cheeses.'
      ],
      hydration: '2.5 to 3 Liters daily; avoid drinking large volumes of water immediately before bedtime.'
    },
    exercise: {
      type: 'Low-Impact Aerobic Cardio',
      duration: '30 minutes daily',
      routine: [
        'Moderate pace brisk walking (100 steps/minute).',
        'Swimming or water aerobics which relieve vascular pressure.',
        'Deep diaphragmatic breathing exercises (Anulom Vilom, Bhramari) for 15 minutes.'
      ],
      contraindications: 'Do not perform heavy isometric weight lifting or Valsalva maneuvers that spike intrathoracic pressure.'
    },
    suggestedMedicines: [
      { name: 'Telmisartan 40mg', dosage: '1 tablet once daily morning (Requires doctor prescription)', type: 'Prescription', timing: 'Morning' },
      { name: 'Amlodipine 5mg', dosage: 'As directed by physician', type: 'Prescription', timing: 'Morning' },
      { name: 'Digital Blood Pressure Monitor (Omron/Dr. Trust)', dosage: 'Device for routine tracking', type: 'Medical Device', timing: 'Twice daily' }
    ],
    recommendedSpecialist: 'Cardiologist / General Physician',
    consultationUrgency: 'Within 24 to 48 hours'
  },
  {
    id: 'respiratory_infection',
    condition: 'Acute Upper Respiratory Tract Infection (Flu / Viral Bronchitis)',
    category: 'Pulmonology & Infectious Disease',
    severity: 'Mild to Moderate',
    triageLevel: 'Symptomatic Outpatient Care',
    keywords: ['cough', 'fever', 'cold', 'sore throat', 'runny nose', 'congestion', 'sneezing', 'phlegm', 'body ache', 'chills'],
    summary: 'Clinical presentation aligns with acute viral or mild secondary bacterial respiratory tract irritation accompanied by systemic immune response.',
    precautions: [
      'Isolate in a well-ventilated room to prevent transmission to family members.',
      'Perform warm saline gargles 3 times a day to reduce throat inflammation.',
      'Use a warm steam inhaler twice daily with eucalyptus or saline drops to clear airways.',
      'Monitor body temperature with a digital thermometer every 6 hours.'
    ],
    dietPlan: {
      recommendations: [
        'Warm bone broths, clear vegetable soups with ginger and crushed black pepper.',
        'Golden turmeric milk (Haldi Doodh) with a pinch of black pepper before sleep.',
        'Vitamin C rich citrus fruits (sweet lime, amla, oranges) and kiwi.',
        'Khichdi, light daliya, and steamed idli that are easy to digest.'
      ],
      restrictions: [
        'Ice creams, refrigerated chilled beverages, and oily deep-fried foods.',
        'Dairy in excessive quantities if mucosal congestion is severe.',
        'Spicy sour foods that irritate the inflamed pharyngeal mucosa.'
      ],
      hydration: '3.5 Liters of warm fluids, herbal ginger-tulsi tea, and warm lemon water.'
    },
    exercise: {
      type: 'Complete Rest & Mild Stretching',
      duration: '10 to 15 minutes gentle mobility',
      routine: [
        'Prioritize 8 to 9 hours of uninterrupted restorative sleep.',
        'Gentle seated shoulder rolls and neck stretches.',
        'Pranayama breathing in fresh air without straining lungs.'
      ],
      contraindications: 'Avoid strenuous cardio, running, or gym workouts while febrile (fever present).'
    },
    suggestedMedicines: [
      { name: 'Paracetamol 650mg (Dolo 650)', dosage: '1 tablet every 6-8 hours for fever/bodyache (max 3g/day)', type: 'OTC', timing: 'Post meal' },
      { name: 'Cetirizine 10mg / Levocetirizine', dosage: '1 tablet at bedtime for runny nose and sneezing', type: 'OTC', timing: 'Bedtime' },
      { name: 'Benadryl / Honitus Herbal Cough Syrup', dosage: '10ml thrice daily', type: 'OTC', timing: 'After food' },
      { name: 'Vitamin C + Zinc Chewable (Limcee 500mg)', dosage: '1 tablet chewed daily', type: 'Supplement', timing: 'Afternoon' }
    ],
    recommendedSpecialist: 'General Physician / ENT Specialist',
    consultationUrgency: 'Within 3 days (Immediate if SpO2 drops below 94% or breathing difficulty)'
  },
  {
    id: 'gastroenteritis',
    condition: 'Acute Gastroenteritis / Gastrointestinal Infection',
    category: 'Gastroenterology',
    severity: 'Moderate',
    triageLevel: 'Electrolyte Replacement & Hydration Priority',
    keywords: ['vomiting', 'diarrhea', 'loose motion', 'stomach pain', 'cramps', 'nausea', 'acidity', 'food poisoning', 'indigestion'],
    summary: 'Symptoms indicate acute enteritis or gastroduodenal irritation, likely secondary to bacterial/viral foodborne pathogens or indigestion.',
    precautions: [
      'Prioritize oral rehydration solution (ORS) immediately after every episode of loose stool.',
      'Practice meticulous hand hygiene before eating or handling items.',
      'Do not self-prescribe anti-diarrheal motility blockers without doctor evaluation.',
      'Watch for dehydration red flags: sunken eyes, dry tongue, reduced urine frequency.'
    ],
    dietPlan: {
      recommendations: [
        'BRAT diet: Bananas, Rice (white boiled), Applesauce, and plain Toast.',
        'Electral / WHO standard Oral Rehydration Salt solution.',
        'Fresh tender coconut water, diluted buttermilk (chaas) with roasted cumin and salt.',
        'Thin moong dal soup and boiled potatoes.'
      ],
      restrictions: [
        'Milk and heavy dairy products (temporary secondary lactase deficiency).',
        'Spicy chili, oily curries, raw salads, and unpeeled fruits.',
        'Carbonated drinks, caffeine, and alcohol.'
      ],
      hydration: 'Continuous sipping of ORS; target 200ml per loose bowel movement.'
    },
    exercise: {
      type: 'Strict Rest',
      duration: 'Restorative Bed Rest',
      routine: [
        'Keep physical exertion to absolute minimum during the acute phase (24-48 hours).',
        'Rest in lateral decubitus or elevated head position if nausea is present.'
      ],
      contraindications: 'No sports or gym activity until stool consistency normalizes for 48 hours.'
    },
    suggestedMedicines: [
      { name: 'Electral ORS Sachet (WHO Formula)', dosage: 'Dissolve 1 sachet in 1 liter clean drinking water, sip frequently', type: 'Essential Hydration', timing: 'Throughout day' },
      { name: 'Probiotic Capsule (Sporlac / Econorm)', dosage: '1 capsule twice daily for 5 days to restore gut microbiome', type: 'OTC', timing: 'With water' },
      { name: 'Ondansetron 4mg (Vomikind)', dosage: '1 tablet 30 mins before food if vomiting persists', type: 'Prescription/OTC', timing: 'Before meals' },
      { name: 'Pantoprazole 40mg (Pan-40)', dosage: '1 tablet early morning empty stomach for acid control', type: 'OTC', timing: 'Morning empty stomach' }
    ],
    recommendedSpecialist: 'Gastroenterologist / Physician',
    consultationUrgency: 'Within 24 hours if inability to retain liquids or blood in stool'
  },
  {
    id: 'anemia',
    condition: 'Microcytic Hypochromic Anemia (Iron Deficiency Suspected)',
    category: 'Hematology',
    severity: 'Moderate',
    triageLevel: 'Routine Diagnostic Workup',
    keywords: ['hemoglobin', 'hb', 'iron', 'pale', 'fatigue', 'weakness', 'breathless', 'dizzy', 'brittle nails', 'hair fall'],
    minBiomarkers: { 'Hemoglobin': 10.5 },
    summary: 'Decreased red blood cell oxygen-carrying capacity. Hemoglobin levels indicate mild-to-moderate anemia requiring nutritional and therapeutic iron replenishment.',
    precautions: [
      'Take iron supplements with Vitamin C (citrus juice) for optimal absorption.',
      'Do not consume tea, coffee, or calcium-rich milk within 2 hours of iron intake (tannins and calcium inhibit absorption).',
      'Schedule a complete iron profile (Serum Ferritin, TIBC, Iron saturation) to verify etiology.',
      'Report black or dark stools as a normal benign side effect of oral iron therapy.'
    ],
    dietPlan: {
      recommendations: [
        'Iron-dense foods: Spinach, moringa (drumstick leaves), beetroot, pomegranate, black raisins, and dates.',
        'Legumes: Sprouted horsegram (kulthi), chickpeas, lentils, and kidney beans.',
        'Eggs, chicken liver, and lean meat (heme iron has superior bioavailability).',
        'Jaggery (gur) with roasted peanuts as a traditional iron source.'
      ],
      restrictions: [
        'Excessive black tea, green tea, or espresso immediately after meals.',
        'High phytate raw bran without soaking.'
      ],
      hydration: '2.5 to 3 Liters daily.'
    },
    exercise: {
      type: 'Gradual Low-Intensity Aerobic',
      duration: '20 to 30 minutes',
      routine: [
        'Gentle walking and restorative yoga with mindful breathing.',
        'Avoid high intensity sprinting or heavy weights until hemoglobin exceeds 12 g/dL.'
      ],
      contraindications: 'Stop immediately if feeling lightheaded or experiencing racing heart (palpitations).'
    },
    suggestedMedicines: [
      { name: 'Ferrous Ascorbate + Folic Acid (Orofer XT)', dosage: '1 tablet once daily post lunch', type: 'Therapeutic Supplement', timing: 'Post lunch with water' },
      { name: 'Vitamin B12 + Folate (Neurobion Forte)', dosage: '1 tablet daily', type: 'OTC Supplement', timing: 'Morning' }
    ],
    recommendedSpecialist: 'Hematologist / Internal Medicine Physician',
    consultationUrgency: 'Within 1 week'
  }
];

// Helper to query Groq Cloud API (openai/gpt-oss-120b, qwen/qwen3.8-27b, etc.)
export async function queryGroqAPI(apiKey, prompt, model = 'openai/gpt-oss-120b') {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: model,
      messages: [
        {
          role: 'system',
          content: `You are an expert board-certified clinical physician and AI diagnostic intelligence system for the MediCare healthcare platform.
Analyze the provided patient clinical case, symptoms, lab reports, and biomarkers.
You must respond with ONLY valid JSON with no markdown fences, no surrounding commentary, strictly conforming to this schema:
{
  "condition": "Primary Suspected Clinical Condition",
  "category": "Medical Specialty (e.g. Cardiology, Endocrinology, Pulmonology, Gastroenterology)",
  "confidenceScore": 90,
  "severity": "Low | Moderate | High | Critical",
  "triageLevel": "Routine Primary Care | Specialist Consultation | Urgent Clinic Visit | Emergency ER",
  "summary": "Detailed medical explanation connecting reported symptoms, pathophysiological mechanisms, and biomarker trends.",
  "precautions": ["Actionable precaution 1", "Actionable precaution 2", "Actionable precaution 3", "Actionable precaution 4"],
  "dietPlan": {
    "recommendations": ["Beneficial nutrient/food 1", "Beneficial food 2", "Beneficial food 3"],
    "restrictions": ["Contraindicated food 1", "Contraindicated food 2"],
    "hydration": "Recommended fluid intake and therapeutic fluids"
  },
  "exercise": {
    "type": "Exercise regimen classification",
    "duration": "Target duration per day/week",
    "routine": ["Activity 1", "Activity 2", "Activity 3"],
    "contraindications": "Specific movements or exertion thresholds to avoid"
  },
  "suggestedMedicines": [
    { "name": "Drug Name & Strength (e.g. Paracetamol 650mg)", "dosage": "Standard therapeutic dosage", "type": "OTC | Prescription | Supplement", "timing": "Post meal / Morning / Bedtime" }
  ],
  "recommendedSpecialist": "Medical specialist to consult",
  "consultationUrgency": "Recommended timeframe (e.g., Immediate ER / Within 24-48 hours / Within 5 days)",
  "questionsForDoctor": [
    "Targeted clinical question 1",
    "Targeted clinical question 2",
    "Targeted clinical question 3"
  ]
}`
        },
        {
          role: 'user',
          content: `Patient Presentation and Clinical Data:\n${prompt}\n\nProduce the complete diagnostic JSON matching the schema.`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 2500
    });

    const options = {
      hostname: 'api.groq.com',
      port: 443,
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'Authorization': `Bearer ${apiKey}`
      },
      timeout: 12000
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed.choices && parsed.choices[0]?.message?.content) {
            const rawContent = parsed.choices[0].message.content.trim();
            const cleanJson = rawContent.replace(/```json/g, '').replace(/```/g, '').trim();
            const diagnosis = JSON.parse(cleanJson);
            resolve(diagnosis);
          } else {
            reject(new Error(parsed.error?.message || 'Invalid response from Groq'));
          }
        } catch (e) {
          reject(new Error(`Failed to parse Groq response: ${e.message}`));
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Groq API request timed out'));
    });
    req.write(postData);
    req.end();
  });
}

// Helper to query Gemini API if key is present
async function queryGeminiAPI(apiKey, prompt) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `You are an expert board-certified clinical physician assistant and medical diagnosis AI. 
Analyze the following patient clinical presentation, medical report data, and symptoms thoroughly.
Return ONLY valid JSON in this exact structure with no extra markdown formatting:
{
  "condition": "Primary Suspected Condition Name",
  "category": "Medical Specialty / Category",
  "confidenceScore": 88,
  "severity": "Low | Moderate | High | Critical",
  "triageLevel": "Urgency description",
  "summary": "Clinical summary and explanation of diagnosis",
  "keyBiomarkersFound": ["list of relevant biomarkers or observed signs"],
  "precautions": ["precaution 1", "precaution 2", "precaution 3", "precaution 4"],
  "dietPlan": {
    "recommendations": ["food item 1", "food item 2", "food item 3"],
    "restrictions": ["forbidden item 1", "forbidden item 2"],
    "hydration": "hydration advice"
  },
  "exercise": {
    "type": "Exercise category",
    "duration": "Recommended duration",
    "routine": ["step 1", "step 2", "step 3"],
    "contraindications": "What to avoid"
  },
  "suggestedMedicines": [
    { "name": "Medicine name with strength", "dosage": "Dosage instructions", "type": "OTC | Prescription | Supplement", "timing": "When to take" }
  ],
  "recommendedSpecialist": "Doctor specialty e.g. Cardiologist, General Physician",
  "consultationUrgency": "Recommended timeframe e.g. Immediate / 24-48 hrs / 1 week",
  "questionsForDoctor": ["Question 1 to ask doctor", "Question 2"]
}

Patient Information:
${prompt}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
        responseMimeType: "application/json"
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'x-goog-api-key': apiKey
      },
      timeout: 10000
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed.candidates && parsed.candidates[0] && parsed.candidates[0].content) {
            const rawText = parsed.candidates[0].content.parts[0].text;
            // Clean up possible markdown fences
            const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
            resolve(JSON.parse(cleanJson));
          } else {
            reject(new Error(parsed.error?.message || 'Empty Gemini response'));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Gemini API timeout'));
    });
    req.write(postData);
    req.end();
  });
}

function normalizeDiagnosisShape(raw, sourceLabel, latencyMs = null) {
  return {
    condition: raw.condition || 'Clinical Evaluation Summary',
    category: raw.category || 'General Medicine',
    confidenceScore: Number(raw.confidenceScore) || 86,
    severity: raw.severity || 'Moderate',
    triageLevel: raw.triageLevel || 'Outpatient Clinical Review',
    summary: raw.summary || 'Clinical findings evaluated against current guidelines.',
    keyBiomarkersFound: Array.isArray(raw.keyBiomarkersFound) ? raw.keyBiomarkersFound : [],
    precautions: Array.isArray(raw.precautions) ? raw.precautions : ['Monitor symptoms closely and maintain hydration.'],
    dietPlan: {
      recommendations: Array.isArray(raw.dietPlan?.recommendations) ? raw.dietPlan.recommendations : ['Balanced nutrient-dense home-cooked meals'],
      restrictions: Array.isArray(raw.dietPlan?.restrictions) ? raw.dietPlan.restrictions : ['Processed sugars and deep-fried foods'],
      hydration: raw.dietPlan?.hydration || '2.5 to 3.0 Liters of water daily'
    },
    exercise: {
      type: raw.exercise?.type || 'Gentle Mobility & Rest',
      duration: raw.exercise?.duration || '20-30 minutes daily',
      routine: Array.isArray(raw.exercise?.routine) ? raw.exercise.routine : ['Light walking', 'Deep breathing'],
      contraindications: raw.exercise?.contraindications || 'Avoid heavy exertion until evaluated.'
    },
    suggestedMedicines: Array.isArray(raw.suggestedMedicines) ? raw.suggestedMedicines : [],
    recommendedSpecialist: raw.recommendedSpecialist || 'General Physician',
    consultationUrgency: raw.consultationUrgency || 'Within 2 to 3 days',
    questionsForDoctor: Array.isArray(raw.questionsForDoctor) ? raw.questionsForDoctor : [],
    source: sourceLabel,
    ...(latencyMs ? { latencyMs } : {}),
    analyzedAt: new Date().toISOString(),
    disclaimer: 'MediCare AI is a clinical decision-support and educational tool. Always confirm medical evaluations with a qualified healthcare professional.'
  };
}

// Intelligent Clinical Reasoning Fallback Engine
export async function diagnosePatient({
  symptoms = '',
  reportText = '',
  questionnaire = null,
  voiceTranscript = '',
  biomarkers = [],
  userProfile = {},
  apiKey = null
}) {
  const safeReportText = (reportText || '').slice(0, 3500);
  const biomarkersSummary = biomarkers.map(b => `${b.biomarker}: ${b.value} ${b.unit} (${b.status})`).join(', ');
  const patientMeta = userProfile?.name
    ? `Patient: ${userProfile.name}, Age: ${userProfile.age}, Gender: ${userProfile.gender}, Chronic: ${userProfile.chronicConditions?.join(', ') || 'None'}`
    : '';

  const structuredPrompt = [
    patientMeta,
    symptoms ? `Symptoms: ${symptoms}` : '',
    voiceTranscript ? `Voice Input: ${voiceTranscript}` : '',
    biomarkersSummary ? `Parsed Biomarkers: ${biomarkersSummary}` : '',
    questionnaire ? `Questionnaire: ${JSON.stringify(questionnaire).slice(0, 800)}` : '',
    safeReportText ? `Report Text Excerpt: ${safeReportText}` : ''
  ].filter(Boolean).join('\n').slice(0, 4800);

  const combinedText = structuredPrompt.toLowerCase();

  // Determine keys
  const effectiveGroqKey = (apiKey && apiKey.startsWith('gsk_')) ? apiKey : (process.env.GROQ_API_KEY || null);
  const effectiveGeminiKey = (apiKey && !apiKey.startsWith('gsk_')) ? apiKey : (process.env.GEMINI_API_KEY || null);

  // 1. Prioritize Ultra-Fast Groq Cloud LLM with multi-model fallback
  if (effectiveGroqKey && effectiveGroqKey.trim().length > 10) {
    const candidateModels = [
      process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      'openai/gpt-oss-20b',
      'qwen/qwen3.8-27b'
    ];
    for (const groqModel of [...new Set(candidateModels)]) {
      try {
        const startTime = Date.now();
        console.log(`[MediCare AI] Calling Groq Cloud API with model: ${groqModel}...`);
        const groqResult = await queryGroqAPI(effectiveGroqKey.trim(), structuredPrompt, groqModel);
        return normalizeDiagnosisShape(
          groqResult,
          `Groq Ultra-Fast AI (${groqModel})`,
          Date.now() - startTime
        );
      } catch (err) {
        console.warn(`[MediCare AI] Groq (${groqModel}) failed:`, err.message);
      }
    }
  }

  // 2. Try Google Gemini API if key is present
  if (effectiveGeminiKey && effectiveGeminiKey.trim().length > 10) {
    try {
      console.log('Attempting AI diagnosis via Google Gemini 1.5 Flash API...');
      const geminiResult = await queryGeminiAPI(effectiveGeminiKey.trim(), structuredPrompt);
      return normalizeDiagnosisShape(geminiResult, 'Google Gemini 1.5 Flash (Live LLM Model)');
    } catch (err) {
      console.warn('Gemini API call failed or timed out. Falling back to Expert Clinical Reasoning Engine:', err.message);
    }
  }

  // Clinical Rule-Based Intelligent Differential Matching
  let bestMatch = null;
  let highestScore = -1;

  for (const profile of CLINICAL_DISEASE_PROFILES) {
    let score = 0;

    // Check keyword matches in combined symptoms & reports
    for (const kw of profile.keywords) {
      if (combinedText.includes(kw)) {
        score += 15;
      }
    }

    // Check biomarker matches
    if (profile.minBiomarkers && biomarkers.length > 0) {
      for (const [bName, threshold] of Object.entries(profile.minBiomarkers)) {
        const found = biomarkers.find(b => b.biomarker.toLowerCase().includes(bName.toLowerCase()));
        if (found && found.value >= threshold) {
          score += 40;
        }
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestMatch = profile;
    }
  }

  // If no specific match was strong enough, create dynamic clinical synthesis
  if (!bestMatch || highestScore < 15) {
    bestMatch = {
      id: 'general_clinical_check',
      condition: 'Symptomatic Malaise / Viral Syndrome Evaluation',
      category: 'General Internal Medicine',
      severity: 'Low to Moderate',
      triageLevel: 'Routine Primary Care Consultation',
      summary: `Clinical assessment based on reported symptoms (${symptoms || voiceTranscript || 'General symptoms'}). Symptoms suggest mild functional distress or early viral/inflammatory reaction without immediate critical red-flags.`,
      precautions: [
        'Take adequate bed rest (7-9 hours) to support immune recovery.',
        'Keep a daily symptom log noting any temperature spikes or localized pain.',
        'Avoid self-medicating with broad-spectrum antibiotics without diagnostic culture.',
        'Consult a general physician if symptoms persist beyond 72 hours.'
      ],
      dietPlan: {
        recommendations: [
          'Easily digestible, nutrient-dense home-cooked meals (dal khichdi, vegetable soup, steamed rice).',
          'Fresh seasonal fruits rich in antioxidants and bioflavonoids.',
          'Probiotic curd or yogurt for optimal gut mucosal defense.'
        ],
        restrictions: [
          'Ultra-processed snacks, high-sodium fried items, and aerated beverages.',
          'Heavy spicy curries and late-night heavy dinners.'
        ],
        hydration: '2.5 to 3.0 Liters of warm filtered water and herbal chamomile/ginger tea.'
      },
      exercise: {
        type: 'Active Rest & Gentle Mobility',
        duration: '20 minutes daily',
        routine: ['Gentle morning walking', 'Full body dynamic joint rotations', 'Pranayama deep breathing'],
        contraindications: 'Avoid high-intensity athletic workouts until fully asymptomatic.'
      },
      suggestedMedicines: [
        { name: 'Paracetamol 500mg', dosage: '1 tablet as needed for discomfort/fever (max 3 times/day)', type: 'OTC', timing: 'After meals' },
        { name: 'Multivitamin with Zinc', dosage: '1 tablet daily after breakfast', type: 'Nutritional Support', timing: 'Morning' }
      ],
      recommendedSpecialist: 'General Physician / Internal Medicine Specialist',
      consultationUrgency: 'Within 3 to 5 days'
    };
  }

  // Calculate dynamic confidence score (75% - 94%)
  const confidenceScore = Math.min(94, Math.max(76, 70 + (highestScore > 0 ? Math.min(22, highestScore / 2) : 10)));

  return {
    condition: bestMatch.condition,
    category: bestMatch.category,
    confidenceScore: Math.round(confidenceScore),
    severity: bestMatch.severity,
    triageLevel: bestMatch.triageLevel,
    summary: bestMatch.summary,
    keyBiomarkersFound: biomarkers.map(b => `${b.biomarker}: ${b.value} ${b.unit} (${b.status})`),
    precautions: bestMatch.precautions,
    dietPlan: bestMatch.dietPlan,
    exercise: bestMatch.exercise,
    suggestedMedicines: bestMatch.suggestedMedicines,
    recommendedSpecialist: bestMatch.recommendedSpecialist,
    consultationUrgency: bestMatch.consultationUrgency,
    questionsForDoctor: [
      `What additional diagnostic blood tests or imaging are indicated for ${bestMatch.condition}?`,
      'Are there specific side-effects of recommended medications I should watch for?',
      'What are the critical warning signs that would require emergency room admission?'
    ],
    source: 'MediCare Clinical AI Knowledge Engine',
    analyzedAt: new Date().toISOString(),
    disclaimer: 'MediCare AI is designed for academic presentation, preliminary triage, and clinical decision support. Always consult a verified physician for definitive diagnosis.'
  };
}
