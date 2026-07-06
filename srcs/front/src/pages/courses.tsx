// import { useSSR } from 'react-i18next';
import data_en from '../data/courses.v2.en.json'
import data_fr from '../data/courses.v2.fr.json'
import data_it from '../data/courses.v2.it.json'
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ProgressCircle from '../components/progressCircle'
import { useUser } from '../context/UserContext';
import { useApp } from '../context/AppProvider';

export interface CourseChapter {
  id: string;
  title: string;
  level: string;
  estimatedMinutes: number;

  objectives: string[];

  intro: string;

  sections: Section[];

  // frameworks: Framework[];

  promptTemplates: PromptTemplate[];

  examples: Example[];

  commonMistakes: string[];

  exercises: string[];

  keyTakeaways: string[];
}

interface Section {
  title: string;
  content: string;
}

interface PromptTemplate {
  name: string;
  template: string;
}

interface Example {
  bad: string;
  good: string;
  why: string;
}

const dataByLang = [data_fr, data_en, data_it]

export default function courses() {
  const [chapters, setChapters] = useState<CourseChapter[]>(data_en)
  const [activeId, setActiveId] = useState<number>(0)
  const [percentCursus, setPercentCursus] = useState(0)
  const [nextBtnContent, setNextBtnContent] = useState('next')
  const { t } = useTranslation();
  const { loading, user, setUser } = useUser()
  const { langId } = useApp()

  useEffect(() => {
    if (activeId === chapters.length - 1)
      setNextBtnContent('finish')
    else
      setNextBtnContent('next')
  }, [activeId])

  useEffect(() => {
    setChapters(dataByLang[langId])
  }, [langId])

  useEffect(() => {
    if (!loading && user != null) {
      setActiveId(user.cursusId < chapters.length ? user.cursusId : 0)
      setPercentCursus(user.cursusId * 100 / chapters.length)
    }
  }, [loading, user])

  const nextBtn = async () => {
    if (activeId + 1 < chapters.length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setTimeout(() => setActiveId(activeId + 1), 100)
      const newId = activeId + 1
      if (user !== null && user.cursusId < newId) { 
        setUser({ ...user, cursusId:newId})
        setPercentCursus(newId*100/chapters.length)
      }
      const res = await fetch('/back/update_cursusId', {
        method: "POST",
        headers: {
          "X-id": "front",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          cursusId: newId
        })
      })
      if (!res.ok)
        return
    }
    else {
      const newId = activeId + 1
      if (user !== null && user.cursusId < newId) {
        setUser({ ...user, cursusId:newId})
        setPercentCursus(newId*100/chapters.length)
      }
      const res = await fetch('/back/update_cursusId', {
        method: "POST",
        headers: {
          "X-id": "front",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          cursusId: newId
        })
      })
      if (!res.ok)
        return
    }
  }

  const backBtn = async () => {
    if (activeId > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setTimeout(() => setActiveId(activeId - 1), 100)
    }
  }
  // if (loading)
  //   return (
  //   <div>
  //     loading...
  //   </div>   
  // )
  return (
    <>
      <main className='max-w-2/3 mx-auto my-10'>
        <div className="flex flex-col md:flex-row mx-12 gap-6">
          <div className='flex flex-col gap-4'>
            {/* chapter-1 */}
            <div id='chapter' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4">  
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]"> 
                  {chapters[activeId].id}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-bold tracking-[-1px] text-dark-grey">{chapters[activeId].title}</p>
                <p className= "text-[#7A7A7A] text-[clamp(0.1rem,1.5vw,1rem)]">{chapters[activeId].intro}</p>
        
                <div className="flex md:flex-row flex-col gap-4">
                  <div className="p-2 rounded-xl border border-[#b3b3b3] text-[#616161] font-semibold text-sm capitalize" >
                    <a className='text-[clamp(0.1rem,1.5vw,0.9rem)]'>  
                      {chapters[activeId].level}
                    </a>
                  </div>
                  <div className="p-2 rounded-xl border border-[#b3b3b3] text-[#616161] font-semibold text-sm capitalize" >
                    <a className='text-[clamp(0.1rem,1.5vw,0.9rem)]'>  
                      {chapters[activeId].estimatedMinutes + " min"}
                    </a>
                  </div>
                  <div className="p-2 rounded-xl border border-[#b3b3b3] text-[#616161] font-semibold text-sm capitalize" >
                    <a className='text-[clamp(0.1rem,1.5vw,0.9rem)]'>  
                      {chapters[activeId].sections.length + " sections"}
                    </a>
                  </div>
                </div>
              </div>
            </div>
            {/* OBJECTIFS */}
            <div id='objectif' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4 w-full">  
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]"> 
                  {t('courses.objectives.key')}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-semibold tracking-[-1px] text-dark-grey capitalize">{t('courses.objectives.title')}</p>
        
                <div className="flex flex-col gap-2">
                  {
                    chapters[activeId].objectives.map((obj, index) => {
                      return (
                        <div key={index} className="flex items-center p-2 rounded-xl border border-[#a9baff] font-semibold capitalize bg-gradient-to-r from-[#dfe4f9] to-[#ffffff] max-h-12 min-h-2 text-[clamp(0.1rem,1vw,0.87rem)]">{obj}</div>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            {/* cours */}
            <div id='cour' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4">  
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]"> 
                  {t('courses.lesson.key')}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-bold tracking-[-1px] text-dark-grey capitalize">{t('courses.lesson.title')}</p>
        
                <div className="flex flex-col gap-12">
                  {
                    chapters[activeId].sections.map((sec, index) => {
                      return (
                        <div key={index} className="flex flex-col gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]" >
                          <h1 className="font-prompt font-semibold capitalize text-[clamp(0.2rem,1.2vw,1.25rem)]">{sec.title}</h1>
                          <a className='text-dark-grey text-[clamp(0.1rem,1vw,1rem)]'>{sec.content}</a>
                        </div>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            {/* pormpts */}
            <div id='prompt' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4">
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]">
                  {t('courses.prompts.key')}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-bold tracking-[-1px] text-dark-grey capitalize">{t('courses.prompts.title')}</p>
                <div className='flex flex-col gap-4'>
                  {
                    chapters[activeId].promptTemplates.map((p, index) => {
                      return (
                        <div key={index} className='flex flex-col gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]'>
                          <h1 className="font-prompt font-semibold capitalize text-[clamp(0.2rem,1.2vw,1rem)]"> {p.name} </h1>
                          <a className="text-dark-grey font-prompt text-[clamp(0.1rem,1vw,1rem)]">{p.template}</a>
                        </div>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            {/* example */}
            <div id='example' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4">
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]">
                  {t('courses.example.key')}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-bold tracking-[-1px] text-dark-grey capitalize">{t('courses.example.title')}</p>
                <div className='flex flex-col md:flex-row gap-4'>
                  {
                    chapters[activeId].examples.map((e, index) => {
                      return (
                        <div key={index}>
                          <div className='flex-1 gap-2 p-2 rounded-xl border border-[#ffe3e3] bg-[#fff5f5]'>
                            <h1 className="font-prompt font-semibold uppercase text-[#e17774] text-[clamp(0.3rem,1vw,1rem)]">{t('courses.example.bad')}</h1>
                            <a className="text-dark-grey font-prompt text-[clamp(0.1rem,1vw,1rem)]">{e.bad}</a>
                          </div>
                          <div className='flex-1 gap-2 p-2 rounded-xl border border-[#d7efe4] bg-[#f2fbf7]'>
                            <h1 className="font-prompt font-semibold uppercase text-[#67cfa3] text-[clamp(0.3rem,1vw,1rem)]">{t('courses.example.good')}</h1>
                            <a className="text-dark-grey font-prompt text-[clamp(0.1rem,1vw,1rem)]">{e.good}</a>
                          </div>
                        </div>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            {/* exercices */}
            <div id='exercices' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4">
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]">
                  {t('courses.exercises.key')}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-bold tracking-[-1px] text-dark-grey capitalize">{t('courses.exercises.title')}</p>
                <div className='flex flex-col gap-4'>
                  {
                    chapters[activeId].exercises.map((e, index) => {
                      if (index % 2 !== 0) return null
                      const nextExercise = chapters[activeId].exercises[index + 1]
                      return (
                        <div key={index} className='flex flex-col md:flex-row gap-4'>
                          <div className='flex-1 gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]'>
                            <a className="text-dark-grey font-prompt text-[clamp(0.1rem,1vw,1rem)]">{e}</a>
                          </div>
                          {nextExercise && (
                            <div className='flex-1 gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]'>
                              <a className="text-dark-grey font-prompt text-[clamp(0.3rem,1vw,1rem)]">{nextExercise}</a>
                            </div>
                          )}
                        </div>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            {/* keyword */}
            <div id='keyword' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4">
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]">
                  {t('courses.keyTakeaways.key')}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-bold tracking-[-1px] text-dark-grey capitalize">{t('courses.keyTakeaways.title')}</p>
                <div className='flex flex-col gap-4'>
                  {
                    chapters[activeId].keyTakeaways.map((k, index) => {
                      if (index % 2 !== 0) return null
                      const nextKey = chapters[activeId].keyTakeaways[index + 1]
                      return (
                        <div key={index} className='flex flex-col md:flex-row gap-4'>
                          <div className='flex-1 gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]'>
                            <a className="text-dark-grey font-prompt text-[clamp(0.3rem,1vw,1rem)]">{k}</a>
                          </div>
                          {nextKey && (
                            <div className='flex-1 gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]'>
                              <a className="text-dark-grey font-prompt text-[clamp(0.3rem,1vw,1rem)]">{nextKey}</a>
                            </div>
                          )}
                        </div>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            {/* erreures */}
            <div id='error' className="bg-white flex flex-col lg:flex-row rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-10 max-w-full min-w-29">
              <div className="flex flex-col gap-4">
                <div className="uppercase px-4 py-2 rounded-3xl text-dark-blue bg-light-blue font-arimo font-bold self-start text-[clamp(0.1rem,1.2vw,0.88rem)]">
                  {t('courses.commonMistakes.key')}
                </div>
                <p className= "font-prompt text-[clamp(0.3rem,2vw,2.5rem)] font-bold tracking-[-1px] text-dark-grey capitalize">{t('courses.commonMistakes.title')}</p>
                <div className='flex flex-col gap-4'>
                  {
                    chapters[activeId].commonMistakes.map((k, index) => {
                      if (index % 2 !== 0) return null
                      const nextMistake = chapters[activeId].commonMistakes[index + 1]
                      return (
                        <div key={index} className='flex flex-col md:flex-row gap-4'>
                          <div className='flex-1 gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]'>
                            <a className="text-dark-grey font-prompt text-[clamp(0.3rem,1vw,1rem)]">{k}</a>
                          </div>
                          {nextMistake && (
                            <div className='flex-1 gap-2 p-2 rounded-xl border border-[#a9baff] bg-[#f8f9fe]'>
                              <a className="text-dark-grey font-prompt text-[clamp(0.3rem,1vw,1rem)]">{nextMistake}</a>
                            </div>
                          )}
                        </div>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            <div className='flex flex-col md:flex-row gap-2 md:gap-10 justify-center'>
              {activeId > 0 && (
                <button
                  onClick={backBtn}
                  className="max-w-40 py-3 flex-1 text-[clamp(0.7rem,1.5vw,1rem)] font-prompt font-semibold rounded-2xl border border-gray-200 bg-white px-4  text-dark-blue shadow-sm transition hover:border-[#ffffff] hover:text-dark-blue"
                >
                  back
                </button>
              )}
              <button
                onClick={nextBtn}
                className="max-w-40 py-3 flex-1 text-[clamp(0.7rem,1.5vw,1rem)] font-prompt font-semibold rounded-2xl border border-gray-200 bg-dark-blue px-4  text-[#ffffff] shadow-sm transition hover:border-dark-blue"
              >
                {nextBtnContent}
              </button>
            </div>
          </div>
          <div className=''>
            <div className="sticky flex flex-col gap-6 top-6">
              <div className="bg-white flex flex-col rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow">
                  <ProgressCircle value={percentCursus} size={150}/>
              </div>
              <div className="bg-white flex flex-col rounded-3xl p-8 md:p-12 shadow-lg shadow-shadow gap-2 min-w-29">
                <a
                  href="#chapter"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                  {t('courses.redirect.chapter')}
                </a><a
                  href="#objectif"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                  {t('courses.redirect.objectif')}
                </a><a
                  href="#cour"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                  {t('courses.redirect.cours')}
                </a><a
                  href="#prompt"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                  {t('courses.redirect.prompt')}
                </a><a
                  href="#example"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                  {t('courses.redirect.exemple')}
                </a><a
                  href="#exercices"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                  {t('courses.redirect.tain')}
                </a><a
                  href="#keyword"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                 {t('courses.redirect.remember')}
                </a><a
                  href="#error"
                  className="px-4 py-2 rounded-xl text-dark-blue bg-light-blue font-arimo font-bold capitalize text-[clamp(0.1rem,1.2vw,0.88rem)] hover:bg-dark-blue hover:text-white transition-colors duration-200"
                >
                  {t('courses.redirect.error')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
