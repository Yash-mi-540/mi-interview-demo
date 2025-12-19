import { openai } from "../lib/openai.js";

export async function generateQuestion(role, level) {
  const prompt = `
You are a senior interviewer.

Generate ONE interview question for a ${level}-level ${role} developer.
Focus on real-world frontend React experience.

Return JSON:
{
  "question": "",
  "topic": ""
}
`;

  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  return JSON.parse(res.choices[0].message.content);
}
