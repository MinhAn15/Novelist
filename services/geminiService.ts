/**
 * Translates and Edits novel text via the Python Backend API.
 */
export const editNovelText = async (rawText: string, context?: string): Promise<string> => {
  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: rawText }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.translated_text || "";
  } catch (error) {
    console.error("Backend Edit Error:", error);
    throw new Error("Failed to process text with Backend AI.");
  }
};

export const generateChapterImagePrompt = async (chapterText: string): Promise<string> => {
   return "Prompts are now generated via the main edit function.";
};