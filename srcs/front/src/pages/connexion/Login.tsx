import { useTranslation } from "react-i18next";
import { Link, useNavigate} from 'react-router-dom';
import { useState } from 'react';
import { handleErrorMessage } from "../../utils/authErrors";
import AuthButton from "../../components/authent.tsx";
import { images } from "../../components/images.ts";
import { useUser } from "../../context/UserContext.tsx";
import type { UserData } from "../../context/UserContext.tsx";

interface LoginData {
  email: string;
  password: string;
}

function Login() {
  const [emailInputColor, setEmailInputColor] = useState("")
  const [pswdInputColor, setPswdInputColor] = useState("")
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<LoginData>({
    email: "",
    password: "",
  });
  const { setUser, setIsConnected } = useUser()
  const [error, setError] = useState<string | null>(null);  //sert a stocker le message d'erreur si la création du compte échoue

   //fonction qui va gerer la moodification des champs/input du formulaire
  //e = l'evenement. contient des informations sur quel champ a changé et quelle est sa nouvelle valeur
  //equivaut a : const name = e.target.name;
  //name = le nom du champ, par ex "email" ou "password" ;
  //value = le texte tapé dans l’input ;
  //type = le type de l’input, par exemple "text", "email", "password" ou "checkbox" ;

  const handleChange = ( e: React.ChangeEvent<HTMLInputElement> ) => {
    const { name, value } = e.target;

    //setformDate : maj le state formData
    //prev = ancienne valeur 
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault(); //empêche le comportement par défaut du formulaire (rechargement de la page)
    setError(null); //reset le message d'erreur avant de tenter la connexion

    try {
      
      const res = await fetch('/back/login', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-id": "front"
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      
      if (!res.ok) 
        {
        const data = await res.json() as { error:string };
        if (formData.email.length === 0)
          setEmailInputColor("ring-1 ring-red-600")
        if (formData.password.length === 0)
          setPswdInputColor("ring-1 ring-red-600")
        const errorKey = handleErrorMessage(res.status, data.error);
        setError(t(errorKey));
        return;
      }
      const data = await res.json() as { message:string, profile:UserData }
      if (data.message === "success") {
        setUser(data.profile)
        setIsConnected(true)
        navigate('/profil'); //redirection vers la page de profil après une connexion réussie
      }

      else
        setError(t("connexion.error_messages.technical_error"));

    }

    catch (err) {
      setError(t("connexion.error_messages.server_error"));
    }
  };


  // google login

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
    <div className='bg-white w-full max-w-3xl rounded-2xl md:rounded-3xl mx-auto px-4 py-6 sm:px-6 sm:py-8 md:p-10 shadow-lg shadow-shadow mb-10 md:mb-20'>
      <div className="text-center">
        <span className="inline-flex rounded-full text-dark-blue bg-light-blue px-4 py-1 text-sm font-semibold">
            {t('connexion.login_page.welcome_back')}
        </span>
      <p className="font-bold pt-5 text-4xl lg:text-[30px] font-prompt">{t('connexion.login_page.login')}</p>
      </div>

        
      {/* //creation du form */}

      <form onSubmit={handleLogin}>

        {/* //creation de la grille pour les champs du formulaire */}
        <div className='grid grid-cols-1 gap-x-20 gap-y-10 mt-10 bg-[#efeffb] p-5 md:p-10 rounded-2xl justify-between md:w-1/2 mx-auto'>
          <div className='flex flex-col gap-2'>
            <label htmlFor="email" className="text-lg font-medium text-[#1f2240] font-prompt">
              {t('connexion.login_page.email')}
            </label>
            <input
              id="email"
              name="email"
              type="text"
              value={formData.email}
              onChange={handleChange}
              onFocus={() => setEmailInputColor("")}
              className={`border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${emailInputColor}`}
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label htmlFor="password" className="text-lg font-medium text-[#1f2240] font-prompt ">
              {t('connexion.login_page.password')}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              onFocus={() => setPswdInputColor("")}
              className={`border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${pswdInputColor}`}
            />
          </div>
        </div>

          {error && (
            <div className="mt-5 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
            )
          }

          <button
            type="submit"
            className="mt-6 h-14 w-full md:max-w-[320px] block mx-auto rounded-2xl bg-[#4b5cf0] text-white font-semibold shadow-md transition hover:bg-[#3f50e0]"
            > {t('connexion.login_page.submit')}
          </button>

        </form>

        <div className='flex items-center gap-4 m-10'>
          <div className='h-px flex-1 bg-gray-300'></div>
          <span className="text-sm font-medium uppercase text-gray-400">
            {t('connexion.login_page.or')}
          </span>
          <div className='h-px flex-1 bg-gray-300'></div>
        </div>

        {/* //gestion des boutons de connexion avec google, github et 42 */}
        <div className='grid grid-cols-1 gap-8 md:grid-cols-3'>

          <AuthButton onClick={handleGoogleLogin}>
            <img src={images.googleLogo} alt="google" className="w-[4vw] h-[4vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
            <span className="text-xs lg:text-sm">{t('connexion.login_page.google')}</span>
          </AuthButton>

          <AuthButton onClick={handleGithubLogin}>
            <img src={images.githubLogo} alt="github" className="w-[4vw] h-[4vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
            <span className="text-xs lg:text-sm">{t('connexion.login_page.github')}</span>
          </AuthButton>

          <AuthButton onClick={handle42Login}>
            <img src={images.ftLogo} alt="42" className="w-[4vw] h-[4vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
            <span className="text-xs lg:text-sm">{t('connexion.login_page.ft')}</span>
          </AuthButton>

        </div>

        <div className='flex items-center gap-2 mt-10 mx-auto justify-center'>
            <p className=' text-gray-500 text-sm md:text-base'>{t('connexion.login_page.pas_de_compte')}</p>
            <Link to={"/signup"} className='text-dark-blue font-semibold text-sm md:text-base'>{t('connexion.login_page.signup')}</Link>
            {/* <p className=' text-dark-blue text-semibold'>{t('connexion.login_page.login')}</p> */}

        </div>



    </div>
  )
}


export default Login