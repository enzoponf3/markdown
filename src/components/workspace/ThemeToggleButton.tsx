import { useLanguage } from '../../hooks/useLanguage';
import { useTheme } from '../../hooks/useTheme';

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function ThemeToggleButton() {
  const { theme, toggle_theme } = useTheme();
  const { t } = useLanguage();
  const label = t(theme === 'dark' ? 'toolbar.switchToLight' : 'toolbar.switchToDark');

  return (
    <button
      type="button"
      className="button-base button-ghost size-9 p-0"
      aria-label={label}
      title={label}
      aria-pressed={theme === 'dark'}
      onClick={toggle_theme}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
