import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STRINGS = {
  en: { home: 'Home', explore: 'Explore Map', species: 'Tree Library', recommend: 'Find Suitable Trees', initiatives: 'Initiatives', dashboard: 'Impact Dashboard', about: 'About Us', contact: 'Contact Us', suggest: 'Suggest a Location', hindi: 'हिन्दी', english: 'English' },
  hi: { home: 'होम', explore: 'रोपण मानचित्र', species: 'वृक्ष पुस्तकालय', recommend: 'उपयुक्त वृक्ष खोजें', initiatives: 'पहल', dashboard: 'प्रभाव डैशबोर्ड', about: 'हमारे बारे में', contact: 'संपर्क', suggest: 'स्थान सुझाएँ', hindi: 'हिन्दी', english: 'English' },
};
const LanguageContext = createContext(null);
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('green-india-language') || 'en');
  useEffect(() => localStorage.setItem('green-india-language', lang), [lang]);
  const value = useMemo(() => ({ lang, setLang, t: (key) => STRINGS[lang][key] || STRINGS.en[key] || key }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext) || { lang: 'en', setLang: () => {}, t: (key) => key };
