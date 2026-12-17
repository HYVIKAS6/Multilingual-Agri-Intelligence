import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../api';
import { SectionHeader, SkeletonGrid, ErrorBanner } from '../components/SharedUI';

export function EvaluationPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .evaluation()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;
  if (error) return <ErrorBanner message={error} />;

  const cm = data.confusion_matrix_top10;
  const maxVal = Math.max(...cm.matrix.flat(), 1);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Model Evaluation Center"
        description="LinearSVC confusion matrix (Top 10 domains), per-class classification report across all 25 domains, and error analysis."
        badge="3,081 Test Samples"
      />

      {/* Confusion Matrix */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5 overflow-x-auto">
        <h3 className="text-base font-bold mb-1">Top 10 Domains Confusion Matrix (LinearSVC)</h3>
        <p className="text-xs text-slate-500 mb-4">Rows = True Domain, Columns = Predicted Domain</p>
        <table className="text-[11px] border-collapse">
          <thead>
            <tr>
              <th className="p-1.5 text-left">True \ Pred</th>
              {cm.labels.map((l) => (
                <th key={l} className="p-1.5 font-medium text-center max-w-[80px] truncate" title={l}>
                  {l.slice(0, 10)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cm.matrix.map((row, i) => (
              <tr key={cm.labels[i]}>
                <td className="p-1.5 font-semibold whitespace-nowrap">{cm.labels[i].slice(0, 18)}</td>
                {row.map((val, j) => {
                  const intensity = Math.min(0.85, (val / maxVal) * 0.85 + (val > 0 ? 0.08 : 0));
                  return (
                    <td
                      key={j}
                      className="p-1.5 text-center font-mono border border-slate-200/40 dark:border-emerald-900/30"
                      style={{
                        backgroundColor: val > 0 ? `rgba(16, 185, 129, ${intensity})` : 'transparent',
                      }}
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Per-Class Report */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5 overflow-x-auto">
        <h3 className="text-base font-bold mb-3">Per-Class Classification Report (LinearSVC)</h3>
        <table className="w-full text-xs text-left">
          <thead className="border-b border-slate-200 dark:border-emerald-900/50 text-slate-500">
            <tr>
              <th className="py-2 pr-4">Subject Domain</th>
              <th className="py-2 pr-4">Precision</th>
              <th className="py-2 pr-4">Recall</th>
              <th className="py-2 pr-4">F1-Score</th>
              <th className="py-2">Support</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/60">
            {data.per_class_report.map((r) => (
              <tr key={r.domain}>
                <td className="py-2 pr-4 font-medium">{r.domain}</td>
                <td className="py-2 pr-4">{r.precision}%</td>
                <td className="py-2 pr-4">{r.recall}%</td>
                <td className="py-2 pr-4 font-semibold">{r.f1_score}%</td>
                <td className="py-2">{r.support}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Correct vs Incorrect Examples */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4" /> Sample Correct Predictions
          </h3>
          {data.correct_examples.map((ex, i) => (
            <div key={i} className="text-xs p-2.5 rounded-xl bg-white/80 dark:bg-[#05130e]/70 flex justify-between">
              <span className="uppercase font-mono text-slate-400">{ex.language}</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">{ex.y_true}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2 text-rose-700 dark:text-rose-300">
            <XCircle className="w-4 h-4" /> Sample Misclassifications
          </h3>
          {data.incorrect_examples.map((ex, i) => (
            <div key={i} className="text-xs p-2.5 rounded-xl bg-white/80 dark:bg-[#05130e]/70 flex justify-between gap-2">
              <span className="uppercase font-mono text-slate-400">{ex.language}</span>
              <span>True: <b>{ex.y_true}</b></span>
              <span className="text-rose-600 dark:text-rose-400">Pred: <b>{ex.LinearSVC}</b></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
