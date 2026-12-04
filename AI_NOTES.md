# AI notes

## Tools used

| Tool | What it was used for |
|---|---|
| Claude Code | Pair programming: code for each phase, redesigning pages from reference mock-ups, debugging, demo data, testing and documents |
| Groq vision model (inside the app) | The "Generate title and description from photo" button for sellers |

## One thing the AI got wrong, and the fix

When we changed the AI feature to Groq, Claude Code chose a default model name that no longer existed. The button failed with a "404 model not found" error. We fixed it by asking Groq for its current model list, testing a vision model that was on it (`qwen/qwen3.8-27b`) and using that as the default.

**Lesson:** check model names against the provider's live list instead of trusting the AI's memory.

## Other mistakes found and fixed

- A navigation bar change broke the production build, because `usePathname` needed to be wrapped in `<Suspense>`.
- The seller "Add product" button showed black instead of orange, because two sets of style classes clashed.
- The basket crashed on a product with no options, because Mongoose does not save empty objects by default.
- Product titles on the seller page were unreadable on phones. The build passed, and only screenshots showed the problem.
