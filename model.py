from sentence_transformers import SentenceTransformer, util
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
import re

# ---------------- INIT ----------------
# Load BERT model once
bert_model = SentenceTransformer('all-MiniLM-L6-v2')

# NLP tools
stop_words = set(stopwords.words('english'))
lemmatizer = WordNetLemmatizer()


# ---------------- PREPROCESS ----------------
def preprocess(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)

    words = nltk.word_tokenize(text)

    words = [
        lemmatizer.lemmatize(word)
        for word in words
        if word not in stop_words
    ]

    return " ".join(words)


# ---------------- BERT SIMILARITY ----------------
def calculate_similarity(resume_text, job_desc):
    """
    Uses BERT embeddings for semantic similarity
    """
    embeddings = bert_model.encode([resume_text, job_desc])

    score = util.cos_sim(embeddings[0], embeddings[1]).item()

    return round(score * 100, 2)


# ---------------- SKILL DATABASE ----------------
skills_db = [
    "python", "java", "c++", "javascript",
    "react", "node", "express",
    "machine learning", "deep learning",
    "sql", "mongodb",
    "data analysis", "nlp",
    "html", "css",
    "docker", "aws", "git", "linux"
]


# ---------------- SKILL EXTRACTION ----------------
def extract_skills(text):
    text = preprocess(text)
    found_skills = []

    for skill in skills_db:
        if skill in text:
            found_skills.append(skill)

    return list(set(found_skills))


# ---------------- SKILL MATCH ----------------
def skill_match_analysis(resume_skills, job_skills):
    resume_set = set(resume_skills)
    job_set = set(job_skills)

    matched = list(resume_set.intersection(job_set))
    missing = list(job_set - resume_set)

    return matched, missing


# ---------------- FINAL ATS SCORE ----------------
def final_ats_score(similarity_score, matched_skills, job_skills):
    if len(job_skills) == 0:
        skill_score = 0
    else:
        skill_score = (len(matched_skills) / len(job_skills)) * 100

    # Balanced scoring
    final_score = (0.5 * similarity_score) + (0.5 * skill_score)

    return round(final_score, 2), round(skill_score, 2)