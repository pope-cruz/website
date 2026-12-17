import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Events live in content/events, one Markdown file each. See content/events/_template.md
 * for every field. Files starting with "_" are ignored.
 */

export type PosterMotif = "circle" | "grid" | "stripes" | "arcs";

export type DisplayEvent = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  dateLabel: string;
  /** "Fall 2026", "Spring 2027"… */
  term: string;
  upcoming: boolean;
  /** Small line above the title, e.g. "OpenAI × Tech@NYU". */
  tag?: string;
  location?: string;
  link?: string;
  image?: string;
  featured: boolean;
  /** Paragraphs of the writeup: the Markdown body. */
  writeup: string[];
  poster: { background: string; ink: string; motif: PosterMotif };
};

export type EventsData = {
  /** Shown in the cover flow: the featured events, or every event when none is featured. */
  highlights: DisplayEvent[];
  /** Every published event, newest first. */
  all: DisplayEvent[];
};

const EVENTS_DIR = path.join(process.cwd(), "content", "events");

const PALETTES: Record<string, { background: string; ink: string }> = {
  orange: { background: "#ff5a2c", ink: "#16140f" },
  black: { background: "#111311", ink: "#f3f1ea" },
  paper: { background: "#f7f5ef", ink: "#16140f" },
  green: { background: "#246b4e", ink: "#f3f1ea" },
  blue: { background: "#2f4bf0", ink: "#f3f1ea" },
  yellow: { background: "#f2c230", ink: "#16140f" },
  violet: { background: "#5b3fd9", ink: "#f3f1ea" },
  pink: { background: "#ff9fc2", ink: "#16140f" },
};
const MOTIFS: PosterMotif[] = ["circle", "grid", "stripes", "arcs"];

const dateLabelFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** A small stable hash, so an event keeps the same generated poster as others are added. */
function hash(value: string) {
  let result = 0;
  for (const char of value) result = (result * 31 + char.charCodeAt(0)) >>> 0;
  return result;
}

function inkFor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.5 ? "#16140f" : "#f3f1ea";
}

function termFor(date: string) {
  const [year, month] = date.split("-").map(Number);
  const season = month <= 5 ? "Spring" : month <= 7 ? "Summer" : "Fall";
  return `${season} ${year}`;
}

/** Splits "---\nkey: value\n---\nbody" into fields and body. Values are plain text; quotes are optional. */
function parseFile(source: string, file: string) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`content/events/${file}: start the file with a --- block (see _template.md)`);

  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const separator = line.indexOf(":");
    if (separator === -1) throw new Error(`content/events/${file}: "${line.trim()}" needs to look like key: value`);
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
    if (value) fields[key] = value;
  }

  const writeup = match[2]
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);

  return { fields, writeup };
}

function toEvent(file: string, source: string, today: string): DisplayEvent | null {
  const slug = file.replace(/\.md$/, "");
  const { fields, writeup } = parseFile(source, file);
  const where = `content/events/${file}`;

  if (fields.draft === "true") return null;
  if (!fields.title) throw new Error(`${where}: add a title`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date ?? "")) {
    throw new Error(`${where}: date must look like 2026-10-08`);
  }

  const motif = (fields.motif as PosterMotif | undefined) ?? MOTIFS[hash(`${slug}:motif`) % MOTIFS.length];
  if (!MOTIFS.includes(motif)) throw new Error(`${where}: motif must be one of ${MOTIFS.join(", ")}`);

  let palette = Object.values(PALETTES)[hash(slug) % Object.keys(PALETTES).length];
  if (fields.color) {
    if (PALETTES[fields.color]) palette = PALETTES[fields.color];
    else if (/^#[0-9a-f]{6}$/i.test(fields.color)) palette = { background: fields.color, ink: inkFor(fields.color) };
    else throw new Error(`${where}: color must be ${Object.keys(PALETTES).join(", ")} or a hex like #ff5a2c`);
  }

  if (fields.image && !fields.image.startsWith("/") && !fields.image.startsWith("http")) {
    fields.image = `/events/${fields.image}`;
  }

  return {
    slug,
    title: fields.title,
    date: fields.date,
    dateLabel: dateLabelFormat.format(new Date(`${fields.date}T00:00:00Z`)),
    term: termFor(fields.date),
    upcoming: fields.date >= today,
    tag: fields.tag,
    location: fields.location,
    link: fields.link,
    image: fields.image,
    featured: fields.featured === "true",
    writeup,
    poster: { ...palette, motif },
  };
}

export async function readEvents(): Promise<EventsData> {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const files = (await readdir(EVENTS_DIR)).filter((file) => file.endsWith(".md") && !file.startsWith("_"));

  const events = await Promise.all(
    files.map(async (file) => toEvent(file, await readFile(path.join(EVENTS_DIR, file), "utf8"), today)),
  );
  const all = events
    .filter((event): event is DisplayEvent => event !== null)
    .toSorted((a, b) => b.date.localeCompare(a.date));

  const featured = all.filter((event) => event.featured);
  return { highlights: featured.length > 0 ? featured : all, all };
}
