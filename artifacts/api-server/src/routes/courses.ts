import { Router } from "express";

const router = Router();

function extractSheetId(url: string): string | null {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

function extractGid(url: string): string | null {
  const match = url.match(/[#&?]gid=(\d+)/);
  return match ? match[1] : null;
}

function parseCSV(text: string): {
  rows: Record<string, string>[];
  lowerToOriginal: Record<string, string>;
} {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], lowerToOriginal: {} };

  const parseRow = (line: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const rawHeaders = parseRow(lines[0]);
  const lowerToOriginal: Record<string, string> = {};
  rawHeaders.forEach((h) => {
    lowerToOriginal[h.toLowerCase().trim()] = h.trim();
  });
  const headers = rawHeaders.map((h) => h.toLowerCase().trim());

  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseRow(lines[i]);
    if (values.every((v) => !v)) continue;
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? "";
    });
    rows.push(row);
  }

  return { rows, lowerToOriginal };
}

function firstMatchLabel(
  lowerToOriginal: Record<string, string>,
  candidates: string[],
  fallback: string
): string {
  for (const c of candidates) {
    if (lowerToOriginal[c]) return lowerToOriginal[c];
  }
  return fallback;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 3);
}

function mapRowToCourse(row: Record<string, string>, index: number) {
  const university = row["university"] || row["university name"] || "";
  const title = row["course name"] || row["course"] || row["program"] || row["programme"] || "";
  const country = row["country"] || "";
  const city = row["city"] || row["location"] || "";
  const courseType =
    row["course type"] ||
    row["degree type"] ||
    row["degree level"] ||
    row["degree"] ||
    row["level"] ||
    "";
  const studyFormat =
    row["study format"] ||
    row["format"] ||
    row["mode"] ||
    row["mode of study"] ||
    row["type"] ||
    "";
  const intake = row["intake"] || row["semester"] || row["start"] || "";
  const duration = row["duration"] || "";
  const language = row["language"] || row["teaching language"] || "English";
  const description = row["description"] || row["about"] || "";
  const tagsRaw = row["tags"] || row["fields"] || row["subjects"] || "";
  const tags = tagsRaw
    ? tagsRaw
        .split(/[,;|]/)
        .map((t: string) => t.trim())
        .filter(Boolean)
    : [];

  return {
    id: index + 1,
    title,
    university,
    universityShort: getInitials(university),
    city,
    country,
    courseType,
    studyFormat,
    language,
    intake,
    duration,
    description,
    tags,
  };
}

router.get("/courses", async (req, res) => {
  const gsheetUrl = process.env.GSHEET_URL;

  if (!gsheetUrl) {
    req.log.warn("GSHEET_URL not set — returning empty courses list");
    return res.json({ courses: [], source: "none", message: "GSHEET_URL is not configured" });
  }

  const sheetId = extractSheetId(gsheetUrl);
  if (!sheetId) {
    req.log.error({ gsheetUrl }, "Could not extract sheet ID from GSHEET_URL");
    return res.status(500).json({ error: "Invalid GSHEET_URL — cannot extract sheet ID" });
  }

  const gid = extractGid(gsheetUrl) ?? "0";
  const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;

  try {
    const response = await fetch(csvUrl, {
      headers: { "User-Agent": "Frankfuter-Overseas-App/1.0" },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      req.log.error({ status: response.status, csvUrl }, "Failed to fetch Google Sheet");
      return res.status(502).json({ error: `Google Sheets returned ${response.status}. Ensure the sheet is shared as 'Anyone with the link can view'.` });
    }

    const text = await response.text();
    const { rows, lowerToOriginal } = parseCSV(text);
    const courses = rows.map(mapRowToCourse).filter((c) => c.title && c.university);

    const unique = <T,>(arr: T[]): T[] => [...new Set(arr)].sort() as T[];

    const filterOptions = {
      courseType: unique(courses.map((c) => c.courseType).filter(Boolean)),
      studyFormat: unique(courses.map((c) => c.studyFormat).filter(Boolean)),
      university: unique(courses.map((c) => c.university).filter(Boolean)),
      country: unique(courses.map((c) => c.country).filter(Boolean)),
    };

    const columnLabels = {
      courseType: firstMatchLabel(lowerToOriginal, ["course type", "degree type", "degree level", "degree", "level"], "Course Type"),
      studyFormat: firstMatchLabel(lowerToOriginal, ["study format", "format", "mode", "mode of study", "type"], "Study Format"),
      university: firstMatchLabel(lowerToOriginal, ["university", "university name"], "University"),
      country: firstMatchLabel(lowerToOriginal, ["country"], "Country"),
    };

    req.log.info({ count: courses.length }, "Fetched courses from Google Sheets");
    return res.json({ courses, filterOptions, columnLabels, source: "gsheets" });
  } catch (err) {
    req.log.error({ err }, "Error fetching Google Sheet");
    return res.status(502).json({ error: "Failed to fetch data from Google Sheets" });
  }
});

export default router;
