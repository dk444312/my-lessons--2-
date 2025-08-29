
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { QuizResult } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';
import { generatePerformanceAnalysis } from '../services/geminiService';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const PerformanceAnalysis: React.FC = () => {
  const [results] = useLocalStorage<QuizResult[]>(LOCAL_STORAGE_KEYS.QUIZ_RESULTS, []);
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chartData = useMemo(() => {
    // Show last 10 quizzes for clarity
    return [...results]
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-10)
      .map(r => ({
        name: r.lessonTitle.length > 15 ? r.lessonTitle.substring(0, 15) + '...' : r.lessonTitle,
        score: r.score,
        date: new Date(r.timestamp).toLocaleDateString(),
      }));
  }, [results]);

  const averageScore = useMemo(() => {
    if (results.length === 0) return 0;
    const total = results.reduce((sum, r) => sum + r.score, 0);
    return total / results.length;
  }, [results]);

  const handleGetAnalysis = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setAnalysis('');
    try {
      const generatedAnalysis = await generatePerformanceAnalysis(results);
      setAnalysis(generatedAnalysis);
    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [results]);

  useEffect(() => {
    // Automatically fetch analysis if there are results but no analysis yet
    if(results.length > 0 && !analysis){
        handleGetAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results]);

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold mb-6">Performance Analysis</h1>
      
      {results.length === 0 ? (
        <Card className="text-center">
            <h2 className="text-xl font-semibold">No performance data yet!</h2>
            <p className="text-brand-text-secondary mt-2">Complete some quizzes in the MCQ Generator section to see your analysis.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
                <Card>
                    <h2 className="text-xl font-bold mb-4">Quiz Score History (Last 10)</h2>
                    <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                        <XAxis dataKey="name" stroke="#d1d5db" />
                        <YAxis stroke="#d1d5db" domain={[0, 100]}/>
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}/>
                        <Legend />
                        <Bar dataKey="score" fill="#3b82f6" />
                        </BarChart>
                    </ResponsiveContainer>
                    </div>
                </Card>
            </div>
            <div>
                 <Card className="text-center h-full flex flex-col justify-center">
                    <h2 className="text-xl font-bold">Average Score</h2>
                    <p className="text-6xl font-bold text-brand-secondary my-4">{averageScore.toFixed(1)}%</p>
                    <p className="text-brand-text-secondary">{results.length} quizzes taken</p>
                </Card>
            </div>
            <div className="lg:col-span-3">
                <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">AI-Powered Suggestions</h2>
                        <Button onClick={handleGetAnalysis} disabled={isLoading}>
                            {isLoading ? <><Spinner size={5}/> Refreshing...</> : 'Refresh Analysis'}
                        </Button>
                    </div>
                    {error && <p className="text-red-500 my-4">{error}</p>}
                    {analysis ? (
                        <div className="prose prose-invert max-w-none text-brand-text-secondary whitespace-pre-wrap">{analysis}</div>
                    ) : (
                        <div className="text-center py-4">
                            <Spinner size={8} />
                            <p className="mt-2 text-brand-text-secondary">Generating your performance review...</p>
                        </div>
                    )}
                </Card>
            </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceAnalysis;
