import { useCallback, useSyncExternalStore } from 'react';
import {
  get_language,
  set_language,
  subscribe_language,
  translate,
  type TranslationKey,
  type TranslationValues,
} from '../services/i18n.service';

export function useLanguage() {
  const language = useSyncExternalStore(
    subscribe_language,
    get_language,
    get_language,
  );

  const t = useCallback(
    (key: TranslationKey, values?: TranslationValues) =>
      translate(language, key, values),
    [language],
  );

  return { language, set_language, t };
}
