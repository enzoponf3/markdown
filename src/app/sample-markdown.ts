import { EN_TRANSLATIONS, translate, type Language } from '../services/i18n.service';

export const SAMPLE_MARKDOWN = EN_TRANSLATIONS['app.firstArticleContent'];

export function get_sample_markdown(language: Language): string {
  return translate(language, 'app.firstArticleContent');
}
