import { useTranslation } from "react-i18next";
import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import {Dot, Copy} from 'lucide-react';


function isEmail(str:string) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(str);
}

function Settings() {
  const { t } = useTranslation();
  const { loading, user, setUser, isConnected } = useUser()  
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [section, setSection] = useState("account");
  const [showPopUp, setShowPopUp] = useState<boolean>(false);

  //pour la cle api 
  const [apiKey, setApiKey] = useState("");
  const [apiKeyMessage, setApiKeyMessage] = useState("");
  const [apiKeyError, setApiKeyError] = useState("");
  const [popUpDel, setPopUpDel] = useState<boolean>(false)
  const scrollToSection = (id : string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  //pour preremplir les champs du formulaire avec les infos actuelles de l'utilisateur
  useEffect(() => {
    if (user) {
      setFirstName(user.first_name ?? "");
      setLastName(user.last_name ?? "");
      setEmail(user.email ?? "");
    }
  }, [user]);
  useEffect(() => {
    if (showPopUp) {
      const timer = setTimeout(() => {
        setShowPopUp(false);
        setPopUpDel(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [showPopUp])

  if (loading) {
    return <p>{t('settings.loading')}</p>;
  }

  if (!isConnected) {
      return <Navigate to="/signup" />;
  }

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setSuccessMessage("");

    if (newPassword && newPassword !== confirmPassword) {
      setPasswordError(t('settings.profil.mdp_diff'));
      return;
    }

    try {
      if (!isEmail(email)) {
        setPasswordError(t('connexion.signup_page.email_format'));
        return ;
      }
      const res = await fetch('/back/update_user', {
        method: "POST",
        headers : {
          "Content-Type": "application/json",
          "x-id": "front"
          },
          body : JSON.stringify({
            first_name: firstName,
            last_name: lastName,
            email: email,
            ...(newPassword ? { password: newPassword } : {}),
          })
      });

      const data = await res.json();

      if (!res.ok) {
        setPasswordError(data?.error || "Erreur lors de la mise à jour");
        return;
      }

      if (user) {
        setUser({
          ...user,
          first_name: firstName,
          last_name: lastName,
          email : email,
        });
      }

      setSuccessMessage(data?.message || "Profil mis à jour avec succès");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError("Erreur lors de la mise à jour");
    }

    

  };


    //gestion et generation de la cle api

  const handleGenerateApiKey = async () => {
    setApiKeyError("");
    setApiKeyMessage("");

    try {
      const res = await fetch('/back/api-key', {
        method: "POST",
        headers: {
          "x-id": "front"
        },
      });

      const data = await res.json();

      //si il y a une erreur dans la generation de la cle
      if (!res.ok) {
        setApiKeyError(data?.error || "Erreur lors de la génération de la clé API");
        return;
      }

      //si tout est ok 
      setApiKey(data?.apikey || "");
      setApiKeyMessage("Clé API générée avec succès");
    }
    catch (error) {
      setApiKeyError("Erreur lors de la génération de la clé API");
    }
  };

  const handleCopyApiKey = async () => {
    if (!apiKey) return;

    try {
      await navigator.clipboard.writeText(apiKey);
      setApiKeyMessage("Clé API copiée dans le presse-papiers");
      setApiKeyError("");
    } 
    catch (error) {
      setApiKeyError("Erreur lors de la copie de la clé API");
      }
  }


  return (
    <>
      <main className= "flex flex-col max-w-full md:max-w-2/3 mx-auto gap-15">
            
        {/* premier bloc : parametres du compte */}
        <div className="bg-white flex flex-col w-full rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-4">
          <div className="px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-prompt font-medium text-sm self-start tracking-[0.3px] "> 
            {t('settings.compte')}
          </div>
            <p className="font-prompt sm:text-lg lg:text-3xl font-semibold text-dark-grey">{t('settings.parametres')}</p>
            <p className=" text-[#7A7A7A] text-sm font-light">{t('settings.description')}</p>
        </div>

        {/* section + profil */}
        <div className="flex flex-col lg:flex-row gap-15 font-prompt items-start">

          {/* sections */}
          <div className="w-full lg:max-w-1/4 rounded-3xl shrink-0 bg-white p-6 shadow-lg shadow-shadow flex-col inline-flex">
            <p className="mb-4 text-sm font-semibold  text-[#7A7A7A] uppercase">
              Sections 
            </p>

            <button
              onClick={() => {
                setSection("account");
                scrollToSection("account") }}

                className={`w-full rounded-2xl px-4 py-4 font-medium text-left text-sm
                  hover:bg-slate-100
                  ${section === "account"
                    ? "bg-light-blue text-dark-blue border border-[#bdcbef]"
                    : "text-dark-grey"}`} >
              {t('settings.info')}
            </button>

            <button
              onClick={() => {
                setSection("api");
                scrollToSection("api");
              }}
              className={`mt-2 w-full rounded-2xl px-4 py-4 font-medium text-left  text-sm
                hover:bg-slate-100
                ${section === "api"
                  ? "bg-light-blue text-dark-blue border border-[#bdcbef]"
                  : "text-dark-grey"}`}
              >
              {t('settings.api')}
            </button>
            <button
              onClick={async () => {
                setSection("del");
                setShowPopUp(true);
                setPopUpDel(true);
                const res = await fetch('/back/gdpr/delete-request', {
                  method: "POST",
                  headers: {
                    "X-id": "front",
                  }
                })
                if (!res) return;
              }}
              className={`mt-2 w-full rounded-2xl px-4 py-4 font-medium text-left text-sm
                ${section === 'del'
                  ? "border border-[#fa8f9a] text-[#fe4457] bg-[#ffe6de]"
                  : "text-dark-grey hover:bg-[#fdf4f4]"
                }`}
              >
              {t('settings.delete_account')}
            </button>

          </div>

          {/* profil + api */}
          <div className="lg:flex-1 flex flex-col w-full gap-10"> 
                  
            {/* Profil */}
            <section id="account" className={`w-full rounded-3xl bg-white p-6 shadow-lg shadow-shadow flex flex-col gap-5`}>
                    
              <div className= "flex items-center">
                  <Dot className= "size-8 shrink-0 text-dark-blue " />
                  <p className="text-sm font-semibold text-[#7A7A7A] uppercase"> {t('settings.profil.profil')} </p>
              </div>

              <p className="font-prompt sm:text-lg lg:text-xl font-semibold text-dark-grey"> {t('settings.info')} </p>
              <p className="text-[#7A7A7A] text-sm font-light">{t('settings.profil.description_info')}</p>

              {/* formulaire */}

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">

                <div className='grid grid-cols-1 md:grid-cols-2 gap-7 p-5 rounded-2xl justify-between w-full'> 
                  <div className='flex flex-col gap-2'>
                    <label htmlFor="firstName" className="text-md font-medium text-[#1f2240] font-prompt">
                      {t('connexion.signup_page.firstname')}
                    </label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      // onFocus={() => {setFnameInputColor("")}}
                      className={`border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm`}
                    />
                  </div>
                  <div className='flex flex-col gap-2'>
                    <label htmlFor="lastname" className="text-md font-medium text-[#1f2240] font-prompt ">
                      {t('connexion.signup_page.lastname')}
                    </label>
                    <input
                      id="lastname"
                      name="lastname"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      // onFocus={() => {setLnameInputColor("")}}
                      className={`border border-gray-300 bg-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm`}
                    />
                  </div>
                  <div className='flex flex-col gap-2 md:col-span-2'>
                    <label htmlFor="email" className="text-md font-medium text-[#1f2240] font-prompt ">
                      {t('connexion.signup_page.email')}
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="text"
                      value={email}
                      disabled={user?.type !== "form"}
                      onChange={(e) => setEmail(e.target.value)}
                      // onFocus={() => {setEmailInputColor("")}}
                      className={`border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${user?.type !== "form" ? " bg-shadow cursor-not-allowed border-[#e0e0e0] text-[#373737]" : "border-gray-300"}`}
                    />
                  </div>

                  <div className='flex flex-col gap-2'>
                    <label htmlFor="newPassword" className="text-md font-medium text-[#1f2240] font-prompt">
                      {t('settings.profil.new_password')}
                    </label>
                    <input
                      id="newPassword"
                      name="newPassword"
                      type="password"
                      value={newPassword}
                      disabled={user?.type !== "form"}
                      onChange={(e) => setNewPassword(e.target.value)}
                      // onFocus={() => {setPswdInputColor("")}}
                      className={`border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${user?.type !== "form" ? " bg-shadow cursor-not-allowed border-[#e0e0e0] text-[#373737]" : "border-gray-300"}`}
                    />
                  </div>

                  <div className='flex flex-col gap-2'>
                    <label htmlFor="confirmPassword" className="text-md font-medium text-[#1f2240] font-prompt ">
                      {t('settings.profil.confirm_password')}
                    </label>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      disabled={user?.type !== "form"}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      // onFocus={() => {setPswdInputColor("")}}
                      className={`border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${user?.type !== "form" ? " bg-shadow cursor-not-allowed border-[#e0e0e0] text-[#373737]" : "border-gray-300"}`}
                    />
                  </div>
                </div>

                {passwordError && (
                <p className="text-sm text-red-500">{passwordError}</p>)}

                {successMessage && (
                <p className="text-sm text-green-600">{successMessage}</p>)}

                <div className=" flex flex-row gap-5 pt-2 ">
                  <button
                    type="submit"
                    className="rounded-2xl bg-dark-blue px-5 py-3 text-sm font-medium text-white hover:opacity-90"
                  >
                    Mettre à jour
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setShowPopUp(true)
                      const res = await fetch('/back/gdpr/export-request', {
                        method: "POST",
                        headers: {
                          "X-id": "front"
                        }
                      })
                      if (!res)
                        return ;  
                    }}
                    className="rounded-2xl bg-[#ffffff] px-5 py-3 text-sm font-medium hover:bg-[#f5f5f5] border border-[#cfcdcd]"
                    >
                    Export Data
                  </button>
                </div>


              </form>
                  
            </section>

            {/* API */}
            
            <section id="api" className="flex w-full rounded-3xl bg-white p-6 shadow-lg shadow-shadow flex-col gap-5">
              <div className= "flex items-center">
                  <Dot className= "size-8 shrink-0 text-dark-blue " />
                  <p className="text-sm font-semibold text-[#7A7A7A] uppercase"> API </p>
              </div>
              <div className="flex flex-col md:flex-row justify-between">
                <p className="font-prompt sm:text-lg lg:text-xl font-semibold text-dark-grey"> {t('settings.api_part.api_key')} </p>
                <a className="text-blue-500 underline" href="https://localhost:8083/api/docs" target="_blank" rel="noopener noreferrer">
                  {t('settings.api_part.doc')}
                </a>
              </div>
              <div className="flex flex-col bg-[#efeffb] border border-[#e1e1e1] p-3 rounded-2xl gap-5">
                
                {/* generer + regenerer cle api */}
                <div className="flex flex-row gap-7">
                  
                  <button
                    type="button"
                    onClick={handleGenerateApiKey}
                    className="rounded-2xl bg-dark-blue px-5 py-3 text-sm font-medium text-white hover:opacity-90"
                    >
                    {apiKey ? (
                      t('settings.api_part.regenerate_api_key')
                    ) : (
                      t('settings.api_part.generate_api_key')
                    )}
                  </button>
                </div>
                
                {/* affichage de la cle api */}
                <div className="bg-[#ffffff] p-3 pt-5 rounded-xl justify-between">
                  {apiKey ? (
                    <div className="flex flex-row">
                      <code className= "text-xs text-[#7A7A7A] break-all flex-1">
                        {apiKey.slice(2, 10) + "••••••••••••••••••••••••••••••••••••••" + apiKey.slice(apiKey.length-4, apiKey.length)}</code>
                      <button
                        type="button"
                        onClick={handleCopyApiKey}
                        className="shrink-0 ml-auto"
                      >
                      <Copy className="size-5 text-[#7A7A7A] hover:text-[#5c5c5c]" />
                      </button>
                    </div>
                  )
                    : (
                      <p className="text-sm italic text-[#7A7A7A]">{t('settings.api_part.no_api_key')}</p>)
                  }
                </div>

                {apiKeyError && (
                  <p className="text-xs text-red-500">{apiKeyError}</p>
                )}

                {apiKeyMessage && (
                  <p className="text-xs text-green-600">{apiKeyMessage}</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
      { showPopUp && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 shadow-xl flex flex-col gap-5 max-w-sm w-full mx-4">
            <p className="font-prompt font-semibold text-dark-grey text-lg">
              {`${t('settings.popUp.message')} https://localhost:8025`}
            </p>
            {
              popUpDel && (
                <p className="text-sm text-[#7A7A7A]">
                  {t('settings.popUp.warning')}
                </p>
              )
            }
        </div>
      </div>
      )}
    </>
    )
}


export default Settings;
