"""Reusable visualization utilities for BhashaBench-Krishi."""

from pathlib import Path
import matplotlib.pyplot as plt
import seaborn as sns


def setup_plot_style() -> None:
    """Configure consistent publication-quality plot styling."""
    sns.set_theme(style="whitegrid", context="notebook")
    plt.rcParams["figure.dpi"] = 150
    plt.rcParams["savefig.dpi"] = 300
    plt.rcParams["axes.titlesize"] = 13
    plt.rcParams["axes.labelsize"] = 11


def save_figure(fig: plt.Figure, output_path: str | Path) -> None:
    """Save figure with tight layout and high resolution."""
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(output_path, dpi=300, bbox_inches="tight")
