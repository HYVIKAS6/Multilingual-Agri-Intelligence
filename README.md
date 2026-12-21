# BhashaBench-Krishi: Multilingual Agricultural Knowledge Analysis and Classification Using Data Science

**Institution:** Maharaja Institute of Technology Mysore  
**Department:** Computer Science and Engineering (Artificial Intelligence)  
**Course:** Data Science (`M23BCA503`) | **Semester:** V | **Academic Year:** 2026–2027  
**Team Members:**
- Vikas H Y (`4MH24CA058`)
- Srujan Bharadwaj S (`4MH24CA052`)

---

## Live Demo
- **KrishiLens AI Web App:** [https://hyvikas6.github.io/Multilingual-Agri-Intelligence/](https://hyvikas6.github.io/Multilingual-Agri-Intelligence/)

## 1. Problem Statement & Objectives
Agricultural advisory and examination systems in India require balanced multilingual knowledge bases. This project analyzes the **BhashaBench-Krishi** dataset across English and Hindi to uncover language coverage gaps, difficulty/format disparities, and statistical associations, and builds classical Machine Learning classifiers to predict `subject_domain` from question text.

## 2. Original Dataset Source
- **Official Source (AIKosh):** https://aikosh.indiaai.gov.in/home/datasets/details/bhashabench_krishi.html
- **Repository (Hugging Face):** https://huggingface.co/datasets/bharatgenai/BhashaBench-Krishi

## 3. Directory Structure
```text
BhashaBench_Krishi_Project/
├── 01_Dataset/
│   ├── English/
│   ├── Hindi/
│   ├── To_Identify/
│   ├── raw_dataset.csv
│   ├── cleaned_dataset.csv
│   └── dataset_source.txt
├── 02_Jupyter_Notebooks/
│   ├── 01_Problem_Definition_and_Data_Collection.ipynb
│   ├── 02_Data_Preparation.ipynb
│   ├── 03_Statistical_Analysis.ipynb
│   ├── 04_Exploratory_Data_Analysis.ipynb
│   ├── 05_Feature_Engineering_and_Selection.ipynb
│   ├── 06_Machine_Learning.ipynb
│   ├── 07_Model_Evaluation.ipynb
│   └── 08_Interpretation_and_Conclusion.ipynb
├── 03_Source_Code/
│   ├── data_preprocessing.py
│   ├── visualization.py
│   └── model_training.py
├── 04_Visualizations/
├── 05_Model_Results/
│   ├── evaluation_metrics.csv
│   ├── model_results.txt
│   └── test_predictions.csv
├── 06_Project_Report/
├── 07_Presentation/
├── README.md
├── requirements.txt
└── .gitignore
```

## 4. Installation & Jupyter Launch Instructions
```powershell
# 1. Activate the project virtual environment
.\.venv\Scripts\Activate.ps1

# 2. (Optional) Install dependencies if setting up fresh
pip install -r requirements.txt

# 3. Launch Jupyter Notebook
.\.venv\Scripts\jupyter.exe notebook 02_Jupyter_Notebooks\
```
Select the **`BhashaBench-Krishi`** kernel when running notebooks.

## 5. Notebook Execution Order
1. `01_Problem_Definition_and_Data_Collection.ipynb`
2. `02_Data_Preparation.ipynb`
3. `03_Statistical_Analysis.ipynb`
4. `04_Exploratory_Data_Analysis.ipynb`
5. `05_Feature_Engineering_and_Selection.ipynb`
6. `06_Machine_Learning.ipynb`
7. `07_Model_Evaluation.ipynb`
8. `08_Interpretation_and_Conclusion.ipynb`

## 6. Actual Results Summary
- **Verified Dataset:** `15,405` records (`12,648` English, `2,757` Hindi), `0` missing values. Exact duplicate in `To_Identify/` excluded via SHA-256.
- **Best Model (`LinearSVC`):** Accuracy = `0.5579`, Macro F1 = `0.4897`, Weighted F1 = `0.5582` (vs `DummyClassifier` baseline: Accuracy = `0.3298`, Macro F1 = `0.0198`).


---

## KrishiLens AI — Full-Stack Web Application

### 1. Run the FastAPI Backend
```powershell
.\.venv\Scripts\Activate.ps1
uvicorn backend.main:app --reload --port 8000
```

### 2. Run the React + Vite Frontend
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Repository
- **GitHub:** https://github.com/HYVIKAS6/Multilingual-Agri-Intelligence
