import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { TaskProvider } from './hooks/useTasks';
import { Dashboard } from './components/Dashboard';
import { Login } from './components/Login';
import { Toaster } from './components/ui/sonner';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-gold/30">
      {user ? (
        <TaskProvider>
          <Dashboard />
        </TaskProvider>
      ) : (
        <Login />
      )}
      <Toaster position="bottom-right" richColors />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
