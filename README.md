
<div align="center">

# CareerIQ

### Market-Aware Career Intelligence & Job Recommendation Platform

*Build your career around what the market needs.*

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Scikit-learn](https://img.shields.io/badge/Scikit--learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-150458?style=for-the-badge&logo=pandas&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

</div>

---

## Overview

CareerIQ is a full-stack career intelligence
prototype designed to help students and early-career
professionals identify relevant skills, understand
skill gaps, and explore suitable career opportunities.

The platform combines Natural Language Processing,
machine learning, statistical analysis, and explainable
recommendation algorithms.

## Key Features

- Resume text and PDF analysis
- NLP-based technical skill extraction
- 57 canonical technical skills
- 12,000 simulated job postings
- 12 AI and data job categories
- Hybrid job recommendation engine
- Market-aware skill-gap analysis
- Prioritized learning roadmap
- What-if skill simulator
- Machine learning salary estimation
- Quarterly skill-demand visualization
- Experience-based job matching
- Interactive web dashboard

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Machine learning and data processing |
| Next.js | Web application |
| TypeScript | Application development |
| FastAPI | Backend REST API |
| Scikit-learn | Machine learning models |
| Pandas | Data cleaning and analysis |
| NumPy | Numerical computation |
| Matplotlib | Data visualization |
| Seaborn | Statistical visualization |
| TF-IDF | Job recommendation |
| Regex | NLP skill extraction |
| pdfplumber | PDF resume parsing |

## Machine Learning Pipeline

1. Dataset generation and cleaning
2. Exploratory data analysis
3. Feature engineering
4. Canonical skill extraction
5. TF-IDF and cosine similarity
6. Market-aware recommendation
7. Skill-gap prioritization
8. Salary prediction
9. Dashboard visualization

## Dataset

| Metric | Value |
|---|---:|
| Raw job postings | 12,120 |
| Duplicates removed | 120 |
| Clean job postings | 12,000 |
| Canonical skills | 57 |
| Job role categories | 12 |
| Dataset period | 2024–2026 |

The dataset is synthetic and was generated
for controlled academic experimentation.

## Salary Prediction Results

| Model | MAE (LPA) | RMSE (LPA) | R² |
|---|---:|---:|---:|
| Dummy Regressor | 5.768 | 7.511 | -0.0033 |
| Linear Regression | 1.743 | 2.381 | 0.8991 |
| Random Forest | 1.503 | 2.158 | 0.9172 |
| Gradient Boosting | 1.315 | 1.838 | 0.9399 |

Gradient Boosting achieved the best performance
on the held-out synthetic test dataset.

## Recommendation Evaluation

| Method | Precision@5 |
|---|---:|
| Similarity-only | 0.760 |
| Market-aware hybrid | 0.795 |

## Repository Structure

- AutoMatchAI/ — Web application
- JOB skill/ — Data and machine learning pipeline
- docs/ — Project report and presentation
- screenshots/ — Application previews

## Installation

Refer to the individual README files in the
application and machine learning directories
for setup and execution instructions.

## Future Roadmap

- [ ] Real-world job dataset integration
- [ ] Live job listings
- [ ] Semantic skill matching
- [ ] OCR for scanned resumes
- [ ] Database integration
- [ ] User authentication
- [ ] Scheduled model retraining
- [ ] Production deployment

## Contributors

- Vishesh Vijayvergiya
- Vikky Kumar

Developed as a Statistical Machine Learning
academic project at Bennett University.

## Disclaimer

CareerIQ is an academic prototype built using
synthetic job-market data. Model performance,
salary estimates, skill trends, and job recommendations
are illustrative and are not validated against
the live employment market.

## License

Licensed under the MIT License.

---

<div align="center">

Built with Data. Driven by Intelligence.

</div>
