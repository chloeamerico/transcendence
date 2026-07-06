import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';   //on importe le hook
import { useGetProfile } from "../hook/getProfile";
import { useState } from 'react';
import LangSelector from './lang_selector'
import {
    User,
    ArrowRight,
    Settings,
    LogOut,

} from 'lucide-react'
import { useUser } from '../context/UserContext';
import { useEffect } from 'react';

function Header() {
  const navigate = useNavigate();
  const { t } = useTranslation();   //on initialise la fonciton t
  const { user, loading } = useGetProfile();
  const [isOpen, setIsOpen] = useState(false);
  const { setUser, setIsConnected } = useUser()

  useEffect(() => {
    const handleClickOutside = (e:any) => {
      if (!e.target.closest('#profile-card') && !e.target.closest('#profile-btn')) 
        setIsOpen(false)
    }

    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  if (loading === true) 
  {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-2xl font-bold">{t("profil.loading")}</p>
      </div>
    )
  }

  const isLoggedIn = !!user; // Convertit l'objet user en booléen (true si user existe, false sinon)


  if (isLoggedIn == false) {
    return (
      <header className="mx-4 pt-5 pb-6 flex flex-col gap-6 md:pl-70 md:mx-10 md:pb-10 md:flex-row md:gap-10 justify-between">
        <LangSelector />
        {/* header right */}
        <div className="justify">
          {/* Le composant Link agit comme un bouton/lien */}
           <Link to={"/signup"} className="font-prompt text-[#ffffff] bg-dark-blue p-3 rounded-lg text-center">{t('header.connexion')}</Link>
        </div>

      </header>
    );
  }
  //user.firstname?.[0]? permet de recup la premiere lettre du prenom que si il existe
  const firstName = user?.first_name || '';
  const lastName = user?.last_name || '';
  
  const fullName = `${firstName} ${lastName}`.trim();
  
  const initials = lastName
    ? `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase()
    : firstName.slice(0, 2).toUpperCase();
  
  const logOutHandler = async () => {
    const res = await fetch('/back/logout', {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-id": "front"
      },
    })
    if (!res.ok) return ;
    setIsConnected(false)
    setUser(null)
    navigate('/', { replace: true })
    window.location.reload()
  }

  return (

    <header className="mx-4 pt-5 pb-6 flex flex-col gap-6 md:pl-70 md:mx-10 md:pb-10 md:flex-row md:gap-10 justify-between">
      <LangSelector />
      {/* <div id='profile-menu' className='relative'> */}
        <button 
          id='profile-btn'
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="justify relative bg-dark-blue text-white border-[#1f41c6] text-lg p-2.5 rounded-full font-semibold">
          {initials}
        </button>

        {isOpen && (
          <div id='profile-card' className="absolute flex flex-col right-12 mt-13 w-60 bg-white rounded-2xl shadow-lg py-2 z-50">
              {/* initales + prenom */}
            <div className="flex flex-row gap-2 p-4">
              <p className="text-white bg-gradient-to-b from-[#6e87ea] to-dark-blue p-2 rounded-xl self-start">{initials}</p>
              <div className="flex flex-col">
                <p className="font-arimo">{fullName}</p>
                <p className="text-xs text-gray-500 font-arimo">{t('header.compte_connecte')}</p>
              </div>
            </div>

            {/* barre horizontale */}
            <div className=" w-full h-px bg-[#cfcfcf]"></div>


            <div className='m-3'>
              {/* mon profil */}
              <Link to={"/profil"} className="flex flex-row px-2 py-2 text-gray-800 hover:bg-[#eef2ff] hover:border hover:border-[#ccd3ec] rounded-xl gap-3">
                  <User className="bg-[#eef2ff] p-2 size-8 rounded-xl border border-[#ccd3ec] text-dark-blue"/>
                  <p className="my-auto font-arimo text-[14px] font-semibold">{t('header.profil')}</p>
                  <ArrowRight className="size-5 my-auto ml-auto" />
              </Link>
                
              {/* settings */}
              <Link to={"/settings"} className="flex flex-row px-2 py-2 text-gray-800 hover:bg-[#eef2ff] hover:border hover:border-[#ccd3ec] rounded-xl gap-3">
                  <Settings className="bg-[#eef2ff] p-2 size-8 rounded-xl border border-[#ccd3ec] text-dark-blue"/>
                  <p className="my-auto font-arimo text-[14px] font-semibold">{t('header.settings')}</p>
                  <ArrowRight className="size-5 my-auto ml-auto" />
              </Link>

              
              <button onClick={logOutHandler} className="flex flex-row px-2 py-2 text-gray-800 hover:bg-[#fff6f6] rounded-xl hover:border hover:border-[#e7bdbd] gap-3">
                  <LogOut className="bg-[#fff6f6] p-2 size-8 rounded-xl border border-[#e7bdbd] text-[#d44846]"/>
                  <p className="my-auto font-arimo text-[14px] text-[#d44846] font-semibold">{t('header.deconnexion')}</p>
                  <ArrowRight className="size-5 my-auto ml-auto text-[#d44846]" />
              </button>
            </div>
          </div>
        )}
      {/* </div> */}
    </header>


  );
}


export default Header;
