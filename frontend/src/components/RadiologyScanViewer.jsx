import React, { useState } from 'react';
import { 
  Scan, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Sliders, 
  Eye, 
  EyeOff, 
  Download, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  FileText,
  Maximize2
} from 'lucide-react';
import { jsPDF } from 'jspdf';

const DEMO_SCANS = [
  {
    id: 'chest-xray',
    title: 'Chest PA Radiograph (X-Ray)',
    category: 'Pulmonology & Thoracic Imaging',
    modality: 'Digital Radiography (X-Ray)',
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&auto=format&fit=crop&q=80',
    patient: 'Rajesh Verma (46Y, M)',
    finding: 'Right Lower Lobe Bacterial Infiltration (Pneumonia Suspected)',
    aiConfidence: 94.2,
    severity: 'Moderate to High',
    severityClass: 'bg-amber-100 text-amber-800 border-amber-300',
    box: { x: 55, y: 52, w: 28, h: 26 },
    radiologyReport: `EXAMINATION: Chest PA View Radiograph
CLINICAL INDICATION: Fever, productive cough, right-sided pleuritic chest discomfort for 4 days.
FINDINGS:
1. Focal patchy consolidation with air bronchograms in the right lower lung zone.
2. Cardiothoracic ratio is within normal limits (< 0.50).
3. Bilateral costophrenic and cardiophrenic angles are well visualized and clear.
4. Trachea is midline; thoracic bony cage appears intact.
IMPRESSION: Findings are characteristic of acute right lower lobe community-acquired pneumonia. Clinical correlation and antibiotic therapy indicated.`
  },
  {
    id: 'brain-mri',
    title: 'Brain Axial T2-FLAIR MRI Scan',
    category: 'Neuroradiology',
    modality: 'Magnetic Resonance Imaging (MRI 3.0T)',
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800&auto=format&fit=crop&q=80',
    patient: 'Ramesh Sharma (58Y, M)',
    finding: 'Subacute Ischemic Signal Alteration (Left MCA Territory)',
    aiConfidence: 91.5,
    severity: 'High - Neurological Review',
    severityClass: 'bg-red-100 text-red-800 border-red-300',
    box: { x: 38, y: 35, w: 24, h: 22 },
    radiologyReport: `EXAMINATION: Brain MRI Axial T2/FLAIR Sequence
CLINICAL INDICATION: Transient right arm weakness and mild dysarthria.
FINDINGS:
1. Well-circumscribed hyperintensity noted on T2-FLAIR in the left middle cerebral artery (MCA) distribution.
2. No evidence of mass effect or midline shift.
3. Ventricular system is symmetric with age-appropriate cerebral volume.
4. Major intracranial flow-voids appear preserved on routine sequences.
IMPRESSION: Acute to subacute ischemic infarct in left MCA territory without hemorrhagic transformation. Urgent stroke secondary prevention recommended.`
  },
  {
    id: 'skin-dermoscopy',
    title: 'High-Resolution Dermoscopy Skin Lesion',
    category: 'Dermatology & Skin Oncology',
    modality: 'Polarized Epiluminescence Microscopy',
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
    patient: 'Sunita Sharma (54Y, F)',
    finding: 'Atypical Pigmented Network (Dysplastic Nevus vs Early Melanoma)',
    aiConfidence: 88.7,
    severity: 'Biopsy Recommended',
    severityClass: 'bg-amber-100 text-amber-800 border-amber-300',
    box: { x: 42, y: 40, w: 26, h: 26 },
    radiologyReport: `EXAMINATION: Polarized Dermoscopy Evaluation
CLINICAL INDICATION: Changing pigmented macular lesion on upper torso.
ABCD DERMOSCOPY CRITERIA:
- Asymmetry: Moderate asymmetry along perpendicular axes (Score: 1.2)
- Border: Irregular abrupt cutoff in 2 quadrants (Score: 1.4)
- Color: Variegated shades of light brown, dark brown, and slate grey
- Diameter: 6.8 mm (> 6.0 mm threshold)
IMPRESSION: Atypical melanocytic proliferation. Histopathological excisional biopsy advised to definitively rule out in-situ malignant melanoma.`
  }
];

export default function RadiologyScanViewer() {
  const [selectedScan, setSelectedScan] = useState(DEMO_SCANS[0]);
  const [zoom, setZoom] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [invert, setInvert] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);

  const resetControls = () => {
    setZoom(100);
    setBrightness(100);
    setContrast(100);
    setInvert(false);
  };

  const downloadRadiologyReportPDF = () => {
    const doc = new jsPDF();

    // Letterhead
    doc.setFillColor(15, 118, 110);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('MediCare AI - Radiology Diagnostic Report', 14, 16);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Modality: ${selectedScan.modality} • AI Confidence: ${selectedScan.aiConfidence}%`, 14, 25);

    // Patient info
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Patient: ${selectedScan.patient}`, 14, 45);
    doc.setFont('helvetica', 'normal');
    doc.text(`Study: ${selectedScan.title} | Date: ${new Date().toLocaleDateString()}`, 14, 52);

    doc.line(14, 57, 196, 57);

    // AI Detection
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(180, 83, 9);
    doc.text(`AI Detection: ${selectedScan.finding}`, 14, 68);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    const splitReport = doc.splitTextToSize(selectedScan.radiologyReport, 175);
    doc.text(splitReport, 14, 80);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('DISCLAIMER: AI Radiology Analysis is designed for educational triage and preliminary decision-support.', 14, 280);
    doc.text('Always obtain final verification from a certified Radiologist or specialist physician.', 14, 285);

    doc.save(`Radiology_AI_${selectedScan.id}.pdf`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fadeIn">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-emerald-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <Scan className="w-3.5 h-3.5" />
            <span>AI Radiology & PACS Imaging Workstation</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Interactive AI Scan Analyzer & PACS Viewer
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-teal-100 leading-relaxed">
            Examine high-resolution X-Rays, MRI scans, and Dermoscopy lesions with professional PACS controls (Zoom, Contrast, Invert DICOM mode) and computer-vision anomaly overlays.
          </p>
        </div>
      </div>

      {/* Scan Selector Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {DEMO_SCANS.map((scan) => (
          <button
            key={scan.id}
            onClick={() => {
              setSelectedScan(scan);
              resetControls();
            }}
            className={`text-xs px-4 py-2.5 rounded-2xl font-bold whitespace-nowrap transition-all border flex items-center space-x-2 ${
              selectedScan.id === scan.id
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span>{scan.title}</span>
          </button>
        ))}
      </div>

      {/* Main Workstation View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Interactive PACS Viewport Canvas */}
        <div className="lg:col-span-7 bg-slate-950 rounded-3xl p-4 border border-slate-800 shadow-xl flex flex-col justify-between overflow-hidden">
          
          {/* Top Viewport Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs text-slate-300">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-mono font-bold text-white">{selectedScan.modality}</span>
            </div>
            <div className="flex items-center space-x-2 font-mono text-[11px] text-slate-400">
              <span>Zoom: {zoom}%</span>
              <span>•</span>
              <span>Inv: {invert ? 'ON' : 'OFF'}</span>
            </div>
          </div>

          {/* Imaging Display Area */}
          <div className="relative w-full h-80 sm:h-96 my-3 bg-black rounded-2xl overflow-hidden flex items-center justify-center select-none">
            
            <img
              src={selectedScan.imageUrl}
              alt={selectedScan.title}
              className="max-w-full max-h-full object-contain transition-all duration-150"
              style={{
                transform: `scale(${zoom / 100})`,
                filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? 'invert(100%)' : ''}`
              }}
            />

            {/* AI Anomaly Bounding Box & Heatmap Overlay */}
            {showOverlay && (
              <div
                className="absolute border-2 border-red-500 rounded-lg pointer-events-none emergency-glow flex flex-col justify-between p-1"
                style={{
                  left: `${selectedScan.box.x}%`,
                  top: `${selectedScan.box.y}%`,
                  width: `${selectedScan.box.w}%`,
                  height: `${selectedScan.box.h}%`
                }}
              >
                <div className="bg-red-600 text-white font-mono font-bold text-[9px] px-1.5 py-0.5 rounded shadow-md w-max">
                  AI Anomaly ({selectedScan.aiConfidence}%)
                </div>
                <div className="bg-red-950/80 text-red-200 text-[8px] font-mono px-1 rounded truncate">
                  Region of Interest
                </div>
              </div>
            )}

            {/* Invert Indicator Badge */}
            {invert && (
              <div className="absolute top-2 left-2 bg-slate-900/80 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-500/40">
                DICOM Negative Invert
              </div>
            )}
          </div>

          {/* PACS Workstation Adjustment Toolbar */}
          <div className="bg-slate-900 rounded-2xl p-3 border border-slate-800 space-y-3">
            
            {/* Sliders: Brightness & Contrast */}
            <div className="grid grid-cols-2 gap-4 text-xs text-slate-300">
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span>Brightness</span>
                  <span className="font-mono text-emerald-400">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span>Contrast</span>
                  <span className="font-mono text-emerald-400">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="200"
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => setZoom(prev => Math.max(50, prev - 20))}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoom(prev => Math.min(250, prev + 20))}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setInvert(!invert)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    invert ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                  title="Toggle Invert DICOM mode"
                >
                  Invert DICOM
                </button>
                <button
                  onClick={() => setShowOverlay(!showOverlay)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1 ${
                    showOverlay ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {showOverlay ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{showOverlay ? 'AI Heatmap' : 'Overlay Off'}</span>
                </button>
              </div>

              <button
                onClick={resetControls}
                className="text-[11px] text-slate-400 hover:text-white"
              >
                Reset View
              </button>
            </div>

          </div>

        </div>

        {/* Right: AI Radiology Assessment Report Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          
          <div className="flex items-start justify-between pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                {selectedScan.category}
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                {selectedScan.title}
              </h3>
              <p className="text-xs text-slate-500">Patient: {selectedScan.patient}</p>
            </div>

            <button
              onClick={downloadRadiologyReportPDF}
              className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl transition-colors shadow-2xs"
              title="Download Radiology Report (PDF)"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* AI Finding Banner */}
          <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-900 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Primary AI Finding</span>
              </span>
              <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold border ${selectedScan.severityClass}`}>
                {selectedScan.severity}
              </span>
            </div>
            <p className="text-xs font-extrabold text-amber-950">
              {selectedScan.finding}
            </p>
            <div className="text-[11px] text-amber-800 pt-1 flex items-center justify-between">
              <span>Computer-Vision Confidence:</span>
              <strong className="text-amber-950">{selectedScan.aiConfidence}%</strong>
            </div>
          </div>

          {/* Detailed Clinical Findings */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 flex items-center space-x-1.5 mb-2">
              <FileText className="w-3.5 h-3.5 text-emerald-600" />
              <span>Standard Radiologist Synthesis</span>
            </h4>
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-line leading-relaxed max-h-56 overflow-y-auto">
              {selectedScan.radiologyReport}
            </div>
          </div>

          {/* Actions */}
          <button
            onClick={downloadRadiologyReportPDF}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center space-x-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Official Radiology AI Report (PDF)</span>
          </button>

        </div>

      </div>

    </div>
  );
}
