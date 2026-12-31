import type { Metadata } from "next";
import { KineticName } from "@/components/kinetic-name";
import { readIntro } from "@/lib/intro";

// The canonical link lives here, not in the layout, so other pages (and the 404) don't inherit it.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Rebuild the page daily so the year in the kicker rolls over without a deploy.
export const revalidate = 86400;

export default async function HomePage() {
  const intro = await readIntro();

  return (
    <main id="main-content" className="page-shell">
      <article className="intro-card" aria-labelledby="page-title">
        <header className="intro-heading">
          <p className="intro-kicker">New York · {new Date().getFullYear()}</p>
          <KineticName name={intro.title} />
        </header>

        <div className="intro-body">
          {intro.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <nav className="intro-links" aria-label="Elsewhere">
          {intro.links.map((link) => (
            link.href ? (
              <a key={link.href} href={link.href}>
                {link.label}
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="plain-link" key={link.label}>{link.label}</span>
            )
          ))}
        </nav>

      </article>
    </main>
  );
}
