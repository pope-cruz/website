import type { CSSProperties } from "react";
import type { DisplayEvent } from "@/lib/events";

const posterDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });

/** An event's cover art, or a typographic poster generated from its details when it has none. */
export function EventPoster({ event }: { event: DisplayEvent }) {
  if (event.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="poster-image" src={event.image} alt="" draggable={false} />;
  }

  const { background = "#111311", ink = "#f3f1ea", motif = "circle" } = event.poster ?? {};
  const date = new Date(`${event.date}T00:00:00Z`);

  return (
    <div
      className="poster"
      data-motif={motif}
      style={{ "--poster-bg": background, "--poster-ink": ink } as CSSProperties}
    >
      <span className="poster-motif" aria-hidden="true" />
      {event.kicker ? <span className="poster-kicker">{event.kicker}</span> : null}
      <span className="poster-title">{event.title}</span>
      <span className="poster-foot">
        <span className="poster-date">{posterDate.format(date)}</span>
        <span>{date.getUTCFullYear()}</span>
      </span>
    </div>
  );
}
