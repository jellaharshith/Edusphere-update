import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_API_KEY ?? "";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "deepseek/deepseek-chat-v3-0324";

export interface ParsedResume {
  fullName: string;
  bio: string;
  location: string;
  university: string;
  major: string;
  year: string;
  gpa: string;
  website: string;
  linkedin: string;
  github: string;
  education: {
    degree: string;
    institution: string;
    year: string;
    gpa?: string;
  }[];
  experience: {
    title: string;
    organization: string;
    duration: string;
    description: string;
  }[];
  skills: {
    name: string;
    level: "beginner" | "intermediate" | "advanced";
  }[];
}

export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    pages.push(text);
  }

  return pages.join("\n\n");
}

const EXTRACTION_PROMPT = `You are a resume parser. Extract structured information from the following resume text and return it as valid JSON.

Return EXACTLY this JSON structure (fill in what you can find, use empty strings for missing fields):

{
  "fullName": "string",
  "bio": "A 1-2 sentence professional summary based on the resume",
  "location": "string",
  "university": "Most recent university name",
  "major": "Field of study / major",
  "year": "Academic year or graduation year",
  "gpa": "GPA if mentioned, otherwise empty string",
  "website": "Personal website URL if found",
  "linkedin": "LinkedIn URL if found",
  "github": "GitHub URL if found",
  "education": [
    {
      "degree": "Degree name (e.g., Bachelor of Science in Computer Science)",
      "institution": "University or school name",
      "year": "Year range (e.g., 2020 - 2024)",
      "gpa": "GPA if mentioned"
    }
  ],
  "experience": [
    {
      "title": "Job title or role",
      "organization": "Company or organization name",
      "duration": "Date range (e.g., Jan 2023 - Present)",
      "description": "Brief description of responsibilities and achievements (2-3 sentences max)"
    }
  ],
  "skills": [
    {
      "name": "Skill name",
      "level": "beginner | intermediate | advanced (estimate based on context)"
    }
  ]
}

Important:
- Return ONLY valid JSON, no markdown, no code fences, no explanation.
- For skill levels: if the person has work experience with a skill, mark it as "advanced". If mentioned in coursework or projects, mark as "intermediate". Otherwise "beginner".
- Keep the bio concise and professional.
- Extract ALL education entries, experiences, and skills you can find.`;

export async function parseResumeWithAI(resumeText: string): Promise<ParsedResume> {
  if (!OPENROUTER_KEY) {
    throw new Error("OpenRouter API key not configured. Add VITE_OPENROUTER_API_KEY to your .env file.");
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
      messages: [
        { role: "system", content: EXTRACTION_PROMPT },
        { role: "user", content: `Here is the resume text:\n\n${resumeText}` },
      ],
      temperature: 0.2,
      max_tokens: 3000,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenRouter API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content ?? "{}";

  const parsed = JSON.parse(content) as ParsedResume;

  return {
    fullName: parsed.fullName ?? "",
    bio: parsed.bio ?? "",
    location: parsed.location ?? "",
    university: parsed.university ?? "",
    major: parsed.major ?? "",
    year: parsed.year ?? "",
    gpa: parsed.gpa ?? "",
    website: parsed.website ?? "",
    linkedin: parsed.linkedin ?? "",
    github: parsed.github ?? "",
    education: Array.isArray(parsed.education) ? parsed.education : [],
    experience: Array.isArray(parsed.experience) ? parsed.experience : [],
    skills: Array.isArray(parsed.skills) ? parsed.skills : [],
  };
}

export async function parseResumeFile(file: File): Promise<ParsedResume> {
  const text = await extractTextFromPDF(file);
  if (!text.trim()) {
    throw new Error("Could not extract text from the PDF. The file may be image-based or empty.");
  }
  return parseResumeWithAI(text);
}
