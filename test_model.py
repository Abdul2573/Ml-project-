from model import (
    calculate_similarity,
    extract_skills,
    skill_match_analysis,
    final_ats_score
)

resume = """
Python developer with experience in machine learning, SQL, and data analysis.
Worked on ML projects using scikit-learn.
"""

job_desc = """
Looking for a Python developer with machine learning and SQL experience.
Knowledge of Docker and AWS is a plus.
"""

score = calculate_similarity(resume, job_desc)

resume_skills = extract_skills(resume)
job_skills = extract_skills(job_desc)

matched, missing = skill_match_analysis(resume_skills, job_skills)

final_score, skill_score = final_ats_score(score, matched, job_skills)

print("Similarity Score:", score)
print("Skill Match %:", skill_score)
print("Final ATS Score:", final_score)

print("\nMatched Skills:", matched)
print("Missing Skills:", missing)