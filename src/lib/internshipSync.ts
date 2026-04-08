import { supabase } from "@/integrations/supabase/client";

const GITHUB_RAW_URL =
  "https://raw.githubusercontent.com/vanshb03/Summer2026-Internships/dev/README.md";

const SOURCE_TAG = "github-vanshb03";

interface ParsedInternship {
  company: string;
  title: string;
  location: string;
  apply_url: string | null;
  date_posted: string;
  source_id: string;
}

function extractApplyUrl(cell: string): string | null {
  const match = cell.match(/href="([^"]+)"/);
  return match?.[1] ?? null;
}

function cleanText(text: string): string {
  return text
    .replace(/<\/?\s*br\s*\/?>/gi, ", ")
    .replace(/<[^>]*>/g, "")
    .replace(/🛂/g, "")
    .replace(/🇺🇸/g, "")
    .replace(/\*\*(\d+ locations)\*\*/g, "$1: ")
    .trim();
}

function parseReadme(raw: string): ParsedInternship[] {
  const lines = raw.split("\n");
  const results: ParsedInternship[] = [];
  let currentCompany = "";
  let tableStarted = false;

  for (const line of lines) {
    if (!line.startsWith("|")) continue;

    if (line.includes("Company") && line.includes("Role")) {
      tableStarted = true;
      continue;
    }
    if (!tableStarted) continue;
    if (line.includes("-------")) continue;

    const cols = line.split("|").map((c) => c.trim());
    if (cols.length < 6) continue;

    const companyRaw = cols[1];
    const role = cleanText(cols[2]);
    const location = cleanText(cols[3]);
    const linkCell = cols[4];
    const datePosted = cols[5]?.trim() ?? "";

    if (!role) continue;

    if (linkCell.includes("🔒")) continue;

    if (companyRaw === "↳") {
      // same company as previous row
    } else {
      currentCompany = cleanText(companyRaw);
    }

    const applyUrl = extractApplyUrl(linkCell);
    const sourceId = `${SOURCE_TAG}::${currentCompany}::${role}::${location}`;

    results.push({
      company: currentCompany,
      title: role,
      location,
      apply_url: applyUrl,
      date_posted: datePosted,
      source_id: sourceId,
    });
  }

  return results;
}

export interface SyncResult {
  fetched: number;
  inserted: number;
  updated: number;
  skipped: number;
  errors: string[];
}

async function fetchExistingSourceIds(): Promise<Set<string>> {
  const ids = new Set<string>();
  let from = 0;
  const PAGE = 1000;

  while (true) {
    const { data, error } = await supabase
      .from("listings")
      .select("source_id")
      .eq("source", SOURCE_TAG)
      .range(from, from + PAGE - 1);

    if (error) break;
    if (!data || data.length === 0) break;

    for (const row of data) {
      if (row.source_id) ids.add(row.source_id);
    }
    if (data.length < PAGE) break;
    from += PAGE;
  }

  return ids;
}

export async function syncGitHubInternships(
  onProgress?: (msg: string) => void,
): Promise<SyncResult> {
  const result: SyncResult = { fetched: 0, inserted: 0, updated: 0, skipped: 0, errors: [] };

  onProgress?.("Fetching README from GitHub…");
  const resp = await fetch(GITHUB_RAW_URL);
  if (!resp.ok) throw new Error(`GitHub fetch failed: ${resp.status}`);
  const raw = await resp.text();

  onProgress?.("Parsing internship listings…");
  const rawListings = parseReadme(raw);
  result.fetched = rawListings.length;

  const seen = new Set<string>();
  const listings = rawListings.filter((l) => {
    if (seen.has(l.source_id)) return false;
    seen.add(l.source_id);
    return true;
  });

  onProgress?.("Checking for existing listings…");
  const existing = await fetchExistingSourceIds();

  const newListings = listings.filter((l) => !existing.has(l.source_id));
  result.skipped = listings.length - newListings.length;

  if (newListings.length === 0) {
    onProgress?.("Everything is already up to date!");
    return result;
  }

  onProgress?.(`Found ${newListings.length} new listings (${result.skipped} already synced). Inserting…`);

  const BATCH_SIZE = 50;
  for (let i = 0; i < newListings.length; i += BATCH_SIZE) {
    const batch = newListings.slice(i, i + BATCH_SIZE);
    const rows = batch.map((l) => ({
      kind: "internship" as const,
      title: l.title,
      company: l.company,
      institution: l.company,
      location: l.location,
      field: "Technology",
      description: `${l.title} internship at ${l.company}. Location: ${l.location}. Date posted: ${l.date_posted}.`,
      requirements: [] as string[],
      research_or_internship_type: "Summer Internship",
      is_published: true,
      apply_url: l.apply_url,
      source: SOURCE_TAG,
      source_id: l.source_id,
    }));

    const { data, error } = await supabase
      .from("listings")
      .insert(rows)
      .select("id");

    if (error) {
      result.errors.push(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${error.message}`);
    } else {
      result.inserted += data?.length ?? 0;
    }

    onProgress?.(`Inserted ${Math.min(i + BATCH_SIZE, newListings.length)} / ${newListings.length}`);
  }

  return result;
}
