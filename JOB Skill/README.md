# CareerIQ - Market-Aware Career Intelligence (starter kit)

## Folder
careeriq/
  generate_dataset.py   -> creates the synthetic dataset (12k jobs, 2024-2026)
  run_pipeline.py       -> cleaning, EDA, extraction, trends, salary ML, clustering, skill gap, recommendation
  requirements.txt
  data/jobs_dataset.csv, skills_master.csv, sample_resumes.csv
  outputs/              -> charts + result tables

## How to run (Windows / Mac / Linux)
1. Install Python 3.10+  (python.org)
2. Open terminal in this folder, then:
     python -m venv venv
     venv\Scripts\activate          (Windows)     |   source venv/bin/activate   (Mac/Linux)
     pip install -r requirements.txt
3. (Optional) regenerate data:  python generate_dataset.py --n 20000 --seed 7
4. Run everything:              python run_pipeline.py
5. Open outputs/01_eda_overview.png and outputs/02_skill_trends.png

## Dataset columns
job_id, title, role, role_family, company, company_type, location, work_mode, experience_level,
exp_min, exp_max, education, salary_min, salary_max (INR/year, ~10% missing), date_posted,
description (free text), skills (ground-truth labels, '|' separated)

## IMPORTANT (be honest in viva)
This dataset is SYNTHETIC (simulated from realistic rules), used to build and test the pipeline.
Say: "We built a controlled simulated dataset for development & evaluation, and the pipeline is
designed so real scraped/API/Kaggle data with the same schema can be dropped in."
Then replace data/jobs_dataset.csv with real data (same columns) and re-run.

## USING A REAL DATASET (instead of synthetic)
1. Download a Kaggle dataset (see list below) and unzip it into a new folder:  careeriq/raw/
2. Convert it to the CareerIQ schema:
     python convert_real_data.py --source arshkon   --input raw/postings.csv
     python convert_real_data.py --source asaniczka --input raw/<file>.csv
     python convert_real_data.py --source naukri    --input raw/<file>.csv
3. python run_pipeline.py      (sections that need missing columns, e.g. salary, are skipped automatically)
The synthetic file is backed up as data/jobs_dataset_synthetic.csv

Datasets: 
- arshkon "LinkedIn Job Postings (2023-2024)"  ~124k postings, salary + dates + descriptions (mostly USA)
- asaniczka "Data Science Job Postings & Skills (2024)" / "Data Analyst Job Postings" / "Software Engineer Job Postings"
  columns: job_title, company, job_location, first_seen, job_level, job_type, job_summary, job_skills
- anandhuh "12000 Data Science Jobs In India - Naukri.com" (May 2022, India, no salary/date)
