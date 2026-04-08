const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_API_KEY ?? "";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "deepseek/deepseek-chat-v3-0324";

export interface ProfileSnapshot {
  fullName: string;
  bio: string;
  university: string;
  major: string;
  year: string;
  gpa: string;
  skills: string[];
  education: { degree: string; institution: string; year: string }[];
  experience: { title: string; organization: string; duration: string; description: string }[];
}

export interface ListingSnapshot {
  id: string;
  title: string;
  institution: string;
  field: string;
  location: string;
  duration: string;
  deadline: string;
  description: string;
  requirements: string[];
  type: string;
}

export interface MatchAnalysis {
  score: number;
  grade: string;
  summary: string;
  strengths: string[];
  gaps: string[];
  tips: string[];
}

export interface InterviewPrep {
  questions: { question: string; suggestedAnswer: string }[];
  starStories: { situation: string; task: string; action: string; result: string; label: string }[];
}

async function callAI(systemPrompt: string, userPrompt: string, json = false): Promise<string> {
  if (!OPENROUTER_KEY) {
    throw new Error("OpenRouter API key not configured. Add VITE_OPENROUTER_API_KEY to your .env file.");
  }

  const body: Record<string, unknown> = {
    model: MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 4000,
  };
  if (json) body.response_format = { type: "json_object" };

  const res = await fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENROUTER_KEY}`,
      "HTTP-Referer": window.location.origin,
      "X-Title": "EduSphere",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

function profileBlock(p: ProfileSnapshot): string {
  return `Name: ${p.fullName}
University: ${p.university}
Major: ${p.major}
Year: ${p.year}
GPA: ${p.gpa}
Bio: ${p.bio}
Skills: ${p.skills.join(", ") || "None listed"}
Education: ${p.education.map((e) => `${e.degree} @ ${e.institution} (${e.year})`).join("; ") || "None"}
Experience: ${p.experience.map((e) => `${e.title} @ ${e.organization} (${e.duration}) — ${e.description}`).join("; ") || "None"}`;
}

function listingBlock(l: ListingSnapshot): string {
  return `Position: ${l.title}
Institution: ${l.institution}
Field: ${l.field}
Location: ${l.location}
Duration: ${l.duration}
Deadline: ${l.deadline}
Type: ${l.type}
Description: ${l.description}
Requirements: ${l.requirements.join(", ")}`;
}

export async function analyzeMatch(
  profile: ProfileSnapshot,
  listing: ListingSnapshot
): Promise<MatchAnalysis> {
  const system = `You are a career advisor AI. Analyze how well a candidate matches a position.
Return ONLY valid JSON with this structure:
{
  "score": <number 0-100>,
  "grade": "<A/B/C/D/F>",
  "summary": "<2-3 sentence match summary>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "gaps": ["<gap 1>", "<gap 2>", ...],
  "tips": ["<actionable tip 1>", "<actionable tip 2>", ...]
}
Score guide: 90-100=A (excellent match), 75-89=B (strong match), 60-74=C (decent match), 40-59=D (weak match), 0-39=F (poor match).
Be honest but encouraging. Max 4 items per array.`;

  const user = `### Candidate Profile\n${profileBlock(profile)}\n\n### Position\n${listingBlock(listing)}`;
  const raw = await callAI(system, user, true);
  const parsed = JSON.parse(raw) as MatchAnalysis;
  return {
    score: Math.min(100, Math.max(0, parsed.score ?? 50)),
    grade: parsed.grade ?? "C",
    summary: parsed.summary ?? "",
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
    tips: Array.isArray(parsed.tips) ? parsed.tips : [],
  };
}

export async function generateCoverLetter(
  profile: ProfileSnapshot,
  listing: ListingSnapshot,
  matchAnalysis: MatchAnalysis
): Promise<string> {
  const system = `You are a professional academic cover letter writer.
Write a compelling, personalized cover letter for this candidate applying to this position.

Guidelines:
- Address it to the hiring committee at the institution
- Opening paragraph: Express enthusiasm and state the specific position
- Body (2-3 paragraphs): Highlight relevant skills, experience, and education that match the role. Address the candidate's strengths. If there are gaps, frame them positively (eagerness to learn, transferable skills).
- Closing: Reiterate interest, mention availability, and professional sign-off
- Keep it under 400 words
- Use professional but warm tone appropriate for academic/research settings
- Use the candidate's actual name and details
- Return the cover letter as plain text (no markdown headers, no code fences)`;

  const user = `### Candidate Profile\n${profileBlock(profile)}\n\n### Position\n${listingBlock(listing)}\n\n### Match Analysis\nScore: ${matchAnalysis.score}/100 (${matchAnalysis.grade})\nStrengths: ${matchAnalysis.strengths.join(", ")}\nGaps: ${matchAnalysis.gaps.join(", ")}`;
  return callAI(system, user);
}

export async function generateInterviewPrep(
  profile: ProfileSnapshot,
  listing: ListingSnapshot
): Promise<InterviewPrep> {
  const system = `You are an interview coach. Generate interview preparation materials for a candidate.
Return ONLY valid JSON with this structure:
{
  "questions": [
    { "question": "<likely interview question>", "suggestedAnswer": "<suggested answer using candidate's experience>" }
  ],
  "starStories": [
    { "label": "<short label>", "situation": "<situation>", "task": "<task>", "action": "<action>", "result": "<result>" }
  ]
}
Generate 5 questions (mix of technical and behavioral) and 2-3 STAR stories based on the candidate's actual experience.
Base STAR stories on real experience entries from the candidate's profile.`;

  const user = `### Candidate Profile\n${profileBlock(profile)}\n\n### Position\n${listingBlock(listing)}`;
  const raw = await callAI(system, user, true);
  const parsed = JSON.parse(raw) as InterviewPrep;
  return {
    questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    starStories: Array.isArray(parsed.starStories) ? parsed.starStories : [],
  };
}
