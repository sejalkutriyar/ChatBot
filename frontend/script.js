(function () {
  const $ = (id) => document.getElementById(id);
  const output = $('output');

  function writeOut(text) {
    const p = document.createElement('div');
    p.textContent = text;
    output.prepend(p);
  }

  function writeOutHTML(html) {
    const d = document.createElement('div');
    d.innerHTML = html;
    output.prepend(d);
  }

  async function postJSON(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }

  $('btn-summarize').addEventListener('click', async () => {
    const notes = $('notes').value;
    writeOut('Summarizing notes...');
    try {
      const { summary } = await postJSON('/api/notes/summarize', { notes, length: 'short', reading_level: 'plain' });
      writeOutHTML(`<strong>Summary:</strong>\n${escapeHTML(summary)}`);
    } catch (e) {
      writeOut(`Error: ${e.message}`);
    }
  });

  $('btn-quiz').addEventListener('click', async () => {
    const notes = $('notes').value;
    writeOut('Generating quiz...');
    try {
      const quiz = await postJSON('/api/quiz/generate', { notes, num_items: 5, types: ['mcq', 'short'] });
      const html = renderQuiz(quiz.items || []);
      writeOutHTML(`<strong>Quiz:</strong>\n${html}`);
    } catch (e) {
      writeOut(`Error: ${e.message}`);
    }
  });

  $('btn-audio').addEventListener('click', async () => {
    const text = $('notes').value || $('user-input').value;
    writeOut('Creating audio SSML...');
    try {
      const { audio_ssml } = await postJSON('/api/tts/synthesize', { text });
      writeOutHTML(`<strong>Audio SSML:</strong>\n<pre>${escapeHTML(audio_ssml)}</pre>`);
    } catch (e) {
      writeOut(`Error: ${e.message}`);
    }
  });

  $('btn-braille').addEventListener('click', async () => {
    const text = $('notes').value || $('user-input').value;
    writeOut('Converting to Braille-ready text...');
    try {
      const { braille } = await postJSON('/api/braille/convert', { text, width: 40 });
      writeOutHTML(`<strong>Braille-ready:</strong>\n<pre>${escapeHTML(braille)}</pre>`);
    } catch (e) {
      writeOut(`Error: ${e.message}`);
    }
  });

  $('btn-send').addEventListener('click', async () => {
    const text = $('user-input').value.trim();
    if (!text) return;
    // Very simple intent routing
    if (/summary|summarize/i.test(text)) {
      $('btn-summarize').click();
      return;
    }
    if (/quiz|test|questions/i.test(text)) {
      $('btn-quiz').click();
      return;
    }
    if (/audio|tts|speak/i.test(text)) {
      $('btn-audio').click();
      return;
    }
    if (/braille/i.test(text)) {
      $('btn-braille').click();
      return;
    }
    writeOut('Try: summarize, quiz, audio, or braille.');
  });

  // Voice input with Web Speech API (if available)
  const sr = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recog = null;
  if (sr) {
    recog = new sr();
    recog.lang = 'en-US';
    recog.interimResults = false;
    recog.maxAlternatives = 1;
    recog.onresult = (e) => {
      const t = e.results[0][0].transcript;
      $('user-input').value = t;
      $('btn-send').click();
    };
    recog.onerror = (e) => writeOut(`Voice error: ${e.error}`);
    recog.onend = () => $('btn-voice').setAttribute('aria-pressed', 'false');
  }

  $('btn-voice').addEventListener('click', () => {
    if (!recog) {
      writeOut('Voice not supported in this browser.');
      return;
    }
    const pressed = $('btn-voice').getAttribute('aria-pressed') === 'true';
    if (!pressed) {
      $('btn-voice').setAttribute('aria-pressed', 'true');
      recog.start();
    } else {
      $('btn-voice').setAttribute('aria-pressed', 'false');
      recog.stop();
    }
  });

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderQuiz(items) {
    if (!items.length) return '<em>No items.</em>';
    return '<ol>' + items.map((it) => {
      if (it.type === 'mcq') {
        const opts = (it.options || []).map(o => `<li>${escapeHTML(o)}</li>`).join('');
        return `<li><div><strong>${escapeHTML(it.stem)}</strong></div><ol type="A">${opts}</ol><div><em>Answer:</em> ${escapeHTML(it.answer || '')}</div><div><em>Why:</em> ${escapeHTML(it.rationale || '')}</div></li>`;
      }
      return `<li><div><strong>${escapeHTML(it.stem)}</strong></div><div><em>Answer:</em> ${escapeHTML(it.answer || '')}</div><div><em>Why:</em> ${escapeHTML(it.rationale || '')}</div></li>`;
    }).join('') + '</ol>';
  }
})();


