Career Dataset
        │
        ▼
Data Cleaning
        │
        ▼
career_dataset_final_ready.csv
        │
        ├───────────────┐
        │               │
        ▼               ▼
Sentence-BERT      Knowledge Base Builder
        │               │
        ▼               ├── master_skills.csv
career_embeddings.npy   ├── technical_master_skills.csv
        │               ├── career_skills.json
        ▼               ├── category_skills.json
FAISS Index             └── career_statistics.json
        │
        ▼
Fast Semantic Search
        │
        ▼
Resume Matching
        │
        ▼
Top Career Recommendations
