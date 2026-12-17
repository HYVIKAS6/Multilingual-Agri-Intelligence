"""Reusable data preprocessing utilities for BhashaBench-Krishi."""

import hashlib
import re
import unicodedata
from pathlib import Path
import pandas as pd


def compute_sha256(file_path: str | Path) -> str:
    """Compute SHA-256 hash of a file."""
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest().upper()


def normalize_text(text: str) -> str:
    """Apply NFC Unicode normalization and collapse extra whitespace.
    Preserves Devanagari (Hindi) and Latin (English) characters.
    """
    if pd.isna(text):
        return ""
    text = unicodedata.normalize("NFC", str(text))
    text = re.sub(r"\s+", " ", text).strip()
    return text


def load_and_combine_datasets(en_path: str | Path, hi_path: str | Path) -> pd.DataFrame:
    """Load verified English and Hindi Parquet files and combine them."""
    df_en = pd.read_parquet(en_path)
    df_hi = pd.read_parquet(hi_path)
    if "language" not in df_en.columns:
        df_en["language"] = "en"
    if "language" not in df_hi.columns:
        df_hi["language"] = "hi"
    return pd.concat([df_en, df_hi], ignore_index=True)


def clean_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """Clean whitespace and normalize Unicode across text columns."""
    cleaned = df.copy()
    text_cols = [
        "question", "option_a", "option_b", "option_c", "option_d",
        "correct_answer", "language", "subject_domain", "question_type", "question_level"
    ]
    for col in text_cols:
        if col in cleaned.columns:
            cleaned[col] = cleaned[col].apply(normalize_text)
    return cleaned
