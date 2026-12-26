import { GoogleGenAI } from '@google/genai';

function readStoredKey(): string {
  try {
    const raw = localStorage.getItem('api_key_gemini');
    if (!raw) return '';
    try {
      const parsed = JSON.parse(raw);
      return typeof parsed === 'string' ? parsed.trim() : '';
    } catch {
      return raw.trim();
    }
  } catch {
    return '';
  }
}

export function getGeminiApiKey(): string {
  const stored = readStoredKey();
  if (stored) return stored;
  const viteKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (typeof viteKey === 'string' && viteKey.trim()) return viteKey.trim();
  const procKey =
    typeof process !== 'undefined' ? (process.env.GEMINI_API_KEY as string | undefined) : undefined;
  return typeof procKey === 'string' ? procKey.trim() : '';
}

export async function callGemini(
  messages: { role: string; content: string }[],
  systemPrompt = 'You are SparkBench Shop AI, a concise, safety-conscious DIY, woodworking, electronics, and robotics assistant.'
): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'Gemini API key not configured. Add your key in Settings → Live Data & APIs.'
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const contents = messages.map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    if (!response.text) {
      throw new Error('No response text received from Gemini.');
    }

    return response.text;
  } catch (error: unknown) {
    console.error('Gemini API error:', error);
    if (error instanceof Error) {
      if (error.message.includes('API_KEY_INVALID')) {
        throw new Error('Invalid Gemini API key. Check your key in Settings.');
      }
      throw error;
    }
    throw new Error('An unexpected error occurred during the Gemini API call.');
  }
}
