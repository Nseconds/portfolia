# Resume projects: GitHub check (6 Dec 2026)

Each repo was cloned fresh and checked the way a recruiter or interviewer would: does it install, does it run, do the numbers match the README and resume?
The fixed files are in this folder. Copy them into each repo (or let Claude push them once repo access is granted).

| Project (resume) | Repo | Runs from a fresh clone? | Main problem | Fix ready |
|---|---|---|---|---|
| Tomato Leaf Disease Detection | `Tomato-Leaf-Disease-Detection-` | ❌ No | The trained model file is not in the repo, and the code loads it from a path on your old laptop (`/home/ubuntuwsl/...`) | ✅ `app.py`, `.gitignore` |
| (older version) | `Tomato-leaf-disease-detection-using-cnn` | ⚠️ Only after training | No model file; README is one line | Merge into the main repo or archive |
| Employee Attrition Dashboard | `employee_attrition_analysis` | ❌ No | 1) `requirements.txt` pins scikit-learn 1.2.2, but the model was saved with 1.5.1, so it can't load. 2) With current pandas the app crashes ("invalid literal for int(): 'Non-Travel'"). 3) The model catches only ~1 in 6 leavers | ✅ `app.py`, `train.py`, `requirements.txt` (tested: runs) |
| AI Video Summarizer (internship) | `AI_video_summary` | ❌ No | `requirements.txt` lists 5 packages; the code needs 11 (whisper, transformers, ultralytics, spacy + model are missing). Two empty stray files (`summ`, `summar`) | ✅ `requirements.txt` |
| RAG Chatbot | none found | — | No public repo backs this resume line | Build one, or remove the line |

## Details

### Tomato Leaf Disease Detection ✅ good project, needs 3 fixes
- **Accuracy claim checked:** the notebook shows **97.1% accuracy, weighted F1 0.971, MCC 0.968** after fine-tuning, on 6,682 validation images. "95%+" is true. Say "validation accuracy" in interviews: there is no separate test set.
- **Model file missing:** upload `mobilenetv2_finetuned_model.keras` as a **GitHub Release asset** (free, up to 2 GB) or to **Hugging Face Hub**, and link it in the README. The fixed `app.py` looks for `models/mobilenetv2_finetuned_model.keras` next to the app, or a `MODEL_PATH` environment variable.
- **Default login `admin` / `admin123` and a placeholder secret key** were in the code. Fixed: both now come from environment variables (`ADMIN_PASSWORD`, `SECRET_KEY`). If no password is set, a random one is printed at start-up.
- `instance/site.db` (test uploads with locations) and `__pycache__/` are committed. The new `.gitignore` stops this. Delete them from the repo with `git rm -r --cached instance utils/__pycache__`.

### Employee Attrition ⚠️ works after fix, but rethink the model
- Original model on its own test split: **87% accuracy, but recall for leavers 0.10**. Always guessing "stays" already scores ~84–87%, so the model barely beats that. An interviewer will spot this.
- New `train.py`: logistic regression with balanced class weights. **ROC-AUC 0.81, catches 64% of leavers** (precision 0.35) on a stratified test set. That's a far better story: "I chose recall because missing a leaver costs more than a false alarm."
- App fixes: detects text columns correctly on pandas 3, uses paths relative to the file, and shows the probability of leaving. Tested end-to-end with Streamlit's test runner: no errors.

### AI Video Summarizer ⚠️ install fails
- New `requirements.txt` lists everything the code imports, plus the spaCy model and an ffmpeg note. It can't be fully tested here (the models download from Hugging Face), so test it on your PC once: `pip install -r requirements.txt && python app.py`.
- Delete the empty files `summary/summ` and `summary/summar`. Write a proper README with a screenshot or GIF and the pipeline (Whisper → YOLO → BART → spaCy).

### Profile-level suggestions
- Pin 6 repos on your profile: Job-Finder, Waiter Call Vision, Trend-to-Shorts, Power BI delivery-risk, Tableau energy story, Tomato (after the fix).
- Archive the small/older repos (`watson-to-github*`, `testrepo`) or make them private: they make the profile look unfinished.
