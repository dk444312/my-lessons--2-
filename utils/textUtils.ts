/**
 * Cleans up AI-generated text by removing common Markdown formatting.
 * @param text The raw text from the AI response.
 * @returns The cleaned text.
 */
export const formatAIResponse = (text: string): string => {
  if (!text) return '';
  let formattedText = text;

  // Handles multiline. Removes headings like #, ##, etc.
  formattedText = formattedText.replace(/^#+\s/gm, '');

  // Removes **bold** and *italic* markers but keeps the text content.
  // Process bold first to avoid conflicts with italics.
  formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '$1');
  formattedText = formattedText.replace(/\*(.*?)\*/g, '$1');
  
  // Handles multiline. Removes list item markers like *, -, +
  formattedText = formattedText.replace(/^\s*[-*+]\s/gm, '');

  return formattedText.trim();
};
