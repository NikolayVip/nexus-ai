import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="not-found card">
      <h1 className="not-found-code text-gradient">404</h1>
      <p className="muted">Страница не найдена</p>
      <Link className="btn btn-ghost" to="/">На главную</Link>
    </section>
  );
}
