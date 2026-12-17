"""
ML Pipeline for KrishiLens AI (BhashaBench-Krishi).

Reproduces the exact grouped train/test split, FeatureUnion TF-IDF vectorization,
and 4 classical ML models from 06_Machine_Learning.ipynb, saving trained
artifacts with Joblib so predictions never retrain at request time.
"""

from __future__ import annotations

import json
import time
from pathlib import Path

import joblib
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import FeatureUnion
from sklearn.svm import LinearSVC

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "01_Dataset" / "cleaned_dataset.csv"
ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"


def build_vectorizer() -> FeatureUnion:
    """Create the exact word + char_wb TF-IDF FeatureUnion from Notebook 06."""
    return FeatureUnion(
        [
            (
                "word_tfidf",
                TfidfVectorizer(
                    ngram_range=(1, 2),
                    max_features=20000,
                    sublinear_tf=True,
                ),
            ),
            (
                "char_tfidf",
                TfidfVectorizer(
                    analyzer="char_wb",
                    ngram_range=(3, 5),
                    max_features=20000,
                    sublinear_tf=True,
                ),
            ),
        ]
    )


def train_and_save_models(force: bool = False) -> dict:
    """Train all 4 models using StratifiedGroupKFold(n_splits=5) and save artifacts."""
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    meta_path = ARTIFACTS_DIR / "training_metadata.json"

    required_files = [
        ARTIFACTS_DIR / "vectorizer.joblib",
        ARTIFACTS_DIR / "linear_svc.joblib",
        ARTIFACTS_DIR / "logistic_regression.joblib",
        ARTIFACTS_DIR / "dummy_classifier.joblib",
        ARTIFACTS_DIR / "multinomial_nb.joblib",
        meta_path,
    ]
    if not force and all(p.exists() for p in required_files):
        return json.loads(meta_path.read_text(encoding="utf-8"))

    df = pd.read_csv(DATASET_PATH, dtype=str).fillna("")
    sgkf = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=42)
    train_idx, test_idx = next(
        sgkf.split(df["question"], df["subject_domain"], groups=df["question"])
    )

    train_df = df.iloc[train_idx].reset_index(drop=True)
    test_df = df.iloc[test_idx].reset_index(drop=True)

    overlap = len(set(train_df["question"]) & set(test_df["question"]))

    vectorizer = build_vectorizer()
    t0 = time.perf_counter()
    X_train_vec = vectorizer.fit_transform(train_df["question"])
    vec_time_s = round(time.perf_counter() - t0, 4)
    X_test_vec = vectorizer.transform(test_df["question"])

    y_train = train_df["subject_domain"]

    models = {
        "DummyClassifier": (
            "dummy_classifier.joblib",
            DummyClassifier(strategy="most_frequent", random_state=42),
        ),
        "MultinomialNB": (
            "multinomial_nb.joblib",
            MultinomialNB(alpha=0.5),
        ),
        "LogisticRegression": (
            "logistic_regression.joblib",
            LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42),
        ),
        "LinearSVC": (
            "linear_svc.joblib",
            LinearSVC(class_weight="balanced", random_state=42),
        ),
    }

    timings: dict[str, dict[str, float]] = {}
    for name, (filename, clf) in models.items():
        t_train_start = time.perf_counter()
        clf.fit(X_train_vec, y_train)
        train_time_s = round(time.perf_counter() - t_train_start, 4)

        t_pred_start = time.perf_counter()
        _ = clf.predict(X_test_vec)
        infer_time_s = round(time.perf_counter() - t_pred_start, 4)

        timings[name] = {
            "train_time_s": train_time_s,
            "test_infer_time_s": infer_time_s,
        }
        joblib.dump(clf, ARTIFACTS_DIR / filename)

    joblib.dump(vectorizer, ARTIFACTS_DIR / "vectorizer.joblib")

    metadata = {
        "total_records": int(len(df)),
        "train_records": int(len(train_df)),
        "test_records": int(len(test_df)),
        "question_overlap": int(overlap),
        "num_domains": int(df["subject_domain"].nunique()),
        "vectorizer_fit_time_s": vec_time_s,
        "feature_count": int(X_train_vec.shape[1]),
        "timings": timings,
    }
    meta_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    info = train_and_save_models(force=True)
    print(json.dumps(info, indent=2))
