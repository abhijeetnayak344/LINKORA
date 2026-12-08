import React, { useEffect } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { AuthPage } from './pages/AuthPage';
import { AppLayout } from './components/layout/AppLayout';

export const App: React.FC = () => {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();

    const handleAuthExpired = () => {
      useAuthStore.getState().logout();
    };

    window.addEventListener('linkora:auth_expired', handleAuthExpired);
    return () => {
      window.removeEventListener('linkora:auth_expired', handleAuthExpired);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen w-screen bg-[#07090E] flex flex-col items-center justify-center space-y-4">
        <img src="/linkora-logo.svg" alt="LINKORA" className="w-16 h-16 animate-pulse" />
        <div className="text-sm font-bold text-purple-400 tracking-wider uppercase">
          Initializing LINKORA...
        </div>
      </div>
    );
  }

  return isAuthenticated ? <AppLayout /> : <AuthPage />;
};

export default App;
