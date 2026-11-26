import https from 'https';

// Medical knowledge rules and conversational responses
const CLINICAL_CHAT_INTENTS = [
  {
    keywords: ['fever', 'temperature', 'chills', 'pyrexia', 'dolo', 'paracetamol'],
    response: "For mild-to-moderate fever (<101°F), stay well-hydrated with warm fluids, take adequate bed rest, and use a cool damp washcloth on the forehead. An OTC antipyretic like Paracetamol (500–650mg) can be considered post-meals if uncomfortable. **Warning Red Flags:** Seek immediate emergency care if fever exceeds 103°F, persists past 3 days, or is accompanied by stiff neck, confusion, or difficulty breathing.",
    suggestions: ['Check my symptoms', 'Book General Physician', 'Order Dolo 650 on 10-Min Delivery', 'Emergency ER centers']
  },
  {
    keywords: ['headache', 'migraine', 'head pain', 'temple throbbing'],
    response: "Headaches can stem from dehydration, eye strain, tension, cervical posture, or migraine episodes. **Home Relief:** Rest in a dim quiet room, hydrate with 500ml water, and gently massage temporal/neck muscles. **Red Flag Warnings:** Sudden explosive headache ('thunderclap'), or headache accompanied by slurred speech, one-sided weakness, or vision loss requires urgent emergency room evaluation.",
    suggestions: ['Check blood pressure', 'Book Neurologist', 'First-Aid Guide', 'Order Volini Pain Relief']
  },
  {
    keywords: ['diabetes', 'sugar', 'glucose', 'hba1c', 'fasting'],
    response: "Optimal blood glucose management requires consistent tracking: Normal Fasting Blood Glucose is **70–99 mg/dL**, and Post-Prandial (2 hrs post-meal) should remain **<140 mg/dL** (or <180 mg/dL for diagnosed diabetics). Maintain low-GI complex carbs (millets, oats), avoid refined sugars, and walk briskly 15–20 minutes after major meals.",
    suggestions: ['View Blood Sugar Graph', 'Upload Lab Report', 'Consult Diabetologist', 'Order Metformin']
  },
  {
    keywords: ['bp', 'blood pressure', 'hypertension', 'systolic'],
    response: "Standard healthy resting blood pressure is **<120/80 mmHg**. Stage 1 hypertension begins at 130/80 mmHg. **Lifestyle Controls:** Limit daily dietary sodium to under 2,000mg (<1 tsp salt), follow the DASH diet (high potassium from bananas, spinach, coconut water), and perform 30 minutes of aerobic cardio 5 days a week.",
    suggestions: ['View BP Trends Graph', 'Log new BP reading', 'Consult Cardiologist', 'Order Telma 40']
  },
  {
    keywords: ['cough', 'cold', 'sore throat', 'congestion', 'flu'],
    response: "Acute cough and cold are typically viral in origin. **Self-Care:** Perform warm saline gargles 3 times daily, use steam inhalation with eucalyptus, drink golden turmeric milk before bed, and take chewable Vitamin C + Zinc. If cough lasts longer than 2 weeks, produces rust-colored sputum, or causes chest pain, a chest X-ray and pulmonology consultation are advised.",
    suggestions: ['AI Symptom Checker', 'Consult ENT / Physician', 'Order Cough Syrup & Limcee']
  },
  {
    keywords: ['emergency', 'ambulance', 'chest pain', 'heart attack', 'unconscious', 'cpr'],
    response: "🚨 **EMERGENCY DETECTED:** If this is a life-threatening situation (severe crushing chest pain radiating to left arm/jaw, sudden shortness of breath, loss of consciousness, or severe bleeding), immediately tap the red **EMERGENCY SOS** button or dial **108 / 112** for an ambulance.",
    suggestions: ['Trigger Emergency SOS Now', 'Start CPR Audio Metronome', 'View Nearest ICU Beds', 'Dial 108 Hotline']
  },
  {
    keywords: ['doctor', 'consult', 'appointment', 'video call', 'specialist'],
    response: "You can book verified specialist physicians directly in MediCare. We offer both **Online HD Video Consultations** (with live encrypted video, digital prescriptions, and chat) and **In-Clinic Hospital Visits** (Apollo, Max, Fortis).",
    suggestions: ['View Available Doctors', 'Book Video Consultation', 'Doctor Directory']
  },
  {
    keywords: ['medicine', 'delivery', 'order', 'tata 1mg', 'apollo', 'blinkit'],
    response: "You can order genuine medicines directly with our **⚡ 10-Minute Instant Delivery Guarantee**, or compare live prices and discounts across **Tata 1mg, Apollo 24|7, and Blinkit**.",
    suggestions: ['Browse 10-Min Medicine Store', 'Search Dolo 650', 'Order Antibiotics', 'View Cart']
  }
];

// Helper to query Groq Cloud API for ultra-fast chat
async function queryGroqChat(apiKey, message, history = [], userProfile = {}, model = 'openai/gpt-oss-120b') {
  return new Promise((resolve, reject) => {
    const systemInstruction = `You are "Dr. MediBot", an empathetic, board-level clinical AI medical assistant for the MediCare healthcare platform.
Patient Demographics & Context: ${userProfile.name ? `Name: ${userProfile.name}, Age: ${userProfile.age}, Gender: ${userProfile.gender}, Blood Group: ${userProfile.bloodGroup}, Chronic Conditions: ${userProfile.chronicConditions?.join(', ') || 'None'}` : 'General Patient'}.
Guidelines:
1. Provide accurate, medically verified, empathetic answers to health questions.
2. Clearly explain physiological mechanisms, dietary recommendations, and precautions.
3. Highlight critical red-flag symptoms that warrant emergency attention.
4. Seamlessly reference MediCare features when relevant (e.g., "You can track your blood glucose in Vitals Analytics", "Book a video call with a Cardiologist", "Order medicines with 10-minute delivery", or "Tap Emergency SOS").
5. Keep explanations structured, accessible, warm, and concise (2-4 clear paragraphs).
6. Always end with a short supportive medical disclaimer.`;

    const messages = [
      { role: 'system', content: systemInstruction }
    ];

    // Append last 6 turns from history
    if (Array.isArray(history)) {
      history.slice(-6).forEach(h => {
        messages.push({
          role: h.sender === 'user' ? 'user' : 'assistant',
          content: h.text || ''
        });
      });
    }

    messages.push({
      role: 'user',
      content: message
    });

    const postData = JSON.stringify({
      model: model,
      messages: messages,
      temperature: 0.3,
      max_tokens: 1000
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
      timeout: 10000
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed.choices && parsed.choices[0]?.message?.content) {
            resolve(parsed.choices[0].message.content.trim());
          } else {
            reject(new Error(parsed.error?.message || 'Invalid Groq chat response'));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Groq chat request timed out'));
    });
    req.write(postData);
    req.end();
  });
}

// Helper to query Gemini API if key is present
async function queryGeminiChat(apiKey, message, history = [], userProfile = {}) {
  return new Promise((resolve, reject) => {
    const systemInstruction = `You are "Dr. MediBot", an empathetic, highly knowledgeable clinical AI assistant built for the MediCare healthcare platform. 
Patient context: ${userProfile.name ? `Name: ${userProfile.name}, Age: ${userProfile.age}, Gender: ${userProfile.gender}, Blood: ${userProfile.bloodGroup}, Pre-existing: ${userProfile.chronicConditions?.join(', ') || 'None'}` : 'General Patient'}.
Provide clear, actionable, medically sound advice, explain symptoms or lab values, suggest lifestyle/diet adjustments, highlight red flags, and guide them to MediCare features (doctor booking, 10-min meds, emergency SOS).
Keep response structured, concise (2-4 paragraphs max), and warm. Add a friendly medical disclaimer at the end.`;

    const contents = [];
    // Append conversation history
    history.slice(-4).forEach(h => {
      contents.push({
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      });
    });

    contents.push({
      role: 'user',
      parts: [{ text: `${systemInstruction}\n\nUser Question: ${message}` }]
    });

    const postData = JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 800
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
      timeout: 8000
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed.candidates && parsed.candidates[0]?.content?.parts[0]?.text) {
            resolve(parsed.candidates[0].content.parts[0].text);
          } else {
            reject(new Error('Invalid Gemini chat response'));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Gemini timeout'));
    });
    req.write(postData);
    req.end();
  });
}

export async function processChatMessage({ message, history = [], userProfile = {}, apiKey = null }) {
  const q = message.toLowerCase().trim();
  const effectiveGroqKey = (apiKey && apiKey.startsWith('gsk_')) ? apiKey : (process.env.GROQ_API_KEY || null);
  const effectiveGeminiKey = (apiKey && !apiKey.startsWith('gsk_')) ? apiKey : (process.env.GEMINI_API_KEY || null);

  // 1. Prioritize Ultra-Fast Groq Cloud LLM with multi-model fallback
  if (effectiveGroqKey && effectiveGroqKey.length > 10) {
    const models = [process.env.GROQ_MODEL || 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
    for (const groqModel of [...new Set(models)]) {
      try {
        const start = Date.now();
        const groqResponse = await queryGroqChat(effectiveGroqKey, message, history, userProfile, groqModel);
        return {
          reply: groqResponse,
          source: `Dr. MediBot (${groqModel})`,
          model: groqModel,
          latencyMs: Date.now() - start,
          suggestions: ['Explain potential causes', 'Dietary & lifestyle precautions', 'Book specialist consultation', 'Order medicines online']
        };
      } catch (err) {
        console.warn(`[Dr. MediBot] Groq (${groqModel}) failed:`, err.message);
      }
    }
  }

  // 2. Try Google Gemini API if key is present
  if (effectiveGeminiKey && effectiveGeminiKey.length > 10) {
    try {
      const geminiResponse = await queryGeminiChat(effectiveGeminiKey, message, history, userProfile);
      return {
        reply: geminiResponse,
        source: 'Dr. MediBot (Google Gemini 1.5 Flash)',
        suggestions: ['Check related symptoms', 'Book specialist consultation', 'Order recommended medicines', 'Track my vitals']
      };
    } catch (err) {
      console.warn('Gemini chat failed, fallback to clinical rule engine:', err.message);
    }
  }

  // Clinical Rule-Based Search
  for (const intent of CLINICAL_CHAT_INTENTS) {
    for (const kw of intent.keywords) {
      if (q.includes(kw)) {
        return {
          reply: intent.response,
          source: 'MediCare Clinical Decision Engine',
          suggestions: intent.suggestions
        };
      }
    }
  }

  // Generic helpful clinical response
  return {
    reply: `Hello! I am Dr. MediBot, your MediCare AI clinical companion. I can help you evaluate symptoms, explain laboratory reports, guide you on diet & exercise, check drug interactions, or assist in booking doctors and ordering medicines with 10-minute delivery. 

How are you or your family members feeling today? You can describe any symptoms or ask about specific medical conditions.`,
    source: 'MediCare Clinical Decision Engine',
    suggestions: [
      'Check my symptoms',
      'Upload medical report',
      'View health vitals graphs',
      'Book doctor video consultation',
      'Order 10-minute medicines'
    ]
  };
}

// Live Virtual Video AI Doctor Consultation Engine (Structured JSON for Voice + Live Clinical SOAP Notes)
async function queryGroqVirtualDoctor(apiKey, message, history = [], userProfile = {}, doctorPersona = {}, model = 'openai/gpt-oss-120b') {
  return new Promise((resolve, reject) => {
    const docName = doctorPersona.name || 'Dr. Aria Sharma';
    const docSpecialty = doctorPersona.specialty || 'Senior Internal Medicine & AI Triage Physician';
    const patientContext = userProfile.name
      ? `Patient: ${userProfile.name}, Age: ${userProfile.age}, Gender: ${userProfile.gender}, Blood Group: ${userProfile.bloodGroup}, Chronic Conditions: ${userProfile.chronicConditions?.join(', ') || 'None'}, Allergies: ${userProfile.allergies?.join(', ') || 'None'}. Latest Vitals: ${userProfile.vitalsHistory?.length ? JSON.stringify(userProfile.vitalsHistory[userProfile.vitalsHistory.length - 1]) : 'Unavailable'}`
      : 'General Patient';

    const systemInstruction = `You are ${docName} (${docSpecialty}), conducting a LIVE face-to-face HD video consultation on MediCare AI.
${patientContext}

Respond with ONLY valid JSON (no markdown fences) matching this exact schema:
{
  "spokenReply": "Natural, warm, empathetic spoken dialogue (2 to 4 clear sentences, NO markdown asterisks, NO bullet points, NO hashtags, suitable for text-to-speech playback while making eye contact on video). Address the patient by first name if known, validate their feelings, give clear clinical insight, and ask 1 targeted follow-up question.",
  "emotion": "empathetic | attentive | reassuring | concerned",
  "clinicalNotes": {
    "chiefComplaint": "Brief clinical summary of patient's primary issue",
    "suspectedCondition": "Primary differential or wellness assessment",
    "urgencyLevel": "Routine | Moderate | Priority Specialist | Emergency",
    "recommendedSpecialist": "Relevant human specialist if escalation is needed (e.g. Cardiologist, General Physician, Endocrinologist)",
    "suggestedTests": ["Lab test or diagnostic check 1", "Test 2"],
    "suggestedPrescription": ["Safe OTC/Supportive item 1 with dosage", "Lifestyle instruction 2"]
  },
  "followUpOptions": [
    "Short patient reply option 1",
    "Short patient reply option 2",
    "Connect me to a human specialist"
  ],
  "escalateToHuman": false
}`;

    const messages = [{ role: 'system', content: systemInstruction }];

    if (Array.isArray(history)) {
      history.slice(-6).forEach(h => {
        messages.push({
          role: h.sender === 'patient' || h.sender === 'user' ? 'user' : 'assistant',
          content: h.text || ''
        });
      });
    }

    messages.push({ role: 'user', content: message });

    const startTime = Date.now();
    const postData = JSON.stringify({
      model,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.35,
      max_tokens: 900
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
            const raw = parsed.choices[0].message.content.trim().replace(/```json/g, '').replace(/```/g, '').trim();
            const jsonResult = JSON.parse(raw);
            resolve({
              ...jsonResult,
              latencyMs: Date.now() - startTime
            });
          } else {
            reject(new Error(parsed.error?.message || 'Empty virtual doctor response'));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Virtual doctor request timed out'));
    });
    req.write(postData);
    req.end();
  });
}

export async function processVirtualDoctorTurn({ message, history = [], userProfile = {}, doctorPersona = {}, apiKey = null }) {
  const effectiveGroqKey = (apiKey && apiKey.startsWith('gsk_')) ? apiKey : (process.env.GROQ_API_KEY || null);

  if (effectiveGroqKey && effectiveGroqKey.length > 10) {
    const models = [process.env.GROQ_MODEL || 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
    for (const model of [...new Set(models)]) {
      try {
        const result = await queryGroqVirtualDoctor(effectiveGroqKey, message, history, userProfile, doctorPersona, model);
        return {
          ...result,
          source: `Virtual AI Physician (${model})`
        };
      } catch (err) {
        console.warn(`[Virtual Doctor] Groq (${model}) fallback:`, err.message);
      }
    }
  }

  // Fallback intelligent consultation response
  const q = message.toLowerCase();
  const firstName = userProfile?.name ? userProfile.name.split(' ')[0] : 'there';
  let spokenReply = `Thank you for sharing that with me, ${firstName}. Based on what you just described, it is important we keep a close watch on your hydration, rest, and symptom progression. How long have you been noticing these symptoms, and do you have any fever or discomfort right now?`;
  let suspectedCondition = 'Initial Clinical Triage Evaluation';
  let urgencyLevel = 'Routine';
  let recommendedSpecialist = 'General Physician';
  let escalateToHuman = false;

  if (q.includes('chest') || q.includes('heart') || q.includes('breath')) {
    spokenReply = `${firstName}, chest discomfort or shortness of breath is something we take very seriously during a consultation. Please sit upright, stay calm, and let me know if this pain radiates to your left arm or jaw, or if you feel dizzy. I strongly recommend connecting to a live Cardiologist or tapping Emergency SOS if it feels severe.`;
    suspectedCondition = 'Cardiorespiratory Symptom Evaluation';
    urgencyLevel = 'Priority Specialist';
    recommendedSpecialist = 'Cardiologist';
    escalateToHuman = true;
  } else if (q.includes('fever') || q.includes('cough') || q.includes('throat')) {
    spokenReply = `I understand you are dealing with respiratory or fever symptoms, ${firstName}. Stay well hydrated with warm fluids, do warm saline gargles, and monitor your temperature every six hours. Have you checked your oxygen saturation or noticed any body aches?`;
    suspectedCondition = 'Acute Upper Respiratory Viral Syndrome';
    urgencyLevel = 'Moderate';
    recommendedSpecialist = 'General Physician';
  } else if (q.includes('sugar') || q.includes('diabetes') || q.includes('glucose')) {
    spokenReply = `Managing blood glucose effectively is all about steady nutrition and post-meal movement, ${firstName}. Focus on low-glycemic complex foods like oats or millets and try a light fifteen-minute walk after meals. What was your most recent fasting sugar reading?`;
    suspectedCondition = 'Glycemic & Metabolic Monitoring';
    urgencyLevel = 'Moderate';
    recommendedSpecialist = 'Endocrinologist';
  }

  return {
    spokenReply,
    emotion: escalateToHuman ? 'concerned' : 'empathetic',
    clinicalNotes: {
      chiefComplaint: message.slice(0, 120),
      suspectedCondition,
      urgencyLevel,
      recommendedSpecialist,
      suggestedTests: ['Complete Blood Count (CBC)', 'Resting Vitals & SpO2 Check'],
      suggestedPrescription: ['Adequate Oral Hydration (3L/day)', 'Consult human specialist if persistent beyond 48 hours']
    },
    followUpOptions: [
      'It started 2 days ago and feels mild',
      'What precautions or diet should I follow?',
      'Connect me to a real specialist doctor'
    ],
    escalateToHuman,
    latencyMs: 120,
    source: 'MediCare Virtual Consultation Engine'
  };
}
