import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Redirect, Route, Switch, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import RegisterPage from './pages/RegisterPage';

const SignedInArea = lazy(() => import('./pages/SignedInArea'));

// Addresses from earlier versions of the site.
const OLD_PATHS = {
  '/chest': '/exercises?group=chest',
  '/back': '/exercises?group=back',
  '/abs': '/exercises?group=abs',
  '/legs': '/exercises?group=legs',
  '/shoulder': '/exercises?group=shoulders',
  '/arms': '/exercises?group=arms',
  '/cardio-options': '/exercises?group=cardio',
  '/myworkout': '/exercises',
  '/gymoptions': '/exercises',
  '/vegmeal': '/meals',
  '/dashboard': '/bmi',
  '/user': '/saved',
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader />}>
      <Switch>
        <Route exact path="/" component={HomePage} />
        <Route exact path="/login" component={LoginPage} />
        <Route exact path="/register" component={RegisterPage} />
        <ProtectedRoute path={['/exercises', '/meals', '/meal-plan', '/plan', '/profile', '/progress', '/saved', '/bmi']} component={SignedInArea} />
        {Object.entries(OLD_PATHS).map(([from, to]) => (
          <Redirect key={from} exact from={from} to={to} />
        ))}
        <Route component={NotFoundPage} />
      </Switch>
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar />
        <main id="main">
          <AppRoutes />
        </main>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
