import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function generateQuiz({ notes, topic, numItems = 5, types = ['mcq', 'short'] }) {
  const base = topic ? `Topic: ${topic}` : `Notes: ${String(notes || '').slice(0, 4000)}`;
  if (!openai) {
    return fallbackQuiz({ base, numItems, types });
  }
  const prompt = `Create a quiz with ${numItems} items from the following. Mix types: ${types.join(', ')}. Each item must have: stem, options (for MCQ), correct answer, 1-sentence rationale, difficulty tag (easy|medium|hard). ${base}`;
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You generate concise, varied study quizzes.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.5
  });
  const text = completion.choices?.[0]?.message?.content?.trim();
  try {
    const parsed = tryParseQuiz(text);
    if (parsed) return parsed;
  } catch {}
  return fallbackQuiz({ base, numItems, types });
}

function tryParseQuiz(text) {
  // Try to parse JSON first
  const jsonMatch = text?.match(/```json[\s\S]*?```/i) || text?.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    const jsonStr = Array.isArray(jsonMatch) ? jsonMatch[0].replace(/```json|```/g, '') : jsonMatch;
    const data = JSON.parse(jsonStr);
    return data;
  }
  return null;
}

function fallbackQuiz({ base, numItems, types }) {
  const items = Array.from({ length: numItems }).map((_, i) => {
    const type = types[i % types.length];
    const stem = `Question ${i + 1} about ${base ? base.split('\n')[0] : 'the topic'}.`;
    if (type === 'mcq') {
      const options = ['A', 'B', 'C', 'D'].map((o, idx) => `${o}) Option ${idx + 1}`);
      return {
        type: 'mcq',
        stem,
        options,
        answer: 'A',
        rationale: 'A is the best-supported option from the prompt.',
        difficulty: i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard'
      };
    }
    if (type === 'tf') {
      return {
        type: 'tf',
        stem,
        answer: 'True',
        rationale: 'Based on the prompt summary.',
        difficulty: 'easy'
      };
    }
    return {
      type: 'short',
      stem,
      answer: 'Sample answer',
      rationale: 'Concise key fact.',
      difficulty: 'medium'
    };
  });
  return { items };
}


