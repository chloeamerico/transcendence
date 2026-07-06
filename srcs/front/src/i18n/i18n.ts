import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';


import frTranslation from './fr.json';
import enTranslation from './en.json';
import itTranslation from './it.json';

//config
i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: frTranslation },
      en: { translation: enTranslation },
      it: { translation: itTranslation },
    },
    lng: 'fr', // Langue de base quand on arrive pour la premiere fois sur mon site
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false 
    }
  });