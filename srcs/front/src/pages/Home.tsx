import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; 
import { images } from "../components/images.ts";

//fonction principale 
function Home() {
  return (
    <main className='pb-15'>

      <Bloc_intro_1 />
      <Line />
      <Bloc_content_1 />
      <Carrousel />

    </main>
  )
}

//bloc en haut a gauche (titre, description, boutons...)
function Bloc_intro_1() {
  
  const { t } = useTranslation();

  return (
    <div className='flex flex-col lg:flex-row items-center justify-between gap-10 px-8 py-10 '>
      <section className='w-full lg:w-1/2 flex flex-col items-start'>
      
        <div className="px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold text-sm inline-flex">
          {t('home.bloc1.conseiller')}
        </div>
          
        <div className="font-medium pt-5 text-4xl lg:text-[50px] font-prompt tracking-[-3px] leading-tight ">
          {t('home.bloc1.gros-titre1')} <span className=' text-dark-blue'>{t('home.bloc1.gros-titre2')} </span> {t('home.bloc1.gros-titre3')}
        </div>

        <p className="pt-7 pr-18 text-[#5d6680] font-prompt text-base lg:text-lg ">
          {t('home.bloc1.description')}
        </p>

        {/* div pour regrouper les boutons : gap au lieu de ml-20 */}
        <div className='flex flex-wrap gap-15 mt-10'>
          <Link to={"/listing"} className="font-prompt text-[#ffffff] bg-dark-blue px-6 py-4 rounded-md text-center">{t('home.bloc1.button-compare')} </Link>
          <Link to={"/games"} className="font-prompt border border-[#b5b6b9] shadow-sm shadow-[#dddddd] px-6 py-4 rounded-md text-center">{t('home.bloc1.button-play')} </Link>
        </div>

      </section>
      <div className='w-full lg:w-1/2 flex justify-center'>
        
        <img src={images.homeForm} alt="form" className="w-full max-w-[250px] h-auto object-contain mask-[radial-gradient(ellipse_at_center,black_40%,transparent_100%)]" />

      </div>

    </div>
   
  )
}

//ligne horizontale
function Line() {
  return (
    <div className=" w-full flex justify-center">
      <div className="w-5/6 h-px bg-[#cfcfcf]"></div>
    </div>
  )
}

//"popular tools + view all"
function Bloc_content_1() {

  const { t } = useTranslation();
  
  return (
    <div className='px-10 py-5 m-5 flex flex-col md:flex-row items-center justify-between'>
      <h2 className="font-prompt text-sm md:text-2xl font-medium">{t('home.bloc2.title-tools')}</h2>
      <Link to={"/listing"} className="font-prompt text-dark-blue font-medium underline underline-offset-4 ">
        {t('home.bloc2.view-all')} 
      </Link>
    </div>
  )
}

//bloc avec les IA qui defilent
/* - grid-cols-1 : 1 carte par ligne sur mobile
- md:grid-cols-3 : 3 cartes en haut, 2 en bas sur tablette
- lg:grid-cols-5 : 5 cartes alignees sur grand écran
*/
function Carrousel() {

  return (
    //grand carrousel
    <div className='w-full px-10 mb-10 mx-auto'>
       <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5 min-w-35">

        <CardChatgpt />
        <CardClaude />
        <CardGemini />
        <CardMidjourney />
        <CardChatgpt />

       </div>
    </div>
  )
}

//carte chatgpt
function CardChatgpt() {

  const { t } = useTranslation();

  return (

    <div className='w-full aspect-3/2 flex flex-col justify-between border rounded-3xl border-[#d3d3d3] shadow-sm shadow-[#dddddd] bg-white p-[4vw] md:p-[1vw] lg:p-[1.4vw]'>
      {/* logo + "chatgpt" */}
      <div className='flex items-center'>
        
        <img src={images.chatgptLogo} alt="ChatGPT" className="w-[7vw] h-[7vw] md:w-[4vw] md:h-[4vw] lg:w-[3vw] lg:h-[3vw] rounded-md" />
        {/* "chat gpt" + "open AI en dessous" */}
        <div className="ml-[3vw] md:ml-[1vw] lg:ml-[0.8vw]">
          <p className='font-semibold text-[2.8vw] md:text-[1.5vw] lg:text-[1vw] leading-tight'>ChatGPT</p>
          <p className=' text-[#5d6680] text-[2.3vw] md:text-[1.2vw] lg:text-[0.8vw] leading-tight'>Open AI</p>
        </div>
      </div>
    
      {/* conversationnel */}
      <div className=' w-fit font-semibold text-[#187c63] bg-[#beeee2] rounded-md 
        mt-[6vw] md:mt-[2vw] lg:mt-[1.5vw] 
        p-[1vw] pr-[1.5vw] md:p-[0.5vw] md:pr-[0.8vw] lg:p-[0.3vw] lg:pr-[0.5vw] 
        text-[2vw] md:text-[1.1vw] lg:text-[0.8vw]'>
        {t('home.carrousel.conversationnel')} 
      </div>
    </div>
  )
}

//carte claude
function CardClaude() {

  const { t } = useTranslation();

  return (

    <div className='w-full aspect-3/2 flex flex-col justify-between border rounded-3xl border-[#d3d3d3] shadow-sm shadow-[#dddddd] bg-white p-[4vw] md:p-[1vw] lg:p-[1.4vw]'>
      {/* logo + "chatgpt" */}
      <div className='flex items-center'>
        
        <img src={images.claudeLogo} alt="Claude" className="w-[7vw] h-[7vw] md:w-[4vw] md:h-[4vw] lg:w-[3vw] lg:h-[3vw] rounded-md" />
        {/* "chat gpt" + "open AI en dessous" */}
        <div className="ml-[3vw] md:ml-[1vw] lg:ml-[0.8vw]">
          <p className='font-semibold text-[2.8vw] md:text-[1.5vw] lg:text-[1vw] leading-tight'>Claude</p>
          <p className=' text-[#5d6680] text-[2.3vw] md:text-[1.2vw] lg:text-[0.8vw] leading-tight'>Anthropic</p>
        </div>
      </div>
    
      {/* conversationnel */}
      <div className=' w-fit font-semibold text-[#d87754] bg-[#ffd5c6] rounded-md 
        mt-[6vw] md:mt-[2vw] lg:mt-[1.5vw] 
        p-[1vw] pr-[1.5vw] md:p-[0.5vw] md:pr-[0.8vw] lg:p-[0.3vw] lg:pr-[0.5vw] 
        text-[2vw] md:text-[1.1vw] lg:text-[0.8vw]'>
        {t('home.carrousel.analyse')} 
      </div>
    </div>
  )
}

//card gemini
function CardGemini() {

  const { t } = useTranslation();

  return (

    <div className='w-full aspect-3/2 flex flex-col justify-between border rounded-3xl border-[#d3d3d3] shadow-sm shadow-[#dddddd] bg-white p-[4vw] md:p-[1vw] lg:p-[1.4vw]'>
      {/* logo + "chatgpt" */}
      <div className='flex items-center'>
        
        <img src={images.geminiLogo} alt="gemini" className="w-[7vw] h-[7vw] md:w-[4vw] md:h-[4vw] lg:w-[3vw] lg:h-[3vw] rounded-md" />
        {/* "chat gpt" + "open AI en dessous" */}
        <div className="ml-[3vw] md:ml-[1vw] lg:ml-[0.8vw]">
          <p className='font-semibold text-[2.8vw] md:text-[1.5vw] lg:text-[1vw] leading-tight'>Gemini</p>
          <p className=' text-[#5d6680] text-[2.3vw] md:text-[1.2vw] lg:text-[0.8vw] leading-tight'>Google</p>
        </div>
      </div>
    
      {/* conversationnel */}
      <div className=' w-fit font-semibold text-[#2f8cee] bg-[#bdd7f3]  rounded-md 
        mt-[6vw] md:mt-[2vw] lg:mt-[1.5vw] 
        p-[1vw] pr-[1.5vw] md:p-[0.5vw] md:pr-[0.8vw] lg:p-[0.3vw] lg:pr-[0.5vw] 
        text-[2vw] md:text-[1.1vw] lg:text-[0.8vw]'>
        {t('home.carrousel.multimodal')} 
      </div>
    </div>
  )
}

//card Midjourney
function CardMidjourney() {

  const { t } = useTranslation();

  return (

    <div className='w-full aspect-3/2 flex flex-col justify-between border rounded-3xl border-[#d3d3d3] shadow-sm shadow-[#dddddd] bg-white p-[4vw] md:p-[1vw] lg:p-[1.4vw]'>
      {/* logo + "chatgpt" */}
      <div className='flex items-center'>
        
        <img src={images.midjourneyLogo} alt="Midjourney" className="w-[7vw] h-[7vw] md:w-[4vw] md:h-[4vw] lg:w-[3vw] lg:h-[3vw] rounded-md" />
        {/* "chat gpt" + "open AI en dessous" */}
        <div className="ml-[3vw] md:ml-[1vw] lg:ml-[0.8vw]">
          <p className='font-semibold text-[2.8vw] md:text-[1.5vw] lg:text-[1vw] leading-tight'>Midjourney</p>
          <p className=' text-[#5d6680] text-[2.3vw] md:text-[1.2vw] lg:text-[0.8vw] leading-tight'>Midjourney, Inc.</p>
        </div>
      </div>
    
      {/* conversationnel */}
      <div className=' w-fit font-semibold text-[#621785] bg-[#e3c4f1]  rounded-md 
        mt-[6vw] md:mt-[2vw] lg:mt-[1.5vw] 
        p-[1vw] pr-[1.5vw] md:p-[0.5vw] md:pr-[0.8vw] lg:p-[0.3vw] lg:pr-[0.5vw] 
        text-[2vw] md:text-[1.1vw] lg:text-[0.8vw]'>
        {t('home.carrousel.generation_dimage')} 
      </div>
    </div>
  )
}

export default Home