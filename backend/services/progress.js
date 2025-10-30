import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const logFile = path.join(dataDir, 'progress.log.jsonl');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
}

export async function logProgress({ studentId = 'anon', eventType, metadata = {} }) {
  if (!eventType) return { ok: false };
  ensureDataDir();
  const record = {
    ts: new Date().toISOString(),
    student_id: studentId,
    event_type: eventType,
    metadata
  };
  fs.appendFileSync(logFile, JSON.stringify(record) + '\n', 'utf8');
  return { ok: true, record };
}


