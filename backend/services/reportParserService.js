import pdfParse from 'pdf-parse';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

// Comprehensive Medical Lab Biomarker Reference Standard
const LAB_BIOMARKERS = [
  { name: 'Fasting Blood Glucose', aliases: ['fasting blood sugar', 'fasting blood glucose', 'fbs', 'fasting glucose', 'glucose fasting'], unit: 'mg/dL', min: 70, max: 99, criticalHigh: 200, criticalLow: 50 },
  { name: 'Post-Prandial Glucose', aliases: ['ppbs', 'post prandial blood sugar', 'post-prandial glucose', 'glucose pp', 'pp glucose'], unit: 'mg/dL', min: 90, max: 140, criticalHigh: 250, criticalLow: 60 },
  { name: 'Random Blood Sugar', aliases: ['random blood sugar', 'rbs', 'random glucose'], unit: 'mg/dL', min: 70, max: 140, criticalHigh: 240, criticalLow: 55 },
  { name: 'HbA1c', aliases: ['glycated hemoglobin', 'hba1c', 'a1c', 'glycosylated hemoglobin'], unit: '%', min: 4.0, max: 5.6, criticalHigh: 9.0, criticalLow: 3.5 },
  { name: 'Total Cholesterol', aliases: ['total cholesterol', 'cholesterol total', 'serum cholesterol'], unit: 'mg/dL', min: 125, max: 200, criticalHigh: 300, criticalLow: 100 },
  { name: 'Triglycerides', aliases: ['triglycerides', 'tg', 'serum triglycerides'], unit: 'mg/dL', min: 50, max: 150, criticalHigh: 400, criticalLow: 30 },
  { name: 'HDL Cholesterol', aliases: ['hdl cholesterol', 'hdl', 'high density lipoprotein', 'good cholesterol'], unit: 'mg/dL', min: 40, max: 60, criticalHigh: 100, criticalLow: 30 },
  { name: 'LDL Cholesterol', aliases: ['ldl cholesterol', 'ldl', 'low density lipoprotein', 'bad cholesterol'], unit: 'mg/dL', min: 0, max: 100, criticalHigh: 190, criticalLow: 0 },
  { name: 'Hemoglobin', aliases: ['hemoglobin', 'haemoglobin', 'hb', 'hgb'], unit: 'g/dL', min: 12.0, max: 17.0, criticalHigh: 20.0, criticalLow: 7.0 },
  { name: 'WBC (Total Leucocyte Count)', aliases: ['total leucocyte count', 'total leukocyte count', 'wbc count', 'wbc', 'white blood cells', 'tlc'], unit: '/mcL', min: 4500, max: 11000, criticalHigh: 25000, criticalLow: 2000 },
  { name: 'Platelets', aliases: ['platelet count', 'platelets', 'plt'], unit: '/mcL', min: 150000, max: 450000, criticalHigh: 700000, criticalLow: 50000 },
  { name: 'Serum Creatinine', aliases: ['serum creatinine', 'creatinine'], unit: 'mg/dL', min: 0.6, max: 1.2, criticalHigh: 3.5, criticalLow: 0.3 },
  { name: 'Uric Acid', aliases: ['serum uric acid', 'uric acid'], unit: 'mg/dL', min: 3.5, max: 7.2, criticalHigh: 10.0, criticalLow: 2.0 },
  { name: 'SGPT / ALT', aliases: ['sgpt', 'alt', 'alanine aminotransferase'], unit: 'U/L', min: 7, max: 56, criticalHigh: 250, criticalLow: 0 },
  { name: 'SGOT / AST', aliases: ['sgot', 'ast', 'aspartate aminotransferase'], unit: 'U/L', min: 10, max: 40, criticalHigh: 250, criticalLow: 0 },
  { name: 'TSH (Thyroid)', aliases: ['thyroid stimulating hormone', 'tsh'], unit: 'mIU/L', min: 0.4, max: 4.5, criticalHigh: 15.0, criticalLow: 0.1 },
  { name: 'Vitamin D (25-OH)', aliases: ['vitamin d', '25-oh vitamin d', 'vit d'], unit: 'ng/mL', min: 30, max: 100, criticalHigh: 150, criticalLow: 10 },
  { name: 'Vitamin B12', aliases: ['vitamin b12', 'vit b12', 'cobalamin'], unit: 'pg/mL', min: 200, max: 900, criticalHigh: 2000, criticalLow: 120 },
  { name: 'Systolic Blood Pressure', aliases: ['systolic bp', 'systolic blood pressure', 'systolic', 'bp systolic'], unit: 'mmHg', min: 90, max: 120, criticalHigh: 180, criticalLow: 80 },
  { name: 'Diastolic Blood Pressure', aliases: ['diastolic bp', 'diastolic blood pressure', 'diastolic', 'bp diastolic'], unit: 'mmHg', min: 60, max: 80, criticalHigh: 110, criticalLow: 50 }
];

function sanitizeText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function fallbackPdftotext(buffer) {
  const tmpPath = path.join(os.tmpdir(), `medicare_pdf_${Date.now()}_${Math.random().toString(36).slice(2)}.pdf`);
  try {
    fs.writeFileSync(tmpPath, buffer);
    const { stdout } = await execFileAsync('pdftotext', ['-layout', tmpPath, '-'], { timeout: 5000 });
    return stdout || '';
  } catch {
    return '';
  } finally {
    try { fs.unlinkSync(tmpPath); } catch {}
  }
}

export async function extractTextFromBuffer(buffer, mimetype = '', originalname = '') {
  const lowerName = (originalname || '').toLowerCase();
  const isPdf = mimetype === 'application/pdf' || lowerName.endsWith('.pdf');
  const isImage = mimetype.startsWith('image/') || /\.(png|jpg|jpeg|webp|bmp|gif)$/i.test(lowerName);

  // Never dump binary image bytes into UTF-8 text (that breaks LLM token limits)
  if (isImage) {
    return {
      text: `Uploaded Medical Report Image (${originalname || 'report-image'}). Evaluate clinical context alongside any accompanying patient symptoms or manually verified lab figures.`,
      isImage: true,
      mimeType: mimetype || 'image/png',
      base64: buffer.toString('base64')
    };
  }

  if (isPdf) {
    let extracted = '';
    try {
      const data = await pdfParse(buffer);
      extracted = sanitizeText(data.text || '');
    } catch (err) {
      console.warn('[ReportParser] pdf-parse warning:', err.message);
    }

    if (!extracted || extracted.length < 20) {
      const cliText = await fallbackPdftotext(buffer);
      if (cliText && cliText.trim().length > extracted.length) {
        extracted = sanitizeText(cliText);
      }
    }

    if (!extracted || extracted.length < 15) {
      return {
        text: `Uploaded Scanned PDF Report (${originalname || 'document.pdf'}). Embedded selectable text could not be read automatically; please review accompanying symptoms or paste key values.`,
        isImage: false,
        isScannedPdf: true
      };
    }

    return {
      text: extracted.slice(0, 6000),
      isImage: false
    };
  }

  // Plain text / CSV / JSON report
  const cleanText = sanitizeText(buffer.toString('utf-8'));
  return {
    text: cleanText.slice(0, 6000),
    isImage: false
  };
}

export function parseBiomarkers(text) {
  if (!text || typeof text !== 'string') return [];
  const extracted = [];

  for (const marker of LAB_BIOMARKERS) {
    let matchedValue = null;

    for (const alias of marker.aliases) {
      // Require word-like boundary around alias and explicit separator before numeric value (prevents 'ast' matching 'fasting' or 'hb' matching 'HbA1c')
      const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(
        `(?:^|[^a-zA-Z0-9])(?:${escapedAlias})(?:\\s*\\([^)]*\\))?[\\s.:=-]{1,15}([0-9]{1,3}(?:,[0-9]{3})*(?:\\.[0-9]+)?|[0-9]+(?:\\.[0-9]+)?)`,
        'i'
      );
      const match = text.match(regex);
      if (match && match[1]) {
        const cleanedNum = match[1].replace(/,/g, '');
        matchedValue = parseFloat(cleanedNum);
        break;
      }
    }

    if (matchedValue !== null && !isNaN(matchedValue)) {
      let status = 'Normal';
      let badgeClass = 'text-emerald-700 bg-emerald-100 border-emerald-200';
      let interpretation = 'Within normal healthy physiological limit.';

      if (matchedValue > marker.criticalHigh) {
        status = 'Critical High';
        badgeClass = 'text-red-800 bg-red-100 border-red-300 font-bold';
        interpretation = `Significantly above normal range (${marker.min} - ${marker.max} ${marker.unit}). Immediate medical attention recommended.`;
      } else if (matchedValue > marker.max) {
        status = 'High';
        badgeClass = 'text-amber-800 bg-amber-100 border-amber-300 font-semibold';
        interpretation = `Elevated above reference range (${marker.min} - ${marker.max} ${marker.unit}). Needs clinical monitoring.`;
      } else if (matchedValue < marker.criticalLow) {
        status = 'Critical Low';
        badgeClass = 'text-red-800 bg-red-100 border-red-300 font-bold';
        interpretation = `Critically deficient below safe limit (${marker.min} - ${marker.max} ${marker.unit}).`;
      } else if (matchedValue < marker.min) {
        status = 'Low';
        badgeClass = 'text-amber-800 bg-amber-100 border-amber-300 font-semibold';
        interpretation = `Below standard baseline reference (${marker.min} - ${marker.max} ${marker.unit}).`;
      }

      extracted.push({
        biomarker: marker.name,
        value: matchedValue,
        unit: marker.unit,
        refRange: `${marker.min} - ${marker.max}`,
        status,
        badgeClass,
        interpretation
      });
    }
  }

  return extracted;
}
