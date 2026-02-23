import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import QuestionnairePage from './pages/QuestionnairePage';
import ImageUploadPage from './pages/ImageUploadPage';
import RecommendationsPage from './pages/RecommendationsPage';
import ProfileSetup from './components/ProfileSetup';
import { useEffect } from 'react';

// Root layout component
function RootLayout() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (showProfileSetup) {
    return (
      <Layout>
        <ProfileSetup />
      </Layout>
    );
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

// Index route component
function IndexRoute() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/questionnaire' });
    }
  }, [identity, navigate]);

  return <LandingPage />;
}

// Root route with layout
const rootRoute = createRootRoute({
  component: RootLayout
});

// Landing page route
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: IndexRoute
});

// Questionnaire route
const questionnaireRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/questionnaire',
  component: QuestionnairePage
});

// Image upload route
const uploadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/upload',
  component: ImageUploadPage
});

// Recommendations route
const recommendationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/recommendations',
  component: RecommendationsPage
});

// Create router
const routeTree = rootRoute.addChildren([
  indexRoute,
  questionnaireRoute,
  uploadRoute,
  recommendationsRoute
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
