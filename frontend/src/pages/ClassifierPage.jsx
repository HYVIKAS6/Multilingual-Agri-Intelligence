import React, { useState } from 'react';
import { Sparkles, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import { SectionHeader, ErrorBanner } from '../components/SharedUI';

const EXAMPLES = [
  {
    label: 'English — Soil Science',
    text: 'Which soil horizon is rich in humus and organic matter and supports maximum microbial activity?',
  },
  {
    label: 'English — Agronomy',
    text: 'What is the recommended seed rate per hectare forSRI method of rice cultivation?',
  },
  {
    label: 'Hindi — Agronomy',
    text: 'धान की खेती के लिए सबसे उपयुक्त मिट्टी कौन सी है और इसमें नाइट्रोजन प्रबंधन कैसे किया जाता है?',
  },
  {
    label: 'Hindi — Entomology',
    text: 'कपास की फसल में गुलाबी सुंडी (Pink Bollworm) के नियंत्रण के लिए कौन सा जैविक उपाय प्रभावी है?',
  },
];

export function ClassifierPage() {
  const [question, setQuestion] = useState(EXAMPLES[0].text);
  const [model, setModel] = useState('LinearSVC');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.predict(question, model);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Live AI Question Classifier"
        description="Classify English or Hindi agricultural questions into 25 subject domains using the trained TF-IDF + LinearSVC or Logistic Regression pipeline."
        badge="Real-Time Inference"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Form */}
        <form
          onSubmit={handlePredict}
          className="lg:col-span-2 rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-semibold mb-2">
              Agricultural Question (English or Hindi)
            </label>
            <textarea
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter an agricultural question in English or हिन्दी..."
              className="w-full rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold">Model:</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#05130e] px-3 py-2 text-sm font-medium"
              >
                <option value="LinearSVC">LinearSVC (Best — 55.79% Acc)</option>
                <option value="LogisticRegression">Logistic Regression (48.49% Acc)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Classifying...' : 'Predict Domain'}
            </button>
          </div>

          {/* Example chips */}
          <div className="pt-2 border-t border-slate-200/60 dark:border-emerald-900/40">
            <p className="text-xs font-semibold text-slate-500 mb-2">Try Example Questions:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => setQuestion(ex.text)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 transition-colors"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Prediction Output */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-6 flex flex-col justify-between">
          {error && <ErrorBanner message={error} />}

          {!result && !error && (
            <div className="text-center py-12 text-slate-400">
              <Sparkles className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Submit a question to view the predicted agricultural domain.</p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Predicted Subject Domain
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  {result.execution_time_ms} ms
                </span>
              </div>

              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  {result.predicted_domain}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Model: {result.model}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Top 5 Ranked Candidates
                </p>
                <div className="space-y-2">
                  {result.alternatives.map((alt, idx) => (
                    <div
                      key={alt.domain}
                      className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-100/80 dark:bg-emerald-950/50"
                    >
                      <span className="font-medium truncate pr-2">
                        {idx + 1}. {alt.domain}
                      </span>
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                        {alt.score} {alt.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{result.score_note}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
