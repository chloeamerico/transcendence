import { useTranslation } from "react-i18next";
import { Link } from 'react-router-dom';
// import { useState } from 'react';
import { images } from "../components/images.ts";
import ProgressBar from '../components/progressBar.tsx';
import ProgressCircle from '../components/progressCircle.tsx';
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext.tsx";
import data_eng from '../data/courses.v2.en.json'
import type { CourseChapter } from "./courses.tsx";
import courses_en from '../data/courses.v2.en.json'
import courses_fr from '../data/courses.v2.fr.json'
import courses_it from '../data/courses.v2.it.json'
import { useApp } from "../context/AppProvider.tsx";
import { ArrowRight } from 'lucide-react'

const chapters = data_eng as CourseChapter[]
const courses = [courses_fr, courses_en, courses_it]
function Profil() {
  const { langId } = useApp()
  const { t } = useTranslation();
  const { user, loading, isConnected } = useUser();

  
  //nb du chap fini
  const number_chapter = courses[langId][user?.cursusId ?? 0].id;
  const name_chapter = courses[langId][user?.cursusId ?? 0].title;
  const minutes = courses[langId][user?.cursusId ?? 0].estimatedMinutes;
  const xp = user?.gamesXP;

  //si jamais c'est en train de charger , on affiche un message de chargement
  if (loading === true) 
  {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-2xl font-bold">{t("profil.loading")}</p>
      </div>
    )
  }

  if (loading) {
    return <p>{t('settings.loading')}</p>;
  }

  if (!isConnected) {
      return <Navigate to="/signup" />;
  }

  //si user existe et que tout va bien , on affiche le profil
  return (
    <main className= "flex flex-col max-w-full md:max-w-2/3 mx-auto gap-15">
      {/* premier bloc : image + nom + bouton de modification du profil */}
      <div className="bg-white flex flex-row w-full rounded-3xl  p-8 md:p-12 shadow-lg shadow-shadow gap-10">
        <img src={images.profilImage2} alt="profil" className="w-[7vw] h-[7vw] md:w-[4vw] md:h-[4vw] lg:w-[3vw] lg:h-[3vw] rounded-md" />
        <div className="my-auto gap-3 flex flex-col ">
            <p className="font-prompt sm:text-lg lg:text-3xl font-semibold text-dark-grey">{t('profil.hello')} : {user?.first_name}!</p>
            <Link to={"/settings"} className="text-blue-500 hover:text-blue-700 text-sm underline"> {t('profil.modif')}</Link>
        </div>
      </div>

      {/* blocs Reprendre l'apprentissage + progression */}
      <div className="flex flex-col lg:flex-row gap-15">


        {/* bloc : reprendre l'apprentissage + graphique */}
        <div className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full lg:max-w-2/3">
            {/* graphique a modif */}
            <ProgressCircle value={user ? user.cursusId * 100 / chapters.length : 0} />
            {/* reprendre l'apprentissage + le reste 
            self-start = pour que l'espace du background ne prenne que la taille du texte */}
            <div className="flex flex-col gap-4">  
                <div className="px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold text-sm self-start"> 
                    {t('profil.reprendre_cours')}
                </div>
                <p className= "font-prompt sm:text-lg lg:text-2xl font-semibold tracking-[-1px] text-dark-grey"></p>
                <p className= "text-[#7A7A7A] text-[15px]">{t('profil.detail_dernier_cours')} {number_chapter} {name_chapter} {t('profil.bientot_fini')}</p>
        
                <div className="flex flex-row gap-4">
                    <div className="p-2 rounded-xl border border-[#b3b3b3] text-[#616161] font-semibold text-sm" > {number_chapter} / 8 </div>
                    <div className="p-2 rounded-xl border border-[#b3b3b3] text-[#616161] font-semibold text-sm" >{minutes} {t('profil.minutes')}</div>
                </div>
                <Link to={"/courses"} className="text-white bg-dark-blue rounded-2xl p-3 font-prompt font-semibold text-md self-start flex gap-2
                 hover:bg-[#2444d4] hover:-translate-y-0.5">
                    {t('profil.reprendre_cours2')} <ArrowRight />
                </Link>
            </div>
        </div>


        {/* bloc : Progression */}
        <div className="bg-white flex flex-col rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-4 max-w-full lg:max-w-1/3">  
            <div className="px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold text-sm self-start"> 
                {t('profil.Progression')} </div>
            
            <p className="font-prompt sm:text-lg lg:text-2xl font-semibold tracking-[-1px] text-dark-grey"> {t('profil.ur_points')}</p>
            <div className="flex flex-row gap-2 items-baseline">
                <p className="text-dark-blue font-prompt text-4xl font-bold">{xp}</p>
                <p className=" text-[#616161] font-semibold">XP</p>
            </div>
            {/* <p className="text-[#7A7A7A] text-[15px]"> {t('profil.top')} 10% {t('profil.apprenants')} </p> */}
            <ProgressBar value={xp || 0} max={1000} />
            
            {/* <div className="flex flex-row justify-between gap-3">
                <span className="text-[#616161] font-semibold text-sm "> {t('profil.niveau')} 5</span>
                <span className="text-[#616161] text-xs "> 750 {t('profil.xp_restant')} </span>
            </div> */}
        </div>


      </div>




    </main>

  );
}


export default Profil