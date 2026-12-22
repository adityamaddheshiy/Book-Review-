import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageShell } from '../components/PageShell';

export const NotFoundPage = () => (
  <PageShell title="404" description="The page you were looking for does not exist.">
    <section className="section-shell">
      <EmptyState
        title="Lost in the library"
        description="This route doesn’t exist, but the next great book probably does."
        action={<Link to="/" className="btn-primary">Back Home</Link>}
      />
    </section>
  </PageShell>
);
