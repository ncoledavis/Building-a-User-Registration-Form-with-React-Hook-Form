import { useState } from 'react';
import { getSession } from './store';
import type { View, RegisteredUser } from './store';
import { LoginForm } from './LoginForm';
import { RegistrationForm } from './RegistrationForm';
import { Dashboard } from './Dashboard';
import { TermsPage } from './TermsPage';

export function App() {
  const [view, setView] = useState<View>(() => {
    return getSession() ? 'dashboard' : 'login';
  });

  const [currentUser, setCurrentUser] = useState<RegisteredUser | null>(() =>
    getSession(),
  );

  function handleNavigate(next: View) {
    const session = getSession();
    setCurrentUser(session);
    setView(next);
  }

  if (view === 'dashboard' && currentUser) {
    return <Dashboard currentUser={currentUser} onNavigate={handleNavigate} />;
  }

  if (view === 'register') {
    return <RegistrationForm onNavigate={handleNavigate} />;
  }

  if (view === 'terms') {
    return <TermsPage onNavigate={handleNavigate} />;
  }

  return <LoginForm onNavigate={handleNavigate} />;
}
