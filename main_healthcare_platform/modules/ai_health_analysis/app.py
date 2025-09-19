"""
Enhanced AI Health Analysis Module
Comprehensive medical report analysis with specialized categorization
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import uvicorn
import os
from datetime import datetime
import re
import json

# Initialize FastAPI app
health_app = FastAPI(
    title="AI-Powered Medical Analysis",
    description="Comprehensive medical report analysis and interpretation with specialized categorization",
    version="2.0.0"
)

# Data models
class ReportCategory(BaseModel):
    category: str
    subcategory: str
    confidence: float
    report_type: str

class LabResult(BaseModel):
    test_name: str
    value: float
    unit: str
    normal_range: str
    status: str  # normal, high, low, critical
    interpretation: str

class ImagingResult(BaseModel):
    study_type: str
    findings: List[str]
    impression: str
    recommendations: List[str]
    urgency: str  # low, medium, high, critical

class AnalysisResult(BaseModel):
    report_category: ReportCategory
    lab_results: List[LabResult]
    imaging_results: Optional[ImagingResult] = None
    vital_signs: Dict[str, Any]
    diagnosis: List[str]
    recommendations: List[str]
    risk_assessment: Dict[str, Any]
    summary: str
    doctor_notes: str
    patient_summary: str

# Medical report categorization patterns
REPORT_PATTERNS = {
    "laboratory": {
        "blood_tests": {
            "patterns": [
                r"cbc|complete blood count|hemoglobin|hematocrit|wbc|rbc|platelet",
                r"blood sugar|glucose|hba1c|diabetes",
                r"lipid|cholesterol|triglyceride|hdl|ldl",
                r"liver function|lft|alt|ast|bilirubin|albumin",
                r"kidney function|creatinine|bun|urea|gfr"
            ],
            "keywords": ["blood", "serum", "plasma", "cbc", "chemistry"]
        },
        "urine_tests": {
            "patterns": [
                r"urinalysis|urine|proteinuria|hematuria|glucosuria",
                r"microscopic|culture|sensitivity"
            ],
            "keywords": ["urine", "urinalysis", "microscopic"]
        },
        "stool_tests": {
            "patterns": [
                r"stool|fecal|occult blood|parasite|culture"
            ],
            "keywords": ["stool", "fecal", "bowel"]
        },
        "biopsy": {
            "patterns": [
                r"biopsy|histopathology|tissue|microscopic examination",
                r"malignancy|carcinoma|tumor|neoplasm"
            ],
            "keywords": ["biopsy", "histopathology", "tissue"]
        },
        "pathology": {
            "patterns": [
                r"pathology|pathological|diagnosis|specimen"
            ],
            "keywords": ["pathology", "pathological", "specimen"]
        }
    },
    "imaging": {
        "xray": {
            "patterns": [
                r"x-ray|xray|chest x-ray|bone|fracture|pneumonia"
            ],
            "keywords": ["x-ray", "xray", "chest", "bone"]
        },
        "ct_scan": {
            "patterns": [
                r"ct scan|computed tomography|cta|ctp"
            ],
            "keywords": ["ct", "computed tomography", "tomography"]
        },
        "mri": {
            "patterns": [
                r"mri|magnetic resonance|mra|mrv"
            ],
            "keywords": ["mri", "magnetic resonance"]
        },
        "ultrasound": {
            "patterns": [
                r"ultrasound|sonography|echo|doppler"
            ],
            "keywords": ["ultrasound", "sonography", "echo"]
        },
        "mammogram": {
            "patterns": [
                r"mammogram|mammography|breast|bilateral"
            ],
            "keywords": ["mammogram", "mammography", "breast"]
        },
        "pet_scan": {
            "patterns": [
                r"pet scan|pet-ct|positron emission"
            ],
            "keywords": ["pet", "positron emission"]
        }
    },
    "cardiac": {
        "ecg": {
            "patterns": [
                r"ecg|ekg|electrocardiogram|rhythm|st segment"
            ],
            "keywords": ["ecg", "ekg", "electrocardiogram", "rhythm"]
        },
        "echocardiogram": {
            "patterns": [
                r"echocardiogram|echo|cardiac ultrasound|ejection fraction"
            ],
            "keywords": ["echo", "echocardiogram", "cardiac"]
        },
        "stress_test": {
            "patterns": [
                r"stress test|tmt|treadmill|exercise tolerance"
            ],
            "keywords": ["stress test", "tmt", "treadmill"]
        },
        "holter": {
            "patterns": [
                r"holter|24 hour|ambulatory|monitoring"
            ],
            "keywords": ["holter", "ambulatory", "monitoring"]
        }
    },
    "pulmonary": {
        "spirometry": {
            "patterns": [
                r"spirometry|pft|pulmonary function|fev1|fvc"
            ],
            "keywords": ["spirometry", "pft", "pulmonary function"]
        },
        "sleep_study": {
            "patterns": [
                r"sleep study|polysomnography|apnea|hypopnea"
            ],
            "keywords": ["sleep study", "polysomnography", "apnea"]
        }
    },
    "neurology": {
        "eeg": {
            "patterns": [
                r"eeg|electroencephalogram|brain waves|seizure"
            ],
            "keywords": ["eeg", "electroencephalogram", "brain waves"]
        },
        "nerve_conduction": {
            "patterns": [
                r"nerve conduction|ncs|emg|electromyography"
            ],
            "keywords": ["nerve conduction", "ncs", "emg"]
        }
    },
    "general": {
        "discharge_summary": {
            "patterns": [
                r"discharge summary|discharge note|hospital course"
            ],
            "keywords": ["discharge", "summary", "hospital course"]
        },
        "surgery_notes": {
            "patterns": [
                r"surgery|operation|procedure|post-operative|post-op"
            ],
            "keywords": ["surgery", "operation", "procedure"]
        },
        "prescription": {
            "patterns": [
                r"prescription|medication|drug|dosage|pharmacy"
            ],
            "keywords": ["prescription", "medication", "drug"]
        },
        "medical_certificate": {
            "patterns": [
                r"medical certificate|fitness certificate|health certificate"
            ],
            "keywords": ["certificate", "fitness", "health"]
        }
    }
}

# Lab reference ranges (comprehensive)
LAB_REFERENCE_RANGES = {
    # Blood Tests - CBC
    "hemoglobin": {"normal": "12-16", "unit": "g/dL", "male": "13.8-17.2", "female": "12.1-15.1"},
    "hematocrit": {"normal": "36-46", "unit": "%", "male": "40.7-50.3", "female": "36.1-44.3"},
    "wbc": {"normal": "4.5-11.0", "unit": "K/uL", "male": "4.5-11.0", "female": "4.5-11.0"},
    "rbc": {"normal": "4.5-5.9", "unit": "M/uL", "male": "4.7-6.1", "female": "4.2-5.4"},
    "platelet": {"normal": "150-450", "unit": "K/uL", "male": "150-450", "female": "150-450"},
    
    # Blood Chemistry
    "glucose": {"normal": "70-100", "unit": "mg/dL", "male": "70-100", "female": "70-100"},
    "hba1c": {"normal": "<5.7", "unit": "%", "male": "<5.7", "female": "<5.7"},
    "total_cholesterol": {"normal": "<200", "unit": "mg/dL", "male": "<200", "female": "<200"},
    "hdl_cholesterol": {"normal": ">40", "unit": "mg/dL", "male": ">40", "female": ">50"},
    "ldl_cholesterol": {"normal": "<100", "unit": "mg/dL", "male": "<100", "female": "<100"},
    "triglycerides": {"normal": "<150", "unit": "mg/dL", "male": "<150", "female": "<150"},
    
    # Liver Function
    "alt": {"normal": "7-56", "unit": "U/L", "male": "7-56", "female": "7-56"},
    "ast": {"normal": "10-40", "unit": "U/L", "male": "10-40", "female": "10-40"},
    "total_bilirubin": {"normal": "0.3-1.2", "unit": "mg/dL", "male": "0.3-1.2", "female": "0.3-1.2"},
    "albumin": {"normal": "3.5-5.0", "unit": "g/dL", "male": "3.5-5.0", "female": "3.5-5.0"},
    
    # Kidney Function
    "creatinine": {"normal": "0.6-1.2", "unit": "mg/dL", "male": "0.7-1.3", "female": "0.6-1.1"},
    "bun": {"normal": "6-24", "unit": "mg/dL", "male": "6-24", "female": "6-24"},
    "gfr": {"normal": ">60", "unit": "mL/min/1.73m²", "male": ">60", "female": ">60"},
    
    # Urine Tests
    "urine_protein": {"normal": "negative", "unit": "", "male": "negative", "female": "negative"},
    "urine_glucose": {"normal": "negative", "unit": "", "male": "negative", "female": "negative"},
    "urine_blood": {"normal": "negative", "unit": "", "male": "negative", "female": "negative"}
}

def categorize_report(text: str) -> ReportCategory:
    """Categorize medical report based on content analysis"""
    text_lower = text.lower()
    
    best_match = {"category": "general", "subcategory": "unknown", "confidence": 0.0, "report_type": "unknown"}
    
    for category, subcategories in REPORT_PATTERNS.items():
        for subcategory, patterns in subcategories.items():
            confidence = 0.0
            pattern_matches = 0
            keyword_matches = 0
            
            # Check patterns
            for pattern in patterns["patterns"]:
                if re.search(pattern, text_lower):
                    pattern_matches += 1
                    confidence += 0.3
            
            # Check keywords
            for keyword in patterns["keywords"]:
                if keyword in text_lower:
                    keyword_matches += 1
                    confidence += 0.1
            
            # Calculate final confidence
            if pattern_matches > 0 or keyword_matches > 0:
                confidence = min(confidence, 1.0)
                if confidence > best_match["confidence"]:
                    best_match = {
                        "category": category,
                        "subcategory": subcategory,
                        "confidence": confidence,
                        "report_type": f"{category}_{subcategory}"
                    }
    
    return ReportCategory(**best_match)

def extract_lab_values(text: str) -> List[LabResult]:
    """Extract laboratory values from text"""
    lab_results = []
    
    # Pattern to match lab values: Test Name: Value Unit (Reference Range)
    lab_pattern = r'([a-zA-Z\s]+?)[:\s]+([0-9.]+)\s*([a-zA-Z/%]+)?\s*(?:\(([^)]+)\))?'
    
    matches = re.findall(lab_pattern, text, re.IGNORECASE)
    
    for match in matches:
        test_name = match[0].strip().lower()
        value = float(match[1])
        unit = match[2] if match[2] else ""
        normal_range = match[3] if match[3] else ""
        
        # Find matching reference range
        ref_range = None
        for lab_name, ranges in LAB_REFERENCE_RANGES.items():
            if lab_name in test_name or any(keyword in test_name for keyword in lab_name.split("_")):
                ref_range = ranges
                break
        
        if ref_range:
            # Determine status
            status = "normal"
            if "normal" in ref_range:
                normal_val = ref_range["normal"]
                if "<" in normal_val:
                    threshold = float(normal_val.replace("<", ""))
                    status = "high" if value >= threshold else "normal"
                elif ">" in normal_val:
                    threshold = float(normal_val.replace(">", ""))
                    status = "low" if value <= threshold else "normal"
                elif "-" in normal_val:
                    low, high = map(float, normal_val.split("-"))
                    if value < low:
                        status = "low"
                    elif value > high:
                        status = "high"
                    else:
                        status = "normal"
            
            # Generate interpretation
            interpretation = f"Value: {value} {unit}"
            if status == "normal":
                interpretation += " - Within normal range"
            elif status == "high":
                interpretation += " - Above normal range"
            elif status == "low":
                interpretation += " - Below normal range"
            
            lab_result = LabResult(
                test_name=test_name.title(),
                value=value,
                unit=unit,
                normal_range=normal_range or ref_range["normal"],
                status=status,
                interpretation=interpretation
            )
            lab_results.append(lab_result)
    
    return lab_results

def analyze_imaging_report(text: str, report_category: ReportCategory) -> ImagingResult:
    """Analyze imaging report based on category"""
    text_lower = text.lower()
    
    # Extract findings based on common patterns
    findings = []
    if "normal" in text_lower:
        findings.append("No significant abnormalities detected")
    if "abnormal" in text_lower or "abnormality" in text_lower:
        findings.append("Abnormal findings present")
    if "mass" in text_lower or "lesion" in text_lower:
        findings.append("Mass or lesion identified")
    if "fracture" in text_lower:
        findings.append("Fracture detected")
    if "pneumonia" in text_lower or "consolidation" in text_lower:
        findings.append("Pneumonia or consolidation present")
    
    # Determine urgency
    urgency = "low"
    if any(word in text_lower for word in ["urgent", "critical", "emergency", "acute"]):
        urgency = "critical"
    elif any(word in text_lower for word in ["abnormal", "suspicious", "concerning"]):
        urgency = "high"
    elif any(word in text_lower for word in ["mild", "minor", "slight"]):
        urgency = "medium"
    
    # Generate recommendations
    recommendations = []
    if urgency == "critical":
        recommendations.append("Immediate medical attention required")
        recommendations.append("Consider emergency consultation")
    elif urgency == "high":
        recommendations.append("Follow-up with specialist recommended")
        recommendations.append("Additional imaging may be required")
    else:
        recommendations.append("Routine follow-up as needed")
    
    return ImagingResult(
        study_type=report_category.subcategory.replace("_", " ").title(),
        findings=findings,
        impression="Clinical correlation recommended",
        recommendations=recommendations,
        urgency=urgency
    )

def generate_analysis_summary(analysis_result: AnalysisResult) -> Dict[str, str]:
    """Generate doctor and patient summaries"""
    
    # Doctor summary
    doctor_notes = f"""
    REPORT ANALYSIS SUMMARY
    =====================
    Report Type: {analysis_result.report_category.report_type.replace('_', ' ').title()}
    Confidence: {analysis_result.report_category.confidence:.2f}
    
    LABORATORY RESULTS:
    """
    
    for lab in analysis_result.lab_results:
        doctor_notes += f"- {lab.test_name}: {lab.value} {lab.unit} ({lab.status.upper()})\n"
    
    if analysis_result.imaging_results:
        doctor_notes += f"""
    IMAGING FINDINGS:
    - Study Type: {analysis_result.imaging_results.study_type}
    - Urgency: {analysis_result.imaging_results.urgency.upper()}
    - Findings: {', '.join(analysis_result.imaging_results.findings)}
    """
    
    doctor_notes += f"""
    RECOMMENDATIONS:
    {chr(10).join(f'- {rec}' for rec in analysis_result.recommendations)}
    """
    
    # Patient summary
    patient_summary = f"""
    Your {analysis_result.report_category.report_type.replace('_', ' ')} results have been analyzed.
    
    Key Findings:
    """
    
    normal_labs = [lab for lab in analysis_result.lab_results if lab.status == "normal"]
    abnormal_labs = [lab for lab in analysis_result.lab_results if lab.status != "normal"]
    
    if normal_labs:
        patient_summary += f"- {len(normal_labs)} test(s) are within normal range\n"
    
    if abnormal_labs:
        patient_summary += f"- {len(abnormal_labs)} test(s) need attention:\n"
        for lab in abnormal_labs:
            patient_summary += f"  • {lab.test_name}: {lab.interpretation}\n"
    
    patient_summary += f"""
    Next Steps:
    {chr(10).join(f'- {rec}' for rec in analysis_result.recommendations[:3])}
    
    Please discuss these results with your healthcare provider.
    """
    
    return {
        "doctor_notes": doctor_notes.strip(),
        "patient_summary": patient_summary.strip()
    }

# API Endpoints
@health_app.get("/")
async def root():
    """Root endpoint"""
    return {
        "module": "AI-Powered Medical Analysis",
        "version": "2.0.0",
        "status": "operational",
        "supported_categories": list(REPORT_PATTERNS.keys())
    }

@health_app.post("/analyze")
async def analyze_medical_report(
    file: UploadFile = File(...),
    age_group: str = Form("adult"),
    gender: str = Form("male")
):
    """Analyze medical report with enhanced categorization"""
    try:
        # Read file content
        content = await file.read()
        text = content.decode('utf-8', errors='ignore')
        
        # Categorize report
        report_category = categorize_report(text)
        
        # Extract lab results
        lab_results = extract_lab_values(text)
        
        # Analyze imaging if applicable
        imaging_results = None
        if report_category.category == "imaging":
            imaging_results = analyze_imaging_report(text, report_category)
        
        # Generate recommendations
        recommendations = [
            "Follow up with your healthcare provider",
            "Discuss results and next steps",
            "Continue monitoring as recommended"
        ]
        
        if any(lab.status in ["high", "low"] for lab in lab_results):
            recommendations.insert(0, "Some values are outside normal range - immediate attention may be needed")
        
        # Create analysis result
        analysis_result = AnalysisResult(
            report_category=report_category,
            lab_results=lab_results,
            imaging_results=imaging_results,
            vital_signs={},
            diagnosis=[],
            recommendations=recommendations,
            risk_assessment={"overall_risk": "low"},
            summary="Report analysis completed",
            doctor_notes="",
            patient_summary=""
        )
        
        # Generate summaries
        summaries = generate_analysis_summary(analysis_result)
        analysis_result.doctor_notes = summaries["doctor_notes"]
        analysis_result.patient_summary = summaries["patient_summary"]
        
        return {
            "analysis": analysis_result.dict(),
            "timestamp": datetime.now().isoformat(),
            "file_info": {
                "filename": file.filename,
                "content_type": file.content_type,
                "size": len(content)
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@health_app.post("/analyze-text")
async def analyze_text_only(
    text: str = Form(...),
    age_group: str = Form("adult"),
    gender: str = Form("male")
):
    """Analyze medical text directly"""
    try:
        # Categorize report
        report_category = categorize_report(text)
        
        # Extract lab results
        lab_results = extract_lab_values(text)
        
        # Analyze imaging if applicable
        imaging_results = None
        if report_category.category == "imaging":
            imaging_results = analyze_imaging_report(text, report_category)
        
        # Generate recommendations
        recommendations = [
            "Follow up with your healthcare provider",
            "Discuss results and next steps"
        ]
        
        # Create analysis result
        analysis_result = AnalysisResult(
            report_category=report_category,
            lab_results=lab_results,
            imaging_results=imaging_results,
            vital_signs={},
            diagnosis=[],
            recommendations=recommendations,
            risk_assessment={"overall_risk": "low"},
            summary="Text analysis completed",
            doctor_notes="",
            patient_summary=""
        )
        
        # Generate summaries
        summaries = generate_analysis_summary(analysis_result)
        analysis_result.doctor_notes = summaries["doctor_notes"]
        analysis_result.patient_summary = summaries["patient_summary"]
        
        return {
            "analysis": analysis_result.dict(),
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@health_app.get("/categories")
async def get_report_categories():
    """Get all supported report categories"""
    return {
        "categories": REPORT_PATTERNS,
        "total_categories": len(REPORT_PATTERNS)
    }

@health_app.get("/lab-ranges")
async def get_lab_reference_ranges():
    """Get laboratory reference ranges"""
    return {
        "lab_ranges": LAB_REFERENCE_RANGES,
        "total_tests": len(LAB_REFERENCE_RANGES)
    }





