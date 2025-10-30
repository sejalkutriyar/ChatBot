Smart Assistive Chatbot for Education
===================================

A minimal, accessible chatbot scaffold with:
- GPT-based summaries and quiz generation (fallback if no key)
- Text-to-speech SSML output
- Braille-ready text output (plain BRF-friendly)
- Automatic progress logging
- Simple schedule/resources/KB stubs
- Accessible frontend with voice input (Web Speech API)

Quick start
-----------
1) Install dependencies
   npm install

2) (Optional) Add OpenAI key for higher-quality summaries/quizzes
   Create a .env file:
   PORT=3000
   OPENAI_API_KEY=your_key_here

3) Run the server
   npm run dev

Open http://localhost:3000 in your browser.

API endpoints (POST)
--------------------
- /api/notes/summarize { notes, length?, reading_level? }
- /api/quiz/generate { notes|topic, num_items?, types? }
- /api/tts/synthesize { text|ssml, voice?, speed? }
- /api/braille/convert { text, table?, width? }
- /api/progress/log { student_id, event_type, metadata }
- /api/schedule/lookup { course_id, time_range }
- /api/resources/search { query, filters }
- /api/kb/retrieve { course_id, topic }

Progress is logged to data/progress.log.jsonl

Frontend
--------
- frontend/index.html accessible UI
- frontend/script.js routes actions to backend


