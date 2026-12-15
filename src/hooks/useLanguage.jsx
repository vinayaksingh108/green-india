import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STRINGS = {
  en: { home: 'Home', explore: 'Explore Map', species: 'Tree Library', recommend: 'Find Suitable Trees', initiatives: 'Initiatives', dashboard: 'Impact Dashboard', about: 'About Us', contact: 'Contact Us', suggest: 'Suggest a Location', hindi: 'हिन्दी', english: 'English' },
  hi: { home: 'होम', explore: 'रोपण मानचित्र', species: 'वृक्ष पुस्तकालय', recommend: 'उपयुक्त वृक्ष खोजें', initiatives: 'पहल', dashboard: 'प्रभाव डैशबोर्ड', about: 'हमारे बारे में', contact: 'संपर्क', suggest: 'स्थान सुझाएँ', hindi: 'हिन्दी', english: 'English' },
};
Object.assign(STRINGS.en, {assistant: 'Assistant', monitoring:'Tree monitoring', nurseries:'Nurseries', admin:'Admin', transparency:'How we verify', more:'More'});
Object.assign(STRINGS.hi, {assistant:'सहायक', monitoring:'वृक्ष निगरानी', nurseries:'पौधशालाएँ', admin:'प्रशासन', transparency:'सत्यापन प्रक्रिया', more:'अन्य'});
const LanguageContext = createContext(null);
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('green-india-language') === 'hi' ? 'hi' : 'en'; } catch { return 'en'; } });
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    try { localStorage.setItem('green-india-language', lang); } catch { /* private browsing */ }
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang, bi: (en, hi) => lang === 'hi' ? hi : en, t: (key) => STRINGS[lang][key] || STRINGS.en[key] || key }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext) || { lang: 'en', setLang: () => {}, t: (key) => key };
