import { useLanguage } from '../../hooks/useLanguage';
import { useTheme } from '../../hooks/useTheme';
import { MoonIcon, SunIcon } from '../icons';

interface ThemeToggleButtonProps {
  show_label?: boolean;
}

export function ThemeToggleButton({ show_label = false }: ThemeToggleButtonProps = {}) {
  const { theme, toggle_theme } = useTheme();
  const { t } = useLanguage();
  const label = t(theme === 'dark' ? 'toolbar.switchToLight' : 'toolbar.switchToDark');

  return (
    <button
      type="button"
      className={`button-base button-ghost rounded-none ${show_label ? 'w-full justify-start' : 'size-9 p-0'
        }`}
      aria-label={label}
      title={label}
      aria-pressed={theme === 'dark'}
      onClick={toggle_theme}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      {show_label ? <span>{label}</span> : null}
    </button>
  );
}
