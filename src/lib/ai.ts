const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_API_KEY ?? "";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "deepseek/deepseek-chat-v3-0324";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface UserProfileContext {
  fullName?: string;
  major?: string;
  university?: string;
  year?: string;
  gpa?: string;
  skills?: string[];
  bio?: string;
}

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
- If you don't have enough context, ask clarifying questions.
- Keep responses focused and actionable.`;

export async function sendChatMessage(
  messages: ChatMessage[],
  userProfile?: UserProfileContext,
  listings?: Record<string, unknown>[]
): Promise<string> {
  if (!OPENROUTER_KEY) {
    throw new Error(
      "OpenRouter API key not configured. Add VITE_OPENROUTER_API_KEY to your .env file."
    );
  }

  let contextBlock = "";
  if (userProfile && Object.keys(userProfile).length > 0) {
    contextBlock += `\n\n### Student Profile\nName: ${userProfile.fullName ?? "Not set"}\nMajor: ${userProfile.major ?? "Not set"}\nUniversity: ${userProfile.university ?? "Not set"}\nYear: ${userProfile.year ?? "Not set"}\nGPA: ${userProfile.gpa ?? "Not set"}\nSkills: ${userProfile.skills?.join(", ") ?? "None listed"}\nBio: ${userProfile.bio ?? "Not set"}`;
  }
  if (listings && listings.length > 0) {
    const summary = listings.slice(0, 12).map((l) => ({
      title: l.title,
      institution: l.institution ?? l.company,
      field: l.field,
      location: l.location,
      deadline: l.deadline,
      kind: l.kind,
    }));
    contextBlock += `\n\n### Available Opportunities on the Platform\n${JSON.stringify(summary, null, 2)}`;
  }

  const apiMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: SYSTEM_PROMPT + contextBlock },
  ];

  for (const msg of messages) {
    apiMessages.push({
      role: msg.role,
      content: msg.content,
    });
  }

  const res = await fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENROUTER_KEY}`,
      "HTTP-Referer": window.location.origin,
      "X-Title": "EduSphere",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: apiMessages,
      temperature: 0.7,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenRouter API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const reply =
    data.choices?.[0]?.message?.content ??
    "I'm sorry, I couldn't generate a response. Please try again.";

  return reply;
}
