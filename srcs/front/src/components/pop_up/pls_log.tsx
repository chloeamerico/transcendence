import { useTranslation } from "react-i18next";
import AuthButton from "../authent";
import { images } from "../images";
import { useState } from 'react';
import { handleErrorMessage } from "../../utils/authErrors";
import { Link, useNavigate } from "react-router-dom";

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function LoginModal({ isOpen, onClose }:LoginModalProps) {
  const [error, setError] = useState<string | null>("")
  const [emailInputColor, setEmailInputColor] = useState("")
  const [pswdInputColor, setPswdInputColor] = useState("")
  const [email, setEmail] = useState("")
  const [pswd, setPswd] = useState("")
  const navigate = useNavigate();
  const { t } = useTranslation();

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleLogin()
  }
  const handleLogin = async () => {
    //e.preventDefault(); //empêche le comportement par défaut du formulaire (rechargement de la page)
    setError(null); //reset le message d'erreur avant de tenter la connexion

    try {
      const res = await fetch('/back/login', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-id": "front"
        },
        body: JSON.stringify({
          email: email,
          password: pswd,
        }),
      });

      
      if (!res.ok) 
        {
        const data = await res.json() as { error:string };
        if (email.length === 0)
          setEmailInputColor("ring-1 ring-red-600")
        if (pswd.length === 0)
          setPswdInputColor("ring-1 ring-red-600")
        const errorKey = handleErrorMessage(res.status, data.error);
        setError(t(errorKey));
        return;
      }
      const data = await res.json() as { message:string }
      if (data.message === "success") {
        navigate('/profil'); //redirection vers la page de profil après une connexion réussie
      }

      else
        setError(t("connexion.error_messages.technical_error"));

    }

    catch (err) {
      setError(t("connexion.error_messages.server_error"));
    }
  };
  const handleGoogleLogin = async () => {
    try {
      const res = await fetch("/back/google_userid", {
        method: "GET",
        headers: {
          "Content-Type":"application/json",
          "X-id": "front",
        },
      });
      
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      
      const userData = await res.json() as {
        google_userid:string, 
        google_redirect:string
      };

      window.location.href =
        `https://accounts.google.com/o/oauth2/v2/auth` +
        `?client_id=${userData.google_userid}` +
        `&redirect_uri=${userData.google_redirect}` +
        `&response_type=code` +
        `&scope=openid email profile` +
        `&access_type=offline` +
        `&prompt=consent`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    }
  };

  const handleGithubLogin = async () => {
    try{
      const res = await fetch('/back/github_userid', {
        method: 'GET',
        headers: {
          "Content-Type": "application/json",
          "X-id": "front",
        },
      });

      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      
      const clientData = await res.json() as {
        github_userid:string, 
        github_redirecturi:string
      };
      
      window.location.href =
        `https://github.com/login/oauth/authorize` +
        `?client_id=${clientData.github_userid}` +
        `&redirect_uri=${encodeURIComponent(clientData.github_redirecturi)}` +
        `&scope=user`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    }
  };

  const handle42Login = async () => {
    try {
      const res = await fetch('/back/42_userid', {
        method:'GET',
        headers: {
          "Content-Type":"application/json",
          "X-id":"front",
        },
      });

      if (!res.ok) throw Error(`HTTP error: ${res.status}`)
      
      const clientData = await res.json() as {
        fourty2_userid: string, 
        fourty2_redirect:string
      };

      window.location.href =
        `https://api.intra.42.fr/oauth/authorize` +
        `?client_id=${clientData.fourty2_userid}` +
        `&redirect_uri=${clientData.fourty2_redirect}` +
        `&response_type=code` +
        `&scope=public` +
        `&state=xyw_aleatoire_123`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 font-prompt">
              {t('connexion.login_page.login')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        {/* Formulaire */}
        <div className="space-y-4">
          <div>
            <div className='mb-1'>
              <label className="px-1 block text-lg font-medium text-[#1f2240] font-prompt">{t('connexion.login_page.email')}</label>
            </div>
            <input
              type="email"
              className={`w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${emailInputColor}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setEmailInputColor("")}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div>
            <div className='mb-1'>
              <label className="px-1 text-lg font-medium text-[#1f2240] font-prompt">
                {t('connexion.login_page.password')}
              </label>
            </div>
            <input
              type="password"
              className={`w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${pswdInputColor}`}
              value={pswd}
              onChange={(e) => setPswd(e.target.value)}
              onFocus={() => setPswdInputColor("")}
              onKeyDown={handleKeyDown}
            />
          </div>
          {error && (
            <div className="mt-5 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
            )
          }
          <button 
            className="mt-6 h-14 w-full md:max-w-[320px] block mx-auto rounded-2xl bg-[#4b5cf0] text-white font-semibold shadow-md transition hover:bg-[#3f50e0]"
            onClick={handleLogin}
          >
            {t('connexion.login_page.submit')}
          </button>
        </div>
        <div className='flex items-center gap-4 m-10'>
          <div className='h-px flex-1 bg-gray-300'></div>
          <span className="text-sm font-medium uppercase text-gray-400">
            {t('connexion.login_page.or')}
          </span>
          <div className='h-px flex-1 bg-gray-300'></div>
        </div>
        <div className='grid grid-cols-1 gap-x-10 md:grid-cols-3 my-6'>

          <AuthButton onClick={handleGoogleLogin}>
            <img src={images.googleLogo} alt="google" className="w-[3vw] h-[3vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
          </AuthButton>

          <AuthButton onClick={handleGithubLogin}>
            <img src={images.githubLogo} alt="github" className="w-[3vw] h-[3vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
          </AuthButton>

          <AuthButton onClick={handle42Login}>
            <img src={images.ftLogo} alt="42" className="w-[3vw] h-[3vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
          </AuthButton>

        </div>
        <p className="text-center text-sm text-gray-500 mt-5">
          {t('connexion.login_page.pas_de_compte')}{" "}
          <Link to={'/signup'} className="text-dark-blue hover:underline font-semibold">
            {t('connexion.login_page.signup')}
          </Link>
        </p>
      </div>
    </div>
  );
}