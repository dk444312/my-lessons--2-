
import React from 'react';
import { Section } from '../types';

interface SidebarProps {
  currentSection: Section;
  setCurrentSection: (section: Section) => void;
}

const BookOpenIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);
const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 16l-4 4 4-4 5.293-5.293a1 1 0 011.414 0L21 13" />
    </svg>
);
const ChartBarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const navItems = [
  { id: Section.MY_LESSONS, icon: <BookOpenIcon /> },
  { id: Section.MCQ_GENERATOR, icon: <CheckCircleIcon /> },
  { id: Section.AI_FEEDBACK, icon: <SparklesIcon /> },
  { id: Section.PERFORMANCE_ANALYSIS, icon: <ChartBarIcon /> },
];

const Sidebar: React.FC<SidebarProps> = ({ currentSection, setCurrentSection }) => {
  return (
    <nav className="w-20 md:w-64 bg-brand-surface p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-center md:justify-start mb-10">
          <div className="bg-brand-secondary p-2 rounded-lg">
            <BookOpenIcon />
          </div>
          <h1 className="hidden md:block text-2xl font-bold ml-3">My Lessons</h1>
        </div>
        <ul>
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setCurrentSection(item.id)}
                className={`w-full flex items-center p-3 my-2 rounded-lg transition-colors duration-200 ${
                  currentSection === item.id
                    ? 'bg-brand-secondary text-white'
                    : 'text-brand-text-secondary hover:bg-gray-700 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="hidden md:block ml-4">{item.id}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="hidden md:block text-center text-xs text-gray-500">
        <p>&copy; 2024 My Lessons App</p>
      </div>
    </nav>
  );
};

export default Sidebar;
