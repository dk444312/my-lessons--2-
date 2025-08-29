
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MyLessons from './components/MyLessons';
import MCQGenerator from './components/MCQGenerator';
import AIFeedback from './components/AIFeedback';
import PerformanceAnalysis from './components/PerformanceAnalysis';
import Loader from './components/Loader';
import { Section } from './types';

const App: React.FC = () => {
  const [currentSection, setCurrentSection] = useState<Section>(Section.MY_LESSONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const renderSection = () => {
    switch (currentSection) {
      case Section.MY_LESSONS:
        return <MyLessons />;
      case Section.MCQ_GENERATOR:
        return <MCQGenerator />;
      case Section.AI_FEEDBACK:
        return <AIFeedback />;
      case Section.PERFORMANCE_ANALYSIS:
        return <PerformanceAnalysis />;
      default:
        return <MyLessons />;
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="flex h-screen bg-brand-background text-brand-text-primary">
      <Sidebar currentSection={currentSection} setCurrentSection={setCurrentSection} />
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
        {renderSection()}
      </main>
    </div>
  );
};

export default App;
