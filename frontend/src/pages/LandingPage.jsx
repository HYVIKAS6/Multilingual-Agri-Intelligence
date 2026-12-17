import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sprout,
  ArrowRight,
  Sparkles,
  LayoutDashboard,
  Database,
  Languages,
  Layers,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api } from '../api';

export function LandingPage({ onNavigate }) {
  const [previewData, setPreviewData] = useState(null);

  useEffect(() => {
    api.dashboard().then(setPreviewData).catch(() => {});
  }, []);

  const stats = [
    { label: 'Total Records', value: '15,405', icon: Database, note: 'Verified BhashaBench-Krishi' },
    { label: 'English Questions', value: '12,648', icon: Languages, note: '82.1% of corpus (25 domains)' },
    { label: 'Hindi Questions', value: '2,757', icon: Languages, note: '17.9% of corpus (20 domains)' },
    { label: 'Best Model (LinearSVC)', value: '55.79%', icon: Award, note: 'Macro F1: 48.97% | Weighted F1: 55.82%' },
  ];

  const topDomains = previewData?.domain_distribution?.slice(0, 6) || [
    { domain: 'Agronomy', count: 5080 },
    { domain: 'Horticulture', count: 2070 },
    { domain: 'Soil Science', count: 1355 },
    { domain: 'Agricultural Extension Education', count: 775 },
    { domain: 'Entomology', count: 700 },
    { domain: 'General Knowledge & Reasoning', count: 660 },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#0f3d2e] text-white p-8 sm:p-12 shadow-xl border border-emerald-700/40"
      >
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
            <Sprout className="w-3.5 h-3.5" />
            <span>BhashaBench-Krishi • BharatGen AI / AIKosh</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            KrishiLens AI
            <span className="block text-emerald-300 text-xl sm:text-2xl font-semibold mt-2">
              Multilingual Agricultural Intelligence Platform
            </span>
          </h1>

          <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed max-w-2xl">
            Production-ready Data Science and Machine Learning platform built on 15,405
            English and Hindi agricultural questions across 25 subject domains. Explore
            statistical tests, leakage-free TF-IDF feature engineering, and live LinearSVC
            / Logistic Regression domain classification.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors shadow-lg shadow-emerald-950/30"
            >
              <LayoutDashboard className="w-4 h-4" />
              Launch Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('classifier')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm backdrop-blur-md transition-colors"
            >
              <Sparkles className="w-4 h-4 text-emerald-300" />
              Try AI Classifier
            </button>
          </div>
        </div>
      </motion.section>

      {/* Animated Dataset Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {s.label}
                </span>
                <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                {s.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.note}</p>
            </motion.div>
          );
        })}
      </section>

      {/* Interactive Preview Chart */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-6 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Top Agricultural Subject Domains
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live distribution from cleaned_dataset.csv (15,405 records)
            </p>
          </div>
          <button
            onClick={() => onNavigate('explorer')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Explore all 25 domains →
          </button>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topDomains} layout="vertical" margin={{ left: 20, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="domain" type="category" width={180} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#064e3b',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
