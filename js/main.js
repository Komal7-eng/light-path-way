/**
 * js/main.js
 * App entry point — wires up all event listeners and controls engine state.
 * All other logic lives in: spreads.js, api.js, render.js
 */

// ── Engine State ───────────────────────────────────────────────────────────
let engine = 'groq'; // 'groq' | 'hf'

const ENGINE_LABELS = {
  groq: 'Groq · Llama 3.3 70B (free tier)',
  hf:   'Mistral 7B via Hugging Face'
};

const ENGINE_TECH_LABELS = {
  groq: 'Groq · Llama 3 70B (free tier)',
  hf:   'Hugging Face · Mistral 7B (free)'
};

// ── Switch AI Engine ──────────────────────────────────────────────────────
function setEngine(selected) {
  engine = selected;

  // Toggle button styles
  document.getElementById('btn-groq').classList.toggle('active', selected === 'groq');
  document.getElementById('btn-hf').classList.toggle('active',   selected === 'hf');

  // Show/hide key input vs HF notice
  document.getElementById('groq-key-area').classList.toggle('hidden', selected !== 'groq');
  document.getElementById('hf-notice').classList.toggle('hidden',     selected !== 'hf');

  // Update tech panel
  document.getElementById('tech-engine').textContent = ENGINE_TECH_LABELS[selected];
}

// ── Spread selector buttons ───────────────────────────────────────────────
document.querySelectorAll('.spread-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.spread-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSpread = btn.dataset.spread;
    renderCards();
  });
});

// ── Read button ───────────────────────────────────────────────────────────
document.getElementById('read-btn').addEventListener('click', async () => {
  const cards   = getCards();
  const context = document.getElementById('ctx-input').value.trim();

  // Validation: at least one card
  if (cards.length === 0) {
    showError('Please enter at least one card name to receive a reading.', 4000);
    return;
  }

  // Validation: Groq key required
  if (engine === 'groq') {
    const key = document.getElementById('groq-key').value.trim();
    if (!key) {
      showError(
        'Please paste your free Groq API key above. Get one in 30 seconds at console.groq.com/keys',
        7000
      );
      return;
    }
  }

  hideError();

  const modelLabel = engine === 'groq'
    ? 'via Groq · Llama 3 70B'
    : 'via Hugging Face · Mistral 7B';

  setLoading(true, modelLabel);

  try {
    const prompt = buildPrompt(cards, context, currentSpread);

    let rawText;
    if (engine === 'groq') {
      const apiKey = document.getElementById('groq-key').value.trim();
      rawText = await callGroq(prompt, apiKey);
    } else {
      rawText = await callHuggingFace(prompt);
    }

    const parsed = parseModelOutput(rawText);
    renderReading(parsed, ENGINE_LABELS[engine]);

  } catch (error) {
    console.error('[light.path.way] Reading error:', error);

    const hint = engine === 'hf'
      ? 'The free HF model may be loading (cold start). Wait 20 seconds and try again.'
      : 'Check your Groq API key and try again.';

    showError(`Reading failed: ${error.message} — ${hint}`);
  } finally {
    setLoading(false);
  }
});

// ── New reading button ────────────────────────────────────────────────────
document.getElementById('new-btn').addEventListener('click', resetToForm);

// ── Initialise ────────────────────────────────────────────────────────────
(function init() {
  renderCards();   // Render default spread inputs
  setEngine('groq'); // Default engine: Groq
})();
