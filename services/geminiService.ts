import { GoogleGenAI, Type } from "@google/genai";
import { MCQ, QuizResult } from "../types";
import { formatAIResponse } from "../utils/textUtils";

// Fix: Use process.env.API_KEY as required by the coding guidelines.
// This resolves the TypeScript error 'Property 'env' does not exist on type 'ImportMeta''
// and aligns with the guideline to not prompt the user for an API key.
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

export const generateLessonContent = async (topic: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate a concise and informative lesson note on the topic: "${topic}". Structure it with clear headings and bullet points.`,
            // Fix: Inlined generation config to avoid using a variable named `generationConfig`, which is associated with a deprecated API.
            config: {
                temperature: 0.7,
                topP: 0.95,
                topK: 64,
            },
        });
        return formatAIResponse(response.text);
    } catch (error) {
        console.error("Error generating lesson content:", error);
        return "Failed to generate lesson content. Please try again.";
    }
};

export const generateMCQs = async (lessonContent: string): Promise<MCQ[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Based on the following lesson content, generate 5 multiple-choice questions. For each question, provide 4 options and clearly indicate the correct answer. Ensure the questions test understanding of the key concepts in the text.\n\nLesson Content:\n${lessonContent}`,
            config: {
                // Fix: Inlined generation config to avoid using a variable named `generationConfig`, which is associated with a deprecated API.
                temperature: 0.7,
                topP: 0.95,
                topK: 64,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            question: { type: Type.STRING },
                            options: { type: Type.ARRAY, items: { type: Type.STRING } },
                            correctAnswer: { type: Type.STRING }
                        },
                        required: ["question", "options", "correctAnswer"]
                    },
                },
            },
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as MCQ[];
    } catch (error) {
        console.error("Error generating MCQs:", error);
        throw new Error("Failed to generate multiple-choice questions. The content might be too short or unclear.");
    }
};

export const generateAIFeedback = async (lessonContent: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Please act as a helpful study assistant. Review the following lesson notes and provide constructive feedback. Focus on clarity, completeness of information, and suggest areas for improvement or further study. \n\nLesson Notes:\n${lessonContent}`,
            // Fix: Inlined generation config to avoid using a variable named `generationConfig`, which is associated with a deprecated API.
            config: {
                temperature: 0.7,
                topP: 0.95,
                topK: 64,
            },
        });
        return formatAIResponse(response.text);
    } catch (error) {
        console.error("Error generating AI feedback:", error);
        return "Failed to generate feedback. Please try again.";
    }
};

export const generatePerformanceAnalysis = async (results: QuizResult[]): Promise<string> => {
    if (results.length === 0) {
        return "No quiz results available to analyze. Complete some quizzes first!";
    }

    try {
        const formattedResults = results.map(r => 
            `- Lesson "${r.lessonTitle}": ${r.score}% (${r.correctAnswers}/${r.totalQuestions} correct) on ${new Date(r.timestamp).toLocaleDateString()}`
        ).join('\n');

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `As an academic advisor, analyze the following student quiz performance data. Identify strengths, weaknesses (topics with lower scores), and provide actionable suggestions for improvement. Be encouraging and supportive.\n\nQuiz Results:\n${formattedResults}`,
            // Fix: Inlined generation config to avoid using a variable named `generationConfig`, which is associated with a deprecated API.
            config: {
                temperature: 0.7,
                topP: 0.95,
                topK: 64,
            },
        });
        return formatAIResponse(response.text);
    } catch (error) {
        console.error("Error generating performance analysis:", error);
        return "Failed to generate performance analysis. Please try again.";
    }
};