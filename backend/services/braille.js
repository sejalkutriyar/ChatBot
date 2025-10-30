export async function convertToBraille({ text, table = 'en-us', width = 40 }) {
  const clean = (text || '').toString().replace(/\t/g, ' ').replace(/\r/g, '');
  const wrapped = wrapText(clean, Math.max(20, Math.min(80, Number(width) || 40)));
  // This is a placeholder for real Braille translation. For now we output BRF-friendly plain text.
  const header = `# BRAILLE-READY (TABLE=${table})`;
  return `${header}\n\n${wrapped}`;
}

function wrapText(str, width) {
  return str
    .split('\n')
    .map(line => wrapLine(line, width))
    .join('\n');
}

function wrapLine(line, width) {
  const words = line.split(/\s+/);
  let cur = '';
  const out = [];
  for (const w of words) {
    if (!w) continue;
    if ((cur + ' ' + w).trim().length > width) {
      if (cur) out.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + ' ' + w : w;
    }
  }
  if (cur) out.push(cur);
  return out.join('\n');
}


