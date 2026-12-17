import React, { useEffect, useState } from 'react';
import { ShieldCheck, Download, CheckCircle2, FileCheck2 } from 'lucide-react';
import { api } from '../api';
import { StatCard, SectionHeader, SkeletonGrid, ErrorBanner } from '../components/SharedUI';

export function PreprocessingPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .statistics()
      .then((res) => setData(res.preprocessing))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeader
          title="Data Preprocessing Lab"
          description="SHA-256 duplicate file detection, missing-value audit, Unicode NFC normalization, and cleaned dataset preview."
          badge="Notebooks 01 & 02"
        />
        <div className="flex gap-2">
          <a
            href={api.exportUrl({ dataset_type: 'raw' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-emerald-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-emerald-950"
          >
            <Download className="w-3.5 h-3.5" /> Raw CSV
          </a>
          <a
            href={api.exportUrl({ dataset_type: 'cleaned' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500"
          >
            <Download className="w-3.5 h-3.5" /> Cleaned CSV
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Raw & Cleaned Rows" value={data.cleaned_rows.toLocaleString()} subtitle={`${data.columns} columns`} icon={FileCheck2} />
        <StatCard title="Missing Values" value={data.missing_values_total} subtitle="Zero nulls across all columns" icon={CheckCircle2} />
        <StatCard title="Exact Duplicate Rows" value={data.exact_duplicate_rows} subtitle="After SHA-256 file deduplication" icon={ShieldCheck} />
        <StatCard title="Duplicate Question Texts" value={data.duplicate_question_texts} subtitle="Retained; handled via StratifiedGroupKFold" accent="amber" />
      </div>

      {/* SHA-256 Verification */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
        <h3 className="text-base font-bold mb-3">SHA-256 Parquet Integrity & Duplicate File Detection</h3>
        <p className="text-xs text-slate-500 mb-4">
          The To_Identify Parquet file shares the exact same SHA-256 digest as the English Parquet file and was excluded before merging.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-emerald-900/50 text-slate-500">
              <tr>
                <th className="py-2 pr-4">Source</th>
                <th className="py-2 pr-4">Filename</th>
                <th className="py-2 pr-4">Size (Bytes)</th>
                <th className="py-2">SHA-256 Digest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/60">
              {data.sha256_checks.map((row) => (
                <tr key={row.file}>
                  <td className="py-2.5 pr-4 font-semibold">{row.file}</td>
                  <td className="py-2.5 pr-4 font-mono">{row.filename}</td>
                  <td className="py-2.5 pr-4">{row.size_bytes.toLocaleString()}</td>
                  <td className="py-2.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">{row.sha256}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cleaned Preview */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
        <h3 className="text-base font-bold mb-3">Cleaned Dataset Preview (Unicode NFC + Whitespace Normalized)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-emerald-900/50 text-slate-500">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Lang</th>
                <th className="py-2 pr-3">Domain</th>
                <th className="py-2 pr-3">Level</th>
                <th className="py-2">Question</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/60">
              {data.preview_cleaned.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 pr-3 font-mono">{r.id}</td>
                  <td className="py-2 pr-3 uppercase">{r.language}</td>
                  <td className="py-2 pr-3">{r.subject_domain}</td>
                  <td className="py-2 pr-3">{r.question_level}</td>
                  <td className="py-2 max-w-md truncate">{r.question}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
