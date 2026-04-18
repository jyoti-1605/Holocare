import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

const detectReportType = (filename) => {
  const name = filename.toLowerCase();
  if (name.includes('ecg') || name.includes('ekg')) return 'ECG Report';
  if (name.includes('echo') || name.includes('cardiac')) return 'Cardiac Report';
  if (name.includes('blood') || name.includes('cbc') || name.includes('lab')) return 'Blood Test Report';
  if (name.includes('xray') || name.includes('x-ray') || name.includes('chest')) return 'Chest X-Ray Report';
  if (name.includes('mri')) return 'MRI Scan';
  if (name.includes('ct')) return 'CT Scan';
  if (name.includes('urine') || name.includes('urology')) return 'Urology Report';
  if (name.includes('thyroid') || name.includes('tsh')) return 'Thyroid Function Test';
  if (name.includes('liver') || name.includes('lft')) return 'Liver Function Test';
  if (name.includes('diabetes') || name.includes('hba1c') || name.includes('glucose')) return 'Diabetes Panel';
  if (name.includes('kidney') || name.includes('renal') || name.includes('kft')) return 'Kidney Function Test';
  return 'General Health Report';
};

// Converts local file information to a GoogleGenerativeAI.Part object
function fileToGenerativePart(path, mimeType) {
  return {
    inlineData: {
      data: Buffer.from(fs.readFileSync(path)).toString("base64"),
      mimeType
    },
  };
}

export const analyzeReport = async (file) => {
  try {
    const reportType = detectReportType(file.originalname);
    const now = new Date().toISOString();

    // Check if Gemini API key exists
    if (!process.env.GEMINI_API_KEY) {
      console.warn('⚠️ No GEMINI_API_KEY found, falling back to basic extraction');
      return generateFallbackResult(reportType, file.originalname, now);
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
You are an expert medical AI assistant. Analyze the provided medical report and extract key information in the exact JSON format specified below.

1. Identify any abnormal conditions related to specific organs. Allowed organs are: brain, heart, left_lung, right_lung, liver, left_kidney, right_kidney, stomach, pancreas, intestines, spine, thyroid, bladder. Severity must be 'normal', 'moderate', or 'critical'.
2. Extract all relevant lab values. Status must be 'normal', 'low', 'high', or 'critical'.
3. Generate critical alerts or warnings based on the findings. Severity must be 'info', 'warning', or 'critical'.
4. Write a concise clinical summary of the report.
5. Create a timeline event summarizing the upload.

DO NOT return any markdown formatting, only the raw JSON string. Ensure the JSON is perfectly valid.

Required JSON Structure:
{
  "conditions": [
    { "organ": "heart", "severity": "moderate", "condition": "Example finding", "ai_note": "Extracted from report" }
  ],
  "lab_values": [
    { "name": "Hemoglobin", "value": 11.2, "unit": "g/dL", "normal": "12-16", "status": "low", "trend": "stable" }
  ],
  "alerts": [
    { "severity": "warning", "message": "Example alert message" }
  ],
  "ai_summary": "Concise summary...",
  "timeline_event": {
    "event_type": "lab",
    "event_date": "${now}",
    "title": "AI Report Processed",
    "description": "Report analyzed by AI.",
    "performed_by": "HoloCare AI",
    "icon": "flask",
    "source_type": "ai_generated",
    "ai_updated": true
  },
  "organs_affected": ["heart"]
}
`;

    const filePart = fileToGenerativePart(file.path, file.mimetype);
    const result = await model.generateContent([prompt, filePart]);
    const responseText = result.response.text();

    console.log("Raw Gemini Response:", responseText);

    // Clean up potential markdown formatting from Gemini response
    let jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Attempt to parse JSON
    try {
      const parsedData = JSON.parse(jsonString);
      
      // Ensure all required fields exist to prevent frontend errors
      return {
        success: true,
        reportType,
        fileName: file.originalname,
        processedAt: now,
        source_type: 'ai_generated',
        conditions: parsedData.conditions || [],
        lab_values: parsedData.lab_values || [],
        alerts: parsedData.alerts || [],
        timeline_event: parsedData.timeline_event || {
           event_type: 'lab',
           event_date: now,
           title: "AI Report Processed",
           description: "Report analyzed by AI.",
           performed_by: "HoloCare AI",
           icon: "flask"
        },
        ai_summary: parsedData.ai_summary || "Report analyzed successfully.",
        organs_affected: parsedData.organs_affected || [],
        ai_badge: true
      };
    } catch (parseError) {
      console.error("Failed to parse Gemini JSON:", parseError, "Raw string:", jsonString);
      // Fallback if parsing fails
       return generateFallbackResult(reportType, file.originalname, now);
    }

  } catch (error) {
    console.error('Gemini AI error:', error);
    // Fallback if API fails
    return generateFallbackResult(detectReportType(file.originalname), file.originalname, new Date().toISOString());
  }
};

// Fallback logic for when Gemini API is unavailable or fails
function generateFallbackResult(reportType, fileName, now) {
  console.log(`Using fallback analysis for ${fileName}`);
  return {
      success: true,
      reportType,
      fileName,
      processedAt: now,
      source_type: 'ai_generated',
      conditions: [],
      lab_values: [],
      alerts: [],
      timeline_event: {
        event_type: 'lab',
        event_date: now,
        title: `Report Uploaded: ${reportType}`,
        description: `File "${fileName}" uploaded. AI analysis unavailable.`,
        performed_by: 'System',
        icon: 'flask',
        source_type: 'uploaded',
        ai_updated: false,
      },
      ai_summary: "File uploaded successfully. Detailed AI analysis is currently unavailable.",
      organs_affected: [],
      ai_badge: false
  };
}
