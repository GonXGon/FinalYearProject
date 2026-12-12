import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container page empty">
      <h1>Page not found</h1>
      <p>The address may have changed, or the page may have been removed.</p>
      <Link to="/" className="btn btn--dark">Go home</Link>
    </div>
  );
}
