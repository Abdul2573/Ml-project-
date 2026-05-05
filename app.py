from fastapi import FastAPI, UploadFile, File, Form
import shutil
import os
from fastapi.middleware.cors import CORSMiddleware

import fitz  # PyMuPDF (best for PDF)
import docx

from model import (
    calculate_similarity,
    extract_skills,
    skill_match_analysis,
    final_ats_score
)

app = FastAPI(title="Resume ATS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ---------------- FILE READER ----------------
def read_file_content(file_path):
    """
    Reads resume content from PDF, DOCX, or TXT
    """

    # -------- PDF (PyMuPDF) --------
    if file_path.endswith(".pdf"):
        text = ""
        try:
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text()
            return text.strip()
        except:
            return ""

    # -------- DOCX --------
    elif file_path.endswith(".docx"):
        try:
            doc = docx.Document(file_path)
            return "\n".join([para.text for para in doc.paragraphs])
        except:
            return ""

    # -------- TXT --------
    elif file_path.endswith(".txt"):
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                return f.read()
        except:
            return ""

    return ""


# ---------------- MAIN API ----------------
@app.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    job_desc: str = Form(...)
):
    file_path = f"temp_{file.filename}"

    try:
        # Save uploaded file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract text
        resume_text = read_file_content(file_path)

        # -------- DEBUG --------
        print("\n===== DEBUG =====")
        print("Extracted Resume Text (first 500 chars):")
        print(resume_text[:500])
        print("=================\n")

        if not resume_text:
            return {"error": "Could not extract text from file (check PDF format)"}

        # ---------------- ML PIPELINE ----------------
        similarity = calculate_similarity(resume_text, job_desc)

        resume_skills = extract_skills(resume_text)
        job_skills = extract_skills(job_desc)

        matched, missing = skill_match_analysis(resume_skills, job_skills)

        final_score, skill_score = final_ats_score(
            similarity,
            matched,
            job_skills
        )

        # ---------------- RESPONSE ----------------
        return {
            "similarity_score": similarity,
            "skill_match_percentage": skill_score,
            "final_ats_score": final_score,
            "resume_skills": resume_skills,
            "job_skills": job_skills,
            "matched_skills": matched,
            "missing_skills": missing
        }

    except Exception as e:
        return {"error": str(e)}

    finally:
        # Clean up temp file
        if os.path.exists(file_path):
            os.remove(file_path)