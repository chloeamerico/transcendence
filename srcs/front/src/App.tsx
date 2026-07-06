/*importe trois composants fournis par react-router-dom
 BrowserRouter : le conteneur principal du routeur. Il écoute l’URL et garde l’interface synchronisée avec elle.
Routes : le bloc qui regroupe toutes tes routes.
Route : une règle précise du type “si l’URL est /login, affiche Login”*/

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Listing from './pages/listing/Listing';
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Advisor from './pages/advisor'
import Courses from './pages/courses'
import Games from './pages/games/games.tsx'
import Signup from './pages/connexion/Signup.tsx'
import Profil from './pages/Profil.tsx'
import Settings from './pages/Settings.tsx'
import Login from './pages/connexion/Login.tsx'
import Footer from './components/Footer.tsx'
import { UserProvider } from './context/UserContext.tsx';
import { AppProvider } from './context/AppProvider.tsx';
import { Link } from 'react-router-dom'
import PrivacyPolicy from './pages/Privacy.tsx'
import TermsOfService from './pages/Term.tsx'
import { useTranslation } from 'react-i18next';

function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center text-center gap-5">
        
        <div className="px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold text-sm inline-flex">
          {t('404.error')}
        </div>

        <h1 className="text-[120px] font-prompt font-medium text-dark-blue leading-none tracking-[-6px]">
          404
        </h1>

        <p className="text-[32px] font-prompt font-medium tracking-[-1px]">
          {t('404.page')}
        </p>

        <p className="text-[#5d6680] font-prompt text-lg max-w-md">
          {t('404.explication')}
        </p>

        <div className="flex gap-4 mt-2 flex-wrap justify-center">
          <Link to="/" className="font-prompt text-white bg-dark-blue px-6 py-3 rounded-md">
            {t('404.home')}
          </Link>
          <Link to="/listing" className="font-prompt border border-[#b5b6b9] shadow-sm px-6 py-3 rounded-md">
            {t('404.outils')}
          </Link>
        </div>
      </div>
    </main>
  )
}


function App() {
  return (
    <UserProvider>
      <AppProvider>
        <BrowserRouter>
          <div>
            <Sidebar />
            <Header />
            <div className="min-w-0 mx-4 md:pl-70 md:mx-5">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/advisor" element={<Advisor/>} />
                <Route path="/listing" element={<Listing />} />
                <Route path="/courses" element={<Courses/>} />
                <Route path="/games" element={<Games />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/profil" element={<Profil />} />
                <Route path="/login" element={<Login />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                {/* <Route path="/testprofil" element={<Testprofil />} /> */}
              </Routes>
            </div>
            <Footer />
          </div>
        </BrowserRouter>
      </AppProvider>      
    </UserProvider>
  )
}

export default App  
