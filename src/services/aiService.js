import { apiKey } from '../config/firebase';

export async function fetchAiInsight(question, answer) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const prompt = `Briefly explain why '${answer}' is the correct answer to: '${question}' in a professional GenAI training context. 2 sentences max.`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  } catch (e) {
    console.error('AI Insight Error:', e);
    return "AI insight unavailable.";
  }
}
