import type { Metadata } from "next";
import Link from "next/link";
import { EventsBrowser } from "@/components/events-browser";
import { readEvents } from "@/lib/events";

const description = "Workshops, panels and build nights Pope Cruz has hosted with Tech@NYU.";

export const metadata: Metadata = {
  title: "Events · Pope Cruz",
  description,
  alternates: { canonical: "/events" },
  openGraph: { title: "Events · Pope Cruz", description, url: "https://pope.dev/events" },
};

/** Public Luma hosted count for usr-kx4HCFDgCdec7e9 — this page is a selection, not the full list. */
const LUMA_HOSTED_COUNT = 26;

export default async function EventsPage() {
  const events = await readEvents();

  return (
    <main id="main-content" className="page-shell events-shell">
      <div className="events-layout">
        <aside className="events-aside">
          <Link className="back-link" href="/">← Pope Cruz</Link>
          <h1 className="events-title">Events</h1>
          <p className="events-intro">
            Selected workshops, panels and build nights I’ve hosted with{" "}
            <a href="https://techatnyu.org">Tech@NYU</a>.
          </p>
          <p className="events-tally">
            <span>{String(LUMA_HOSTED_COUNT).padStart(2, "0")}</span>
            hosted on Luma · picks below
          </p>
          <a className="events-luma" href="https://luma.com/user/pope">
            More on Luma <span aria-hidden="true">↗</span>
          </a>
        </aside>
        <div className="events-main">
          <EventsBrowser {...events} />
        </div>
      </div>
    </main>
  );
}
