// Shared shell for pages that show the top bar (landing, dashboard, ...).
// Auth pages use <AuthLayout> instead, which intentionally skips the nav.
import TopBar from './TopBar';
import PageTransition from './PageTransition';

/**
 * Layout for every page that shows the top navigation bar.
 *
 * @returns {JSX.Element} The top bar followed by the routed page.
 */
export default function MainLayout() {
  return (
    <>
      <TopBar />
      <main className="app-main">
        <div className="main-inner">
          <PageTransition />
        </div>
      </main>
    </>
  );
}
