import { useEffect, useState } from 'react';
import Workspace from './features/workspace/Workspace.jsx';
import WorkspaceStatus from './components/WorkspaceStatus.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import SignInPage from './features/auth/SignInPage.jsx';
import { request } from './services/api.js';

export default function App() {
  const [attempt, setAttempt] = useState(0);
  const [access, setAccess] = useState({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    async function openWorkspace() {
      try {
        const workspace = await request('/workspace', { signal });
        if (!signal.aborted) setAccess({ status: 'ready', workspace });
      } catch (error) {
        if (signal.aborted) return;
        setAccess(
          error.status === 401 ? { status: 'sign-in' } : { status: 'failed', error: error.message },
        );
      }
    }
    openWorkspace();
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setAccess({ status: 'loading' });
    setAttempt((current) => current + 1);
  }
  return access.status === 'ready' ? (
    <Workspace
      initialWorkspace={access.workspace}
      onSignedOut={() => setAccess({ status: 'sign-in' })}
    />
  ) : access.status === 'sign-in' ? (
    <SignInPage onSignedIn={retry} />
  ) : (
    <WorkspaceStatus
      status={access.status}
      error={access.error}
      retry={retry}
    >
      <ThemeToggle />
    </WorkspaceStatus>
  );
}
