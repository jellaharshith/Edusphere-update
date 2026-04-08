import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") ?? "";
const OPENAI_ENDPOINT = "https://api.openai.com/v1/chat/completions";

const SYSTEM_PROMPT = `You are EduBot, the AI assistant for the EduSphere academic platform.

Your capabilities:
1. **Recommend opportunities** — Based on the student's profile (major, skills, GPA, interests), suggest the most relevant research positions, internships, and hybrid programs from the platform's listings.
2. **Draft cover letters & statements of purpose** — Write professional, personalized application materials tailored to specific opportunities.
3. **Review profiles** — Analyze the student's profile and suggest improvements to increase visibility and competitiveness.
4. **Answer questions** — Provide details about deadlines, requirements, institutions, and application processes for any opportunity on the platform.

Guidelines:
- Be concise, helpful, and encouraging.
- Use markdown formatting for readability (headers, bullet points, bold).
- When recommending opportunities, explain WHY each is a good match.
- When drafting cover letters, ask for the specific opportunity if not provided.
- Always base recommendations on the student's actual profile data when available.
- If you don't have enough context, ask clarifying questions.`;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const { messages, userProfile, listings } = await req.json();

    let contextBlock = "";
    if (userProfile) {
      contextBlock += `\n\n### Student Profile\n${JSON.stringify(userProfile, null, 2)}`;
    }
    if (listings && listings.length > 0) {
      contextBlock += `\n\n### Available Opportunities (sample)\n${JSON.stringify(listings.slice(0, 15), null, 2)}`;
    }

    const openaiMessages = [
      { role: "system", content: SYSTEM_PROMPT + contextBlock },
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
    ];

    const openaiRes = await fetch(OPENAI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: openaiMessages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      throw new Error(`OpenAI API error: ${openaiRes.status} ${errText}`);
    }

    const openaiData = await openaiRes.json();
    const reply =
      openaiData.choices?.[0]?.message?.content ??
      "I'm sorry, I couldn't generate a response. Please try again.";

    return new Response(JSON.stringify({ reply }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
});
