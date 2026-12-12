import { Link } from 'react-router';
import { EmptyState } from '../../components/ui/Feedback';
import { button } from '../../components/ui/styles';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-md py-xl">
      <EmptyState icon="search_off" title="Page not found" action={<Link to="/" className={button()}>Explore Events</Link>}>
        The page you were looking for does not exist.
      </EmptyState>
    </div>
  );
}
