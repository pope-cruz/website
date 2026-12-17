"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { EventPoster } from "@/components/event-poster";
import type { DisplayEvent, EventsData } from "@/lib/events";
import { renderInlineMarkdown } from "@/lib/inline-markdown";

const VISIBLE_SIDE = 3;
const pad = (value: number) => String(value).padStart(2, "0");

/** Where a cover sits, given its distance from the focused one. Lengths are fractions of the cover width. */
function coverStyle(offset: number): CSSProperties {
  const distance = Math.abs(offset);
  const side = Math.sign(offset);

  return {
    "--x": offset * 0.58,
    "--z": offset === 0 ? 0.2 : distance * -0.27,
    "--rot": `${side * -Math.min(40 + distance * 6, 60)}deg`,
    "--scale": offset === 0 ? 1.04 : 1 - distance * 0.08,
    zIndex: 20 - distance,
    opacity: distance > VISIBLE_SIDE ? 0 : 1,
  } as CSSProperties;
}

function groupByTerm(events: DisplayEvent[]) {
  const groups = new Map<string, DisplayEvent[]>();
  for (const event of events) groups.set(event.term, [...(groups.get(event.term) ?? []), event]);
  return [...groups];
}

export function EventsBrowser({ highlights: events, all }: EventsData) {
  const [active, setActive] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<number | null>(null);
  const current = events[active];

  const go = (index: number) => setActive(Math.max(0, Math.min(events.length - 1, index)));

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowLeft: active - 1,
      ArrowRight: active + 1,
      Home: 0,
      End: events.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      go(moves[event.key]);
    } else if (event.key === "Enter" && current.link) {
      window.open(current.link, "_blank", "noopener");
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (swipeStart.current === null) return;
    const delta = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1));
  }

  function focusFromIndex(index: number) {
    go(index);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    stageRef.current?.focus({ preventScroll: true });
  }

  if (!current) return null;

  return (
    <>
      <section className="coverflow" aria-label="Events cover flow">
        <div
          ref={stageRef}
          className="coverflow-stage"
          role="listbox"
          aria-label="Events"
          aria-activedescendant={current.slug}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={(event) => {
            swipeStart.current = event.clientX;
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
        >
          {events.map((event, index) => {
            const offset = index - active;
            return (
              <button
                key={event.slug}
                id={event.slug}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={offset === 0}
                aria-label={offset === 0 ? event.title : `Focus ${event.title}`}
                className="cover"
                style={coverStyle(offset)}
                onClick={() => {
                  if (offset !== 0) go(index);
                  else if (event.link) window.open(event.link, "_blank", "noopener");
                }}
              >
                <EventPoster event={event} />
              </button>
            );
          })}
        </div>

        <div className="coverflow-caption" aria-live="polite">
          <p className="caption-title">
            {current.link ? (
              <a href={current.link} target="_blank" rel="noreferrer">
                {current.title} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              current.title
            )}
          </p>
          <p className="caption-meta">
            {current.upcoming ? "Hosting soon" : "Hosted"} · {current.dateLabel}
            {current.location ? ` · ${current.location}` : ""}
          </p>
          {current.writeup.map((paragraph, index) => (
            <p className="caption-blurb" key={index}>{renderInlineMarkdown(paragraph)}</p>
          ))}
        </div>

        <div className="coverflow-controls">
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous event">
            ←
          </button>
          <span className="coverflow-count" aria-hidden="true">
            {pad(active + 1)} / {pad(events.length)}
          </span>
          <button
            type="button"
            onClick={() => go(active + 1)}
            disabled={active === events.length - 1}
            aria-label="Next event"
          >
            →
          </button>
        </div>
      </section>

      <section className="events-index" aria-labelledby="events-index-title">
        <h2 id="events-index-title" className="section-label">All events</h2>
        {groupByTerm(all).map(([term, termEvents]) => (
          <div className="events-term" key={term}>
            <h3 className="events-term-title">
              {term} <span>{pad(termEvents.length)}</span>
            </h3>
            <ol>
              {termEvents.map((event) => {
                const index = events.indexOf(event);
                const content = (
                  <>
                    <span className="events-row-date">{event.dateLabel}</span>
                    <span className="events-row-title">{event.title}</span>
                    <span className="events-row-kicker">{event.tag ?? event.location}</span>
                    <span className="events-row-icon" aria-hidden="true">
                      {index !== -1 ? "↑" : event.link ? "↗" : ""}
                    </span>
                  </>
                );

                return (
                  <li key={event.slug}>
                    {index !== -1 ? (
                      <button
                        type="button"
                        className="events-row"
                        aria-current={index === active ? "true" : undefined}
                        onClick={() => focusFromIndex(index)}
                      >
                        {content}
                      </button>
                    ) : event.link ? (
                      <a className="events-row" href={event.link} target="_blank" rel="noreferrer">
                        {content}
                      </a>
                    ) : (
                      <div className="events-row is-static">{content}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </section>
    </>
  );
}
