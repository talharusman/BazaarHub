import { Router, Response } from "express";
import { requireAuth, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

// Groq uses the same format as OpenAI, so we call it with a normal fetch (no extra package)
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// A Groq model that can look at images. Can be changed with GROQ_MODEL in .env
const DEFAULT_MODEL = "qwen/qwen3.8-27b";

// What we ask the AI to do. We ask for JSON only, so it is easy to read.
const PROMPT =
  "You are a product copywriter for an online marketplace. A seller uploaded a photo of the product they want to sell. " +
  "Identify the MAIN PRODUCT only. Ignore the room, the wall, the floor, other furniture, bedding, props, people and any text or logo in the photo. " +
  'Reply with ONLY a JSON object, no other text, in this exact shape: {"title": "...", "description": "..."}. ' +
  'The title is a clean product name in the style of an online shop, for example "Prague Divan Bed - Cream Naples": ' +
  "product type, then a dash, then the main colour or fabric. Maximum 70 characters. Do not use words like photo, image, picture, shown or white background. " +
  "The description is 2 sentences of friendly selling text for the product page, " +
  "for example: \"A stylish divan bed with a deep padded headboard option and a choice of fabrics. Pick your colour, size, storage and base to build the bed you need.\" " +
  "Talk about the product, its style, its material and how the buyer can choose options. " +
  "Do not describe the scene or the background. Do not invent a price, a brand name or measurements.";

// The answer we send back to the browser
type Described = {
  title: string;
  description: string;
};

// Remove the ```json ... ``` marks the AI sometimes puts around its answer,
// and cut away any text before the first { or after the last }
function stripFences(text: string): string {
  const clean = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  return start >= 0 && end > start ? clean.slice(start, end + 1) : clean;
}

// Turn the AI text into { title, description }. It throws an error if the answer is not what we expect.
function readAnswer(text: string): Described {
  const data: { title?: unknown; description?: unknown } = JSON.parse(stripFences(text));
  if (typeof data.title !== "string" || typeof data.description !== "string" || !data.title.trim()) {
    throw new Error("The AI answer has no title or description");
  }
  return { title: data.title.trim().slice(0, 120), description: data.description.trim().slice(0, 1500) };
}

// Seller only. Input: { imageUrl } (a photo already uploaded to Cloudinary). Output: { title, description }.
router.post("/describe-product", requireAuth, requireRole("seller"), async (req: AuthRequest, res: Response) => {
  const imageUrl = req.body.imageUrl;

  // Only photos uploaded through our own upload (Cloudinary) are accepted, so this route cannot be used for anything else
  if (typeof imageUrl !== "string" || !imageUrl.startsWith("https://res.cloudinary.com/")) {
    return res.status(400).json({ error: "The AI only works with photos you uploaded in this form." });
  }
  if (!process.env.GROQ_API_KEY) {
    return res.status(503).json({ error: "The AI is not set up (GROQ_API_KEY is missing)." });
  }

  try {
    // Ask Groq. The 25 second timeout keeps the request inside the serverless time limit.
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || DEFAULT_MODEL,
        max_tokens: 800,
        temperature: 0.3,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: PROMPT },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });

    // Turn Groq errors into clear messages for the seller
    if (response.status === 401) return res.status(502).json({ error: "The AI key is not valid." });
    if (response.status === 429) return res.status(429).json({ error: "The AI is busy. Please try again in a minute." });
    if (response.status === 400) {
      console.error("Groq error:", response.status, await response.text());
      return res.status(502).json({ error: "The AI could not read this photo." });
    }
    if (!response.ok) {
      console.error("Groq error:", response.status, await response.text());
      return res.status(502).json({ error: "The AI service has a problem. Please try again." });
    }

    // The text answer is in choices[0].message.content
    const data: { choices?: { message?: { content?: string } }[] } = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error("The AI sent no text");

    res.json(readAnswer(text));
  } catch (error) {
    // Any other problem: the answer was not valid JSON, the connection failed, or it took too long
    console.error("AI describe-product failed:", error);
    res.status(502).json({ error: "The AI gave an answer we could not use. Please try again." });
  }
});

export default router;
