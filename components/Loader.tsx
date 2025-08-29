
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-screen bg-brand-background">
      <div className="text-center">
        <h1 className="text-4xl sm:text-6xl font-bold text-brand-text-primary animate-fade-in">
          <span className="text-brand-secondary animate-pulse-slow">My</span> Lessons
        </h1>
        <p className="text-brand-text-secondary mt-2 animate-fade-in" style={{ animationDelay: '0.5s' }}>
          Loading your study space...
        </p>
      </div>
    </div>
  );
};

export default Loader;
