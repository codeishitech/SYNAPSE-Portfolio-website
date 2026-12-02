# GitHub Repository Audit — `codeishitech`

- **Profile Audited:** `https://github.com/codeishitech`
- **Owner:** Ishita Singh (B.Tech CSE, NIET Greater Noida)
- **Public Repositories Found:** 24
- **Audit Method:** Inspected GitHub REST API repository metadata, file trees, `README.md` files, configuration manifests (`package.json`, `requirements.txt`), notebooks (`Char_OCR.ipynb`), and automated evaluation reports (`training_report.md`, `validation_report.md`, `model_comparison.csv`).

---

## Summary Table

| Repository | Primary Language | Status | Key Technologies | Verified Results / Live Demo | Notes / Confirmation Items |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `MotorMind-EEG-BCI` | Python | Ongoing Research Prototype | PyTorch, MNE, Scikit-Learn, NumPy, SciPy | CSP-LDA LOSO (69 subj, 3,013 trials): **59.61%** pooled acc, **0.6424** ROC-AUC; CSP-LDA random: **61.19%**; FBCSP Beta: **59.94%** (caveat noted); EEGNet Fusion random split: **53.76%** | Not yet a validated real-time BCI; `run_eegnet_fusion_v2_loso.py` present, final LOSO report not yet published in README. |
| `Predicting-Primary-Visual-Cortex-V1-Neural-Responses` | Jupyter Notebook / Python | Independent Research (Unpublished) | PyTorch (VGG-16 hooks), Scikit-Learn (`RidgeCV`), NumPy, CRCNS pvc-8 | RF-aware pooling vs global avg pooling across 26 V1 units (540 natural images): mean explained variance **0.068 → 0.168** (~2.5×), **24 / 26** neurons improved | 11 duplicate RF entries identified and controlled; unpublished research baseline. |
| `PureScan` (FoodInsight) | TypeScript | Full-Stack Prototype | React 19, TypeScript, Tailwind CSS, Motion, Express, `@google/genai`, Open Food Facts API | Barcode scanner (40+ local items + Open Food Facts proxy), Gemini label OCR, INS/E-code decoding, categorical + 0–100 risk score | AI Studio preview URL referenced in README; requires `GEMINI_API_KEY` at runtime for live OCR. |
| `ai-shopping-decision-agent` | Python | Experimental / Functional Prototype | Python, Streamlit, `google-genai`, Scikit-Learn, Pandas, Altair, Pydantic | 8-stage preference extraction, hard constraint filtering, weighted ranking, trade-off matrix, explainable rationale + deterministic fallback | No published live demo URL; evaluated on local headphone/product CSVs and reviews JSON. |
| `AI-Based-Landslide-Susceptibility-Risk-Monitoring-System-for-Northeast-India` | Python | Phase 1 Complete / Active System | XGBoost, Random Forest, Logistic Regression, FastAPI, Node.js, SRTM DEM, GSI/GLC | 33,009-sample ML dataset (11,003 pos / 22,006 neg); **XGBoost** best by PR-AUC (**0.315** PR-AUC, **0.860** ROC-AUC, **0.854** Recall) | DEM covers ~20–25% of NER records (4 SRTM tiles); rainfall module ready with placeholder until raw rainfall rasters arrive. |
| `Ascendra` | TypeScript | Deployed Web Application | React 19, TypeScript, Tailwind CSS v4, `@xyflow/react`, Motion, `@google/genai`, Express | Live Demo: `https://codeishitech.github.io/Ascendra/` — Career DNA, RPG Career World graph, Quests, Boss Battles, Career Passport | Deployed via GitHub Actions to GitHub Pages. |
| `Character_Recog` | Jupyter Notebook / Python | Ongoing Research Codebase | OpenCV, Scikit-Image, Scikit-Learn (IncrementalPCA, SVM, RF, NB), h5py, Plotly | `image_preprocessing.py` (Otsu binarization, contour crop, 128×128); `Char_OCR.ipynb` (Maithili dataset HOG + SIFT pipelines) | Notebook committed without saved accuracy outputs; deep transfer-learning (52-class VGG/ResNet/DenseNet/Xception) extension is part of ongoing NIET research (`97.22%`/`97.66%` omitted pending test-split confirmation). |
| `Inventory-rl-dqn` | Python | Experimental RL Project | Python, Gymnasium, Stable-Baselines3 (DQN), NumPy | Custom 365-day retail inventory env with baseline fixed/threshold comparisons (`dqn_inventory.npz`, `training_rewards.npy` present) | Quantitative reward summary not detailed in root README excerpt. |
| `NeuroShield-AI` | TypeScript | Prototype SOC Dashboard | React, TypeScript, Tailwind CSS, Express | Enterprise banking Behaviour DNA SOC dashboard UI (`OverviewTab`, `RiskTopologyTab`, `AlertsTab`, `EmployeeProfileTab`, `IncidentReportTab`) | Prototype monitoring UI; no live public deployment URL. |
| `MindForge` | JavaScript | Static Web App Prototype | Vanilla JS, HTML, CSS, local PDF parsing (`pdfParser.js`), local LLM bridge (`llm.js`), `deploy.yml` | Local PDF/TXT/MD reader, notes, focus Pomodoro timer, offline-first design | `README.md` uses a placeholder screenshot URL; experimental browser-local assistant. |
| `research-document-intelligence` | Python | Early-Stage Pipeline | Python, PDF loader (`pdf_loader.py`), text cleaner (`text_cleaner.py`), chunker (`chunker.py`) | Processes 4 raw PDFs (`paper1.pdf`–`paper4.pdf`) into cleaned text chunks | `readme.md` is currently empty; core ingestion modules implemented. |
| `Contract-Intelligence-using-Large-Language-Models` | Python | Early-Stage / In Progress | Python, CUAD dataset loader (`inspect_dataset.py`, `test_loader.py`) | Completed CUAD exploration and preprocessing; LLM clause extraction marked In Progress in README | Experimental scaffolding stage. |
| `Breast-Cancer-Detection-using-Logistic-Regression` | Jupyter Notebook | Foundational ML Study | Python, Pandas, Scikit-Learn, Matplotlib, Seaborn | Tumor classification (malignant vs benign) with Logistic Regression, scaling, confusion matrix, and CV | Foundational academic ML notebook. |
| `FastAPI-Patient-Management-API` | Python | Foundational Backend API | FastAPI, Pydantic, Uvicorn, JSON storage | REST CRUD endpoints, age sorting, automatic BMI computation, Pydantic validation | Educational REST API project. |

---

## Additional Repositories Audited

The remaining public repositories on `github.com/codeishitech` are foundational learning exercises, course tasks, or forks:
- `California-Housing-Price-predictor` (Jupyter Notebook) — Regression modeling exercise.
- `Predicting-House-Prices` (Jupyter Notebook) — Introductory housing price prediction notebook.
- `Medical_cost_prediction-insurance-dataset-` (Jupyter Notebook) — Kaggle medical insurance cost regression with categorical encoding.
- `TheraBot---Mental-Health-Chatbot` (Jupyter Notebook) — Early conversational notebook experiment.
- `News-Aggregator` (HTML/CSS) — Frontend styling project.
- `Primetrade.ai` (HTML) — Frontend web prototype.
- `RoboSpeaker` (Python) — Python speech utility.
- `CODSOFT` (Python) — Internship coding tasks.
- `first-contributions` & `django` — Open-source contribution practice / upstream framework fork.

---

## Verification & Integrity Policy

1. **No Unverified Claims:** Accuracy values for the 52-class handwritten character transfer-learning experiments (`97.22%`, `97.66%`) are intentionally withheld from public display until the final test split and evaluation logs are audited and committed.
2. **Academic & Competition Scope:** SIH26001 (`LandslideGuard`) is documented accurately as an Internal Hackathon winner / institutional representative, never implying national-level victory.
3. **Manuscript Status:** Research manuscript work on V1 neural response modelling is labeled strictly as **In Preparation**.
4. **No Invented Contact Data:** No synthetic email address is fabricated anywhere in the portfolio.
