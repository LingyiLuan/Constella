// ===========================================
// OAuth Callback Handler
// ===========================================

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks';

export default function AuthCallback() {
  const navigate = useNavigate();
  const { isAuthenticated, hasProfile, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated) {
      if (hasProfile) {
        // User has profile, go to main app
        navigate('/');
      } else {
        // New user, go to onboarding
        navigate('/onboarding');
      }
    } else {
      // Auth failed, go back to home
      navigate('/');
    }
  }, [isAuthenticated, hasProfile, isLoading, navigate]);

  return (
    <div className="h-screen w-screen bg-space-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 relative">
          <div className="absolute inset-0 rounded-full border-2 border-purple-500/30" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-500 animate-spin" />
        </div>
        <p className="text-gray-400 text-sm tracking-wider">
          AUTHENTICATING...
        </p>
      </div>
    </div>
  );
}
