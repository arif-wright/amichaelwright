import { authorName, goodreadsLink, seriesName } from "./site-data";

export default function SiteFooter() {
  return (
    <footer className="saga-footer">
      <div className="content-width footer-inner">
        <div>
          <a href="/" className="footer-brand">
            <img
              className="author-logo"
              src="/images/author-tree-clear-256.webp"
              width="64"
              height="64"
              alt=""
              loading="lazy"
            />
            <span>{authorName}</span>
          </a>
          <p>{seriesName} · Epic dark fantasy</p>
          <small>
            © {new Date().getFullYear()} {authorName}
          </small>
        </div>
        <nav aria-label="Footer navigation">
          <a href="/#book">The books</a>
          <a href="/#audiobook">Audiobook</a>
          <a href={goodreadsLink}>Goodreads</a>
          <a href="/#signup">Reader letters</a>
          <a href="/privacy">Privacy</a>
          <a href="/unsubscribe">Unsubscribe</a>
        </nav>
        <a className="back-top" href="#main-content">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
