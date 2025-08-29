import React, { useState, useCallback } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { Lesson } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';
import Modal from './common/Modal';
import Button from './common/Button';
import Card from './common/Card';
import { generateLessonContent } from '../services/geminiService';
import Spinner from './common/Spinner';

const MyLessons: React.FC = () => {
  const [lessons, setLessons] = useLocalStorage<Lesson[]>(LOCAL_STORAGE_KEYS.LESSONS, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');
  const [newLessonImages, setNewLessonImages] = useState<string[]>([]);
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      const readers = files.map(file => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });
      Promise.all(readers).then(images => {
        setNewLessonImages(prev => [...prev, ...images]);
      });
    }
  };

  const resetForm = () => {
    setNewLessonTitle('');
    setNewLessonContent('');
    setNewLessonImages([]);
  };

  const handleAddLesson = () => {
    if (newLessonTitle && newLessonContent) {
      const newLesson: Lesson = {
        id: new Date().toISOString(),
        title: newLessonTitle,
        content: newLessonContent,
        imageUrls: newLessonImages,
        createdAt: new Date().toISOString(),
      };
      setLessons(prev => [...prev, newLesson]);
      setIsModalOpen(false);
      resetForm();
    }
  };

  const handleDeleteLesson = (id: string) => {
    if (window.confirm('Are you sure you want to delete this lesson?')) {
        setLessons(lessons.filter(lesson => lesson.id !== id));
        if (selectedLesson?.id === id) {
            setSelectedLesson(null);
        }
    }
  };

  const handleGenerateContent = useCallback(async () => {
    if (!aiTopic) return;
    setIsGenerating(true);
    try {
        const content = await generateLessonContent(aiTopic);
        setNewLessonContent(content);
        setNewLessonTitle(aiTopic);
        setIsAiModalOpen(false);
        setIsModalOpen(true);
    } catch (error) {
        console.error("Failed to generate content:", error);
    } finally {
        setIsGenerating(false);
        setAiTopic('');
    }
  }, [aiTopic]);

  const sortedLessons = [...lessons].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold">My Lessons</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button onClick={() => setIsAiModalOpen(true)}>Generate with AI ✨</Button>
            <Button onClick={() => { resetForm(); setIsModalOpen(true); }}>Add New Lesson +</Button>
        </div>
      </div>
      
      {sortedLessons.length === 0 ? (
        <Card className="text-center">
            <h2 className="text-xl font-semibold">No lessons yet!</h2>
            <p className="text-brand-text-secondary mt-2">Click "Add New Lesson" or "Generate with AI" to get started.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedLessons.map(lesson => (
            <Card key={lesson.id} className="flex flex-col justify-between hover:shadow-blue-500/50 transition-shadow duration-300">
                <div>
                    <h2 className="text-xl font-bold truncate">{lesson.title}</h2>
                    <p className="text-sm text-gray-400 mb-2">{new Date(lesson.createdAt).toLocaleDateString()}</p>
                    <p className="text-brand-text-secondary mt-2 h-20 overflow-hidden text-ellipsis">{lesson.content}</p>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => setSelectedLesson(lesson)}>View</Button>
                    <Button variant="danger" onClick={() => handleDeleteLesson(lesson.id)}>Delete</Button>
                </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Lesson Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Lesson">
        <div className="space-y-4">
          <input type="text" placeholder="Lesson Title" value={newLessonTitle} onChange={e => setNewLessonTitle(e.target.value)} className="w-full bg-gray-700 p-2 rounded-lg" />
          <textarea placeholder="Lesson Content" value={newLessonContent} onChange={e => setNewLessonContent(e.target.value)} rows={10} className="w-full bg-gray-700 p-2 rounded-lg"></textarea>
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-300">Upload Images</label>
            <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-secondary file:text-white hover:file:bg-blue-600"/>
          </div>
          <div className="flex flex-wrap gap-2">
            {newLessonImages.map((img, index) => <img key={index} src={img} alt="preview" className="w-24 h-24 object-cover rounded-lg" />)}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddLesson}>Save Lesson</Button>
          </div>
        </div>
      </Modal>

      {/* AI Generation Modal */}
      <Modal isOpen={isAiModalOpen} onClose={() => setIsAiModalOpen(false)} title="Generate Lesson with AI">
        <div className="space-y-4">
            <p className="text-brand-text-secondary">Enter a topic and our AI will generate the lesson notes for you.</p>
            <input type="text" placeholder="e.g., The Solar System" value={aiTopic} onChange={e => setAiTopic(e.target.value)} className="w-full bg-gray-700 p-2 rounded-lg" />
            <div className="flex justify-end">
                <Button onClick={handleGenerateContent} disabled={isGenerating || !aiTopic}>
                    {isGenerating ? <><Spinner size={5} /> Generating...</> : 'Generate Content'}
                </Button>
            </div>
        </div>
      </Modal>

      {/* View Lesson Modal */}
       <Modal isOpen={!!selectedLesson} onClose={() => setSelectedLesson(null)} title={selectedLesson?.title || ''}>
            <div className="space-y-4">
                <div className="prose prose-invert max-w-none text-brand-text-secondary whitespace-pre-wrap">{selectedLesson?.content}</div>
                {selectedLesson?.imageUrls && selectedLesson.imageUrls.length > 0 && (
                    <div className="flex flex-wrap gap-4 mt-4">
                        {selectedLesson.imageUrls.map((url, index) => (
                            <img key={index} src={url} alt={`Lesson image ${index + 1}`} className="max-w-xs rounded-lg shadow-lg" />
                        ))}
                    </div>
                )}
                 <div className="flex justify-end pt-4">
                    <Button variant="secondary" onClick={() => setSelectedLesson(null)}>Close</Button>
                </div>
            </div>
        </Modal>

    </div>
  );
};

export default MyLessons;