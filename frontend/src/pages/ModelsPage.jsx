import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '../api';
import { SectionHeader, SkeletonGrid, ErrorBanner } from '../components/SharedUI';

export function ModelsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .models()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Machine Learning Model Arena"
        description="Verified side-by-side comparison of DummyClassifier, MultinomialNB, LogisticRegression, and LinearSVC on the 3,081-record test split."
        badge="Best: LinearSVC (55.79%)"
      />

      {/* Metrics Table */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b border-slate-200 dark:border-emerald-900/50 text-slate-500">
            <tr>
              <th className="py-2 pr-4">Model</th>
              <th className="py-2 pr-4">Accuracy</th>
              <th className="py-2 pr-4">Macro Precision</th>
              <th className="py-2 pr-4">Macro Recall</th>
              <th className="py-2 pr-4">Macro F1</th>
              <th className="py-2 pr-4">Weighted F1</th>
              <th className="py-2 pr-4">Train Time</th>
              <th className="py-2">Test Infer Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/60">
            {data.models.map((m) => {
              const isBest = m.model === data.best_model;
              return (
                <tr
                  key={m.model}
                  className={isBest ? 'bg-emerald-500/10 font-semibold' : ''}
                >
                  <td className="py-3 pr-4 flex items-center gap-2">
                    {isBest && <Trophy className="w-4 h-4 text-amber-500" />}
                    <span>{m.model}</span>
                  </td>
                  <td className="py-3 pr-4">{m.accuracy}%</td>
                  <td className="py-3 pr-4">{m.precision_macro}%</td>
                  <td className="py-3 pr-4">{m.recall_macro}%</td>
                  <td className="py-3 pr-4">{m.f1_macro}%</td>
                  <td className="py-3 pr-4">{m.f1_weighted}%</td>
                  <td className="py-3 pr-4 font-mono">{m.train_time_s ?? '—'} s</td>
                  <td className="py-3 font-mono">{m.test_infer_time_s ?? '—'} s</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Comparison Chart */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
        <h3 className="text-base font-bold mb-4">Model Performance Comparison (%)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.models}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
              <XAxis dataKey="model" tick={{ fontSize: 12 }} />
              <YAxis unit="%" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="accuracy" name="Accuracy (%)" fill="#10b981" />
              <Bar dataKey="f1_macro" name="Macro F1 (%)" fill="#0d9488" />
              <Bar dataKey="f1_weighted" name="Weighted F1 (%)" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
