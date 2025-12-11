// backend/ai.js
require("dotenv").config();
const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function generateAIReply(history) {
  const messages = history.map(msg => ({
    role: msg.role,        // "user" | "assistant"
    content: msg.content
  }));

  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",   // Free & excellent
    messages,
    temperature: 0.7
  });

  return response.choices[0].message.content;
}

module.exports = { generateAIReply };
