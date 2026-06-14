import { useSelector } from 'react-redux';
import { translations, toolTranslations } from '../utils/translations';

export function useTranslation() {
  const language = useSelector(s => s.ui.language) || 'en';

  const t = (key, defaultText = '') => {
    const text = translations[language]?.[key] || translations['en']?.[key];
    return text !== undefined ? text : (defaultText || key);
  };

  const tTool = (text) => {
    if (!text) return text;
    if (language === 'en') return text;
    return toolTranslations[language]?.[text] || text;
  };

  return { t, tTool, language };
}
