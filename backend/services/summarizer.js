import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function summarizeNotes({ notes, length = 'short', readingLevel = 'plain' }) {
  if (!notes || !String(notes).trim()) {
    return 'No notes provided.';
  }
  const targetSentences = length === 'short' ? 3 : length === 'medium' ? 6 : 10;
  const prompt = `Summarize the following study notes in ${targetSentences} sentences using ${readingLevel} language. Keep it clear and structured with short sentences.\n\nNOTES:\n${notes}`;

  if (!openai) {
    return fallbackExtractiveSummary(String(notes), targetSentences);
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You create concise study summaries.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.3
  });
  return completion.choices?.[0]?.message?.content?.trim() || fallbackExtractiveSummary(String(notes), targetSentences);
}

function fallbackExtractiveSummary(text, sentences) {
  const chunks = text
    .split(/[\.!?]\s+/)
    .map(t => t.trim())
    .filter(Boolean);
  return chunks.slice(0, Math.max(1, sentences)).join('. ') + (chunks.length ? '.' : '');
}


