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
import { StatCard, SectionHeader, SkeletonGrid, ErrorBanner } from '../components/SharedUI';
import { Languages, AlertTriangle } from 'lucide-react';

export function LanguagesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [focusLang, setFocusLang] = useState('both');

  useEffect(() => {
    api
      .languages()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Multilingual Language Analytics"
        description="Comparing English (12,648) and Hindi (2,757) agricultural knowledge coverage, difficulty, and format distributions."
        badge="82.1% EN vs 17.9% HI"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="English Coverage"
          value={`${data.counts.en_pct}%`}
          subtitle={`${data.counts.en.toLocaleString()} records • ${data.counts.en_domains_covered} domains`}
          icon={Languages}
        />
        <StatCard
          title="Hindi Coverage"
          value={`${data.counts.hi_pct}%`}
          subtitle={`${data.counts.hi.toLocaleString()} records • ${data.counts.hi_domains_covered} domains`}
          icon={Languages}
          accent="amber"
        />
        <StatCard
          title="Agronomy Share (EN)"
          value={`${data.agronomy_concentration.en_pct}%`}
          subtitle="Dominant subject in English"
        />
        <StatCard
          title="Agronomy Share (HI)"
          value={`${data.agronomy_concentration.hi_pct}%`}
          subtitle="Higher concentration in Hindi"
          accent="amber"
        />
      </div>

      {/* Language Switcher */}
      <div className="flex items-center gap-2">
        {['both', 'en', 'hi'].map((l) => (
          <button
            key={l}
            onClick={() => setFocusLang(l)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              focusLang === l
                ? 'bg-emerald-600 text-white'
                : 'bg-white dark:bg-[#0a1f18] border border-slate-200 dark:border-emerald-900/50'
            }`}
          >
            {l === 'both' ? 'Compare Both' : l === 'en' ? 'English Only' : 'Hindi Only'}
          </button>
        ))}
      </div>

      {/* Domain Percentage Comparison */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
        <h3 className="text-base font-bold mb-4">Within-Language Domain Share (%) — Top 12</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.domain_comparison.slice(0, 12)} margin={{ bottom: 55 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
              <XAxis dataKey="domain" angle={-25} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
              <YAxis unit="%" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend verticalAlign="top" />
              {(focusLang === 'both' || focusLang === 'en') && (
                <Bar dataKey="en_pct" name="English (%)" fill="#10b981" />
              )}
              {(focusLang === 'both' || focusLang === 'hi') && (
                <Bar dataKey="hi_pct" name="Hindi (%)" fill="#f59e0b" />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Difficulty & Format Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
          <h3 className="text-base font-bold mb-4">Difficulty Level Comparison (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.level_comparison}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="level" tick={{ fontSize: 12 }} />
                <YAxis unit="%" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="en_pct" name="English (%)" fill="#10b981" />
                <Bar dataKey="hi_pct" name="Hindi (%)" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5">
          <h3 className="text-base font-bold mb-4">Question Format Comparison (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.type_comparison}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                <YAxis unit="%" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="en_pct" name="English (%)" fill="#10b981" />
                <Bar dataKey="hi_pct" name="Hindi (%)" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Coverage Gaps */}
      {data.coverage_gaps.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <h3 className="text-sm font-bold flex items-center gap-2 text-amber-800 dark:text-amber-300 mb-2">
            <AlertTriangle className="w-4 h-4" />
            Hindi Knowledge Coverage Gaps ({data.coverage_gaps.length} domains with 0 Hindi records)
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.coverage_gaps.map((g) => (
              <span
                key={g.domain}
                className="px-3 py-1 rounded-lg text-xs font-medium bg-white/70 dark:bg-black/30"
              >
                {g.domain} ({g.en_count} EN)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
