import React, { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ClassifierPage } from './pages/ClassifierPage';
import { LanguagesPage } from './pages/LanguagesPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { PreprocessingPage } from './pages/PreprocessingPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { ModelsPage } from './pages/ModelsPage';
import { EvaluationPage } from './pages/EvaluationPage';
import { InsightsPage } from './pages/InsightsPage';
import { AboutPage } from './pages/AboutPage';

export default function App() {
  const [activePage, setActivePage] = useState('landing');
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage onNavigate={setActivePage} />;
      case 'dashboard':
        return <DashboardPage />;
      case 'classifier':
        return <ClassifierPage />;
      case 'languages':
        return <LanguagesPage />;
      case 'explorer':
        return <ExplorerPage />;
      case 'preprocessing':
        return <PreprocessingPage />;
      case 'statistics':
        return <StatisticsPage />;
      case 'features':
        return <FeaturesPage />;
      case 'models':
        return <ModelsPage />;
      case 'evaluation':
        return <EvaluationPage />;
      case 'insights':
        return <InsightsPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <LandingPage onNavigate={setActivePage} />;
    }
  };

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      dark={dark}
      onToggleDark={() => setDark(!dark)}
    >
      {renderPage()}
    </Layout>
  );
}
