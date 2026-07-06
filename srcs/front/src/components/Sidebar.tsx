import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

//logo pris depuis lucide react mettre des majuscule debut mot sinon bug
import {
  House,
  Cpu,
  Bot,
  GitCompareArrows,
  Gamepad2,
  GraduationCap,

} from 'lucide-react'

import './Sidebar.css'

// point cle navlink comprend le changement automatiquement actif ou non
//<NavLink to="/" className= "sidebar-link">
//equivaut a
//...className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
//utile a savoir pour pouvoir changer si on veut rajouter d autre modes

function Sidebar() {
//Deux sans t car je pense pas a traduire 
  const { t } = useTranslation()
  return (
// Pour barre lateral ou encadres balise html
    <aside className="sidebar"> 

      <div className="sidebar-top">

        <NavLink to="/" className="sidebar-logo">
{/* ca juste ici car seul logo stylyse differement */}           
          <div className="sidebar-logo-icon">
          <Cpu size={40} />
          </div>

          <div>
{/* Police gras different reste*/}
            <h1>AI MATCH</h1>
          </div>

        </NavLink>

{/* balise html navigation on passe a tout les boutons */}
        <nav className="sidebar-nav">

{/* Pas /home connecter au App.tsx va a la racine*/}
          <NavLink to="/" className= "sidebar-link" >
            <House size={20} />
            <span>Home</span>
          </NavLink>

          <NavLink to="/advisor" className="sidebar-link">
            <Bot size={20} />
            <span>{t("sideBar.advisor")}</span>
          </NavLink>

          <NavLink to="/listing" className="sidebar-link">
            <GitCompareArrows size={20} />
            <span>{t("sideBar.comp")}</span>
          </NavLink>

          <NavLink to="/courses" className="sidebar-link">
            <GraduationCap size={20} />
            <span>{t("sideBar.courses")}</span>
          </NavLink>

          <NavLink to="/games" className="sidebar-link">
            <Gamepad2 size={20} />
            <span>{t("sideBar.games")}</span>
          </NavLink>

        </nav>

      </div>

    </aside>
  )
}

export default Sidebar