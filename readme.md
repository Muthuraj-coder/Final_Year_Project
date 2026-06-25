# AI-Powered Career Mentoring and Personalized Learning Roadmap System

## Overview

The AI-Powered Career Mentoring and Personalized Learning Roadmap System is an intelligent career guidance platform designed to help students identify suitable career paths, analyze skill gaps, understand their career readiness, and receive personalized learning recommendations.

Unlike traditional career recommendation systems that only suggest job roles, this system provides an end-to-end career development framework by integrating:

* Resume Intelligence
* Semantic Career Matching
* Skill Gap Analysis
* Career Suitability Prediction
* Explainable AI (XAI)
* Adaptive Learning Roadmaps
* RAG-Based AI Career Mentor

The system acts as a virtual career mentor that guides students from resume analysis to career preparation and skill development.

---

## Problem Statement

Students often face challenges such as:

* Lack of clarity regarding suitable career paths
* Difficulty understanding industry-required skills
* No structured plan for learning missing skills
* Generic career advice that is not personalized
* Lack of transparency in career recommendations

Existing systems typically stop at job recommendations and do not provide actionable guidance.

This project addresses these limitations by generating explainable career recommendations and adaptive learning roadmaps.

---

## Objectives

* Extract meaningful information from resumes automatically.
* Recommend the most suitable career roles using semantic similarity.
* Identify skill gaps between student profiles and industry requirements.
* Predict career suitability using machine learning.
* Explain predictions using Explainable AI techniques.
* Generate personalized learning roadmaps using skill dependency graphs.
* Provide personalized career guidance through a RAG-based AI mentor.

---

# System Architecture

```text
Resume Upload
      │
      ▼
Resume Intelligence Engine
      │
      ▼
Semantic Career Matching
      │
      ▼
Skill Gap Analysis
      │
      ▼
Career Suitability Prediction
      │
      ▼
Explainable AI (SHAP)
      │
      ▼
Adaptive Skill Graph Roadmap
      │
      ▼
RAG-Based AI Career Mentor
      │
      ▼
Final Career Dashboard
```

---

# Module 1: Resume Intelligence Engine

## Purpose

Extract structured information from uploaded resumes.

## Input

* Resume PDF

## Process

* PDF Parsing
* Text Extraction
* Resume Cleaning
* Section Identification
* Skill Extraction
* Education Extraction
* Project Extraction
* Certification Extraction

## Output

```json
{
  "skills": ["Python", "SQL", "Machine Learning"],
  "projects": 3,
  "certifications": 2,
  "education": "B.Tech Information Technology"
}
```

## Technologies

* PyPDF2
* pdfplumber
* spaCy
* Python

---

# Module 2: Semantic Career Matching

## Purpose

Recommend career roles that best match the student's profile.

## Input

* Structured Student Profile
* Career Dataset

## Process

* Generate Resume Embeddings
* Generate Job Description Embeddings
* Compute Cosine Similarity
* Rank Career Roles

## Model

Sentence-BERT

```python
all-MiniLM-L6-v2
```

## Output

```text
Data Scientist    89%
ML Engineer       84%
Data Analyst      81%
```

---

# Module 3: Skill Gap Analysis

## Purpose

Identify missing skills required for the recommended career.

## Input

* Student Skills
* Target Career

## Process

* Retrieve Required Skills
* Compare Skills
* Calculate Skill Match Percentage

## Output

```text
Matched Skills:
Python
SQL

Missing Skills:
Statistics
Machine Learning

Skill Match:
60%
```

---

# Module 4: Career Suitability Prediction

## Purpose

Predict how suitable the student is for the selected career path.

## Input Features

* Skill Match Percentage
* Missing Skill Count
* Project Count
* Certification Count
* Education Score

## Model

XGBoost Classifier

## Output

```text
Career Suitability Score = 84%
```

---

# Module 5: Explainable AI (SHAP)

## Purpose

Explain why the model produced a particular prediction.

## Input

* Trained XGBoost Model
* Student Features

## Process

* SHAP Analysis
* Feature Contribution Calculation

## Output

```text
Positive Factors:
+ Skill Match Percentage
+ Projects

Negative Factors:
- Statistics Missing
- AWS Missing
```

---

# Module 6: Adaptive Skill Graph Roadmap Engine

## Purpose

Generate a personalized learning roadmap based on missing skills.

## Input

* Missing Skills
* Existing Skills
* Target Career
* Available Learning Time

## Process

* Skill Dependency Graph Construction
* Prerequisite Discovery
* Learning Sequence Generation
* Roadmap Personalization

## Output

```text
Month 1:
Statistics

Month 2:
Machine Learning

Month 3:
Deep Learning

Month 4:
Capstone Project
```

## Novelty

This module is the primary research contribution of the project.

Instead of merely identifying missing skills, the system generates a structured learning path using skill dependency analysis.

---

# Module 7: RAG-Based AI Career Mentor

## Purpose

Provide personalized career guidance.

## Components

### Retrieval Layer

* ChromaDB
* Career Knowledge Base
* Embedding Model

### Generation Layer

* Gemini API

## Process

```text
User Question
     ↓
Embedding Generation
     ↓
ChromaDB Retrieval
     ↓
Context Construction
     ↓
Gemini Response Generation
```

## Example

Student Question:

```text
How can I become a Data Scientist?
```

Response:

```text
You already possess Python and SQL skills.

Recommended next steps:

1. Learn Statistics
2. Learn Machine Learning
3. Build Customer Churn Prediction Project
4. Prepare for Data Science Interviews
```

---

# Datasets Used

## Career Dataset

Contains:

* Job Roles
* Job Descriptions
* Required Skills

Sources:

* O*NET
* ESCO
* Kaggle Career Datasets

---

## Skill Dependency Dataset

Example:

```json
{
  "Machine Learning": ["Python", "Statistics"],
  "Deep Learning": ["Machine Learning"]
}
```

---

## Knowledge Base

Documents used for RAG:

* Career Guides
* Interview Preparation Guides
* Certification Guides
* Industry Roadmaps

---

# Offline Training Pipeline

## XGBoost Training

```text
Dataset
   ↓
Feature Engineering
   ↓
Train XGBoost
   ↓
Model Evaluation
   ↓
Save career_predictor.pkl
```

---

## Job Embedding Generation

```text
Career Dataset
     ↓
Sentence-BERT
     ↓
Embeddings
     ↓
Save job_embeddings.npy
```

---

## RAG Knowledge Base Preparation

```text
PDF Documents
      ↓
Chunking
      ↓
Embedding Generation
      ↓
Store in ChromaDB
```

---

# Saved Artifacts

```text
models/

career_predictor.pkl

job_embeddings.npy

datasets/

career_dataset.csv

career_skills.json

skill_graph.json

chromadb/

vector_store/
```

---

# Technology Stack

### Frontend

* React.js
* Tailwind CSS

### Backend

* FastAPI / Flask

### NLP

* Sentence-BERT
* spaCy

### Machine Learning

* XGBoost
* SHAP

### Explainable AI

* SHAP

### Vector Database

* ChromaDB

### LLM

* Gemini API

### Development Environment

* Google Colab
* VS Code

---

# Expected Outcomes

The system provides:

* Resume Analysis
* Career Recommendations
* Skill Gap Identification
* Career Suitability Score
* Explainable Predictions
* Personalized Learning Roadmaps
* AI-Powered Career Guidance

---

# Research Contribution

The major novelty of this project lies in integrating:

```text
Resume Intelligence
          +
Semantic Career Matching
          +
Explainable Career Prediction
          +
Adaptive Skill Dependency Roadmaps
          +
RAG-Based Personalized Mentoring
```

Most existing career recommendation systems stop at career suggestions, whereas this system provides a complete and explainable career development journey.

---

# Future Enhancements

* Graph Neural Networks (GNN) for advanced roadmap generation
* Real-time job market integration
* Internship recommendation system
* Multi-language resume analysis
* Reinforcement Learning-based adaptive mentoring
* Industry-specific career pathways

---

# Authors

Final Year Project

**AI-Powered Career Mentoring and Personalized Learning Roadmap System**

Department of Information Technology / Computer Science

Academic Year: 2026–2027

---

## One-Line Abstract

> An AI-driven career mentoring platform that analyzes resumes, recommends suitable careers, identifies skill gaps, predicts career readiness using explainable machine learning, generates adaptive learning roadmaps, and provides personalized guidance through a Retrieval-Augmented Generation (RAG) based AI mentor.
