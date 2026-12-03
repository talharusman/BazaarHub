import { Router, Response } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { requireAuth, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

// What we ask the AI to do. We ask for JSON only, so it is easy to read.
const PROMPT =
  "You help a seller list a product in an online marketplace. Look at the product photo. " +
  'Reply with ONLY a JSON object, no other text, in this exact shape: {"title": "...", "description": "..."}. ' +
  "The title is short (maximum 80 characters). The description is 2 or 3 plain sentences. " +
  "Only describe what you can see in the photo. Do not invent a price, a brand or measurements.";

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
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: "The AI is not set up (ANTHROPIC_API_KEY is missing)." });
  }

  try {
    // Made here, not at the top of the file, because the .env file is loaded after the imports.
    // A short timeout and one retry keep the request inside the serverless time limit.
    const client = new Anthropic({ timeout: 25000, maxRetries: 1 });
    const response = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
      max_tokens: 4000,
      output_config: { effort: "low" }, // a simple task: low effort is faster and cheaper
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "url", url: imageUrl } },
            { type: "text", text: PROMPT },
          ],
        },
      ],
    });

    // The AI can decline a request. Always check this before reading the answer.
    if (response.stop_reason === "refusal") {
      return res.status(422).json({ error: "The AI declined to describe this photo." });
    }
    const block = response.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") throw new Error("The AI sent no text");

    res.json(readAnswer(block.text));
  } catch (error) {
    console.error("AI describe-product failed:", error);
    if (error instanceof Anthropic.AuthenticationError) {
      return res.status(502).json({ error: "The AI key is not valid." });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "The AI is busy. Please try again in a minute." });
    }
    if (error instanceof Anthropic.BadRequestError) {
      return res.status(502).json({ error: "The AI could not read this photo." });
    }
    if (error instanceof Anthropic.APIError) {
      return res.status(502).json({ error: "The AI service has a problem. Please try again." });
    }
    // Any other problem: the answer was not valid JSON, or the connection failed
    res.status(502).json({ error: "The AI gave an answer we could not use. Please try again." });
  }
});

export default router;
