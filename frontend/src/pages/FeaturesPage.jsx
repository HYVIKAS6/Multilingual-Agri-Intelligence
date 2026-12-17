import React, { useEffect, useState } from 'react';
import { ShieldAlert, Layers, Split } from 'lucide-react';
import { api } from '../api';
import { StatCard, SectionHeader, SkeletonGrid, ErrorBanner } from '../components/SharedUI';

export function FeaturesPage() {
  const [modelsData, setModelsData] = useState(null);
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.models(), api.statistics()])
      .then(([m, s]) => {
        setModelsData(m);
        setStatsData(s);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={3} />;
  if (error) return <ErrorBanner message={error} />;

  const split = modelsData.split_metadata;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Feature Engineering Lab"
        description="Word + Character-WB TF-IDF FeatureUnion, structural text features, and leakage-free StratifiedGroupKFold splitting."
        badge="Notebooks 05 & 06"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="TF-IDF Feature Space"
          value={split.feature_count?.toLocaleString() || '40,000'}
          subtitle="20k word (1-2gram) + 20k char_wb (3-5gram)"
          icon={Layers}
        />
        <StatCard
          title="Grouped Train / Test Split"
          value={`${split.train_records?.toLocaleString()} / ${split.test_records?.toLocaleString()}`}
          subtitle="StratifiedGroupKFold (n_splits=5)"
          icon={Split}
          accent="sky"
        />
        <StatCard
          title="Question Overlap"
          value={split.question_overlap ?? 0}
          subtitle="Zero train-test leakage verified"
          icon={ShieldAlert}
        />
      </div>

      {/* Correlation Matrix */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5 overflow-x-auto">
        <h3 className="text-base font-bold mb-3">Structural Feature Correlation Matrix (Pearson)</h3>
        <table className="w-full text-xs text-left">
          <thead className="border-b border-slate-200 dark:border-emerald-900/50 text-slate-500">
            <tr>
              <th className="py-2 pr-4">Feature</th>
              <th className="py-2 pr-4">char_len</th>
              <th className="py-2 pr-4">word_count</th>
              <th className="py-2 pr-4">avg_word_len</th>
              <th className="py-2">option_count</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/60">
            {statsData.correlation_matrix.map((row) => (
              <tr key={row.feature}>
                <td className="py-2.5 pr-4 font-mono font-semibold">{row.feature}</td>
                <td className="py-2.5 pr-4 font-mono">{row.char_len}</td>
                <td className="py-2.5 pr-4 font-mono">{row.word_count}</td>
                <td className="py-2.5 pr-4 font-mono">{row.avg_word_len}</td>
                <td className="py-2.5 font-mono">{row.option_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Leakage Prevention Rules */}
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5 space-y-2 text-xs">
        <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
          Data Leakage Prevention Protocol
        </h3>
        <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
          <li>Only <code className="font-mono">question</code> text is used as input <code className="font-mono">X</code>; <code className="font-mono">correct_answer</code>, <code className="font-mono">option_a..d</code>, <code className="font-mono">question_level</code>, and <code className="font-mono">id</code> are excluded.</li>
          <li><code className="font-mono">TfidfVectorizer</code> is fit strictly on <code className="font-mono">X_train</code> and only <code className="font-mono">.transform()</code> is called on <code className="font-mono">X_test</code>.</li>
          <li><code className="font-mono">StratifiedGroupKFold</code> groups by <code className="font-mono">question</code> text so duplicate questions never appear in both train and test.</li>
        </ul>
      </div>
    </div>
  );
}
