import React, { useEffect, useState } from 'react';
import { Search, Download, Eye, EyeOff, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../api';
import { SectionHeader, ErrorBanner } from '../components/SharedUI';

export function ExplorerPage() {
  const [data, setData] = useState(null);
  const [filterOpts, setFilterOpts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [revealed, setRevealed] = useState({});

  const [params, setParams] = useState({
    page: 1,
    page_size: 15,
    language: 'all',
    subject_domain: 'all',
    question_level: 'all',
    question_type: 'all',
    search: '',
  });

  useEffect(() => {
    api.dashboard().then((d) => setFilterOpts(d.filter_options)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .dataset(params)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params]);

  const toggleReveal = (id) =>
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeader
          title="Dataset Explorer"
          description="Browse, search, and filter all 15,405 BhashaBench-Krishi records with backend pagination and CSV export."
        />
        <a
          href={api.exportUrl({ ...params, dataset_type: 'filtered' })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Filtered CSV
        </a>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={params.search}
            onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
            placeholder="Search question text, domain, or ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] text-sm"
          />
        </div>
        <select
          value={params.language}
          onChange={(e) => setParams({ ...params, language: e.target.value, page: 1 })}
          className="rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm"
        >
          <option value="all">All Languages</option>
          {filterOpts?.languages.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <select
          value={params.subject_domain}
          onChange={(e) => setParams({ ...params, subject_domain: e.target.value, page: 1 })}
          className="rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm"
        >
          <option value="all">All Domains</option>
          {filterOpts?.domains.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={params.question_level}
          onChange={(e) => setParams({ ...params, question_level: e.target.value, page: 1 })}
          className="rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm"
        >
          <option value="all">All Difficulties</option>
          {filterOpts?.levels.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Records List */}
      <div className="space-y-3">
        {loading && (
          <div className="p-8 text-center text-sm text-slate-500">Loading records...</div>
        )}
        {!loading &&
          data?.items?.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {row.subject_domain}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-emerald-950 font-medium">
                    {row.language.toUpperCase()}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-emerald-950 font-medium">
                    {row.question_level}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-emerald-950 font-medium">
                    {row.question_type}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-400">ID: {row.id}</span>
              </div>

              <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                {row.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {['a', 'b', 'c', 'd'].map((opt) => {
                  const val = row[`option_${opt}`];
                  if (!val) return null;
                  const isCorrect = revealed[row.id] && row.correct_answer === opt.toUpperCase();
                  return (
                    <div
                      key={opt}
                      className={`p-2.5 rounded-xl border ${
                        isCorrect
                          ? 'border-emerald-500 bg-emerald-500/15 font-semibold text-emerald-800 dark:text-emerald-200'
                          : 'border-slate-200/70 dark:border-emerald-900/40 bg-slate-50/70 dark:bg-[#05130e]/60'
                      }`}
                    >
                      <span className="font-bold mr-1.5">{opt.toUpperCase()}.</span>
                      {val}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => toggleReveal(row.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {revealed[row.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {revealed[row.id] ? `Hide Answer (${row.correct_answer})` : 'Reveal Correct Answer'}
                </button>
              </div>
            </div>
          ))}
      </div>

      {/* Pagination */}
      {data && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500">
            Showing page {data.page} of {data.total_pages} ({data.total.toLocaleString()} total)
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={data.page <= 1}
              onClick={() => setParams({ ...params, page: params.page - 1 })}
              className="p-2 rounded-xl border border-slate-200 dark:border-emerald-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={data.page >= data.total_pages}
              onClick={() => setParams({ ...params, page: params.page + 1 })}
              className="p-2 rounded-xl border border-slate-200 dark:border-emerald-800 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
