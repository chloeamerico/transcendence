import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export interface userProfile {
    id : number;
    email : string;
    password : string;
    first_name : string | null;
    last_name : string | null;
    createdAt : string;
}

export function useGetProfile() {

    const [user, setUser] = useState<userProfile | null>(null);
    const [loading, setLoading] = useState(true);   //pour indiquer au'on attend la réponse du back
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();     //pour rediriger vers la page de connexion si l'utilisateur n'est pas connecté

    //on le declenche (avec useEffect) au chargement de la page
    useEffect(() => {
        const fetchProfile =    async () => {

        try {
            const res = await fetch('/back/isConnected', {
                method: "GET",
                credentials: "include",   //pour inclure les cookies de session dans la requete
                headers: {
                    "X-id": "front",
                    "Content-Type": "application/json"
                },
            });

            //si l'utilisateur n'est pas connecté , le back renvoie un 401 , on le redirige vers la page de connexion
            if (res.status === 401) {
                // navigate('/signup');
                return; // on stop le fetch
            }
            //cas ou il y a un pb , on recup le message d'erreur
            if (!res.ok)
            {
                const errData = await res.json();
                throw new Error(errData.error || `HTTP error: ${res.status}`);
            }

            //si tout va bien 
            const data = await res.json() as { message: string; profile: userProfile };
            setUser(data.profile);
        }
        
        catch (err : any) {
            setError(err.message || "An error occurred while fetching the profile.");
        }

        finally {
            setLoading(false);
        }
        }

        fetchProfile();
    }, [navigate]);

    return { user, loading, error };
}
