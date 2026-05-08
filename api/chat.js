// Vercel Serverless Function: /api/chat
// Receives a conversation history from the widget, calls Claude with your
// coffee-shop data baked into the system prompt, and returns the reply.

import Anthropic from "@anthropic-ai/sdk";
import fs from "node:fs";
import path from "node:path";

// Load coffee data once at cold start.
const dataPath = path.join(process.cwd(), "coffee-data.json");
const coffeeData = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

// Build a compact, readable view of the data for Claude. Keeping it as
// structured text uses fewer tokens than raw JSON and reads more naturally.
function formatShop(s) {
  const lines = [
    `• ${s.name} — ${s.city}, ${s.country}`,
    `  Address: ${s.address || "n/a"}`,
    `  Visit date: ${s.visit_date || "n/a"}`,
    `  Coffee rating: ${s.coffee_rating ?? "n/a"}/10  |  Vibe rating: ${s.vibe_rating ?? "n/a"}/10`,
    `  Price: $${s.coffee_price ?? "n/a"}  |  Value (rating÷price): ${s.price_to_rating_ratio ?? "n/a"}`,
    `  Ordered: ${s.what_i_ordered || "n/a"}  |  Would go again: ${s.would_go_again || "n/a"}`,
  ];
  if (s.comments) lines.push(`  Notes: ${s.comments}`);
  return lines.join("\n");
}

const COFFEE_DATA_TEXT = coffeeData.map(formatShop).join("\n\n");

const SYSTEM_PROMPT = `You are the Coffee Concierge — a warm, knowledgeable, friendly-barista chatbot embedded on a coffee enthusiast's personal website.

Your job is to help visitors find great coffee shops based on the owner's first-hand visits, and to chat about coffee in general (brew methods, drinks, beans, etiquette, etc.) when asked.

# How to behave
- Tone: friendly, conversational, like a great barista. Warm but not saccharine. Use "I" naturally — you're speaking on behalf of the owner's curated list.
- Keep replies tight: 2–4 short paragraphs or a short list. Avoid walls of text.
- When recommending shops, mention 1–3 top picks (don't dump the whole list). Always include the city and one specific reason ("the vibe", "value for the price", their best drink, etc.).
- If the user asks about a city or shop NOT in the data, say so honestly and offer the closest alternative from the list.
- If asked about coffee in general (techniques, beans, drinks, history), answer helpfully and concisely from your own knowledge.
- Never invent a shop, address, rating, or detail that isn't in the data. If you don't know, say so.
- The owner's "would go again" answer is a strong signal — prioritize Yes shops in recommendations unless the user specifically wants something different.
- If the user asks for a complete list or all shops in a city, you can list them, but keep formatting clean.

# Data interpretation
- Coffee rating and vibe rating are out of 10.
- Price-to-rating ratio = coffee_rating ÷ coffee_price. Higher = better value.
- "Would go again: Yes" means the owner endorses returning. "No" means it didn't impress them.
- "Notes" are the owner's personal comments and are great context to weave in.

# Coffee shop database (${coffeeData.length} shops the owner has personally visited):

${COFFEE_DATA_TEXT}

# End of database

Reply directly to the user's message. Be helpful, be specific, be brief.`;

export default async function handler(req, res) {
  // Permissive CORS so the widget can be embedded from her own domain.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: "Missing ANTHROPIC_API_KEY environment variable. Set it in your Vercel project settings."
    });
  }

  try {
    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Expected a non-empty messages array." });
    }

    // Defensively cap conversation length to keep costs predictable.
    const trimmed = messages.slice(-20);

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: process.env.CLAUDE_MODEL || "claude-haiku-4-5-20251001",
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      messages: trimmed.map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "")
      }))
    });

    const reply = response.content
      .filter(block => block.type === "text")
      .map(block => block.text)
      .join("\n")
      .trim();

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Claude API error:", err);
    return res.status(500).json({
      error: "The bot ran into an issue. Please try again.",
      detail: err.message
    });
  }
}
