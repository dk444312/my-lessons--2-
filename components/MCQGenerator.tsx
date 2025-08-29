
import React, { useState, useCallback, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { Lesson, MCQ, QuizResult } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';
import { generateMCQs } from '../services/geminiService';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';

const MCQGenerator: React.FC = () => {
  const [lessons] = useLocalStorage<Lesson[]>(LOCAL_STORAGE_KEYS.LESSONS, []);
  const [quizResults, setQuizResults] = useLocalStorage<QuizResult[]>(LOCAL_STORAGE_KEYS.QUIZ_RESULTS, []);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{[key: number]: string}>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const handleGenerateQuiz = useCallback(async () => {
    if (!selectedLessonId) return;
    const lesson = lessons.find(l => l.id === selectedLessonId);
    if (!lesson) return;

    setIsLoading(true);
    setError(null);
    setMcqs([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setQuizFinished(false);

    try {
      const generatedMcqs = await generateMCQs(lesson.content);
      if (generatedMcqs.length === 0) {
        setError("AI couldn't generate questions for this lesson. Try a lesson with more content.");
      } else {
        setMcqs(generatedMcqs);
      }
    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedLessonId, lessons]);

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswers(prev => ({...prev, [currentQuestionIndex]: answer}));
  };

  const goToNextQuestion = () => {
    if (currentQuestionIndex < mcqs.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishQuiz();
    }
  };
  
  const finishQuiz = () => {
    const lesson = lessons.find(l => l.id === selectedLessonId);
    if (!lesson) return;

    let correctCount = 0;
    mcqs.forEach((mcq, index) => {
        if (selectedAnswers[index] === mcq.correctAnswer) {
            correctCount++;
        }
    });

    const newResult: QuizResult = {
        id: new Date().toISOString(),
        lessonId: selectedLessonId,
        lessonTitle: lesson.title,
        score: (correctCount / mcqs.length) * 100,
        totalQuestions: mcqs.length,
        correctAnswers: correctCount,
        timestamp: new Date().toISOString(),
    };

    setQuizResults(prev => [...prev, newResult]);
    setQuizFinished(true);
  }

  const score = useMemo(() => {
    if (!quizFinished) return 0;
    let correctCount = 0;
    mcqs.forEach((mcq, index) => {
        if (selectedAnswers[index] === mcq.correctAnswer) {
            correctCount++;
        }
    });
    return (correctCount / mcqs.length) * 100;
  }, [quizFinished, mcqs, selectedAnswers]);

  const resetQuiz = () => {
    setMcqs([]);
    setSelectedLessonId('');
  }

  const currentQuestion = mcqs[currentQuestionIndex];

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold mb-6">Multiple Choice Question Generator</h1>
      
      {mcqs.length === 0 && !isLoading ? (
        <Card>
            <h2 className="text-xl font-bold mb-4">Select a Lesson to Generate a Quiz</h2>
            <select
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="w-full bg-gray-700 p-2 rounded-lg mb-4"
            >
                <option value="">-- Choose a Lesson --</option>
                {lessons.map(lesson => (
                <option key={lesson.id} value={lesson.id}>{lesson.title}</option>
                ))}
            </select>
            <Button onClick={handleGenerateQuiz} disabled={!selectedLessonId}>Generate Quiz</Button>
            {error && <p className="text-red-500 mt-4">{error}</p>}
        </Card>
      ) : isLoading ? (
        <Card className="text-center">
            <Spinner size={12}/>
            <p className="mt-4 text-brand-text-secondary">Generating your quiz...</p>
        </Card>
      ) : !quizFinished ? (
        <Card>
            <p className="text-sm text-gray-400 mb-2">Question {currentQuestionIndex + 1} of {mcqs.length}</p>
            <h2 className="text-2xl font-semibold mb-6">{currentQuestion.question}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentQuestion.options.map((option, index) => {
                    const isSelected = selectedAnswers[currentQuestionIndex] === option;
                    return (
                        <button
                            key={index}
                            onClick={() => handleAnswerSelect(option)}
                            className={`p-4 rounded-lg text-left transition-colors duration-200 ${isSelected ? 'bg-brand-secondary text-white ring-2 ring-blue-400' : 'bg-gray-700 hover:bg-gray-600'}`}
                        >
                            {option}
                        </button>
                    );
                })}
            </div>
            <div className="mt-8 flex justify-end">
                <Button onClick={goToNextQuestion} disabled={selectedAnswers[currentQuestionIndex] === undefined}>
                    {currentQuestionIndex < mcqs.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
            </div>
        </Card>
      ) : (
        <Card className="text-center">
            <h2 className="text-3xl font-bold text-brand-secondary">Quiz Complete!</h2>
            <p className="text-5xl font-bold my-4">{score.toFixed(0)}%</p>
            <p className="text-lg text-brand-text-secondary">You answered {mcqs.filter((mcq, i) => selectedAnswers[i] === mcq.correctAnswer).length} out of {mcqs.length} questions correctly.</p>
            <Button onClick={resetQuiz} className="mt-6">Create Another Quiz</Button>
        </Card>
      )}
    </div>
  );
};

export default MCQGenerator;
