import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppProvider';

interface Language {
    id:number;
    name:string;
    flag:string;
}

const languages:Language[] = [
  { id: 0, name: 'fr', flag: 'https://flagcdn.com/fr.svg' },
  { id: 1, name: 'en', flag: 'https://flagcdn.com/gb.svg' },
  { id: 2, name: 'it', flag: 'https://flagcdn.com/it.svg' },
]


export default function LangSelector() {
  const { langId, setLangId } = useApp()
  const [selected, setSelected] = useState<Language>(languages[langId])
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { i18n } = useTranslation()

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])
  
  useEffect(() => {
    setSelected(languages[langId])
    i18n.changeLanguage(languages[langId].name)
  }, [langId])

  const changeLang = async (lang:Language) => {
    setSelected(lang); 
    setOpen(false)
    setLangId(lang.id)
    i18n.changeLanguage(lang.name)
    const res = await fetch('/back/update_langID', {
      method:"POST",
      headers: {
        "X-id":"front",
        "Content-Type": "application/json"  
      },
      body: JSON.stringify({
        langId: lang.id
      })
    })
    if (!res) return
    //faire un fetch au back avec la langId mis a jour
  }

  return (
    <div ref={ref} className="relative max-w-20">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="grid w-full cursor-default grid-cols-1 rounded-md bg-white py-1.5 pr-2 pl-3 text-left text-gray-900 outline-1 -outline-offset-1 outline-[#ebebeb] hover:outline-dark-blue focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 sm:text-sm/6"
      >
        <span className="col-start-1 row-start-1 flex items-center gap-3 pr-6">
          <img src={selected.flag} alt={selected.name} className="w-5 h-4 object-cover rounded-sm" />
          <span className="block uppercase">{selected.name}</span>
        </span>
      </button>

      {open && (
        <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg outline-1 outline-black/5 sm:text-sm">
          {languages.map((lang) => (
            <li
              key={lang.id}
              onClick={() => { changeLang(lang) }}
              className={`relative cursor-default py-2 pr-9 pl-3 select-none rounded hover:bg-indigo-600 hover:text-white
                ${lang.id === selected.id ? 'font-semibold text-gray-900' : 'font-normal text-gray-900'}`}
            >
              <div className="flex items-center gap-3">
                <img src={lang.flag} alt={lang.name} className="w-5 h-4 object-cover rounded-sm" />
                <span className="block uppercase">{lang.name}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}