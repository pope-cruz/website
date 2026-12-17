import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="page-shell">
      <article className="blog-placeholder">
        <Link href="/">Pope Cruz</Link>
        <h1>Page not found</h1>
        <p>The page you were looking for does not exist.</p>
      </article>
    </main>
  );
}
