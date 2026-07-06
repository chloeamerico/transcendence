import AuthButton from "../../components/authent.tsx";
import { useState } from 'react';
import { Link, useNavigate} from 'react-router-dom';
import { useTranslation } from 'react-i18next'; 
import { handleErrorMessage} from '../../utils/authErrors.ts';
import { images } from "../../components/images.ts";
import { useUser } from '../../context/UserContext.tsx'
import type { UserData } from '../../context/UserContext.tsx';
//page pour creation de compte

interface SignupData {
  firstname: string;
  lastname: string;
  // username: string;
  email: string;
  password: string;
}

function isEmail(str:string) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(str);
}

function Signup() {
  const [fnameInputColor, setFnameInputColor] = useState("")
  const [lnameInputColor, setLnameInputColor] = useState("")
  const [emailInputColor, setEmailInputColor] = useState("")
  const [pswdInputColor, setPswdInputColor] = useState("")
  const { t } = useTranslation();
  const navigate = useNavigate();   //va permettre de rediriger l'utilisateur après la création du compte
  const { setUser, setIsConnected } = useUser()

  //formData et setFormData viennent de useState 
  //useState permet à un composant de garder une valeur en mémoire et de la mettre à jour
  //    - formData = les données du formulaire.
  //    - setFormData = la fonction pour modifier ces données
  const [formData, setFormData] = useState<SignupData>({
    firstname: "",
    lastname: "",
    // username: "",
    email: "",
    password: "",
  });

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


  // SyntheticEvent = “n’importe quel événement React” ;
  // FormEvent = “un événement React lié à un formulaire” ;
  // SubmitEvent = “spécifiquement une soumission de formulaire
  const handleSignup: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (!isEmail(formData.email)) {
        console.log("not an email")
        setEmailInputColor("ring-1 ring-red-600")
        setError(t('connexion.signup_page.email_format'))
        return;
      }
      const res = await fetch("/back/addUser/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-id": "front",
        },
        body: JSON.stringify({
          // username: formData.username,
          email: formData.email,
          password: formData.password,
          firstname: formData.firstname,
          lastname: formData.lastname,
          type: "form",
        }),
      });

      if (!res.ok) 
        {
        const data = await res.json() as { error:string };
        if (formData.firstname.length === 0)
          setFnameInputColor("ring-1 ring-red-600")
        if (formData.lastname.length === 0)
          setLnameInputColor("ring-1 ring-red-600")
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
        setIsConnected(true)
        setUser(data.profile)
        navigate("/");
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
        `&scope=user` +
        `&prompt=login`;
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
        `&redirect_uri=${encodeURIComponent(clientData.fourty2_redirect)}` +
        `&response_type=code` +
        `&scope=public` +
        `&state=xyw_aleatoire_123`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    }
  };
 

  return (
    <div className='bg-white w-full max-w-3xl rounded-2xl md:rounded-3xl mx-auto px-4 py-6 sm:px-6 sm:py-8 md:p-10 shadow-lg shadow-shadow mb-10 md:mb-20'>
        <span className="inline-flex rounded-full text-dark-blue bg-light-blue px-3 py-1 text-xs sm:text-sm font-semibold ">
            {t('connexion.signup_page.creer_compte')}
        </span>

        <p className="font-bold pt-5 text-4xl lg:text-[30px] font-prompt ">{t('connexion.signup_page.signup')}</p>

        
        {/* //creation du form */}

        <form onSubmit={handleSignup}>

          {/* //creation de la grille pour les champs du formulaire */}
          <div className='grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-10 mt-10 bg-[#efeffb] p-5 md:p-10 rounded-2xl justify-between w-full '>
            <div className='flex flex-col gap-2'>
              <label htmlFor="firstname" className="text-lg font-medium text-[#1f2240] font-prompt">
                {t('connexion.signup_page.firstname')}
              </label>
              <input
                id="firstname"
                name="firstname"
                type="text"
                value={formData.firstname}
                maxLength={15}
                onChange={handleChange}
                onFocus={() => {setFnameInputColor("")}}
                className={`border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${fnameInputColor}`}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <label htmlFor="lastname" className="text-lg font-medium text-[#1f2240] font-prompt ">
                {t('connexion.signup_page.lastname')}
              </label>
              <input
                id="lastname"
                name="lastname"
                type="text"
                value={formData.lastname}
                maxLength={15}
                onChange={handleChange}
                onFocus={() => {setLnameInputColor("")}}
                className={`border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${lnameInputColor}`}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <label htmlFor="email" className="text-lg font-medium text-[#1f2240] font-prompt ">
                {t('connexion.signup_page.email')}
              </label>
              <input
                id="email"
                name="email"
                type="text"
                value={formData.email}
                maxLength={40}
                onChange={handleChange}
                onFocus={() => {setEmailInputColor("")}}
                className={`border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${emailInputColor}`}
              />
            </div>
            
            {/* <div className='flex flex-col gap-2'>
              <label htmlFor="username" className="text-lg font-medium text-[#1f2240] font-prompt ">
                {t('connexion.signup_page.username')}
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                className="border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div> */}


            <div className='flex flex-col gap-2'>
              <label htmlFor="password" className="text-lg font-medium text-[#1f2240] font-prompt ">
                {t('connexion.signup_page.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                onFocus={() => {setPswdInputColor("")}}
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
            > {t('connexion.signup_page.submit')}
          </button>

        </form>

        <div className='flex items-center gap-4 m-10'>
          <div className='h-px flex-1 bg-gray-300'></div>
          <span className="text-sm font-medium uppercase text-gray-400">
            {t('connexion.signup_page.or')}
          </span>
          <div className='h-px flex-1 bg-gray-300'></div>
        </div>

        {/* //gestion des boutons de connexion avec google, github et 42 */}
        <div className='grid grid-cols-1 gap-10 md:grid-cols-3'>
          {/* <AuthButton onClick={handleGoogleLogin}>
            <img src={images.googleLogo} alt="google" className="w-full max-w-[250px] h-auto object-contain mask-[radial-gradient(ellipse_at_center,black_40%,transparent_100%)]" />
            <span>Google</span>
          </AuthButton> */}

          <AuthButton onClick={handleGoogleLogin}>
            <img src={images.googleLogo} alt="google" className="w-[4vw] h-[4vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
            <span className="text-xs lg:text-sm">{t('connexion.signup_page.google')}</span>
          </AuthButton>

          <AuthButton onClick={handleGithubLogin}>
            <img src={images.githubLogo} alt="github" className="w-[4vw] h-[4vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
            <span className="text-xs lg:text-sm">{t('connexion.signup_page.github')}</span>
          </AuthButton>

          <AuthButton onClick={handle42Login}>
            <img src={images.ftLogo} alt="42" className="w-[4vw] h-[4vw] md:w-[3vw] md:h-[3vw] lg:w-[1vw] lg:h-[1vw] rounded-md" />
            <span className="text-xs lg:text-sm">{t('connexion.signup_page.ft')}</span>
          </AuthButton>

        </div>

        <div className='flex items-center gap-2 mt-10 mx-auto justify-center'>
            <p className=' text-gray-500 text-sm md:text-base'>{t('connexion.signup_page.deja-inscrit')}</p>
            <Link to={"/login"} className='text-dark-blue font-semibold text-sm md:text-base'>Log in</Link>
            {/* <p className=' text-dark-blue text-semibold'>{t('connexion.signup_page.login')}</p> */}

        </div>



    </div>
  );
  
}

/*
- form = contient tout le formulaire ;
- label = explique le champ ; label sert à dire à l’utilisateur ce qu’il doit écrire dans le champ ; 

Le plus courant est :

<label htmlFor="email">Adresse email</label>
<input id="email" ... />

htmlFor côté React correspond au for HTML, et il doit matcher l’id de l’input

- input = permet à l’utilisateur de saisir une valeur ; Son type change le comportement :

  -> text pour du texte ;
  -> email pour un email ;
  -> password pour un mot de passe ;
  -> checkbox pour une case à cocher

- L’attribut name permet de savoir quel champ a changé
    -> ex : <input name="email" ... /> permettra de mettre à jour formData.email

- value + onChange = branchent le champ au state React ;
- onChange = met à jour React ;
- onSubmit = déclenche l’envoi ;
- button submit = déclenche le submit */


export default Signup;
