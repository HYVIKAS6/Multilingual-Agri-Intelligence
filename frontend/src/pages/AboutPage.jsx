import React from 'react';
import { GraduationCap, Users, BookOpen, Scale } from 'lucide-react';
import { SectionHeader } from '../components/SharedUI';

export function AboutPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="About Project"
        description="Academic attribution, development team, and dataset licensing for KrishiLens AI (BhashaBench-Krishi)."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <GraduationCap className="w-5 h-5" />
            <h3>Institution & Course</h3>
          </div>
          <div className="text-sm space-y-1.5 text-slate-700 dark:text-slate-300">
            <p><b>Institution:</b> Maharaja Institute of Technology Mysore</p>
            <p><b>Department:</b> Computer Science and Engineering (Artificial Intelligence)</p>
            <p><b>Subject:</b> Data Science (M23BCA503)</p>
            <p><b>Under the guidance of:</b> Prof. Ganpath Singh B.</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <Users className="w-5 h-5" />
            <h3>Developers</h3>
          </div>
          <div className="text-sm space-y-2 text-slate-700 dark:text-slate-300">
            <p><b>Vikas H Y</b> — <span className="font-mono">4MH24CA058</span></p>
            <p><b>Srujan Bharadwaj S</b> — <span className="font-mono">4MH24CA052</span></p>
          </div>
        </div>

        <div className="md:col-span-2 rounded-2xl border border-slate-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0a1f18]/80 p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <Scale className="w-5 h-5" />
            <h3>Dataset Attribution & Licensing (CC BY 4.0)</h3>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Built on the <b>BhashaBench-Krishi</b> benchmark dataset by <b>BharatGen AI / AIKosh</b>,
            licensed under <b>Creative Commons Attribution 4.0 International (CC BY 4.0)</b>.
            All original Jupyter notebooks, datasets, and evaluation outputs are preserved intact.
          </p>
        </div>
      </div>
    </div>
  );
}
