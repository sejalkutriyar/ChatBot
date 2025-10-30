import express from 'express';
import { summarizeNotes } from '../services/summarizer.js';
import { generateQuiz } from '../services/quiz.js';
import { synthesizeTTS } from '../services/tts.js';
import { convertToBraille } from '../services/braille.js';
import { logProgress } from '../services/progress.js';
import { lookupSchedule } from '../services/schedule.js';
import { searchResources } from '../services/resources.js';
import { retrieveKB } from '../services/kb.js';

const router = express.Router();

router.post('/notes/summarize', async (req, res, next) => {
  try {
    const { notes, length = 'short', reading_level = 'plain' } = req.body;
    const summary = await summarizeNotes({ notes, length, readingLevel: reading_level });
    await logProgress({ studentId: req.body.student_id, eventType: 'summary_created', metadata: { length, reading_level } });
    res.json({ summary });
  } catch (e) { next(e); }
});

router.post('/quiz/generate', async (req, res, next) => {
  try {
    const { notes, topic, num_items = 5, types = ['mcq', 'short'] } = req.body;
    const quiz = await generateQuiz({ notes, topic, numItems: num_items, types });
    await logProgress({ studentId: req.body.student_id, eventType: 'quiz_created', metadata: { topic, items: quiz.items?.length || 0 } });
    res.json(quiz);
  } catch (e) { next(e); }
});

router.post('/tts/synthesize', async (req, res, next) => {
  try {
    const { text, ssml, voice = 'female_1', speed = 1.0 } = req.body;
    const result = await synthesizeTTS({ text, ssml, voice, speed });
    await logProgress({ studentId: req.body.student_id, eventType: 'audio_generated', metadata: { voice } });
    res.json(result);
  } catch (e) { next(e); }
});

router.post('/braille/convert', async (req, res, next) => {
  try {
    const { text, table = 'en-us', width = 40 } = req.body;
    const braille = await convertToBraille({ text, table, width });
    await logProgress({ studentId: req.body.student_id, eventType: 'braille_generated', metadata: { table, width } });
    res.json({ braille });
  } catch (e) { next(e); }
});

router.post('/progress/log', async (req, res, next) => {
  try {
    const { student_id, event_type, metadata } = req.body;
    const saved = await logProgress({ studentId: student_id, eventType: event_type, metadata });
    res.json(saved);
  } catch (e) { next(e); }
});

router.post('/schedule/lookup', async (req, res, next) => {
  try {
    const { course_id, time_range } = req.body;
    const items = await lookupSchedule({ courseId: course_id, timeRange: time_range });
    res.json({ items });
  } catch (e) { next(e); }
});

router.post('/resources/search', async (req, res, next) => {
  try {
    const { query, filters } = req.body;
    const results = await searchResources({ query, filters });
    res.json({ results });
  } catch (e) { next(e); }
});

router.post('/kb/retrieve', async (req, res, next) => {
  try {
    const { course_id, topic } = req.body;
    const entries = await retrieveKB({ courseId: course_id, topic });
    res.json({ entries });
  } catch (e) { next(e); }
});

export default router;


