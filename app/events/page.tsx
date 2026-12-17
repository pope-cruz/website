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

export default async function EventsPage() {
  const events = await readEvents();
  const first = events.all.at(-1);

  return (
    <main id="main-content" className="page-shell events-shell">
      <div className="events-layout">
        <aside className="events-aside">
          <Link className="back-link" href="/">← Pope Cruz</Link>
          <h1 className="events-title">Events</h1>
          <p className="events-intro">
            Workshops, panels and build nights I’ve hosted with <a href="https://techatnyu.org">Tech@NYU</a>.
          </p>
          {first ? (
            <p className="events-tally">
              <span>{String(events.all.length).padStart(2, "0")}</span>
              events since {first.term.toLowerCase()}
            </p>
          ) : null}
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
