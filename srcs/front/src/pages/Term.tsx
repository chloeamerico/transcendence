import { useApp } from '../context/AppProvider';
import './md.css'
import ReactMarkdown from 'react-markdown';

import privacyFr from '../i18n/Service/TERMS_OF_SERVICE_FR.md?raw';
import privacyEn from '../i18n/Service/TERMS_OF_SERVICE.md?raw';
import privacyIt from '../i18n/Service/TERMS_OF_SERVICE_IT.md?raw';

function TermsOfService() {
    const { langId } = useApp();

    const tabFile : Record<string, string> = {
        0: privacyFr,
        1: privacyEn,
        2: privacyIt
    };

    // Fonction pour charger le contenu du fichier Markdown en fonction de la langue
    const content = tabFile[langId] ?? privacyFr;

      return (
    <div className="markdown-content mx-auto max-w-4xl">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );

}

export default TermsOfService;

