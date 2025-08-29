
import React, { useState, useCallback } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { Lesson } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';
import { generateAIFeedback } from '../services/geminiService';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';

const AIFeedback: React.FC = () => {
  const [lessons] = useLocalStorage<Lesson[]>(LOCAL_STORAGE_KEYS.LESSONS, []);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetFeedback = useCallback(async () => {
    if (!selectedLessonId) return;
    const lesson = lessons.find(l => l.id === selectedLessonId);
    if (!lesson) return;

    setIsLoading(true);
    setError(null);
    setFeedback('');

    try {
      const generatedFeedback = await generateAIFeedback(lesson.content);
      setFeedback(generatedFeedback);
    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedLessonId, lessons]);

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold mb-6">AI Feedback</h1>
      <Card>
        <h2 className="text-xl font-bold mb-4">Get Constructive Feedback on Your Notes</h2>
        <p className="text-brand-text-secondary mb-4">Select one of your lessons, and our AI will provide feedback to help you improve.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <select
            value={selectedLessonId}
            onChange={(e) => setSelectedLessonId(e.target.value)}
            className="flex-grow bg-gray-700 p-2 rounded-lg"
            disabled={isLoading}
          >
            <option value="">-- Choose a Lesson --</option>
            {lessons.map(lesson => (
              <option key={lesson.id} value={lesson.id}>{lesson.title}</option>
            ))}
          </select>
          <Button onClick={handleGetFeedback} disabled={!selectedLessonId || isLoading}>
            {isLoading ? <><Spinner size={5}/> Getting Feedback...</> : 'Get Feedback'}
          </Button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </Card>

      {feedback && (
        <Card className="mt-6">
          <h3 className="text-2xl font-bold mb-4">Feedback Results</h3>
          <div className="prose prose-invert max-w-none text-brand-text-secondary whitespace-pre-wrap">
            {feedback}
          </div>
        </Card>
      )}
    </div>
  );
};

export default AIFeedback;
