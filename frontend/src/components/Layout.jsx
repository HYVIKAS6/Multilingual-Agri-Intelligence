import React, { useState } from 'react';
import {
  Sprout,
  LayoutDashboard,
  Sparkles,
  Languages,
  Database,
  Filter,
  BarChart3,
  Cpu,
  Trophy,
  Target,
  Lightbulb,
  Info,
  Sun,
  Moon,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Home,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'landing', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Intelligence Dashboard', icon: LayoutDashboard },
  { id: 'classifier', label: 'Live AI Classifier', icon: Sparkles },
  { id: 'languages', label: 'Multilingual Analytics', icon: Languages },
  { id: 'explorer', label: 'Dataset Explorer', icon: Database },
  { id: 'preprocessing', label: 'Preprocessing Lab', icon: Filter },
  { id: 'statistics', label: 'Statistical Lab', icon: BarChart3 },
  { id: 'features', label: 'Feature Engineering', icon: Cpu },
  { id: 'models', label: 'ML Model Arena', icon: Trophy },
  { id: 'evaluation', label: 'Evaluation Center', icon: Target },
  { id: 'insights', label: 'Research Insights', icon: Lightbulb },
  { id: 'about', label: 'About Project', icon: Info },
];

export function Layout({ activePage, onNavigate, dark, onToggleDark, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#f4f7f5] dark:bg-[#05130e] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen flex flex-col border-r border-slate-200/80 dark:border-emerald-900/50 bg-white/95 dark:bg-[#071a13]/95 backdrop-blur-xl transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/80 dark:border-emerald-900/50">
          <button
            onClick={() => handleNav('landing')}
            className="flex items-center gap-2.5 text-left overflow-hidden"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="font-bold text-sm tracking-tight block text-slate-900 dark:text-white">
                  KrishiLens AI
                </span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium block">
                  BhashaBench-Krishi
                </span>
              </div>
            )}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-emerald-900/40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer controls */}
        <div className="p-3 border-t border-slate-200/80 dark:border-emerald-900/50 flex items-center justify-between gap-2">
          <button
            onClick={onToggleDark}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-emerald-950/60 hover:bg-slate-200 dark:hover:bg-emerald-900/60 transition-colors"
            title="Toggle theme"
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            {!collapsed && <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-2 rounded-xl bg-slate-100 dark:bg-emerald-950/60 hover:bg-slate-200 dark:hover:bg-emerald-900/60 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <header className="lg:hidden h-14 flex items-center justify-between px-4 border-b border-slate-200/80 dark:border-emerald-900/50 bg-white/90 dark:bg-[#071a13]/90 backdrop-blur-md sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-emerald-900/40"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm">KrishiLens AI</span>
          <button
            onClick={onToggleDark}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-emerald-900/40"
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
