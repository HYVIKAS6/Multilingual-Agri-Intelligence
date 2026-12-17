import React, { useEffect, useState } from 'react';
import { Database, Languages, Layers, FileText, RotateCcw } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { api } from '../api';
import { StatCard, SectionHeader, SkeletonGrid, ErrorBanner } from '../components/SharedUI';

const COLORS = ['#10b981', '#059669', '#0d9488', '#f59e0b', '#6366f1', '#ec4899'];

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    language: 'all',
    subject_domain: 'all',
    question_level: 'all',
    question_type: 'all',
  });

  const fetchDashboard = (currentFilters) => {
    setLoading(true);
    setError(null);
    api
      .dashboard(currentFilters)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard(filters);
  }, [filters]);

  const resetFilters = () =>
    setFilters({
      language: 'all',
      subject_domain: 'all',
      question_level: 'all',
      question_type: 'all',
    });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Intelligence Dashboard"
        description="Real-time analytics computed directly from BhashaBench-Krishi (cleaned_dataset.csv)."
        badge="15,405 Records"
      />

      {/* Dynamic Filters */}
      {data?.filter_options && (
        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Language</label>
            <select
              value={filters.language}
              onChange={(e) => setFilters({ ...filters, language: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm"
            >
              <option value="all">All Languages</option>
              {data.filter_options.languages.map((l) => (
                <option key={l} value={l}>
                  {l === 'en' ? 'English (en)' : l === 'hi' ? 'Hindi (hi)' : l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Domain</label>
            <select
              value={filters.subject_domain}
              onChange={(e) => setFilters({ ...filters, subject_domain: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm"
            >
              <option value="all">All 25 Domains</option>
              {data.filter_options.domains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Difficulty</label>
            <select
              value={filters.question_level}
              onChange={(e) => setFilters({ ...filters, question_level: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm"
            >
              <option value="all">All Levels</option>
              {data.filter_options.levels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Question Type</label>
            <select
              value={filters.question_type}
              onChange={(e) => setFilters({ ...filters, question_type: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm"
            >
              <option value="all">All Types</option>
              {data.filter_options.types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-emerald-950 hover:bg-slate-200 dark:hover:bg-emerald-900 text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={() => fetchDashboard(filters)} />}
      {loading && !data && <SkeletonGrid count={4} />}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Filtered Records"
              value={data.summary.total_records.toLocaleString()}
              subtitle={`Avg ${data.summary.avg_word_count} words / question`}
              icon={Database}
            />
            <StatCard
              title="English (en)"
              value={data.summary.english_records.toLocaleString()}
              subtitle="Primary corpus language"
              icon={Languages}
              accent="sky"
            />
            <StatCard
              title="Hindi (hi)"
              value={data.summary.hindi_records.toLocaleString()}
              subtitle="Devanagari script"
              icon={Languages}
              accent="amber"
            />
            <StatCard
              title="Active Domains"
              value={data.summary.num_domains}
              subtitle={`Avg ${data.summary.avg_char_len} chars`}
              icon={Layers}
              accent="violet"
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Difficulty Donut */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
              <h3 className="text-base font-bold mb-4">Question Difficulty Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.difficulty_distribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {data.difficulty_distribution.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Question Type Donut */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
              <h3 className="text-base font-bold mb-4">Question Type Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.question_type_distribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {data.question_type_distribution.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[(idx + 2) % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Language-wise Domain Distribution */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
            <h3 className="text-base font-bold mb-1">Language-wise Top 12 Domains</h3>
            <p className="text-xs text-slate-500 mb-4">
              Stacked comparison of English vs Hindi question counts per agricultural domain
            </p>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.language_domain_distribution} margin={{ bottom: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis
                    dataKey="domain"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend verticalAlign="top" />
                  <Bar dataKey="en" name="English" stackId="a" fill="#10b981" />
                  <Bar dataKey="hi" name="Hindi" stackId="a" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
