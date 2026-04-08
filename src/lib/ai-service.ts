interface AIResult {
  response: string;
  status: "Hot" | "Warm" | "Cold";
}

const SYSTEM_PROMPT = `You are a sales assistant AI. A new lead has submitted a form.
Based on the message, do two things:
1. Generate a short professional response (2-3 sentences).
2. Classify the lead as exactly one of: Hot, Warm, or Cold.
   Hot = ready to buy, clear intent.
   Warm = interested but vague.
   Cold = just exploring, unclear intent.
Respond ONLY with valid JSON: {"response": "...", "status": "Hot|Warm|Cold"}`;

function buildUserMessage(name: string, email: string, message: string): string {
  return `Name: ${name}\nEmail: ${email}\nMessage: ${message}`;
}

function parseAIResponse(text: string): AIResult {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.split("\n", 2)[1]!;
    cleaned = cleaned.split("```")[0]!.trim();
  }
  const parsed = JSON.parse(cleaned);
  if (!["Hot", "Warm", "Cold"].includes(parsed.status)) {
    parsed.status = "Warm";
  }
  return { response: parsed.response, status: parsed.status };
}

// Groq uses OpenAI-compatible API
async function callGroq(name: string, email: string, message: string): Promise<AIResult> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserMessage(name, email, message) },
      ],
      max_tokens: 512,
    }),
  });
  const data = await res.json();
  return parseAIResponse(data.choices[0].message.content);
}

// Gemini REST API
async function callGemini(name: string, email: string, message: string): Promise<AIResult> {
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ parts: [{ text: buildUserMessage(name, email, message) }] }],
    }),
  });
  const data = await res.json();
  return parseAIResponse(data.candidates[0].content.parts[0].text);
}

// OpenAI API
async function callOpenAI(name: string, email: string, message: string): Promise<AIResult> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserMessage(name, email, message) },
      ],
      max_tokens: 512,
    }),
  });
  const data = await res.json();
  return parseAIResponse(data.choices[0].message.content);
}

function mockResponse(message: string): AIResult {
  const lower = message.toLowerCase();

  if (["buy", "purchase", "pricing", "demo", "ready", "asap", "urgent"].some((w) => lower.includes(w))) {
    return {
      response: "Thank you for your interest! We would love to schedule a demo and discuss pricing options that fit your needs.",
      status: "Hot",
    };
  }

  if (["interested", "learn", "info", "tell me", "curious", "consider"].some((w) => lower.includes(w))) {
    return {
      response: "Thanks for reaching out! We would be happy to share more information about our solutions. Lets find a time to chat.",
      status: "Warm",
    };
  }

  return {
    response: "Thank you for getting in touch! We have noted your inquiry and will follow up with relevant resources.",
    status: "Cold",
  };
}

export async function processLeadWithAI(name: string, email: string, message: string): Promise<AIResult> {
  try {
    if (process.env.GROQ_API_KEY) return await callGroq(name, email, message);
    if (process.env.GEMINI_API_KEY) return await callGemini(name, email, message);
    if (process.env.OPENAI_API_KEY) return await callOpenAI(name, email, message);
  } catch (e) {
    console.error("AI API error:", e);
  }

  return mockResponse(message);
}
