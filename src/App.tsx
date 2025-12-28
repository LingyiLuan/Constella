// ===========================================
// Constella Main App Component
// ===========================================

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuth } from '@/hooks';

// Pages (to be integrated with Gemini frontend)
import HomePage from '@/pages/HomePage';
import AuthCallback from '@/pages/AuthCallback';
import OnboardingPage from '@/pages/OnboardingPage';

function App() {
  const { isLoading, isAuthenticated, hasProfile } = useAuth();

  // Show loading screen while checking auth
  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth callback route */}
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Onboarding for new users */}
        <Route
          path="/onboarding"
          element={
            isAuthenticated && !hasProfile ? (
              <OnboardingPage />
            ) : (
              <HomePage />
            )
          }
        />

        {/* Main app */}
        <Route path="/*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

// Loading screen component
function LoadingScreen() {
  return (
    <div className="h-screen w-screen bg-[#050508] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl text-white tracking-[0.6em] font-light mb-4">CONSTELLA</h1>
        <p className="text-gray-400 text-xs tracking-[0.3em] uppercase">
          Connecting Neural Mesh...
        </p>
      </div>
    </div>
  );
}

export default App;
