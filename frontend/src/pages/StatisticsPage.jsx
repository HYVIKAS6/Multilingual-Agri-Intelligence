import React, { useEffect, useState } from 'react';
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

export function StatisticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .statistics()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;
  if (error) return <ErrorBanner message={error} />;

  const overall = data.descriptive_stats.overall;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Statistical Analysis Lab"
        description="Descriptive statistics, Chi-square hypothesis tests, question-length distributions, and feature correlations."
        badge="Notebook 03 & 04"
      />

      {/* Chi-Square Tests */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
        <h3 className="text-base font-bold mb-3">Chi-Square Hypothesis Tests</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.chi_square_tests.map((t) => (
            <div
              key={t.name}
              className="p-4 rounded-xl border border-slate-200/70 dark:border-emerald-900/40 bg-slate-50/70 dark:bg-[#05130e]/60 space-y-2"
            >
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{t.name}</p>
              <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                <p>χ² = <span className="font-mono font-semibold">{t.chi2}</span> (dof = {t.dof})</p>
                <p>p-value = <span className="font-mono font-semibold">{t.p_value.toExponential(2)}</span></p>
                {t.cramers_v !== null && (
                  <p>Cramér&apos;s V = <span className="font-mono font-semibold">{t.cramers_v}</span></p>
                )}
              </div>
              <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                {t.significant ? 'Statistically Significant (p < 0.001)' : 'Not Significant'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Descriptive Stats Table */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5 overflow-x-auto">
        <h3 className="text-base font-bold mb-3">Descriptive Statistics (Overall Corpus)</h3>
        <table className="w-full text-xs text-left">
          <thead className="border-b border-slate-200 dark:border-emerald-900/50 text-slate-500">
            <tr>
              <th className="py-2 pr-4">Feature</th>
              <th className="py-2 pr-4">Mean</th>
              <th className="py-2 pr-4">Median</th>
              <th className="py-2 pr-4">Std Dev</th>
              <th className="py-2 pr-4">Min</th>
              <th className="py-2 pr-4">Q1 / Q3</th>
              <th className="py-2">Max</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/60">
            {Object.entries(overall).map(([feat, s]) => (
              <tr key={feat}>
                <td className="py-2.5 pr-4 font-mono font-semibold">{feat}</td>
                <td className="py-2.5 pr-4">{s.mean}</td>
                <td className="py-2.5 pr-4">{s.median}</td>
                <td className="py-2.5 pr-4">{s.std}</td>
                <td className="py-2.5 pr-4">{s.min}</td>
                <td className="py-2.5 pr-4">{s.q1} / {s.q3}</td>
                <td className="py-2.5">{s.max}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
          <h3 className="text-base font-bold mb-4">Question Character Length Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.length_histogram}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="range" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="en" name="English" fill="#10b981" />
                <Bar dataKey="hi" name="Hindi" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
          <h3 className="text-base font-bold mb-4">MCQ Correct Answer Position (A/B/C/D)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.answer_distribution}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="option" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" name="Questions" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
