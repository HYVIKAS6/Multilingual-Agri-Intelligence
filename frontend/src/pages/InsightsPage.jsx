import React from 'react';
import { Lightbulb, Globe, AlertCircle, Cpu } from 'lucide-react';
import { SectionHeader } from '../components/SharedUI';

export function InsightsPage() {
  const cards = [
    {
      title: 'English vs Hindi Knowledge Coverage',
      icon: Globe,
      body: 'English accounts for 12,648 records (82.1%) across all 25 agricultural domains, whereas Hindi accounts for 2,757 records (17.9%) covering 20 domains. Five specialized domains—including Fisheries & Aquaculture and Veterinary Sciences—have zero Hindi representation.',
    },
    {
      title: 'Overlapping Agricultural Vocabulary',
      icon: Lightbulb,
      body: 'Domains such as Agronomy, Crop Sciences, Soil Science, and Natural Resource Management share heavy lexical overlap (e.g., nitrogen, irrigation, yield, soil pH). Classical TF-IDF models struggle to separate these closely related disciplines.',
    },
    {
      title: 'Model Limitations',
      icon: AlertCircle,
      body: 'LinearSVC achieves 55.79% accuracy and 48.97% Macro F1—substantially above the 32.98% DummyClassifier baseline—but remains constrained by bag-of-words n-grams, class imbalance, and lack of semantic cross-lingual alignment.',
    },
    {
      title: 'Future Scope: IndicBERT & mBERT',
      icon: Cpu,
      body: 'Fine-tuning multilingual transformer encoders (IndicBERT, MuRIL, or mBERT) on expanded regional agricultural corpora is expected to bridge English–Hindi semantic representations and improve recall on rare domains.',
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Research Insights"
        description="Key findings, domain overlap analysis, limitations, and future research directions from Notebook 08."
        badge="Notebook 08"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-6 space-y-3"
            >
              <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
                <Icon className="w-5 h-5" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{c.title}</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{c.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
