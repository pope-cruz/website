import { readFile } from "node:fs/promises";
import path from "node:path";

export type PosterMotif = "circle" | "grid" | "stripes" | "arcs";

export type SiteEvent = {
  slug: string;
  title: string;
  /** Small line above the title on the generated poster, e.g. "OpenAI × Tech@NYU". */
  kicker?: string;
  /** Local date, YYYY-MM-DD. */
  date: string;
  location?: string;
  blurb?: string;
  /** Luma or other event page. */
  href?: string;
  /** Cover art under public/, e.g. "/events/hackdays.png". Without one, a poster is generated. */
  image?: string;
  poster?: { background?: string; ink?: string; motif?: PosterMotif };
};

export type DisplayEvent = SiteEvent & { dateLabel: string; upcoming: boolean };

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export async function readEvents(): Promise<DisplayEvent[]> {
  const filePath = path.join(process.cwd(), "content", "events.json");
  const events = JSON.parse(await readFile(filePath, "utf8")) as SiteEvent[];
  const today = new Date().toISOString().slice(0, 10);

  return events
    .toSorted((a, b) => b.date.localeCompare(a.date))
    .map((event) => ({
      ...event,
      dateLabel: dateFormat.format(new Date(`${event.date}T00:00:00Z`)),
      upcoming: event.date >= today,
    }));
}
