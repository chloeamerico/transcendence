
interface ProgressCircleProps {
    value: number
    max?: number  // valeur maximale, par defaut 100
    size?: number  // taille du cercle en pixels, par defaut 120     
}

function ProgressCircle({ value, max = 100, size = 120 }: ProgressCircleProps) {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
    const rayon = (size - 12) / 2       //15 pour l'epaisseur
    const circonference = 2 * Math.PI * rayon
    const offset = circonference - (percentage / 100) * circonference   //cb de pixel du cercle on cache pour faire le pourcentage

    return (
        //inline-flex pour que la div ne prenne que la taille du contenu et ne s'etire pas
        <div className="relative inline-flex items-center justify-center">
            <svg width={size} height={size} className="-rotate-90">

                {/* cercle gris du fond */}
                <circle
                    cx={size / 2} //centre X (horizontal)
                    cy={size / 2} //centre Y (vertical)
                    r={rayon} //rayon du cercle
                    stroke="#eef0fb"    //couleur du contour
                    strokeWidth="12"   //epaisseur du contour
                    fill="none"       //pas de remplissage
                />

                <circle
                    cx={size / 2} cy={size / 2}
                    r={rayon}
                    fill="none"
                    stroke="#3157f6"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circonference}
                    strokeDashoffset={offset}
                    className="transition-all duration-500"
                />
            </svg>

            <span className="absolute font-prompt font-bold text-xl text-dark-grey">
                {Math.round(percentage)}%
            </span>

        </div>
    )
}

export default ProgressCircle



{/* Utilisation :
    
<CircleProgress value={65} />

// Personnalise
<CircleProgress value={13} max={20} size={150} /> */}