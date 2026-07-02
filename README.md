# Software Research Agent

Chat app for enterprise software research: ask a question → web search (Tavily) → structured AI report with interactive tabs for overview, comparisons, plans, and trusted links.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env template and add your API keys:

```bash
copy .env.example .env.local
```

Edit `.env.local`:

```
TAVILY_API_KEY=your-tavily-key
GEMINI_API_KEY=your-gemini-key
LLM_PROVIDER=gemini
```

Optional fallback:

```
OPENAI_API_KEY=your-openai-key
```

3. Start the dev server:

```bash
npm run dev
```

4. Open **http://localhost:3000** (or the port shown in the terminal).

Restart `npm run dev` after changing `.env.local`.

## Example

Ask: **Tell me about PeopleSoft in Oracle**

The agent returns:

- **Overview** — summary plus expandable highlight cards (purpose, functionality, deployment, etc.)
- **Compare** — toggle products side-by-side with pros/cons (when alternatives appear in search results)
- **Plans** — editions, licensing, or pricing notes with official links when available
- **Trusted links** — official vendor, documentation, pricing, and download URLs
- **Research sources** — citations from the web search

## API keys

| Key | Purpose |
|-----|---------|
| `TAVILY_API_KEY` | Web search (required) |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | LLM answer generation (at least one) |
| `LLM_PROVIDER` | `gemini` or `openai` (default: `openai`) |

Check key status: **http://localhost:3000/api/health**

## Troubleshooting

- **LLM quota exceeded** — add billing/credits to OpenAI or Gemini, or wait for rate limits to reset. Prefer `LLM_PROVIDER=gemini` if OpenAI quota is exhausted.
- **Missing keys** — ensure `.env.local` exists in the project root and restart the dev server.
