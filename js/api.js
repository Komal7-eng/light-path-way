/**
 * js/api.js
 * Handles all AI API calls — Groq and Hugging Face.
 * Includes prompt engineering and robust JSON parsing.
 */

// ── Prompt Builder ────────────────────────────────────────────────────────
/**
 * Builds a structured prompt for the tarot reading.
 * Instructs the model to return strict JSON — no extra prose.
 *
 * @param {Array}  cards    - Array of { position, card, reversed }
 * @param {string} context  - Optional user question/intention
 * @param {string} spread   - Spread key (single | three | celtic | custom)
 * @returns {string}        - Full prompt string
 */
function buildPrompt(cards, context, spread) {
  const spreadName = SPREAD_NAMES[spread] || 'a tarot spread';

  const cardList = cards
    .map(c => `Position: ${c.position} — Card: ${c.card}${c.reversed ? ' (Reversed)' : ''}`)
    .join('\n');

  const intentionLine = context
    ? `The querent's intention or question: "${context}"`
    : 'No specific question was asked — read freely from the cards.';

  return `You are a wise, poetic tarot reader. Your voice is intimate, mystical, and compassionate.
Respond ONLY with valid JSON. Do not include any text outside the JSON object. No markdown, no code fences.

The querent has drawn ${spreadName}.

Cards drawn:
${cardList}

${intentionLine}

Instructions:
- For each card, write a 2–3 sentence poetic interpretation in its position.
- For reversed cards, explore blocked, internalised, or releasing energy.
- Write a synthesis paragraph weaving all cards into a unified message.

Required JSON format (strict — no extra fields):
{
  "cards": [
    {
      "position": "position name",
      "card": "card name",
      "reversed": false,
      "interpretation": "your interpretation here"
    }
  ],
  "synthesis": "your synthesis paragraph here"
}`;
}

// ── Groq API Call ─────────────────────────────────────────────────────────
/**
 * Calls Groq's OpenAI-compatible API using Llama 3 70B.
 * Free tier: ~14,400 requests/day at the time of writing.
 * Sign up: https://console.groq.com
 *
 * @param {string} prompt  - The full prompt string
 * @param {string} apiKey  - User's Groq API key
 * @returns {string}       - Raw model text output
 */
async function callGroq(prompt, apiKey) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model:       'llama-3.3-70b-versatile',
      temperature: 0.85,
      max_tokens:  1200,
      messages: [
        {
          role:    'system',
          content: 'You are a poetic tarot reader. Always respond with valid JSON only. Never include prose, markdown, or code fences outside the JSON object.'
        },
        {
          role:    'user',
          content: prompt
        }
      ]
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Groq API error (status ${response.status})`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// ── Hugging Face Inference API Call ──────────────────────────────────────
/**
 * Calls the HuggingFace Inference API with Mistral 7B Instruct.
 * No API key required for free usage (rate-limited).
 * Note: First call may take ~20s if the model is cold (not loaded).
 *
 * @param {string} prompt  - The full prompt string
 * @returns {string}       - Raw model text output
 */
async function callHuggingFace(prompt) {
  // Mistral instruct format: [INST] ... [/INST]
  const formattedInput = `<s>[INST] ${prompt} [/INST]`;

  const response = await fetch(
    'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs: formattedInput,
        parameters: {
          max_new_tokens:  900,
          temperature:     0.8,
          return_full_text: false,
          do_sample:       true
        }
      })
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.error || `Hugging Face error (status ${response.status})`);
  }

  const data = await response.json();

  // HF returns either an array or a direct object
  const rawText = Array.isArray(data)
    ? data[0]?.generated_text
    : data?.generated_text;

  if (!rawText) throw new Error('No output received from the model.');
  return rawText;
}

// ── JSON Parser (robust) ──────────────────────────────────────────────────
/**
 * Extracts and parses JSON from raw model output.
 * Handles: clean JSON, markdown fences, surrounding prose, partial wrapping.
 *
 * @param {string} raw  - Raw model output string
 * @returns {Object}    - Parsed { cards, synthesis } object
 */
function parseModelOutput(raw) {
  // 1. Direct parse (best case)
  try {
    return JSON.parse(raw.trim());
  } catch (_) {}

  // 2. Strip markdown code fences
  const stripped = raw.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(stripped);
  } catch (_) {}

  // 3. Extract the first JSON object containing our expected keys
  const keyMatch = stripped.match(/\{[\s\S]*?"cards"[\s\S]*?"synthesis"[\s\S]*?\}/);
  if (keyMatch) {
    try {
      return JSON.parse(keyMatch[0]);
    } catch (_) {}
  }

  // 4. Extract between first { and last }
  const start = stripped.indexOf('{');
  const end   = stripped.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(stripped.slice(start, end + 1));
    } catch (_) {}
  }

  // 5. Give up
  throw new Error('Could not parse model response as valid JSON. Try again.');
}
