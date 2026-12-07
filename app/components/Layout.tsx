import { ErrorPanel } from '@statens-pensjonskasse/designsystem-intern';
import { ErrorBoundary } from 'react-error-boundary';
import { Outlet, useLocation } from 'react-router';
import Meny from './meny/Meny';
import Snoefall from './snoefall/Snoefall';

const Layout = () => {
  const { pathname } = useLocation();

  return (
    <>
      <Snoefall />
      <Meny />
      <main>
        <ErrorBoundary
          resetKeys={[pathname]}
          fallback={
            <ErrorPanel header="Noe gikk galt">
              Last siden på nytt. Hvis feilen fortsetter, kontakt brukerstøtte.
            </ErrorPanel>
          }
        >
          <Outlet />
        </ErrorBoundary>
      </main>
    </>
  );
};

export default Layout;
