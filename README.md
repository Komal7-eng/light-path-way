# light.path.way — AI Tarot Oracle

> A production-ready AI web app built with vanilla HTML/CSS/JS.
> Integrates **Groq (Llama 3 70B)** and **Hugging Face (Mistral 7B)** — both **free**.

---

## 🚀 Quick Start (30 seconds)

```bash
# 1. Clone or download this folder
# 2. Open in VS Code
code .

# 3. Install Live Server extension in VS Code (if not already installed)
# 4. Right-click index.html → "Open with Live Server"
# 5. Get a free Groq key at https://console.groq.com/keys
# 6. Paste key into the app and start reading!
```

No npm. No build step. No dependencies. Just open `index.html`.

---

## 📁 Project Structure

```
light-path-way/
│
├── index.html          ← Main HTML (structure only, no logic)
│
├── css/
│   └── style.css       ← All styles, CSS variables, animations
│
├── js/
│   ├── spreads.js      ← Spread definitions + card input rendering
│   ├── api.js          ← Groq & HuggingFace API calls + prompt engineering
│   ├── render.js       ← DOM rendering for reading output
│   └── main.js         ← App controller, event listeners, engine toggle
│
└── README.md           ← This file
```

---

## 🤖 AI Engines

### Groq (Recommended)
- **Model:** Llama 3 70B (Meta)
- **Speed:** ~1–2 seconds per reading
- **Cost:** Free tier (~14,400 req/day)
- **Key:** Get one free at [console.groq.com/keys](https://console.groq.com/keys)

### Hugging Face
- **Model:** Mistral 7B Instruct v0.3
- **Speed:** ~5–20 seconds (cold start on first call)
- **Cost:** Free, no key needed
- **Limit:** Rate-limited for free users

---

## 🧠 Key Technical Concepts

### 1. Prompt Engineering (js/api.js)
The prompt is carefully structured to:
- Give the model a clear role and tone
- List cards with position context
- Enforce strict JSON output format
- Handle reversed cards with nuance

```js
// System prompt (Groq)
"You are a poetic tarot reader. Always respond with valid JSON only."

// User prompt structure
`The querent has drawn ${spreadName}.
Cards: ${cardList}
Return: { "cards": [...], "synthesis": "..." }`
```

### 2. Robust JSON Parsing (js/api.js → parseModelOutput)
LLMs sometimes wrap JSON in markdown or add prose. The parser tries 4 strategies:
1. Direct `JSON.parse()`
2. Strip markdown fences, re-parse
3. Regex extract the JSON object
4. Slice between first `{` and last `}`

### 3. Multi-Provider Architecture (js/api.js)
Both APIs are encapsulated in separate async functions:
- `callGroq(prompt, apiKey)` → OpenAI-compatible endpoint
- `callHuggingFace(prompt)` → HF Inference API, Mistral instruct format

Swapping to Claude, GPT-4, or Gemini = change one function.

### 4. Separation of Concerns
| File | Responsibility |
|------|---------------|
| `index.html` | Structure only |
| `style.css` | All visual styling |
| `spreads.js` | Data + card input UI |
| `api.js` | AI calls + prompt |
| `render.js` | Output DOM building |
| `main.js` | Event wiring + state |

---

## 🌐 Deployment (free)

### Netlify (easiest)
1. Go to [netlify.com](https://netlify.com)
2. Drag and drop the `light-path-way/` folder
3. Done — live URL in 10 seconds

### GitHub Pages
```bash
git init
git add .
git commit -m "Initial commit"
gh repo create light-path-way --public --push
# Then: Settings → Pages → Branch: main
```

### Vercel
```bash
npx vercel --prod
```

---

## 💼 For Client Presentations

This project demonstrates:

| Skill | Where |
|-------|-------|
| REST API integration | `js/api.js` — `callGroq()`, `callHuggingFace()` |
| Prompt engineering | `js/api.js` — `buildPrompt()` |
| Structured LLM output (JSON) | `js/api.js` — `parseModelOutput()` |
| Multi-provider AI routing | `js/main.js` — `setEngine()` |
| Clean component separation | All 4 JS files |
| Modern CSS (variables, animations) | `css/style.css` |
| Responsive design | `css/style.css` — media queries |
| Error handling & UX | `js/render.js`, `js/main.js` |

---

## 🔄 Extending to Production

To upgrade this demo to a production product:

1. **Secure the API key** → Add a Cloudflare Worker proxy (see `cloudflare-worker-proxy.js`)
2. **Add payments** → Stripe Payment Links
3. **Add auth** → Clerk.dev or Supabase Auth (free tiers)
4. **Add persistence** → Supabase DB to save reading history
5. **Swap model** → Change one line in `js/api.js` to use Claude, GPT-4, or Gemini

---

## 📄 License

MIT — use freely for portfolio, client demos, and production.
