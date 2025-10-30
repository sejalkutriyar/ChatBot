export async function synthesizeTTS({ text, ssml, voice = 'female_1', speed = 1.0 }) {
  const safeText = (text || '').toString().trim();
  const ssmlOut = ssml || makeSSMLFromText(safeText);
  return {
    audio_ssml: ssmlOut,
    voice,
    speed
  };
}

function makeSSMLFromText(text) {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<speak><p>${escaped}</p></speak>`;
}


