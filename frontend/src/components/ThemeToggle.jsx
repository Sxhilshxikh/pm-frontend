import { useLayoutEffect, useState } from 'react';
import Icon from './Icon.jsx';

export default function ThemeToggle() {
  const preferenceKey = 'amnikon-projects-theme';
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem(preferenceKey) === 'dark';
    } catch {
      return false;
    }
  });

  useLayoutEffect(() => {
    const theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(preferenceKey, theme);
    } catch {
      // The current tab can still switch themes when storage is unavailable.
    }
  }, [dark]);

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setDark((current) => !current)}
    >
      <Icon name={dark ? 'sun' : 'moon'} size={19} />
    </button>
  );
}
