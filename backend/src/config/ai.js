// ------------------------------------------------------------
// ai.js (2025 Updated)
// Supports: OpenAI Responses API + Groq Chat API
// ------------------------------------------------------------

const OpenAI = require("openai");
const Groq = require("groq-sdk");

let openaiClient = null;
let groqClient = null;

// ------------------------------------------------------------
// 1️⃣ Load OpenAI Client (lazy loading)
// ------------------------------------------------------------
const loadOpenAI = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY missing in .env");
  }
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
};

// ------------------------------------------------------------
// 2️⃣ Load Groq Client (lazy loading)
// ------------------------------------------------------------
const loadGroq = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY missing in .env");
  }
  if (!groqClient) {
    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return groqClient;
};

// ------------------------------------------------------------
// 3️⃣ Generate Embeddings (OpenAI only)
// ------------------------------------------------------------
const generateEmbedding = async (text) => {
  try {
    const openai = loadOpenAI();

    const res = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });

    return res.data[0].embedding;
  } catch (err) {
    console.error("Embedding error:", err);
    throw new Error("Failed to generate embedding");
  }
};

// ------------------------------------------------------------
// 4️⃣ Unified AI Response (OpenAI first → Groq fallback)
// ------------------------------------------------------------
const aiResponse = async (input, model = "gpt-4o-mini", options = {}) => {
  const provider = process.env.AI_PROVIDER || "openai";

  try {
    // ------------------------------------------------------------
    // OpenAI (NEW Responses API, 2025)
    // ------------------------------------------------------------
    if (provider === "openai") {
      const openai = loadOpenAI();

      const response = await openai.responses.create({
        model,
        input,
        ...options,
      });

      return response.output_text;
    }

    // ------------------------------------------------------------
    // GROQ (Chat Completion API)
    // ------------------------------------------------------------
    const groq = loadGroq();

    const response = await groq.chat.completions.create({
      model: options.model || "mixtral-8x7b-32768",
      messages: [{ role: "user", content: input }],
      temperature: options.temperature || 0.7,
      max_tokens: options.maxTokens || 2000,
    });

    return response.choices[0].message.content;

  } catch (err) {
    console.error("AI Response Error:", err);
    throw new Error("AI service unavailable");
  }
};

module.exports = {
  aiResponse,
  generateEmbedding,
};
