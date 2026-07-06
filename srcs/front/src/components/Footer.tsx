import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';   //on importe le hook




function Footer() {
    const { t } = useTranslation(); 

    return (
        <footer className="text-center p-4 text-sm">
            <Link to="/terms-of-service" className="text-[#696969] hover:underline">{t('footer.terms_of_service')}</Link>
            {" - "}
            <Link to="/privacy-policy" className="text-[#696969] hover:underline">{t('footer.privacy_policy')}</Link>
        </footer>
    )
}

export default Footer