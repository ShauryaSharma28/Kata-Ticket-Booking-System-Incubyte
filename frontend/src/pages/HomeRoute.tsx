import { useAuth } from '../auth/AuthContext';
import { DiscoverPage } from './DiscoverPage';
import { LandingPage } from './LandingPage';

/** "/" is the marketing landing page for visitors and event discovery once logged in. */
export function HomeRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <DiscoverPage /> : <LandingPage />;
}
