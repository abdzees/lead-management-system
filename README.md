# AI Lead Management System

A demo MVP for AI powered lead classification and response generation built with **Next.js**, **Tailwind CSS**, and the **Claude/Groq/OpenAI API**.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Optional: Claude API

Set your Anthropic API key in `.env.local` for real AI responses. Without it, the app uses a keyword-based mock classifier.

If you have a different API key (Groq or OpenAI), you can set that instead. The app checks for keys in this order: Groq, then OpenAI, then Anthropic.

```bash
cp .env.local
# Edit .env.local and add your key
```

## Pages

- **/** — Lead submission form
- **/dashboard** — View all leads with AI responses and status badges

## API

- `POST /api/process-lead` — Submit a lead for AI processing
- `GET /api/leads` — Fetch all stored leads (JSON)
