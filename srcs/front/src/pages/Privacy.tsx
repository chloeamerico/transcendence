import { useApp } from '../context/AppProvider';
import './md.css'
import ReactMarkdown from 'react-markdown';

import privacyFr from '../i18n/Privacy/PRIVACY_POLICY_FR.md?raw';
import privacyEn from '../i18n/Privacy/PRIVACY_POLICY.md?raw';
import privacyIt from '../i18n/Privacy/PRIVACY_POLICY_IT.md?raw';

function PrivacyPolicy() {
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

export default PrivacyPolicy;

