import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="not-found">
      <section className="panel">
        <span className="eyebrow">404</span>
        <h1>Page not found</h1>
        <p>The page you requested does not exist in this prototype.</p>
        <Link className="button primary" to="/">Go to landing page</Link>
      </section>
    </main>
  );
}
