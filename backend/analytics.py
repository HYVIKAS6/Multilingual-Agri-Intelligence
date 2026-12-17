"""
Analytics and data service for KrishiLens AI (BhashaBench-Krishi).

All statistics, distributions, Chi-square tests, and evaluation metrics are
computed directly from the actual project dataset and model result files.
"""

from __future__ import annotations

import hashlib
import json
import math
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from scipy.stats import chi2_contingency, chisquare
from sklearn.metrics import classification_report, confusion_matrix

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "01_Dataset"
CLEANED_CSV = DATASET_DIR / "cleaned_dataset.csv"
RAW_CSV = DATASET_DIR / "raw_dataset.csv"
RESULTS_DIR = BASE_DIR / "05_Model_Results"
EVAL_CSV = RESULTS_DIR / "evaluation_metrics.csv"
RESULTS_TXT = RESULTS_DIR / "model_results.txt"
TEST_PRED_CSV = RESULTS_DIR / "test_predictions.csv"
ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"


def _compute_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest().upper()


@lru_cache(maxsize=1)
def get_cleaned_df() -> pd.DataFrame:
    df = pd.read_csv(CLEANED_CSV, dtype=str).fillna("")
    df["char_len"] = df["question"].str.len()
    df["word_count"] = df["question"].str.split().str.len()
    df["avg_word_len"] = (
        df["char_len"] / df["word_count"].replace(0, np.nan)
    ).fillna(0.0)
    opt_cols = ["option_a", "option_b", "option_c", "option_d"]
    df["option_count"] = sum((df[c].str.strip() != "").astype(int) for c in opt_cols)
    return df


@lru_cache(maxsize=1)
def get_raw_df() -> pd.DataFrame:
    return pd.read_csv(RAW_CSV, dtype=str).fillna("")


@lru_cache(maxsize=1)
def get_test_predictions_df() -> pd.DataFrame:
    return pd.read_csv(TEST_PRED_CSV, dtype=str).fillna("")


def _filter_df(
    df: pd.DataFrame,
    language: str | None = None,
    subject_domain: str | None = None,
    question_level: str | None = None,
    question_type: str | None = None,
    search: str | None = None,
) -> pd.DataFrame:
    filtered = df
    if language and language != "all":
        filtered = filtered[filtered["language"] == language]
    if subject_domain and subject_domain != "all":
        filtered = filtered[filtered["subject_domain"] == subject_domain]
    if question_level and question_level != "all":
        filtered = filtered[filtered["question_level"] == question_level]
    if question_type and question_type != "all":
        filtered = filtered[filtered["question_type"] == question_type]
    if search:
        q = search.strip()
        if q:
            mask = (
                filtered["question"].str.contains(q, case=False, regex=False)
                | filtered["subject_domain"].str.contains(q, case=False, regex=False)
                | filtered["id"].str.contains(q, case=False, regex=False)
            )
            filtered = filtered[mask]
    return filtered


def get_dashboard_data(
    language: str | None = None,
    subject_domain: str | None = None,
    question_level: str | None = None,
    question_type: str | None = None,
) -> dict[str, Any]:
    full_df = get_cleaned_df()
    df = _filter_df(
        full_df,
        language=language,
        subject_domain=subject_domain,
        question_level=question_level,
        question_type=question_type,
    )

    lang_counts = df["language"].value_counts().to_dict()
    level_counts = df["question_level"].value_counts().to_dict()
    type_counts = df["question_type"].value_counts().to_dict()
    domain_counts = df["subject_domain"].value_counts()

    # Language-wise domain distribution for top 12 domains
    top_domains = domain_counts.head(12).index.tolist()
    lang_domain_ct = pd.crosstab(
        df[df["subject_domain"].isin(top_domains)]["subject_domain"],
        df[df["subject_domain"].isin(top_domains)]["language"],
    )
    lang_domain_list = []
    for dom in top_domains:
        en_c = int(lang_domain_ct.loc[dom, "en"]) if "en" in lang_domain_ct.columns and dom in lang_domain_ct.index else 0
        hi_c = int(lang_domain_ct.loc[dom, "hi"]) if "hi" in lang_domain_ct.columns and dom in lang_domain_ct.index else 0
        lang_domain_list.append({"domain": dom, "en": en_c, "hi": hi_c, "total": en_c + hi_c})

    return {
        "summary": {
            "total_records": int(len(df)),
            "english_records": int(lang_counts.get("en", 0)),
            "hindi_records": int(lang_counts.get("hi", 0)),
            "num_domains": int(df["subject_domain"].nunique()),
            "avg_char_len": round(float(df["char_len"].mean()), 2) if len(df) else 0.0,
            "avg_word_count": round(float(df["word_count"].mean()), 2) if len(df) else 0.0,
        },
        "filter_options": {
            "languages": sorted(full_df["language"].unique().tolist()),
            "domains": sorted(full_df["subject_domain"].unique().tolist()),
            "levels": sorted(full_df["question_level"].unique().tolist()),
            "types": sorted(full_df["question_type"].unique().tolist()),
        },
        "difficulty_distribution": [
            {"name": k, "value": int(v)} for k, v in level_counts.items()
        ],
        "question_type_distribution": [
            {"name": k, "value": int(v)} for k, v in type_counts.items()
        ],
        "domain_distribution": [
            {"domain": k, "count": int(v)} for k, v in domain_counts.items()
        ],
        "language_domain_distribution": lang_domain_list,
    }


def get_dataset_page(
    page: int = 1,
    page_size: int = 20,
    language: str | None = None,
    subject_domain: str | None = None,
    question_level: str | None = None,
    question_type: str | None = None,
    search: str | None = None,
) -> dict[str, Any]:
    df = _filter_df(
        get_cleaned_df(),
        language=language,
        subject_domain=subject_domain,
        question_level=question_level,
        question_type=question_type,
        search=search,
    )
    total = int(len(df))
    total_pages = max(1, math.ceil(total / page_size))
    page = max(1, min(page, total_pages))
    start = (page - 1) * page_size
    end = start + page_size

    cols = [
        "id",
        "question",
        "option_a",
        "option_b",
        "option_c",
        "option_d",
        "correct_answer",
        "language",
        "subject_domain",
        "question_type",
        "question_level",
    ]
    records = df.iloc[start:end][cols].to_dict(orient="records")
    return {
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": total_pages,
        "items": records,
    }


@lru_cache(maxsize=1)
def get_languages_analysis() -> dict[str, Any]:
    df = get_cleaned_df()
    en_df = df[df["language"] == "en"]
    hi_df = df[df["language"] == "hi"]

    all_domains = sorted(df["subject_domain"].unique().tolist())
    en_domains = en_df["subject_domain"].value_counts().to_dict()
    hi_domains = hi_df["subject_domain"].value_counts().to_dict()

    domain_comparison = []
    coverage_gaps = []
    for dom in all_domains:
        en_c = int(en_domains.get(dom, 0))
        hi_c = int(hi_domains.get(dom, 0))
        en_pct = round((en_c / len(en_df)) * 100, 2) if len(en_df) else 0.0
        hi_pct = round((hi_c / len(hi_df)) * 100, 2) if len(hi_df) else 0.0
        domain_comparison.append(
            {
                "domain": dom,
                "en_count": en_c,
                "hi_count": hi_c,
                "en_pct": en_pct,
                "hi_pct": hi_pct,
            }
        )
        if hi_c == 0:
            coverage_gaps.append({"domain": dom, "en_count": en_c, "hi_count": 0})

    level_ct = pd.crosstab(df["question_level"], df["language"], normalize="columns") * 100
    level_comp = [
        {
            "level": lvl,
            "en_pct": round(float(level_ct.loc[lvl, "en"]), 2) if "en" in level_ct.columns else 0.0,
            "hi_pct": round(float(level_ct.loc[lvl, "hi"]), 2) if "hi" in level_ct.columns else 0.0,
        }
        for lvl in level_ct.index
    ]

    type_ct = pd.crosstab(df["question_type"], df["language"], normalize="columns") * 100
    type_comp = [
        {
            "type": qt,
            "en_pct": round(float(type_ct.loc[qt, "en"]), 2) if "en" in type_ct.columns else 0.0,
            "hi_pct": round(float(type_ct.loc[qt, "hi"]), 2) if "hi" in type_ct.columns else 0.0,
        }
        for qt in type_ct.index
    ]

    return {
        "counts": {
            "en": int(len(en_df)),
            "hi": int(len(hi_df)),
            "en_pct": round(len(en_df) / len(df) * 100, 2),
            "hi_pct": round(len(hi_df) / len(df) * 100, 2),
            "en_domains_covered": int(en_df["subject_domain"].nunique()),
            "hi_domains_covered": int(hi_df["subject_domain"].nunique()),
        },
        "agronomy_concentration": {
            "en_pct": round(en_domains.get("Agronomy", 0) / len(en_df) * 100, 2),
            "hi_pct": round(hi_domains.get("Agronomy", 0) / len(hi_df) * 100, 2),
        },
        "domain_comparison": sorted(
            domain_comparison, key=lambda x: x["en_count"] + x["hi_count"], reverse=True
        ),
        "coverage_gaps": coverage_gaps,
        "level_comparison": level_comp,
        "type_comparison": type_comp,
    }


@lru_cache(maxsize=1)
def get_domains_data() -> dict[str, Any]:
    df = get_cleaned_df()
    domains = []
    for dom, grp in df.groupby("subject_domain"):
        en_c = int((grp["language"] == "en").sum())
        hi_c = int((grp["language"] == "hi").sum())
        sample_en = grp[grp["language"] == "en"]["question"].head(1).tolist()
        sample_hi = grp[grp["language"] == "hi"]["question"].head(1).tolist()
        domains.append(
            {
                "domain": dom,
                "total": int(len(grp)),
                "en": en_c,
                "hi": hi_c,
                "sample_en": sample_en[0] if sample_en else None,
                "sample_hi": sample_hi[0] if sample_hi else None,
            }
        )
    domains.sort(key=lambda x: x["total"], reverse=True)
    return {"total_domains": len(domains), "domains": domains}


def _describe_series(s: pd.Series) -> dict[str, float]:
    q1 = float(s.quantile(0.25))
    q3 = float(s.quantile(0.75))
    return {
        "count": int(s.count()),
        "mean": round(float(s.mean()), 2),
        "median": round(float(s.median()), 2),
        "mode": round(float(s.mode().iloc[0]), 2) if not s.mode().empty else 0.0,
        "variance": round(float(s.var()), 2),
        "std": round(float(s.std()), 2),
        "min": round(float(s.min()), 2),
        "q1": round(q1, 2),
        "q3": round(q3, 2),
        "iqr": round(q3 - q1, 2),
        "max": round(float(s.max()), 2),
    }


@lru_cache(maxsize=1)
def get_statistics_and_preprocessing() -> dict[str, Any]:
    df = get_cleaned_df()
    raw_df = get_raw_df()

    # Descriptive stats
    desc = {
        "overall": {
            "char_len": _describe_series(df["char_len"]),
            "word_count": _describe_series(df["word_count"]),
            "avg_word_len": _describe_series(df["avg_word_len"]),
            "option_count": _describe_series(df["option_count"]),
        },
        "en": {
            "char_len": _describe_series(df[df["language"] == "en"]["char_len"]),
            "word_count": _describe_series(df[df["language"] == "en"]["word_count"]),
        },
        "hi": {
            "char_len": _describe_series(df[df["language"] == "hi"]["char_len"]),
            "word_count": _describe_series(df[df["language"] == "hi"]["word_count"]),
        },
    }

    # Chi-square tests
    ct_lvl = pd.crosstab(df["language"], df["question_level"])
    chi2_lvl, p_lvl, dof_lvl, _ = chi2_contingency(ct_lvl)
    n_lvl = ct_lvl.values.sum()
    cramers_lvl = math.sqrt(chi2_lvl / (n_lvl * (min(ct_lvl.shape) - 1)))

    ct_type = pd.crosstab(df["language"], df["question_type"])
    chi2_type, p_type, dof_type, _ = chi2_contingency(ct_type)
    n_type = ct_type.values.sum()
    cramers_type = math.sqrt(chi2_type / (n_type * (min(ct_type.shape) - 1)))

    mcq_df = df[df["question_type"] == "MCQ"]
    ans_counts = mcq_df["correct_answer"].value_counts().reindex(["A", "B", "C", "D"], fill_value=0)
    chi2_ans, p_ans = chisquare(ans_counts.values)

    # Correlation matrix
    corr_cols = ["char_len", "word_count", "avg_word_len", "option_count"]
    corr_df = df[corr_cols].corr().fillna(0.0).round(4)
    correlation_matrix = [
        {"feature": row, **{col: float(corr_df.loc[row, col]) for col in corr_cols}}
        for row in corr_cols
    ]

    # Length histogram bins (0 to 350)
    bins = list(range(0, 360, 25))
    hist_data = []
    en_lens = df[df["language"] == "en"]["char_len"]
    hi_lens = df[df["language"] == "hi"]["char_len"]
    for i in range(len(bins) - 1):
        lo, hi = bins[i], bins[i + 1]
        hist_data.append(
            {
                "range": f"{lo}-{hi}",
                "en": int(((en_lens >= lo) & (en_lens < hi)).sum()),
                "hi": int(((hi_lens >= lo) & (hi_lens < hi)).sum()),
            }
        )

    # Preprocessing & SHA-256 verification
    en_pq = DATASET_DIR / "English" / "test-00000-of-00001.parquet"
    hi_pq = DATASET_DIR / "Hindi" / "test-00000-of-00001 (2).parquet"
    dup_pq = DATASET_DIR / "To_Identify" / "test-00000-of-00001 (1).parquet"

    sha_checks = []
    for label, p in [("English Parquet", en_pq), ("Hindi Parquet", hi_pq), ("To_Identify Parquet", dup_pq)]:
        if p.exists():
            sha_checks.append(
                {
                    "file": label,
                    "filename": p.name,
                    "size_bytes": p.stat().st_size,
                    "sha256": _compute_sha256(p),
                }
            )

    preprocessing = {
        "raw_rows": int(len(raw_df)),
        "cleaned_rows": int(len(df)),
        "columns": int(len(df.columns) - 4),  # excluding engineered cols
        "missing_values_total": int(raw_df.isna().sum().sum()),
        "exact_duplicate_rows": int(df.duplicated(subset=raw_df.columns.tolist()).sum()),
        "duplicate_question_texts": int(df["question"].duplicated().sum()),
        "sha256_checks": sha_checks,
        "preview_cleaned": df.head(5)[["id", "language", "subject_domain", "question_level", "question_type", "question"]].to_dict(orient="records"),
    }

    return {
        "descriptive_stats": desc,
        "chi_square_tests": [
            {
                "name": "Language vs Question Difficulty (question_level)",
                "chi2": round(float(chi2_lvl), 4),
                "p_value": float(p_lvl),
                "dof": int(dof_lvl),
                "cramers_v": round(float(cramers_lvl), 4),
                "significant": bool(p_lvl < 0.001),
            },
            {
                "name": "Language vs Question Format (question_type)",
                "chi2": round(float(chi2_type), 4),
                "p_value": float(p_type),
                "dof": int(dof_type),
                "cramers_v": round(float(cramers_type), 4),
                "significant": bool(p_type < 0.001),
            },
            {
                "name": "MCQ Correct Answer Positional Uniformity (A/B/C/D)",
                "chi2": round(float(chi2_ans), 4),
                "p_value": float(p_ans),
                "dof": 3,
                "cramers_v": None,
                "significant": bool(p_ans < 0.001),
            },
        ],
        "answer_distribution": [
            {"option": k, "count": int(v)} for k, v in ans_counts.items()
        ],
        "correlation_matrix": correlation_matrix,
        "length_histogram": hist_data,
        "preprocessing": preprocessing,
    }


@lru_cache(maxsize=1)
def get_models_comparison() -> dict[str, Any]:
    eval_df = pd.read_csv(EVAL_CSV)
    meta_path = ARTIFACTS_DIR / "training_metadata.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
    timings = meta.get("timings", {})

    models = []
    for _, row in eval_df.iterrows():
        name = str(row["Model"])
        t = timings.get(name, {})
        models.append(
            {
                "model": name,
                "accuracy": round(float(row["Accuracy"]) * 100, 2),
                "precision_macro": round(float(row["Precision_Macro"]) * 100, 2),
                "recall_macro": round(float(row["Recall_Macro"]) * 100, 2),
                "f1_macro": round(float(row["F1_Macro"]) * 100, 2),
                "f1_weighted": round(float(row["F1_Weighted"]) * 100, 2),
                "train_time_s": t.get("train_time_s"),
                "test_infer_time_s": t.get("test_infer_time_s"),
            }
        )

    # Parse language-wise table from model_results.txt
    lang_wise = []
    if RESULTS_TXT.exists():
        txt = RESULTS_TXT.read_text(encoding="utf-8")
        pattern = re.compile(r"^\s*(en|hi)\s+(DummyClassifier|MultinomialNB|LogisticRegression|LinearSVC)\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)", re.MULTILINE)
        for m in pattern.finditer(txt):
            lang_wise.append(
                {
                    "language": m.group(1),
                    "model": m.group(2),
                    "accuracy": round(float(m.group(3)) * 100, 2),
                    "f1_macro": round(float(m.group(4)) * 100, 2),
                    "f1_weighted": round(float(m.group(5)) * 100, 2),
                }
            )

    return {
        "best_model": "LinearSVC",
        "models": models,
        "language_wise": lang_wise,
        "split_metadata": {
            "total_records": meta.get("total_records", 15405),
            "train_records": meta.get("train_records"),
            "test_records": meta.get("test_records"),
            "question_overlap": meta.get("question_overlap", 0),
            "feature_count": meta.get("feature_count", 40000),
            "vectorizer_fit_time_s": meta.get("vectorizer_fit_time_s"),
        },
    }


@lru_cache(maxsize=1)
def get_evaluation_details() -> dict[str, Any]:
    pred_df = get_test_predictions_df()
    y_true = pred_df["y_true"]
    y_pred = pred_df["LinearSVC"]

    report = classification_report(y_true, y_pred, output_dict=True, zero_division=0)
    per_class = []
    for label, metrics in report.items():
        if label in ("accuracy", "macro avg", "weighted avg"):
            continue
        per_class.append(
            {
                "domain": label,
                "precision": round(float(metrics["precision"]) * 100, 2),
                "recall": round(float(metrics["recall"]) * 100, 2),
                "f1_score": round(float(metrics["f1-score"]) * 100, 2),
                "support": int(metrics["support"]),
            }
        )
    per_class.sort(key=lambda x: x["support"], reverse=True)

    # Top 10 domains confusion matrix
    top10 = y_true.value_counts().head(10).index.tolist()
    mask = y_true.isin(top10) & y_pred.isin(top10)
    cm = confusion_matrix(y_true[mask], y_pred[mask], labels=top10)
    cm_data = {
        "labels": top10,
        "matrix": cm.tolist(),
    }

    # Sample correct and incorrect predictions
    correct_samples = pred_df[pred_df["y_true"] == pred_df["LinearSVC"]].head(6).to_dict(orient="records")
    incorrect_samples = pred_df[pred_df["y_true"] != pred_df["LinearSVC"]].head(6).to_dict(orient="records")

    return {
        "per_class_report": per_class,
        "confusion_matrix_top10": cm_data,
        "correct_examples": correct_samples,
        "incorrect_examples": incorrect_samples,
    }
